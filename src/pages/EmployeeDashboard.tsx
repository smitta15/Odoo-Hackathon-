import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  IndianRupee,
  CalendarCheck,
  CalendarRange,
  ArrowUpRight,
  Sparkles,
  FileText,
  AlertCircle,
  ChevronRight,
  TrendingUp,
  UserCheck,
  Ban
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AttendanceRecord, LeaveRequest, PayrollRecord } from '../types';
import { api } from '../services/api';
import { StatCard } from '../components/StatCard';
import { CheckInOutWidget } from '../components/CheckInOutWidget';
import { StatusBadge } from '../components/StatusBadge';
import { PayslipModal } from '../components/PayslipModal';

interface EmployeeDashboardProps {
  onNavigate: (page: string) => void;
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ onNavigate }) => {
  const { user, updateCurrentUser } = useAuth();
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [attendanceSummary, setAttendanceSummary] = useState<any>(null);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [payroll, setPayroll] = useState<PayrollRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPayslip, setShowPayslip] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [attData, leaveData, payrollData] = await Promise.all([
        api.getMyAttendance(),
        api.getMyLeaves(),
        api.getMyPayroll().catch(() => ({ payroll: null }))
      ]);

      setTodayRecord(attData.todayRecord);
      setAttendanceSummary(attData.summary);
      setLeaves(leaveData.leaves || []);
      setPayroll(payrollData.payroll || null);
      if (leaveData.leaveBalances && user) {
        updateCurrentUser({ ...user, leaveBalances: leaveData.leaveBalances });
      }
    } catch (err) {
      console.error('Failed to load employee dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleQuickCancelLeave = async (leave: LeaveRequest) => {
    const isApproved = leave.status === 'Approved';
    const confirmText = isApproved
      ? `Cancel your approved ${leave.leaveType} leave (${leave.startDate} to ${leave.endDate})? This will restore ${leave.numberOfDays} day(s) back to your balance.`
      : `Cancel your pending ${leave.leaveType} leave request (${leave.startDate} to ${leave.endDate})?`;

    if (!window.confirm(confirmText)) return;

    try {
      const res = await api.cancelLeave(leave.id, 'Cancelled from employee dashboard');
      setActionMsg(res.message || 'Leave cancelled successfully.');
      if (res.leaveBalances && user) {
        updateCurrentUser({ ...user, leaveBalances: res.leaveBalances });
      }
      loadDashboardData();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel leave');
    } finally {
      setTimeout(() => setActionMsg(null), 3500);
    }
  };

  const pendingLeavesCount = leaves.filter(l => l.status === 'Pending').length;
  const totalLeaveBalance = user?.leaveBalances 
    ? (user.leaveBalances.paid + user.leaveBalances.sick + user.leaveBalances.casual)
    : 25;

  const upcomingHolidays = [
    { name: 'Independence Day', date: 'Aug 15, 2026', type: 'National Holiday' },
    { name: 'Ganesh Chaturthi', date: 'Sep 14, 2026', type: 'Public Holiday' },
    { name: 'Mahatma Gandhi Jayanti', date: 'Oct 02, 2026', type: 'National Holiday' },
    { name: 'Diwali (Deepavali)', date: 'Nov 08, 2026', type: 'Public Holiday' }
  ];

  return (
    <div className="space-y-6">
      {actionMsg && (
        <div className="fixed top-16 right-6 z-50 p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 text-xs animate-in fade-in">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Employee Portal
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {user?.name.split(' ')[0]}! 👋
          </h1>
          <p className="text-xs text-indigo-200 mt-1 max-w-xl">
            {user?.designation} • {user?.department} • ID: <span className="font-mono text-white">{user?.employeeId}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="btn-dash-apply-leave"
            onClick={() => onNavigate('leaves')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-indigo-900 font-semibold text-xs hover:bg-indigo-50 transition-colors shadow-xs cursor-pointer"
          >
            <CalendarRange className="w-4 h-4 text-indigo-600" />
            Apply for Leave
          </button>
          <button
            id="btn-dash-view-payslip"
            onClick={() => setShowPayslip(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-700/80 hover:bg-indigo-700 text-white font-medium text-xs border border-indigo-500/40 transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            View Payslip
          </button>
        </div>
      </div>

      {/* Check In / Out Station */}
      <CheckInOutWidget
        todayRecord={todayRecord}
        onAttendanceChange={loadDashboardData}
      />

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          id="stat-today-status"
          title="Today's Status"
          value={todayRecord ? todayRecord.status : 'Not Clocked In'}
          subtitle={todayRecord?.checkIn ? `In at ${todayRecord.checkIn}` : 'Action required'}
          icon={UserCheck}
          color={todayRecord ? 'emerald' : 'amber'}
          onClick={() => onNavigate('attendance')}
        />

        <StatCard
          id="stat-leave-balance"
          title="Leave Balance"
          value={`${totalLeaveBalance} Days`}
          subtitle={`Paid: ${user?.leaveBalances?.paid || 0} | Sick: ${user?.leaveBalances?.sick || 0}`}
          icon={CalendarRange}
          color="indigo"
          onClick={() => onNavigate('leaves')}
        />

        <StatCard
          id="stat-monthly-hours"
          title="Logged Hours (Mo)"
          value={`${attendanceSummary?.totalHours || 0} hrs`}
          subtitle={`${attendanceSummary?.presentDays || 0} workdays attended`}
          icon={Clock}
          color="sky"
          onClick={() => onNavigate('attendance')}
        />

        <StatCard
          id="stat-net-salary"
          title="Net Monthly Salary"
          value={payroll ? `₹${payroll.netSalary.toLocaleString('en-IN')}` : '₹—'}
          subtitle={payroll ? `${payroll.payPeriod} • ${payroll.status}` : 'Pending sync'}
          icon={IndianRupee}
          color="slate"
          onClick={() => onNavigate('payroll')}
        />
      </div>

      {/* Main Content 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Leave Requests & Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Leave Requests Overview */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">My Recent Leave Requests</h3>
                <p className="text-xs text-slate-400">Track approvals and cancel or modify pending/approved leaves</p>
              </div>
              <button
                id="btn-view-all-leaves"
                onClick={() => onNavigate('leaves')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                View all ({leaves.length}) <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {leaves.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No leave requests submitted yet. Click "Apply for Leave" above.
                </div>
              ) : (
                leaves.slice(0, 4).map((leave) => {
                  const canCancel = leave.status === 'Pending' || leave.status === 'Approved';

                  return (
                    <div key={leave.id} className="py-3.5 flex items-start justify-between gap-3 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{leave.leaveType}</span>
                          <StatusBadge status={leave.status} size="sm" />
                        </div>
                        <p className="text-slate-500 mt-1">
                          📅 {leave.startDate} to {leave.endDate} ({leave.numberOfDays} day{leave.numberOfDays > 1 ? 's' : ''})
                        </p>
                        <p className="text-slate-400 mt-0.5 italic">"{leave.remarks}"</p>
                        {leave.adminComment && (
                          <div className="mt-1.5 p-2 rounded-lg bg-slate-50 border border-slate-100 text-[11px] text-slate-600">
                            <span className="font-semibold text-slate-700">HR Feedback: </span>
                            {leave.adminComment}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className="text-[10px] text-slate-400">
                          {new Date(leave.createdAt).toLocaleDateString()}
                        </span>
                        {canCancel && (
                          <button
                            id={`btn-dash-cancel-leave-${leave.id}`}
                            onClick={() => handleQuickCancelLeave(leave)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-semibold transition-colors cursor-pointer"
                            title="Cancel this leave request"
                          >
                            <Ban className="w-3 h-3" />
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick Salary Snapshot */}
          {payroll && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Current Paycheck Summary</h3>
                  <p className="text-xs text-slate-400">{payroll.payPeriod} • Direct Bank Transfer</p>
                </div>
                <button
                  id="btn-open-payslip-modal"
                  onClick={() => setShowPayslip(true)}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                >
                  Download Full Slip <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block">Basic Pay</span>
                  <span className="font-semibold font-mono text-slate-900 mt-0.5 block">
                    ₹{payroll.basicSalary.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block">Allowances</span>
                  <span className="font-semibold font-mono text-slate-900 mt-0.5 block">
                    +₹{(payroll.allowances.housing + payroll.allowances.transport + payroll.allowances.medical + payroll.allowances.bonus).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block">Deductions (TDS/PF)</span>
                  <span className="font-semibold font-mono text-rose-600 mt-0.5 block">
                    -₹{(payroll.deductions.tax + payroll.deductions.healthInsurance + payroll.deductions.providentFund + payroll.deductions.other).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100">
                  <span className="text-indigo-700 font-semibold block">Net Salary</span>
                  <span className="font-bold font-mono text-indigo-900 mt-0.5 block text-sm">
                    ₹{payroll.netSalary.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Col: Upcoming Holidays & Profile Quick Card */}
        <div className="space-y-6">
          {/* Quick Profile Summary */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs text-xs">
            <div className="flex items-center gap-3">
              <img
                src={user?.profilePicture}
                alt={user?.name}
                className="w-12 h-12 rounded-xl object-cover ring-2 ring-indigo-100"
                referrerPolicy="no-referrer"
              />
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{user?.name}</h4>
                <p className="text-slate-500 font-mono">{user?.employeeId}</p>
                <p className="text-indigo-600 font-medium">{user?.department}</p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-400">Joining Date:</span>
                <span className="font-medium text-slate-800">{user?.joiningDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Phone:</span>
                <span className="font-medium text-slate-800">{user?.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Emergency:</span>
                <span className="font-medium text-slate-800">{user?.emergencyContact?.name || 'Added'}</span>
              </div>
            </div>

            <button
              id="btn-edit-my-profile"
              onClick={() => onNavigate('profile')}
              className="w-full mt-4 py-2 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold transition-colors cursor-pointer text-center"
            >
              Update Personal Details
            </button>
          </div>

          {/* Upcoming Holidays */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
              <Calendar className="w-4 h-4 text-indigo-600" />
              Upcoming Holidays & Events (India)
            </div>

            <div className="mt-3 space-y-3">
              {upcomingHolidays.map((holiday, idx) => (
                <div key={idx} className="flex items-start justify-between text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <span className="font-semibold text-slate-900 block">{holiday.name}</span>
                    <span className="text-[10px] text-indigo-600 font-medium">{holiday.type}</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                    {holiday.date}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Payslip Modal */}
      <PayslipModal
        isOpen={showPayslip}
        onClose={() => setShowPayslip(false)}
        payroll={payroll}
        user={user}
      />
    </div>
  );
};
