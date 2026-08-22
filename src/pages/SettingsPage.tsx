import React, { useState } from 'react';
import {
  Settings,
  Building2,
  Clock,
  Shield,
  RotateCcw,
  CheckCircle2,
  Save,
  AlertTriangle,
  Globe,
  Mail,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const SettingsPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [companySettings, setCompanySettings] = useState({
    companyName: 'Dayflow Technologies Pvt. Ltd.',
    tagline: 'Every workday, perfectly aligned.',
    workEmail: 'hr@dayflow.in',
    hqAddress: 'Block 2A, Embassy TechVillage, Outer Ring Road, Bengaluru, Karnataka 560103',
    currency: 'INR (₹)',
    workWeek: 'Monday - Friday',
    shiftStart: '09:30 AM',
    shiftEnd: '06:00 PM',
    lateGraceMinutes: '30',
    defaultAnnualLeaves: '20',
    defaultSickLeaves: '10',
    defaultCasualLeaves: '5'
  });

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setToastMsg('System configurations and policy rules updated successfully.');
      setTimeout(() => setToastMsg(null), 3500);
    }, 600);
  };

  const handleResetData = async () => {
    if (!window.confirm('Are you sure you want to reset all data back to the clean initial demo seed state?')) {
      return;
    }

    try {
      await api.resetData();
      setToastMsg('All database records successfully reset to default demo dataset.');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      alert(err.message || 'Failed to reset system data');
    }
  };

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
          <h1 className="text-xl font-bold text-slate-900">System & HR Settings</h1>
          <p className="text-xs text-slate-500">
            Configure company organization profile, shift hours, leave rules, and demo resets
          </p>
        </div>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Company Profile Settings */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-900 font-bold text-sm">
            <Building2 className="w-4 h-4 text-indigo-600" />
            Company Identity & Location
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Company Legal Name</label>
              <input
                type="text"
                value={companySettings.companyName}
                onChange={(e) => setCompanySettings({ ...companySettings, companyName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Company Slogan / Tagline</label>
              <input
                type="text"
                value={companySettings.tagline}
                onChange={(e) => setCompanySettings({ ...companySettings, tagline: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Official HR Contact Email</label>
              <input
                type="email"
                value={companySettings.workEmail}
                onChange={(e) => setCompanySettings({ ...companySettings, workEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Primary Currency</label>
              <input
                type="text"
                value={companySettings.currency}
                onChange={(e) => setCompanySettings({ ...companySettings, currency: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-semibold text-slate-700 mb-1">HQ Physical Address</label>
            <input
              type="text"
              value={companySettings.hqAddress}
              onChange={(e) => setCompanySettings({ ...companySettings, hqAddress: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>
        </div>

        {/* Work Shift & Policy Rules */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-900 font-bold text-sm">
            <Clock className="w-4 h-4 text-indigo-600" />
            Shift Hours & Attendance Policies
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Work Shift Start</label>
              <input
                type="text"
                value={companySettings.shiftStart}
                onChange={(e) => setCompanySettings({ ...companySettings, shiftStart: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Work Shift End</label>
              <input
                type="text"
                value={companySettings.shiftEnd}
                onChange={(e) => setCompanySettings({ ...companySettings, shiftEnd: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Late Grace Window (Minutes)</label>
              <input
                type="number"
                value={companySettings.lateGraceMinutes}
                onChange={(e) => setCompanySettings({ ...companySettings, lateGraceMinutes: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Paid Leave (Days/Yr)</label>
              <input
                type="number"
                value={companySettings.defaultAnnualLeaves}
                onChange={(e) => setCompanySettings({ ...companySettings, defaultAnnualLeaves: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Sick Leave (Days/Yr)</label>
              <input
                type="number"
                value={companySettings.defaultSickLeaves}
                onChange={(e) => setCompanySettings({ ...companySettings, defaultSickLeaves: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Casual Leave (Days/Yr)</label>
              <input
                type="number"
                value={companySettings.defaultCasualLeaves}
                onChange={(e) => setCompanySettings({ ...companySettings, defaultCasualLeaves: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Action Button */}
        {isAdmin && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Configuration Changes'}
            </button>
          </div>
        )}
      </form>

      {/* Reset Danger Zone */}
      {isAdmin && (
        <div className="bg-rose-50/70 rounded-2xl border border-rose-200 p-6 space-y-3">
          <div className="flex items-center gap-2 text-rose-900 font-bold text-sm">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            Clear & Reset Database
          </div>
          <p className="text-xs text-rose-700 leading-relaxed max-w-2xl">
            Reset all employee profiles, attendance logs, leave requests, payroll history, and notifications to a fresh, clean administrative state.
          </p>

          <div className="pt-2">
            <button
              id="btn-reset-database"
              type="button"
              onClick={handleResetData}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Database to Clean State
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
