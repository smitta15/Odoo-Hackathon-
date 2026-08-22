import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Clock,
  Calendar as CalendarIcon,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  UserCheck,
  UserX,
  Plus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AttendanceRecord } from '../types';
import { api } from '../services/api';
import { CheckInOutWidget } from '../components/CheckInOutWidget';
import { StatusBadge } from '../components/StatusBadge';
import { StatCard } from '../components/StatCard';
import { Modal } from '../components/Modal';

export const AttendancePage: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Filters for Admin
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Manual Adjust Modal
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustData, setAdjustData] = useState({
    employeeId: '',
    date: new Date().toISOString().split('T')[0],
    checkIn: '09:00 AM',
    checkOut: '05:30 PM',
    status: 'Present',
    notes: 'HR manual adjustment'
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const loadAttendance = async () => {
    try {
      setLoading(true);
      if (isAdmin) {
        const res = await api.getAllAttendance({
          date: selectedDate || undefined,
          status: statusFilter !== 'All' ? statusFilter : undefined
        });
        setRecords(res.records || []);
        setSummary(res.summary || {});
      } else {
        const res = await api.getMyAttendance();
        setRecords(res.records || []);
        setTodayRecord(res.todayRecord || null);
        setSummary(res.summary || {});
      }
    } catch (err) {
      console.error('Failed to load attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttendance();
  }, [isAdmin, selectedDate, statusFilter]);

  const filteredRecords = records.filter((r) => {
    if (!searchTerm) return true;
    return (
      r.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.department?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleManualAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.manualLogAttendance(adjustData);
      setShowAdjustModal(false);
      setToastMsg(`Attendance log saved for employee ${adjustData.employeeId}.`);
      loadAttendance();
    } catch (err: any) {
      alert(err.message || 'Failed to save attendance');
    } finally {
      setTimeout(() => setToastMsg(null), 3500);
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
          <h1 className="text-xl font-bold text-slate-900">
            {isAdmin ? 'Workforce Attendance Logs' : 'My Daily Attendance'}
          </h1>
          <p className="text-xs text-slate-500">
            {isAdmin
              ? 'Real-time monitoring of daily check-ins, overtime, and work logs across all departments'
              : 'Record your daily shift check-ins, view logged work hours, and check monthly attendance history'}
          </p>
        </div>

        {isAdmin && (
          <button
            id="btn-open-adjust-modal"
            onClick={() => setShowAdjustModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Manual Attendance Entry
          </button>
        )}
      </div>

      {/* Employee Clock In / Out Widget */}
      {!isAdmin && (
        <CheckInOutWidget
          todayRecord={todayRecord}
          onAttendanceChange={loadAttendance}
        />
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          id="stat-att-present"
          title={isAdmin ? 'Total Present Today' : 'Days Present (Month)'}
          value={isAdmin ? (summary?.presentToday || 0) : (summary?.presentDays || 0)}
          subtitle={isAdmin ? 'Staff on site / remote' : 'Logged full shifts'}
          icon={UserCheck}
          color="emerald"
        />

        <StatCard
          id="stat-att-late"
          title={isAdmin ? 'Late Check-ins' : 'Late Arrivals'}
          value={isAdmin ? (summary?.lateToday || 0) : (summary?.lateDays || 0)}
          subtitle="Past 09:30 AM policy"
          icon={Clock}
          color="amber"
        />

        <StatCard
          id="stat-att-absent"
          title={isAdmin ? 'Absent / Unrecorded' : 'Unrecorded Days'}
          value={isAdmin ? (summary?.absentToday || 0) : (summary?.absentDays || 0)}
          subtitle="No clock-in detected"
          icon={UserX}
          color="rose"
        />

        <StatCard
          id="stat-att-hours"
          title="Total Logged Hours"
          value={`${summary?.totalHours || 0} hrs`}
          subtitle="Regular working hours"
          icon={TrendingUp}
          color="indigo"
        />
      </div>

      {/* Admin Filters Bar */}
      {isAdmin && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="input-search-att-records"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by employee name, ID, or department..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <input
              id="input-filter-att-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700"
            />

            <select
              id="select-filter-att-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Half Day">Half Day</option>
              <option value="Absent">Absent</option>
            </select>
          </div>
        </div>
      )}

      {/* Attendance Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">
              {isAdmin ? 'All Workforce Attendance Records' : 'My Historical Attendance Log'}
            </h3>
            <p className="text-xs text-slate-400">Timestamped verification with IP location tag</p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {filteredRecords.length} records shown
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                <th className="px-5 py-3">Date</th>
                {isAdmin && <th className="px-5 py-3">Employee</th>}
                {isAdmin && <th className="px-5 py-3">Department</th>}
                <th className="px-5 py-3">Check-In</th>
                <th className="px-5 py-3">Check-Out</th>
                <th className="px-5 py-3">Working Hours</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Remarks / Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Loading attendance records...
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No attendance logs found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-slate-900 font-mono">
                      {rec.date}
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3.5 font-semibold text-slate-900">
                        {rec.employeeName}
                        <span className="font-mono text-slate-400 block text-[10px] font-normal">
                          {rec.employeeId}
                        </span>
                      </td>
                    )}
                    {isAdmin && (
                      <td className="px-5 py-3.5 text-slate-600">{rec.department}</td>
                    )}
                    <td className="px-5 py-3.5 font-mono text-slate-800 font-medium">
                      {rec.checkIn}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-500">
                      {rec.checkOut || (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span> Active
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-semibold text-slate-800">
                      {rec.workingHours ? `${rec.workingHours} hrs` : 'In Progress'}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={rec.status} size="sm" />
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 italic max-w-xs truncate">
                      {rec.notes || 'Office Direct (San Francisco HQ)'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Attendance Adjustment Modal */}
      <Modal
        isOpen={showAdjustModal}
        onClose={() => setShowAdjustModal(false)}
        title="Manual Attendance Entry / Adjustment"
        subtitle="Log past shifts or adjust missing employee timestamps"
        maxWidth="md"
      >
        <form onSubmit={handleManualAdjust} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Employee ID *</label>
            <input
              id="input-adj-empid"
              type="text"
              required
              value={adjustData.employeeId}
              onChange={(e) => setAdjustData({ ...adjustData, employeeId: e.target.value })}
              placeholder="e.g. EMP001, EMP002"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Date *</label>
            <input
              id="input-adj-date"
              type="date"
              required
              value={adjustData.date}
              onChange={(e) => setAdjustData({ ...adjustData, date: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Check-In Time</label>
              <input
                id="input-adj-checkin"
                type="text"
                value={adjustData.checkIn}
                onChange={(e) => setAdjustData({ ...adjustData, checkIn: e.target.value })}
                placeholder="09:00 AM"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Check-Out Time</label>
              <input
                id="input-adj-checkout"
                type="text"
                value={adjustData.checkOut}
                onChange={(e) => setAdjustData({ ...adjustData, checkOut: e.target.value })}
                placeholder="05:30 PM"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Status</label>
            <select
              id="select-adj-status"
              value={adjustData.status}
              onChange={(e) => setAdjustData({ ...adjustData, status: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
            >
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Half Day">Half Day</option>
              <option value="Absent">Absent</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Reason / Notes</label>
            <textarea
              id="input-adj-notes"
              rows={2}
              value={adjustData.notes}
              onChange={(e) => setAdjustData({ ...adjustData, notes: e.target.value })}
              placeholder="e.g. Approved manager overtime"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAdjustModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs cursor-pointer"
            >
              Save Record
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
