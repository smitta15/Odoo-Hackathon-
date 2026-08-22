import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  Calendar,
  DollarSign,
  FileText,
  Shield,
  Edit3,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  FileCheck2,
  Lock,
  Camera,
  Image as ImageIcon,
  Trash2,
  Eye
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PayrollRecord, DocumentItem, User as UserType } from '../types';
import { api } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';

export const ProfilePage: React.FC = () => {
  const { user, updateCurrentUser, isAdmin } = useAuth();
  const [payroll, setPayroll] = useState<PayrollRecord | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const [imageFileName, setImageFileName] = useState<string | null>(null);
  const [selectedDocumentFile, setSelectedDocumentFile] = useState<File | null>(null);
  const [documentUploadError, setDocumentUploadError] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const MAX_DOCUMENT_FILE_SIZE = 10 * 1024 * 1024;

  // Form State
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    profilePicture: user?.profilePicture || '',
    emergencyName: user?.emergencyContact?.name || '',
    emergencyPhone: user?.emergencyContact?.phone || '',
    emergencyRel: user?.emergencyContact?.relationship || '',
    // Admin fields
    department: user?.department || '',
    designation: user?.designation || '',
    employmentStatus: user?.employmentStatus || 'Active'
  });

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<'Contract' | 'Tax' | 'Identification' | 'Certificate'>('Tax');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        phone: user.phone,
        address: user.address,
        profilePicture: user.profilePicture,
        emergencyName: user.emergencyContact?.name || '',
        emergencyPhone: user.emergencyContact?.phone || '',
        emergencyRel: user.emergencyContact?.relationship || '',
        department: user.department,
        designation: user.designation,
        employmentStatus: user.employmentStatus
      });

      api.getEmployeeById(user.id)
        .then((res) => {
          if (res.payroll) setPayroll(res.payroll);
          if (res.documents) setDocuments(res.documents);
        })
        .catch(() => {});
    }
  }, [user]);

  // Handle local device image selection
  const handleLocalImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please choose a valid image file (PNG, JPG, WEBP, GIF).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Selected image exceeds 5MB limit. Please select a smaller photo.');
      return;
    }

    setImageFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData((prev) => ({ ...prev, profilePicture: reader.result as string }));
        setToastMsg('Photo selected from local device. Click "Save Profile Changes" to commit.');
        setTimeout(() => setToastMsg(null), 3500);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      const updates: any = {
        phone: formData.phone,
        address: formData.address,
        profilePicture: formData.profilePicture,
        emergencyContact: {
          name: formData.emergencyName,
          phone: formData.emergencyPhone,
          relationship: formData.emergencyRel
        }
      };

      if (isAdmin) {
        updates.name = formData.name;
        updates.department = formData.department;
        updates.designation = formData.designation;
        updates.employmentStatus = formData.employmentStatus;
      }

      const res = await api.updateEmployee(user.id, updates);
      updateCurrentUser(res.employee);
      setIsEditing(false);
      setImageFileName(null);
      setToastMsg('Profile details updated successfully!');
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const validatePdfDocument = (file: File | null | undefined) => {
    if (!file) {
      return 'Please select a PDF document.';
    }

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      return 'Only PDF files are allowed.';
    }

    if (file.size > MAX_DOCUMENT_FILE_SIZE) {
      return 'Selected PDF exceeds the 10MB limit. Please choose a smaller file.';
    }

    return null;
  };

  const handleDocumentFileSelection = (file: File | null | undefined) => {
    const validationError = validatePdfDocument(file);
    if (validationError) {
      setSelectedDocumentFile(null);
      setDocumentUploadError(validationError);
      if (documentInputRef.current) {
        documentInputRef.current.value = '';
      }
      return;
    }

    setSelectedDocumentFile(file ?? null);
    setDocumentUploadError(null);
  };

  const handleDocumentInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleDocumentFileSelection(file);
  };

  const handleDocumentDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(false);
    handleDocumentFileSelection(e.dataTransfer.files?.[0]);
  };

  const handleViewDocument = (doc: DocumentItem) => {
    if (!doc.fileUrl) {
      setToastMsg(`No viewable file is available for "${doc.title}".`);
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }

    window.open(doc.fileUrl, '_blank', 'noopener,noreferrer');
  };

  const handleUploadDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle || !selectedDocumentFile || !user) return;

    const validationError = validatePdfDocument(selectedDocumentFile);
    if (validationError) {
      setDocumentUploadError(validationError);
      return;
    }

    const previewUrl = URL.createObjectURL(selectedDocumentFile);
    const newDoc: DocumentItem = {
      id: `doc_${Date.now()}`,
      userId: user.id,
      employeeId: user.employeeId,
      title: docTitle,
      category: docCategory,
      fileName: selectedDocumentFile.name,
      fileSize: formatFileSize(selectedDocumentFile.size),
      uploadedAt: new Date().toISOString().split('T')[0],
      status: 'Verified',
      fileUrl: previewUrl
    };

    setDocuments((prev) => [newDoc, ...prev]);
    setShowUploadModal(false);
    setDocTitle('');
    setSelectedDocumentFile(null);
    setDocumentUploadError(null);
    if (documentInputRef.current) {
      documentInputRef.current.value = '';
    }
    setToastMsg(`Document "${docTitle}" uploaded and recorded.`);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const avatarPresets = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80'
  ];

  return (
    <div className="space-y-6">
      {/* Hidden native file input for local device image picking */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleLocalImageSelect}
        accept="image/*"
        className="hidden"
        id="file-input-profile-local"
      />

      <input
        type="file"
        ref={documentInputRef}
        onChange={handleDocumentInputChange}
        accept="application/pdf"
        aria-label="Choose a PDF document to upload"
        className="hidden"
        id="file-input-document-upload"
      />

      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 text-xs animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <img
                src={user?.profilePicture}
                alt={user?.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-4 ring-slate-100 shadow-xs"
                referrerPolicy="no-referrer"
              />
              <button
                onClick={() => {
                  setIsEditing(true);
                  setTimeout(() => fileInputRef.current?.click(), 100);
                }}
                className="absolute inset-0 bg-slate-900/40 rounded-2xl flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                title="Select photo from local device"
              >
                <Camera className="w-5 h-5" />
              </button>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">{user?.name}</h1>
                <StatusBadge status={user?.employmentStatus || 'Active'} size="sm" />
              </div>
              <p className="text-xs text-indigo-600 font-medium mt-0.5">
                {user?.designation} • {user?.department}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400 font-mono">
                <span>ID: {user?.employeeId}</span>
                <span>•</span>
                <span>Joined: {user?.joiningDate}</span>
                <span>•</span>
                <span className="capitalize">{user?.role} Role</span>
              </div>
            </div>
          </div>

          <button
            id="btn-toggle-edit-profile"
            onClick={() => setIsEditing(!isEditing)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
          >
            <Edit3 className="w-4 h-4 text-slate-500" />
            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
          </button>
        </div>
      </div>

      {/* Edit Form or Display Grid */}
      {isEditing ? (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Update Profile Information</h3>
              <p className="text-xs text-slate-400">Select photo from your local device, and adjust contact details</p>
            </div>
            <span className="text-xs text-slate-400">
              {isAdmin ? 'Full administrative access' : 'Standard employee editable fields'}
            </span>
          </div>

          {/* Profile Picture: Local Device Selector + Presets */}
          <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-4">
            <label className="block text-xs font-bold text-slate-900">
              Profile Photo (Local Device & Presets)
            </label>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {/* Photo Preview */}
              <div className="relative shrink-0">
                <img
                  src={formData.profilePicture}
                  alt="Profile preview"
                  className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white shadow-md bg-white"
                  referrerPolicy="no-referrer"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-1.5 -right-1.5 p-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer transition-colors"
                  title="Choose from local device"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Local File Action Area */}
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    id="btn-choose-local-image"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-indigo-200 hover:bg-indigo-50 text-indigo-700 font-semibold text-xs transition-colors cursor-pointer shadow-2xs"
                  >
                    <UploadCloud className="w-4 h-4 text-indigo-600" />
                    Select Image from Local Device
                  </button>

                  {imageFileName && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {imageFileName} (Loaded from device)
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  Supports PNG, JPG, JPEG, WEBP or GIF (Max 5MB). Photo is converted and stored with your profile.
                </p>
              </div>
            </div>

            {/* Quick Preset Avatars or Custom URL */}
            <div className="pt-3 border-t border-slate-200/60">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-slate-600">Or choose from ready-to-use avatar presets:</span>
              </div>
              <div className="flex items-center gap-2.5">
                {avatarPresets.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={`Avatar preset ${i + 1}`}
                    onClick={() => {
                      setFormData({ ...formData, profilePicture: url });
                      setImageFileName(null);
                    }}
                    className={`w-9 h-9 rounded-xl object-cover cursor-pointer transition-all ${
                      formData.profilePicture === url ? 'ring-3 ring-indigo-600 scale-105 shadow-xs' : 'opacity-70 hover:opacity-100'
                    }`}
                    referrerPolicy="no-referrer"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Phone Number (India +91)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 font-semibold text-xs">
                  <span className="mr-1">🇮🇳</span> +91
                </div>
                <input
                  id="input-profile-phone"
                  type="text"
                  value={formData.phone.startsWith('+91 ') ? formData.phone.slice(4) : formData.phone.replace(/^\+91/, '')}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData({ ...formData, phone: val ? `+91 ${val.trim()}` : '' });
                  }}
                  placeholder="98765 43210"
                  className="w-full pl-16 pr-3 py-2 rounded-xl border border-slate-200 font-mono text-slate-900"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">10-digit mobile number with standard Indian +91 dial code</p>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Residential Address (India)
              </label>
              <input
                id="input-profile-address"
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="e.g. Flat 402, Embassy Habitat, Vasanth Nagar, Bengaluru, Karnataka 560052"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
              <p className="text-[10px] text-slate-400 mt-1">House/Flat No., Street, City, State and PIN code</p>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-3 text-xs">
            <h4 className="font-bold text-slate-800">Emergency Contact Details</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-medium text-slate-600 mb-1">Contact Name</label>
                <input
                  id="input-emergency-name"
                  type="text"
                  value={formData.emergencyName}
                  onChange={(e) => setFormData({ ...formData, emergencyName: e.target.value })}
                  placeholder="e.g. Rajesh Kumar"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-600 mb-1">Relationship</label>
                <input
                  id="input-emergency-rel"
                  type="text"
                  value={formData.emergencyRel}
                  onChange={(e) => setFormData({ ...formData, emergencyRel: e.target.value })}
                  placeholder="e.g. Spouse / Sibling / Parent"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-600 mb-1">Emergency Phone (+91)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-500 font-semibold text-[11px]">
                    <span className="mr-0.5">🇮🇳</span> +91
                  </div>
                  <input
                    id="input-emergency-phone"
                    type="text"
                    value={formData.emergencyPhone.startsWith('+91 ') ? formData.emergencyPhone.slice(4) : formData.emergencyPhone.replace(/^\+91/, '')}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData({ ...formData, emergencyPhone: val ? `+91 ${val.trim()}` : '' });
                    }}
                    placeholder="98765 12345"
                    className="w-full pl-14 pr-3 py-2 rounded-xl border border-slate-200 bg-white font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Admin Protected Fields */}
          {isAdmin ? (
            <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-100 space-y-3 text-xs">
              <h4 className="font-bold text-purple-900 flex items-center gap-1.5">
                <Shield className="w-4 h-4" /> Administrative Job Controls
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-purple-900 mb-1">Department</label>
                  <input
                    id="input-admin-dept"
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-medium text-purple-900 mb-1">Designation</label>
                  <input
                    id="input-admin-desig"
                    type="text"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-medium text-purple-900 mb-1">Status</label>
                  <select
                    id="select-admin-status"
                    value={formData.employmentStatus}
                    onChange={(e) => setFormData({ ...formData, employmentStatus: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-purple-200 bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Probation">Probation</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[11px] text-slate-400 p-2.5 bg-slate-50 rounded-xl border border-slate-100">
              <Lock className="w-3.5 h-3.5" />
              <span>Job designation, department, and salary structures can only be adjusted by HR Administrators.</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              id="btn-cancel-profile-edit"
              onClick={() => {
                setIsEditing(false);
                setImageFileName(null);
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-save-profile-submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      ) : (
        /* Display Sections */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {/* 1. Personal Info */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm pb-2 border-b border-slate-100">
              <User className="w-4 h-4 text-indigo-600" /> Personal Information
            </div>

            <div className="space-y-3 text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Employee ID:</span>
                <span className="font-mono font-semibold text-slate-900">{user?.employeeId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Email Address:</span>
                <span className="font-medium text-slate-900">{user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Phone Number:</span>
                <span className="font-medium text-slate-900 font-mono flex items-center gap-1">
                  <span className="text-[11px]">🇮🇳</span> {user?.phone}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Home Address:</span>
                <span className="font-medium text-slate-900 text-right max-w-[220px]">{user?.address}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100">
                <span className="text-slate-400">Emergency Contact:</span>
                <span className="font-medium text-slate-900 text-right">
                  {user?.emergencyContact?.name} ({user?.emergencyContact?.relationship}) • <span className="font-mono">{user?.emergencyContact?.phone}</span>
                </span>
              </div>
            </div>
          </div>

          {/* 2. Job Information */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm pb-2 border-b border-slate-100">
              <Building2 className="w-4 h-4 text-indigo-600" /> Employment & Role Details
            </div>

            <div className="space-y-3 text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Department:</span>
                <span className="font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                  {user?.department}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Designation:</span>
                <span className="font-semibold text-slate-900">{user?.designation}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Official Joining Date:</span>
                <span className="font-medium text-slate-900">{user?.joiningDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Employment Status:</span>
                <StatusBadge status={user?.employmentStatus || 'Active'} size="sm" />
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100">
                <span className="text-slate-400">System Role:</span>
                <span className="capitalize font-semibold text-slate-800">{user?.role}</span>
              </div>
            </div>
          </div>

          {/* 3. Salary Information (INR) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <DollarSign className="w-4 h-4 text-emerald-600" /> Compensation Structure (₹ INR)
              </div>
              <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                Read-Only
              </span>
            </div>

            {payroll ? (
              <div className="space-y-2.5 text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">Basic Monthly Salary:</span>
                  <span className="font-mono font-medium text-slate-900">₹{payroll.basicSalary.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Allowances (HRA / Transport / Med):</span>
                  <span className="font-mono font-medium text-emerald-600">
                    +₹{(payroll.allowances.housing + payroll.allowances.transport + payroll.allowances.medical + payroll.allowances.bonus).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Deductions (TDS / ESI / EPF / PT):</span>
                  <span className="font-mono font-medium text-rose-600">
                    -₹{(payroll.deductions.tax + payroll.deductions.healthInsurance + payroll.deductions.providentFund + payroll.deductions.other).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between p-2.5 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-900 font-bold">
                  <span>Net Disbursed Salary:</span>
                  <span className="font-mono text-sm">₹{payroll.netSalary.toLocaleString('en-IN')} INR</span>
                </div>
              </div>
            ) : (
              <div className="text-slate-400 py-4 text-center">No payroll structure mapped yet.</div>
            )}
          </div>

          {/* 4. Documents Section */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <FileText className="w-4 h-4 text-indigo-600" /> Employee Documents
              </div>
              <button
                id="btn-upload-doc-modal"
                onClick={() => setShowUploadModal(true)}
                className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5" /> Upload File
              </button>
            </div>

            <div className="space-y-2">
              {documents.length === 0 ? (
                <div className="text-slate-400 py-4 text-center">No documents uploaded yet.</div>
              ) : (
                documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate">{doc.title}</p>
                        <p className="text-[10px] text-slate-400">{doc.category} • {doc.fileSize} • {doc.uploadedAt}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        {doc.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleViewDocument(doc)}
                        aria-label={`View ${doc.title}`}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Upload Employee Document"
        subtitle="Attach employment agreements, tax certifications, or identification"
        maxWidth="md"
      >
        <form onSubmit={handleUploadDocument} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Document Title *</label>
            <input
              id="input-doc-title"
              type="text"
              required
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="e.g. 2026 Annual Tax Declaration"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Category</label>
            <select
              id="select-doc-cat"
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
            >
              <option value="Contract">Employment Contract / NDA</option>
              <option value="Tax">Tax Document / Form 16</option>
              <option value="Identification">Aadhaar / PAN / Passport</option>
              <option value="Certificate">Professional Certificate</option>
            </select>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => documentInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                documentInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragActive(true);
            }}
            onDragEnter={(e) => {
              e.preventDefault();
              setIsDragActive(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDragActive(false);
            }}
            onDrop={handleDocumentDrop}
            aria-label="Upload a PDF document"
            className={`border-2 border-dashed rounded-xl p-5 text-center transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${isDragActive ? 'border-indigo-500 bg-indigo-50/60' : 'border-slate-200 bg-slate-50/50 hover:border-indigo-400 hover:bg-indigo-50/40'}`}
          >
            {selectedDocumentFile ? (
              <div className="flex items-center justify-center gap-3 text-left">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-600">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-slate-800">Selected PDF</p>
                  <p className="text-[11px] text-slate-500 truncate">{selectedDocumentFile.name}</p>
                  <p className="text-[10px] text-slate-400">{formatFileSize(selectedDocumentFile.size)} • PDF</p>
                </div>
              </div>
            ) : (
              <>
                <UploadCloud className="w-8 h-8 text-indigo-500 mx-auto mb-2" />
                <span className="font-semibold text-slate-700 block">Click or Drag PDF Document</span>
                <span className="text-[11px] text-slate-400 mt-1 block">Maximum upload file size 10MB</span>
              </>
            )}
            {documentUploadError && (
              <p role="alert" className="mt-2 text-[11px] text-rose-600 font-medium">{documentUploadError}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowUploadModal(false);
                setSelectedDocumentFile(null);
                setDocumentUploadError(null);
                if (documentInputRef.current) {
                  documentInputRef.current.value = '';
                }
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedDocumentFile || !!documentUploadError}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold shadow-xs cursor-pointer"
            >
              Save Document
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
