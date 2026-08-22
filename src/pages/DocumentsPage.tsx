import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download, Eye, FileText, FolderOpen, Search, Shield, Trash2, UploadCloud } from 'lucide-react';
import { Modal } from '../components/Modal';
import { api } from '../services/api';
import { DocumentItem } from '../types';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const categories = ['Policy', 'Benefits', 'Compliance', 'Payroll', 'Tax'];

export const DocumentsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newDoc, setNewDoc] = useState({ title: '', category: 'Policy' });

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const response = await api.getDocuments();
      setDocuments(response.documents);
    } catch (error) {
      setFormError('Unable to load your documents. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const validateFile = (file: File | null) => {
    if (!file) return;
    const isPdf = file.type === 'application/pdf' && file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setSelectedFile(null);
      setFileError('Only PDF documents are allowed.');
      return;
    }
    if (file.size >= MAX_FILE_SIZE) {
      setSelectedFile(null);
      setFileError('File size must be less than 10 MB.');
      return;
    }
    setFileError(null);
    setSelectedFile(file);
    if (!newDoc.title) setNewDoc({ ...newDoc, title: file.name.replace(/\.pdf$/i, '') });
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resetUploadForm = () => {
    setNewDoc({ title: '', category: 'Policy' });
    clearSelectedFile();
    setFormError(null);
    setShowUploadModal(false);
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!newDoc.title.trim()) {
      setFormError('Document title is required.');
      return;
    }
    if (!newDoc.category) {
      setFormError('Please select a document category.');
      return;
    }
    if (!selectedFile) {
      setFormError('Please select a PDF document.');
      return;
    }

    try {
      setSaving(true);
      const response = await api.uploadDocument({ title: newDoc.title.trim(), category: newDoc.category, file: selectedFile });
      setDocuments((current) => [response.document, ...current]);
      resetUploadForm();
      setToastMsg(`Document "${response.document.title}" uploaded successfully.`);
      setTimeout(() => setToastMsg(null), 3500);
    } catch (error: any) {
      setFormError(error.message || 'Upload failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    validateFile(event.target.files?.[0] || null);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    validateFile(event.dataTransfer.files?.[0] || null);
  };

  const handleDocumentFile = async (document: DocumentItem, download: boolean) => {
    try {
      const blob = await api.getDocumentFile(document.id);
      const url = URL.createObjectURL(blob);
      if (download) {
        const link = window.document.createElement('a');
        link.href = url;
        link.download = document.fileName;
        link.click();
      } else {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (error: any) {
      setToastMsg(error.message || 'Unable to open document.');
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const handleDelete = async (document: DocumentItem) => {
    if (!window.confirm(`Delete "${document.title}"?`)) return;
    try {
      await api.deleteDocument(document.id);
      setDocuments((current) => current.filter((item) => item.id !== document.id));
      setToastMsg('Document deleted successfully.');
      setTimeout(() => setToastMsg(null), 3500);
    } catch (error: any) {
      setToastMsg(error.message || 'Unable to delete document.');
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const filteredDocs = documents.filter((document) => {
    const matchesSearch = document.title.toLowerCase().includes(searchTerm.toLowerCase()) || document.fileName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch && (selectedCategory === 'All' || document.category === selectedCategory);
  });

  return (
    <div className="space-y-6">
      {toastMsg && <div className="fixed top-16 right-6 z-50 flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-900 p-4 text-xs text-white shadow-xl"><CheckCircle2 className="h-4 w-4 text-emerald-400" /><span>{toastMsg}</span></div>}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div><h1 className="text-xl font-bold text-slate-900">Employee Documents</h1><p className="text-xs text-slate-500">Upload and manage your employment documents securely.</p></div>
        <button id="btn-open-doc-upload" onClick={() => { setFormError(null); setShowUploadModal(true); }} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"><UploadCloud className="h-4 w-4" />Upload Document</button>
      </div>

      <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:flex-row">
        <div className="relative w-full flex-1"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search documents..." className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-4 text-xs focus:bg-white" /></div>
        <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 sm:w-auto"><option value="All">All Categories</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}</select>
      </div>

      {loading ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-400">Loading your documents...</div> : filteredDocs.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs"><div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><FolderOpen className="h-6 w-6" /></div><h3 className="text-sm font-bold text-slate-800">No documents uploaded yet</h3><p className="mx-auto mb-4 mt-1 max-w-sm text-xs text-slate-500">Upload a PDF to keep your employee records in one secure place.</p><button onClick={() => setShowUploadModal(true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"><UploadCloud className="h-3.5 w-3.5" />Upload Document</button></div> : <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">{filteredDocs.map((document) => <div key={document.id} className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"><div><div className="flex items-start justify-between gap-2"><div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600"><FileText className="h-5 w-5" /></div><span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{document.category}</span></div><h3 className="mt-3 line-clamp-2 text-xs font-bold leading-snug text-slate-900">{document.title}</h3><p className="mt-2 truncate text-[11px] text-slate-500">{document.fileName}</p><div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400"><span>{document.fileSize}</span><span>{new Date(document.uploadedAt).toLocaleDateString()}</span></div></div><div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3"><span className="flex items-center gap-1 text-[10px] font-medium text-slate-500"><Shield className="h-3 w-3 text-slate-400" />{document.status}</span><div className="flex items-center gap-2"><button onClick={() => handleDocumentFile(document, false)} title="View PDF" className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"><Eye className="h-3.5 w-3.5" />View</button><button onClick={() => handleDocumentFile(document, true)} title="Download PDF" className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"><Download className="h-3.5 w-3.5" />Download</button><button onClick={() => handleDelete(document)} title="Delete document" className="cursor-pointer text-rose-500 hover:text-rose-700"><Trash2 className="h-3.5 w-3.5" /></button></div></div></div>)}</div>}

      <Modal isOpen={showUploadModal} onClose={resetUploadForm} title="Upload Employee Document" subtitle="Add a PDF to your secure employee records" maxWidth="md">
        <form onSubmit={handleAddDocument} className="space-y-4 text-xs">
          {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700">{formError}</div>}
          <div><label className="mb-1 block font-semibold text-slate-700">Document Title *</label><input id="input-document-title" type="text" required value={newDoc.title} onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })} placeholder="e.g. Employment Agreement" className="w-full rounded-xl border border-slate-200 px-3 py-2" /></div>
          <div><label className="mb-1 block font-semibold text-slate-700">Category *</label><select id="select-document-category" required value={newDoc.category} onChange={(e) => setNewDoc({ ...newDoc, category: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2"><option value="Policy">Policy</option><option value="Benefits">Benefits</option><option value="Compliance">Compliance</option><option value="Payroll">Payroll</option><option value="Tax">Tax</option></select></div>
          <div onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }} onDragOver={(e) => e.preventDefault()} onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }} onDrop={handleDrop} className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-slate-50/50'}`}>
            <input ref={fileInputRef} id="input-document-file" type="file" accept=".pdf,application/pdf" onChange={handleFileInput} className="sr-only" />
            {selectedFile ? <div className="flex items-center justify-center gap-3"><FileText className="h-8 w-8 shrink-0 text-indigo-500" /><div className="min-w-0 text-left"><p className="truncate font-semibold text-slate-700">{selectedFile.name}</p><p className="text-[11px] text-slate-400">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p></div><button type="button" onClick={clearSelectedFile} className="text-xs font-semibold text-rose-600 hover:text-rose-800">Remove</button></div> : <><UploadCloud className="mx-auto mb-2 h-8 w-8 text-indigo-500" /><label htmlFor="input-document-file" className="block cursor-pointer font-semibold text-indigo-600 hover:text-indigo-800">Click or Drag PDF Document</label><p className="mt-1 text-[11px] text-slate-400">PDF only • Maximum file size 10 MB</p></>}
            {fileError && <p className="mt-2 text-[11px] text-rose-600">{fileError}</p>}
          </div>
          <div className="flex items-center justify-end gap-2 pt-2"><button type="button" onClick={resetUploadForm} className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50">Cancel</button><button id="btn-save-document" type="submit" disabled={saving} className="cursor-pointer rounded-xl bg-indigo-600 px-5 py-2 font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50">{saving ? 'Uploading...' : 'Save Document'}</button></div>
        </form>
      </Modal>
    </div>
  );
};
