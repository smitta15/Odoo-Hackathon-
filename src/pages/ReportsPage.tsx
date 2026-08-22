import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Download,
  Calendar,
  Filter,
  Users,
  TrendingUp,
  FileSpreadsheet,
  PieChart as PieChartIcon,
  CheckCircle2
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
  Cell,
  LineChart,
  Line
} from 'recharts';
import { api } from '../services/api';
import { StatCard } from '../components/StatCard';

export const ReportsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('Month');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    api.getAnalyticsSummary()
      .then((data) => setAnalytics(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleExportCSV = (type: 'attendance' | 'payroll' | 'leaves') => {
    let csvContent = "data:text/csv;charset=utf-8,";
    if (type === 'attendance') {
      csvContent += "ID,Employee Name,Employee ID,Date,Check In,Check Out,Status,Working Hours\n";
      analytics?.recentAttendance?.forEach((r: any) => {
        csvContent += `${r.id},"${r.employeeName}",${r.employeeId},${r.date},"${r.checkIn}","${r.checkOut || ''}",${r.status},${r.workingHours || 0}\n`;
      });
    } else if (type === 'payroll') {
      csvContent += "ID,Employee Name,Employee ID,Department,Basic Salary,Net Salary,Payment Date,Status\n";
      analytics?.recentPayroll?.forEach((p: any) => {
        csvContent += `${p.id},"${p.employeeName}",${p.employeeId},"${p.department}",${p.basicSalary},${p.netSalary},${p.paymentDate},${p.status}\n`;
      });
    } else {
      csvContent += "ID,Employee Name,Employee ID,Leave Type,Start Date,End Date,Days,Status\n";
      analytics?.recentLeaves?.forEach((l: any) => {
        csvContent += `${l.id},"${l.employeeName}",${l.employeeId},${l.leaveType},${l.startDate},${l.endDate},${l.numberOfDays},${l.status}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Dayflow_${type}_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setToastMsg(`Exported ${type.toUpperCase()} report successfully!`);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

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
          <h1 className="text-xl font-bold text-slate-900">HR Analytics & Reports</h1>
          <p className="text-xs text-slate-500">
            Workforce metrics, attendance compliance, leave utilization, and payroll exports
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-export-att-csv"
            onClick={() => handleExportCSV('attendance')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors cursor-pointer shadow-2xs"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Export Attendance CSV
          </button>
          <button
            id="btn-export-payroll-csv"
            onClick={() => handleExportCSV('payroll')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4" />
            Export Payroll CSV
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          id="stat-report-emp"
          title="Total Workforce"
          value={analytics?.stats?.totalEmployees || 0}
          subtitle="Registered staff"
          icon={Users}
          color="indigo"
        />
        <StatCard
          id="stat-report-rate"
          title="Attendance Compliance"
          value={
            analytics?.stats?.totalEmployees
              ? `${Math.round(((analytics?.stats?.presentToday || 0) / Math.max(1, analytics?.stats?.totalEmployees)) * 100)}%`
              : '0%'
          }
          subtitle="On-time shift arrival"
          icon={TrendingUp}
          color="emerald"
        />
        <StatCard
          id="stat-report-leaves"
          title="Pending Time Off"
          value={`${analytics?.stats?.pendingLeaves || 0} requests`}
          subtitle="Awaiting review"
          icon={Calendar}
          color="sky"
        />
        <StatCard
          id="stat-report-payroll"
          title="Monthly Payroll Expense"
          value={`₹${Number(analytics?.stats?.totalPayroll || 0).toLocaleString('en-IN')}`}
          subtitle="Net distributed"
          icon={BarChart3}
          color="slate"
        />
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Trends */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Workforce Attendance Trends</h3>
              <p className="text-xs text-slate-400">Daily breakdown for the current pay period</p>
            </div>
            <span className="text-xs font-mono text-slate-400">Headcount</span>
          </div>

          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.weeklyAttendance || []}>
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
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="present" name="Present On-Time" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="late" name="Late Arrival" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="onLeave" name="On Leave" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Leave Type Utilization */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Leave Type Utilization</h3>
              <p className="text-xs text-slate-400">Distribution of approved time-off requests</p>
            </div>
            <PieChartIcon className="w-4 h-4 text-slate-400" />
          </div>

          <div className="h-64 mt-4 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.leaveDistribution || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="name"
                >
                  {(analytics?.leaveDistribution || []).map((_: any, index: number) => (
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

      {/* Export Options Banner */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-sm">Need custom executive audits or external compliance reporting?</h3>
          <p className="text-xs text-slate-400 mt-1">Export formatted raw CSV datasets ready for Excel or Google Sheets.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExportCSV('leaves')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer border border-slate-700"
          >
            Export Leaves CSV
          </button>
          <button
            onClick={() => handleExportCSV('payroll')}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            Export All Payroll
          </button>
        </div>
      </div>
    </div>
  );
};
