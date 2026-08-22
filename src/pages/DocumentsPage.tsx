import React, { useState } from 'react';
import {
  FileText,
  Download,
  UploadCloud,
  FileCheck2,
  Lock,
  Search,
  Shield,
  CheckCircle2,
  FolderOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/Modal';

export const DocumentsPage: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [documents, setDocuments] = useState<Array<{
    id: string;
    title: string;
    category: string;
    size: string;
    updatedAt: string;
    type: string;
    access: string;
  }>>([]);

  const [newDoc, setNewDoc] = useState({
    title: '',
    category: 'Policy',
    access: 'All Staff'
  });

  const handleAddDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoc.title) return;

    const doc = {
      id: `doc_${Date.now()}`,
      title: newDoc.title,
      category: newDoc.category,
      size: '1.5 MB',
      updatedAt: new Date().toISOString().split('T')[0],
      type: 'PDF',
      access: newDoc.access
    };

    setDocuments([doc, ...documents]);
    setShowUploadModal(false);
    setNewDoc({ title: '', category: 'Policy', access: 'All Staff' });
    setToastMsg(`Document "${doc.title}" published to portal.`);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleDownload = (docTitle: string) => {
    setToastMsg(`Downloading document: ${docTitle}...`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const filteredDocs = documents.filter((d) => {
    const matchesSearch = d.title.toLowerCase().includes(searchTerm.toLowerCase()) || d.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'All' || d.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 text-xs animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Document Repository & Policies</h1>
          <p className="text-xs text-slate-500">
            Access company handbook, benefit plans, compliance policies, and HR forms
          </p>
        </div>

        <button
          id="btn-open-doc-upload"
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
        >
          <UploadCloud className="w-4 h-4" />
          Upload Document
        </button>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search policies, forms, and compliance documents..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full sm:w-auto px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700"
        >
          <option value="All">All Categories</option>
          <option value="Policy">Company Policy</option>
          <option value="Benefits">Benefits & Health</option>
          <option value="Compliance">Compliance & Security</option>
          <option value="Payroll">Payroll & Equity</option>
          <option value="Tax">Tax & W-4</option>
        </select>
      </div>

      {/* Document Grid */}
      {filteredDocs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
            <FolderOpen className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">No Documents Uploaded</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            There are no documents in this repository yet. Click "Upload Document" to upload policies, guidelines, or employee records.
          </p>
          <button
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            Upload Document
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                    <FileText className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                    {doc.category}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-xs mt-3 line-clamp-2 leading-snug">
                  {doc.title}
                </h3>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{doc.size} • {doc.type}</span>
                  <span>{doc.updatedAt}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                  <Shield className="w-3 h-3 text-slate-400" /> {doc.access}
                </span>
                <button
                  onClick={() => handleDownload(doc.title)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Upload Company Document"
        subtitle="Publish a new policy, guideline, or company form"
        maxWidth="md"
      >
        <form onSubmit={handleAddDocument} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Document Title *</label>
            <input
              type="text"
              required
              value={newDoc.title}
              onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
              placeholder="e.g. Remote Work Policy Guidelines 2026"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={newDoc.category}
                onChange={(e) => setNewDoc({ ...newDoc, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="Policy">Policy</option>
                <option value="Benefits">Benefits</option>
                <option value="Compliance">Compliance</option>
                <option value="Payroll">Payroll</option>
                <option value="Tax">Tax</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Access Level</label>
              <select
                value={newDoc.access}
                onChange={(e) => setNewDoc({ ...newDoc, access: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="All Staff">All Staff</option>
                <option value="HR & Management">HR & Management Only</option>
              </select>
            </div>
          </div>

          <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center bg-slate-50/50">
            <UploadCloud className="w-8 h-8 text-indigo-500 mx-auto mb-2" />
            <span className="font-semibold text-slate-700 block">Select PDF Document</span>
            <span className="text-[11px] text-slate-400 mt-1 block">Max size 25MB</span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowUploadModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs cursor-pointer"
            >
              Upload Document
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
