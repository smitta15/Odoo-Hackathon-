import React, { useState, useEffect } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  CalendarRange,
  IndianRupee,
  TrendingUp,
  Clock,
  Plus,
  CheckCircle,
  XCircle,
  Sparkles,
  ArrowRight,
  AlertCircle,
  Building2,
  PieChart as PieChartIcon,
  RotateCcw
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { DashboardStats, LeaveRequest, AttendanceRecord, User } from '../types';
import { api } from '../services/api';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [weeklyAttendance, setWeeklyAttendance] = useState<any[]>([]);
  const [deptDistribution, setDeptDistribution] = useState<any[]>([]);
  const [leaveDistribution, setLeaveDistribution] = useState<any[]>([]);
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Approval Modal State
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [approvalAction, setApprovalAction] = useState<'approve' | 'reject' | null>(null);
  const [adminComment, setAdminComment] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Add Employee Modal
  const [showAddEmpModal, setShowAddEmpModal] = useState(false);
  const [newEmpData, setNewEmpData] = useState({
    name: '',
    email: '',
    password: '',
    department: 'Engineering',
    designation: 'Software Engineer',
    basicSalary: 75000,
    role: 'employee'
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getAnalyticsSummary();
      setStats(res.stats);
      setWeeklyAttendance(res.weeklyAttendance);
      setDeptDistribution(res.departmentDistribution);
      setLeaveDistribution(res.leaveDistribution);
      setPendingLeaves(res.recentLeaves.filter(l => l.status === 'Pending'));
      setTodayAttendance(res.recentAttendance);
    } catch (err) {
      console.error('Failed to load admin summary:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenApprovalModal = (leave: LeaveRequest, action: 'approve' | 'reject') => {
    setSelectedLeave(leave);
    setApprovalAction(action);
    setAdminComment(action === 'approve' ? 'Approved by HR Operations.' : 'Declined due to ongoing project release sprint.');
  };

  const handleConfirmApproval = async () => {
    if (!selectedLeave || !approvalAction) return;
    setSubmittingAction(true);
    try {
      if (approvalAction === 'approve') {
        await api.approveLeave(selectedLeave.id, adminComment);
        setToastMsg(`Leave approved for ${selectedLeave.employeeName}. Notification dispatched.`);
      } else {
        await api.rejectLeave(selectedLeave.id, adminComment);
        setToastMsg(`Leave rejected for ${selectedLeave.employeeName}. Notification dispatched.`);
      }
      setSelectedLeave(null);
      setApprovalAction(null);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Action failed');
    } finally {
      setSubmittingAction(false);
      setTimeout(() => setToastMsg(null), 4000);
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createEmployee(newEmpData);
      sessionStorage.setItem('dayflow_pending_login', JSON.stringify({
        email: newEmpData.email,
        password: newEmpData.password || (newEmpData.role === 'admin' ? 'admin123' : 'employee123')
      }));
      setShowAddEmpModal(false);
      logout();
    } catch (err: any) {
      alert(err.message || 'Failed to create account');
    }
  };

  const handleResetData = async () => {
    if (!window.confirm('Reset all demo data to default clean state?')) return;
    try {
      await api.resetData();
      setToastMsg('System reset to default seed data.');
      loadData();
    } catch (err: any) {
      alert(err.message || 'Reset failed');
    }
  };

  const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 text-xs animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Admin Executive Header */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-semibold mb-2">
            <Users className="w-3.5 h-3.5" /> HR Operations Management
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Executive HR Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Live overview of workforce attendance, leave approvals, payroll distribution, and headcount analytics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="btn-admin-add-employee"
            onClick={() => setShowAddEmpModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Employee
          </button>
          <button
            id="btn-admin-leave-approvals"
            onClick={() => onNavigate('leaves')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs border border-slate-700 transition-colors cursor-pointer"
          >
            <CalendarRange className="w-4 h-4 text-amber-400" />
            Leave Queue ({stats?.pendingLeaves || 0})
          </button>
          <button
            id="btn-admin-reset-demo"
            onClick={handleResetData}
            title="Reset system back to original clean demo seeds"
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Primary Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard
          id="stat-total-employees"
          title="Total Workforce"
          value={stats?.totalEmployees || 0}
          subtitle="Registered staff"
          icon={Users}
          color="indigo"
          onClick={() => onNavigate('employees')}
        />

        <StatCard
          id="stat-present-today"
          title="Present Today"
          value={stats?.presentToday || 0}
          subtitle="Active on shift"
          icon={UserCheck}
          color="emerald"
          onClick={() => onNavigate('attendance')}
        />

        <StatCard
          id="stat-late-today"
          title="Late Check-ins"
          value={stats?.lateToday || 0}
          subtitle="Past 09:30 AM"
          icon={Clock}
          color="amber"
          onClick={() => onNavigate('attendance')}
        />

        <StatCard
          id="stat-absent-today"
          title="Absent Today"
          value={stats?.absentToday || 0}
          subtitle="Unlogged shift"
          icon={UserX}
          color="rose"
          onClick={() => onNavigate('attendance')}
        />

        <StatCard
          id="stat-pending-leaves"
          title="Pending Leaves"
          value={stats?.pendingLeaves || 0}
          subtitle="Awaiting decision"
          icon={CalendarRange}
          color="amber"
          onClick={() => onNavigate('leaves')}
        />

        <StatCard
          id="stat-total-payroll"
          title="Monthly Payroll"
          value={`₹${Number(stats?.totalPayroll || 0).toLocaleString('en-IN')}`}
          subtitle="Disbursed net"
          icon={IndianRupee}
          color="slate"
          onClick={() => onNavigate('payroll')}
        />
      </div>

      {/* Urgent Leave Approval Queue */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Pending Leave Approval Requests</h3>
              <p className="text-xs text-slate-400">Review time-off submissions and provide official supervisor comments</p>
            </div>
          </div>
          <button
            id="btn-view-all-leaves-admin"
            onClick={() => onNavigate('leaves')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
          >
            Manage all in Leave Portal <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {pendingLeaves.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              🎉 No pending leave requests! All employee requests are reviewed.
            </div>
          ) : (
            pendingLeaves.map((leave) => (
              <div key={leave.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{leave.employeeName}</span>
                    <span className="font-mono text-slate-400">{leave.employeeId}</span>
                    <span className="text-indigo-600 font-medium">• {leave.department}</span>
                    <StatusBadge status={leave.leaveType} size="sm" />
                  </div>
                  <p className="text-slate-600">
                    <span className="font-medium">Dates:</span> {leave.startDate} to {leave.endDate} ({leave.numberOfDays} day{leave.numberOfDays > 1 ? 's' : ''})
                  </p>
                  <p className="text-slate-500 italic">"{leave.remarks}"</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    id={`btn-approve-${leave.id}`}
                    onClick={() => handleOpenApprovalModal(leave, 'approve')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition-colors cursor-pointer"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    id={`btn-reject-${leave.id}`}
                    onClick={() => handleOpenApprovalModal(leave, 'reject')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-medium text-xs transition-colors cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Decline
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Trends Bar Chart */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">7-Day Attendance Breakdown</h3>
              <p className="text-xs text-slate-400">Present vs Late vs On Leave metrics</p>
            </div>
            <span className="text-xs font-mono text-slate-400">Daily Headcount</span>
          </div>

          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyAttendance}>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="present" name="Present On-Time" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="late" name="Late Check-in" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="onLeave" name="Approved Leave" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Distribution Chart */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Department Workforce Distribution</h3>
              <p className="text-xs text-slate-400">Headcount allocation by business unit</p>
            </div>
            <PieChartIcon className="w-4 h-4 text-slate-400" />
          </div>

          <div className="h-64 mt-4 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deptDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="name"
                >
                  {deptDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Today's Live Attendance Feed */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Today's Check-In Activity Stream</h3>
            <p className="text-xs text-slate-400">Live employee check-ins and active shift statuses</p>
          </div>
          <button
            id="btn-view-all-attendance"
            onClick={() => onNavigate('attendance')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
          >
            View Full Attendance Log <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                <th className="pb-2.5">Employee</th>
                <th className="pb-2.5">Department</th>
                <th className="pb-2.5">Check-In</th>
                <th className="pb-2.5">Check-Out</th>
                <th className="pb-2.5">Status</th>
                <th className="pb-2.5">Workspace Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {todayAttendance.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No attendance records for today yet.
                  </td>
                </tr>
              ) : (
                todayAttendance.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 font-semibold text-slate-900">
                      {rec.employeeName}
                      <span className="font-mono text-slate-400 font-normal block text-[10px]">
                        {rec.employeeId}
                      </span>
                    </td>
                    <td className="py-3 text-slate-600">{rec.department}</td>
                    <td className="py-3 font-mono font-medium text-slate-800">{rec.checkIn}</td>
                    <td className="py-3 font-mono text-slate-500">{rec.checkOut || 'Active'}</td>
                    <td className="py-3">
                      <StatusBadge status={rec.status} size="sm" />
                    </td>
                    <td className="py-3 text-slate-500 italic max-w-xs truncate">
                      {rec.notes || 'Standard shift'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Approval / Rejection Comment Modal */}
      <Modal
        isOpen={!!selectedLeave}
        onClose={() => {
          setSelectedLeave(null);
          setApprovalAction(null);
        }}
        title={approvalAction === 'approve' ? 'Approve Leave Request' : 'Decline Leave Request'}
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
              <span className="text-slate-400">Duration:</span>
              <span className="font-medium text-slate-800">
                {selectedLeave?.startDate} to {selectedLeave?.endDate} ({selectedLeave?.numberOfDays} day{selectedLeave?.numberOfDays! > 1 ? 's' : ''})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Reason:</span>
              <span className="font-medium text-slate-700 italic">"{selectedLeave?.remarks}"</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              HR Supervisor Comment / Remarks
            </label>
            <textarea
              id="input-leave-admin-comment"
              rows={3}
              value={adminComment}
              onChange={(e) => setAdminComment(e.target.value)}
              placeholder="Provide context for employee notification..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              id="btn-cancel-approval"
              onClick={() => {
                setSelectedLeave(null);
                setApprovalAction(null);
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="btn-confirm-approval-action"
              onClick={handleConfirmApproval}
              disabled={submittingAction}
              className={`px-4 py-2 rounded-xl text-white font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50 ${
                approvalAction === 'approve'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {submittingAction
                ? 'Processing...'
                : approvalAction === 'approve'
                ? 'Confirm Approval'
                : 'Confirm Decline'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Account Modal */}
      <Modal
        isOpen={showAddEmpModal}
        onClose={() => setShowAddEmpModal(false)}
        title={newEmpData.role === 'admin' ? 'Add New Admin' : 'Add New Employee'}
        subtitle={`Register ${newEmpData.role === 'admin' ? 'admin' : 'employee'} profile and automatically configure salary structure`}
        maxWidth="lg"
      >
        <form onSubmit={handleCreateEmployee} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
              <input
                id="input-newemp-name"
                type="text"
                required
                value={newEmpData.name}
                onChange={(e) => setNewEmpData({ ...newEmpData, name: e.target.value })}
                placeholder="e.g. David Kim"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Work Email *</label>
              <input
                id="input-newemp-email"
                type="email"
                required
                value={newEmpData.email}
                onChange={(e) => setNewEmpData({ ...newEmpData, email: e.target.value })}
                placeholder="david.kim@dayflow.com"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Department</label>
              <select
                id="select-newemp-dept"
                value={newEmpData.department}
                onChange={(e) => setNewEmpData({ ...newEmpData, department: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="Engineering">Engineering</option>
                <option value="Product & Design">Product & Design</option>
                <option value="Infrastructure & DevOps">Infrastructure & DevOps</option>
                <option value="Marketing & Growth">Marketing & Growth</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Finance & Operations">Finance & Operations</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Job Designation</label>
              <input
                id="input-newemp-designation"
                type="text"
                value={newEmpData.designation}
                onChange={(e) => setNewEmpData({ ...newEmpData, designation: e.target.value })}
                placeholder="e.g. Senior Software Engineer"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Basic Monthly Salary (₹ INR)</label>
              <input
                id="input-newemp-salary"
                type="number"
                value={newEmpData.basicSalary}
                onChange={(e) => setNewEmpData({ ...newEmpData, basicSalary: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">System Role</label>
              <select
                id="select-newemp-role"
                value={newEmpData.role}
                onChange={(e) => setNewEmpData({ ...newEmpData, role: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="employee">Standard Employee</option>
                <option value="admin">HR / Admin Officer</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3">
            <button
              type="button"
              id="btn-cancel-add-emp"
              onClick={() => setShowAddEmpModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-submit-add-emp"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs cursor-pointer"
            >
              {newEmpData.role === 'admin' ? 'Add Admin' : 'Add Employee'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
