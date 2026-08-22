import React, { useState, useEffect } from 'react';
import {
  CalendarRange,
  Plus,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  AlertCircle,
  Sparkles,
  Filter,
  CheckCheck,
  Ban,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LeaveRequest } from '../types';
import { api } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { StatCard } from '../components/StatCard';
import { Modal } from '../components/Modal';

export const LeavePage: React.FC = () => {
  const { user, isAdmin, updateCurrentUser } = useAuth();
  const [allLeaves, setAllLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const normalizeLeaveStatus = (value?: string) => value?.trim().toLowerCase();

  // Apply Leave Modal
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'Paid' as any,
    startDate: '',
    endDate: '',
    remarks: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // Cancel Leave Modal State (Employee)
  const [leaveToCancel, setLeaveToCancel] = useState<LeaveRequest | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Admin Decision Modal
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [decisionAction, setDecisionAction] = useState<'approve' | 'reject' | null>(null);
  const [adminComment, setAdminComment] = useState('');
  const [processingDecision, setProcessingDecision] = useState(false);

  const loadLeaves = async () => {
    try {
      setLoading(true);
      if (isAdmin) {
        const res = await api.getAllLeaves();
        const nextLeaves = res.leaves || [];
        setAllLeaves(nextLeaves);
      } else {
        const res = await api.getMyLeaves();
        const nextLeaves = res.leaves || [];
        setAllLeaves(nextLeaves);
        if (res.leaveBalances && user) {
          updateCurrentUser({ ...user, leaveBalances: res.leaveBalances });
        }
      }
    } catch (err) {
      console.error('Failed to load leaves:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, [isAdmin, statusFilter]);

  // Calculate days between start & end dates
  const calculateDays = () => {
    if (!leaveForm.startDate || !leaveForm.endDate) return 1;
    const start = new Date(leaveForm.startDate);
    const end = new Date(leaveForm.endDate);
    const diffTime = end.getTime() - start.getTime();
    if (diffTime < 0) return 0;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const days = calculateDays();
    if (days <= 0) {
      alert('End date must be on or after Start date.');
      return;
    }

    setSubmitting(true);
    try {
      await api.applyLeave({
        leaveType: leaveForm.leaveType,
        startDate: leaveForm.startDate,
        endDate: leaveForm.endDate,
        remarks: leaveForm.remarks
      });
      setShowApplyModal(false);
      setLeaveForm({ leaveType: 'Paid', startDate: '', endDate: '', remarks: '' });
      setToastMsg('Leave application submitted for supervisor approval.');
      loadLeaves();
    } catch (err: any) {
      alert(err.message || 'Failed to submit leave request');
    } finally {
      setSubmitting(false);
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const handleOpenCancelModal = (leave: LeaveRequest) => {
    setLeaveToCancel(leave);
    setCancelReason('');
  };

  const handleConfirmCancelLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveToCancel) return;

    setCancelling(true);
    try {
      const res = await api.cancelLeave(leaveToCancel.id, cancelReason.trim());
      if (res.leaveBalances && user) {
        updateCurrentUser({ ...user, leaveBalances: res.leaveBalances });
      }
      setToastMsg(res.message || 'Leave application cancelled successfully.');
      setLeaveToCancel(null);
      setCancelReason('');
      loadLeaves();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel leave application');
    } finally {
      setCancelling(false);
      setTimeout(() => setToastMsg(null), 4000);
    }
  };

  const handleOpenDecision = (leave: LeaveRequest, action: 'approve' | 'reject') => {
    setSelectedLeave(leave);
    setDecisionAction(action);
    setAdminComment(
      action === 'approve'
        ? 'Approved by HR Operations team.'
        : 'Unfortunately cannot approve due to critical milestone deliverables.'
    );
  };

  const handleConfirmDecision = async () => {
    if (!selectedLeave || !decisionAction) return;
    setProcessingDecision(true);
    try {
      if (decisionAction === 'approve') {
        await api.approveLeave(selectedLeave.id, adminComment);
        setToastMsg(`Leave approved for ${selectedLeave.employeeName}.`);
      } else {
        await api.rejectLeave(selectedLeave.id, adminComment);
        setToastMsg(`Leave declined for ${selectedLeave.employeeName}.`);
      }
      setSelectedLeave(null);
      setDecisionAction(null);
      loadLeaves();
    } catch (err: any) {
      alert(err.message || 'Failed to record decision');
    } finally {
      setProcessingDecision(false);
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const allCount = allLeaves.length;
  const pendingCount = allLeaves.filter((l) => l.status === 'Pending').length;
  const approvedCount = allLeaves.filter((l) => l.status === 'Approved').length;
  const cancelledCount = allLeaves.filter((l) => l.status === 'Cancelled').length;
  const rejectedCount = allLeaves.filter((l) => l.status === 'Rejected').length;
  const statusCounts: Record<string, number> = {
    All: allCount,
    Pending: pendingCount,
    Approved: approvedCount,
    Cancelled: cancelledCount,
    Rejected: rejectedCount
  };

  const displayedLeaves =
    statusFilter === 'All'
      ? allLeaves
      : allLeaves.filter((leave) => normalizeLeaveStatus(leave.status) === normalizeLeaveStatus(statusFilter));

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 text-xs animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {isAdmin ? 'Leave & Time-Off Approvals' : 'Time Off & Leave Requests'}
          </h1>
          <p className="text-xs text-slate-500">
            {isAdmin
              ? 'Review and decide on employee time-off requests with real-time balance calculations'
              : 'Submit time-off applications, check available balances, and manage or cancel existing requests'}
          </p>
        </div>

        {!isAdmin && (
          <button
            id="btn-open-apply-leave-modal"
            onClick={() => setShowApplyModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Apply for Leave
          </button>
        )}
      </div>

      {/* Leave Balances Grid (For Employee) */}
      {!isAdmin && user?.leaveBalances && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            id="stat-paid-leave"
            title="Paid Time Off (PTO)"
            value={`${user.leaveBalances.paid} Days`}
            subtitle="Annual allocation"
            icon={CalendarRange}
            color="indigo"
          />
          <StatCard
            id="stat-sick-leave"
            title="Sick / Medical Leave"
            value={`${user.leaveBalances.sick} Days`}
            subtitle="Available health days"
            icon={Clock}
            color="emerald"
          />
          <StatCard
            id="stat-casual-leave"
            title="Casual / Personal Leave"
            value={`${user.leaveBalances.casual} Days`}
            subtitle="Short notice allowance"
            icon={Calendar}
            color="sky"
          />
        </div>
      )}

      {/* Admin Quick Stat Banner */}
      {isAdmin && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            id="stat-admin-pending-leaves"
            title="Pending Requests"
            value={pendingCount}
            subtitle="Requires immediate review"
            icon={Clock}
            color="amber"
          />
          <StatCard
            id="stat-admin-approved-leaves"
            title="Approved Leaves (Mo)"
            value={approvedCount}
            subtitle="Processed time-offs"
            icon={CheckCircle}
            color="emerald"
          />
          <StatCard
            id="stat-admin-total-leaves"
            title="Total Applications"
            value={allCount}
            subtitle="All logged records"
            icon={FileText}
            color="slate"
          />
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-2 shadow-xs flex items-center gap-1 overflow-x-auto">
        {['All', 'Pending', 'Approved', 'Cancelled', 'Rejected'].map((st) => (
          <button
            key={st}
            id={`tab-leave-status-${st.toLowerCase()}`}
            onClick={() => setStatusFilter(st)}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              statusFilter === st
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {st} ({statusCounts[st] ?? 0})
          </button>
        ))}
      </div>

      {/* Leaves Records Table / Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">
              {isAdmin ? 'Staff Leave Requests Queue' : 'My Leave Application History'}
            </h3>
            <p className="text-xs text-slate-400">Complete audit trail of all requested dates and supervisor notes</p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {displayedLeaves.length} applications
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                {isAdmin && <th className="px-5 py-3">Employee</th>}
                <th className="px-5 py-3">Leave Type</th>
                <th className="px-5 py-3">Requested Dates</th>
                <th className="px-5 py-3">Days</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Reason / Remarks</th>
                <th className="px-5 py-3">HR Notes</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Loading leave applications...
                  </td>
                </tr>
              ) : displayedLeaves.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No leave requests found for this filter.
                  </td>
                </tr>
              ) : (
                displayedLeaves.map((l) => {
                  const canCancel = !isAdmin && (l.status === 'Pending' || l.status === 'Approved');

                  return (
                    <tr key={l.id} className="hover:bg-slate-50/60 transition-colors">
                      {isAdmin && (
                        <td className="px-5 py-3.5 font-semibold text-slate-900">
                          {l.employeeName}
                          <span className="font-mono text-slate-400 block text-[10px] font-normal">
                            {l.employeeId} • {l.department}
                          </span>
                        </td>
                      )}
                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-slate-800">{l.leaveType}</span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-slate-700">
                        {l.startDate} <span className="text-slate-400">to</span> {l.endDate}
                      </td>
                      <td className="px-5 py-3.5 font-mono font-bold text-slate-900">
                        {l.numberOfDays} {l.numberOfDays === 1 ? 'day' : 'days'}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={l.status} size="sm" />
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 max-w-xs truncate italic">
                        "{l.remarks}"
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 max-w-xs truncate">
                        {l.adminComment ? (
                          <span className="text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md text-[11px]">
                            {l.adminComment}
                          </span>
                        ) : l.status === 'Cancelled' ? (
                          <span className="text-slate-400 text-[10px] italic">Cancelled</span>
                        ) : (
                          <span className="text-slate-400 text-[10px]">Awaiting feedback</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {isAdmin ? (
                          l.status === 'Pending' ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                id={`btn-table-approve-${l.id}`}
                                onClick={() => handleOpenDecision(l, 'approve')}
                                className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                                title="Approve"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                              <button
                                id={`btn-table-reject-${l.id}`}
                                onClick={() => handleOpenDecision(l, 'reject')}
                                className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                                title="Decline"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-mono">
                              {l.status}
                            </span>
                          )
                        ) : (
                          canCancel ? (
                            <button
                              id={`btn-cancel-leave-${l.id}`}
                              onClick={() => handleOpenCancelModal(l)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold transition-colors cursor-pointer"
                              title="Cancel this leave request"
                            >
                              <Ban className="w-3 h-3" />
                              Cancel Leave
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-mono">
                              {l.status}
                            </span>
                          )
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cancel Leave Confirmation Modal (Employee) */}
      <Modal
        isOpen={!!leaveToCancel}
        onClose={() => {
          setLeaveToCancel(null);
          setCancelReason('');
        }}
        title="Cancel Leave Application"
        subtitle="Are you sure you want to cancel this time-off request?"
        maxWidth="md"
      >
        {leaveToCancel && (
          <form onSubmit={handleConfirmCancelLeave} className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Leave Category:</span>
                <span className="font-bold text-slate-900">{leaveToCancel.leaveType}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Scheduled Dates:</span>
                <span className="font-medium font-mono text-slate-900">
                  {leaveToCancel.startDate} to {leaveToCancel.endDate} ({leaveToCancel.numberOfDays} day{leaveToCancel.numberOfDays > 1 ? 's' : ''})
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Current Status:</span>
                <StatusBadge status={leaveToCancel.status} size="sm" />
              </div>
              <div className="pt-2 border-t border-slate-200/60 flex justify-between items-start">
                <span className="text-slate-500">Original Reason:</span>
                <span className="font-medium text-slate-700 italic max-w-xs text-right">
                  "{leaveToCancel.remarks}"
                </span>
              </div>
            </div>

            {leaveToCancel.status === 'Approved' && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Leave Balance Restored:</span>
                  <span>
                    Cancelling this approved request will automatically refund {leaveToCancel.numberOfDays} day(s) back to your {leaveToCancel.leaveType} balance.
                  </span>
                </div>
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Reason for Cancellation (Optional)
              </label>
              <textarea
                id="input-cancel-leave-reason"
                rows={2}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Schedule changed, project priorities updated, or vacation postponed..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                id="btn-cancel-modal-dismiss"
                onClick={() => {
                  setLeaveToCancel(null);
                  setCancelReason('');
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
              >
                Keep Leave
              </button>
              <button
                type="submit"
                id="btn-confirm-cancel-leave"
                disabled={cancelling}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-xs cursor-pointer disabled:opacity-50"
              >
                <Ban className="w-3.5 h-3.5" />
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Apply Leave Modal */}
      <Modal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        title="Apply for Time Off"
        subtitle="Submit your leave application for manager approval"
        maxWidth="md"
      >
        <form onSubmit={handleApplyLeave} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Leave Category *</label>
            <select
              id="select-apply-leave-type"
              value={leaveForm.leaveType}
              onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value as any })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
            >
              <option value="Paid">Paid Time Off (PTO) - Available: {user?.leaveBalances?.paid || 0}d</option>
              <option value="Sick">Sick Leave - Available: {user?.leaveBalances?.sick || 0}d</option>
              <option value="Casual">Casual / Personal - Available: {user?.leaveBalances?.casual || 0}d</option>
              <option value="Maternity/Paternity">Maternity / Paternity Leave</option>
              <option value="Unpaid">Unpaid Leave</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Start Date *</label>
              <input
                id="input-apply-start-date"
                type="date"
                required
                value={leaveForm.startDate}
                onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">End Date *</label>
              <input
                id="input-apply-end-date"
                type="date"
                required
                value={leaveForm.endDate}
                onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          {leaveForm.startDate && leaveForm.endDate && (
            <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-between text-indigo-900">
              <span className="font-medium">Calculated Leave Duration:</span>
              <span className="font-bold font-mono text-sm">{calculateDays()} Day(s)</span>
            </div>
          )}

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Reason / Purpose of Leave *</label>
            <textarea
              id="input-apply-remarks"
              rows={3}
              required
              value={leaveForm.remarks}
              onChange={(e) => setLeaveForm({ ...leaveForm, remarks: e.target.value })}
              placeholder="e.g. Attending annual family reunion / medical appointment..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowApplyModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Leave Request'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Admin Decision Modal */}
      <Modal
        isOpen={!!selectedLeave}
        onClose={() => {
          setSelectedLeave(null);
          setDecisionAction(null);
        }}
        title={decisionAction === 'approve' ? 'Approve Leave Request' : 'Decline Leave Request'}
        subtitle={`Action for ${selectedLeave?.employeeName} (${selectedLeave?.employeeId})`}
        maxWidth="md"
      >
        <div className="space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Leave Type:</span>
              <span className="font-bold text-slate-800">{selectedLeave?.leaveType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Dates:</span>
              <span className="font-medium text-slate-800">
                {selectedLeave?.startDate} to {selectedLeave?.endDate} ({selectedLeave?.numberOfDays} days)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Employee Reason:</span>
              <span className="font-medium text-slate-700 italic">"{selectedLeave?.remarks}"</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              HR Supervisor Feedback / Note
            </label>
            <textarea
              id="input-leave-decision-comment"
              rows={3}
              value={adminComment}
              onChange={(e) => setAdminComment(e.target.value)}
              placeholder="Context note for employee notification..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              id="btn-cancel-leave-decision"
              onClick={() => {
                setSelectedLeave(null);
                setDecisionAction(null);
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="btn-confirm-leave-decision"
              onClick={handleConfirmDecision}
              disabled={processingDecision}
              className={`px-4 py-2 rounded-xl text-white font-semibold shadow-xs cursor-pointer ${
                decisionAction === 'approve'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {processingDecision
                ? 'Processing...'
                : decisionAction === 'approve'
                ? 'Approve Leave'
                : 'Decline Leave'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
