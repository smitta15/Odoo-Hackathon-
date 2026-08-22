import React, { useState, useEffect } from 'react';
import {
  IndianRupee,
  Printer,
  Download,
  Edit2,
  TrendingUp,
  FileText,
  Building2,
  CheckCircle2,
  Search,
  Plus,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PayrollRecord, User } from '../types';
import { api } from '../services/api';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { PayslipModal } from '../components/PayslipModal';
import { Modal } from '../components/Modal';

export const PayrollPage: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [myPayroll, setMyPayroll] = useState<PayrollRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Payslip Modal State
  const [selectedPayslip, setSelectedPayslip] = useState<PayrollRecord | null>(null);

  // Edit Payroll Modal State (Admin)
  const [editingPayroll, setEditingPayroll] = useState<PayrollRecord | null>(null);
  const [salaryEmployee, setSalaryEmployee] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({
    basicSalary: 0,
    housing: 0,
    transport: 0,
    medical: 0,
    bonus: 0,
    tax: 0,
    healthInsurance: 0,
    providentFund: 0,
    other: 0,
    status: 'Paid'
    ,effectiveDate: new Date().toISOString().split('T')[0]
  });
  const [savingSalary, setSavingSalary] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const loadPayroll = async () => {
    try {
      setLoading(true);
      if (isAdmin) {
        const [res, employeeRes] = await Promise.all([api.getAllPayroll(), api.getEmployees()]);
        setPayrollRecords(res.payrolls || []);
        setEmployees(employeeRes.employees.filter((employee) => employee.role === 'employee'));
      } else {
        const res = await api.getMyPayroll();
        setMyPayroll(res.payroll || null);
      }
    } catch (err) {
      console.error('Failed to load payroll:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayroll();
  }, [isAdmin]);

  const handleOpenEditPayroll = (rec: PayrollRecord) => {
    setSalaryEmployee(null);
    setEditingPayroll(rec);
    setEditForm({
      basicSalary: rec.basicSalary,
      housing: rec.allowances.housing || 0,
      transport: rec.allowances.transport || 0,
      medical: rec.allowances.medical || 0,
      bonus: rec.allowances.bonus || 0,
      tax: rec.deductions.tax || 0,
      healthInsurance: rec.deductions.healthInsurance || 0,
      providentFund: rec.deductions.providentFund || 0,
      other: rec.deductions.other || 0,
      status: rec.status
      ,effectiveDate: rec.effectiveDate || new Date().toISOString().split('T')[0]
    });
  };

  const handleOpenAddSalary = (employee: User) => {
    setEditingPayroll(null);
    setSalaryEmployee(employee);
    setEditForm({ basicSalary: 0, housing: 0, transport: 0, medical: 0, bonus: 0, tax: 0, healthInsurance: 0, providentFund: 0, other: 0, status: 'Paid', effectiveDate: new Date().toISOString().split('T')[0] });
  };

  const handleSaveSalaryStructure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPayroll && !salaryEmployee) return;
    setSavingSalary(true);
    try {
      const targetEmployeeId = editingPayroll?.userId || salaryEmployee?.id;
      if (!targetEmployeeId) return;
      await api.updatePayroll(targetEmployeeId, {
        basicSalary: Number(editForm.basicSalary),
        allowances: {
          housing: Number(editForm.housing),
          transport: Number(editForm.transport),
          medical: Number(editForm.medical),
          bonus: Number(editForm.bonus)
        },
        deductions: {
          tax: Number(editForm.tax),
          healthInsurance: Number(editForm.healthInsurance),
          providentFund: Number(editForm.providentFund),
          other: Number(editForm.other)
        },
        status: editForm.status as any,
        effectiveDate: editForm.effectiveDate
      });
      setEditingPayroll(null);
      setSalaryEmployee(null);
      setToastMsg(`Salary saved for ${editingPayroll?.employeeName || salaryEmployee?.name}.`);
      loadPayroll();
    } catch (err: any) {
      alert(err.message || 'Failed to update salary');
    } finally {
      setSavingSalary(false);
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const filteredPayroll = payrollRecords.filter((p) => {
    if (!searchTerm) return true;
    return (
      p.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.department?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const employeesWithoutSalary = employees.filter((employee) => !payrollRecords.some((record) => record.userId === employee.id || record.employeeId === employee.employeeId));

  const totalCompanyPayroll = payrollRecords.reduce((acc, curr) => acc + curr.netSalary, 0);
  const totalTaxWithheld = payrollRecords.reduce((acc, curr) => acc + (curr.deductions.tax || 0), 0);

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
            {isAdmin ? 'Workforce Payroll & Compensation' : 'My Salary & Payslips'}
          </h1>
          <p className="text-xs text-slate-500">
            {isAdmin
              ? 'Manage employee salary components, allowances, tax withholdings, and monthly disbursements'
              : 'View monthly earnings breakdowns, deductions, and print official company payslips'}
          </p>
        </div>

        {!isAdmin && myPayroll && (
          <button
            id="btn-print-my-slip"
            onClick={() => setSelectedPayslip(myPayroll)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Official Payslip
          </button>
        )}
      </div>

      {/* Admin Macro Stats */}
      {isAdmin && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            id="stat-payroll-total"
            title="Total Monthly Payroll"
            value={`₹${totalCompanyPayroll.toLocaleString('en-IN')}`}
            subtitle="Disbursed Net Pay"
            icon={IndianRupee}
            color="indigo"
          />
          <StatCard
            id="stat-payroll-tax"
            title="Total Tax (TDS) Withheld"
            value={`₹${totalTaxWithheld.toLocaleString('en-IN')}`}
            subtitle="Statutory TDS withholdings"
            icon={TrendingUp}
            color="emerald"
          />
          <StatCard
            id="stat-payroll-count"
            title="Salaried Employees"
            value={payrollRecords.length}
            subtitle="Active accounts"
            icon={FileText}
            color="sky"
          />
          <StatCard
            id="stat-payroll-avg"
            title="Average Net Salary"
            value={`₹${Math.round(totalCompanyPayroll / (payrollRecords.length || 1)).toLocaleString('en-IN')}`}
            subtitle="Per employee"
            icon={IndianRupee}
            color="slate"
          />
        </div>
      )}

      {/* Employee Personal Compensation View */}
      {!isAdmin && (
        <div className="space-y-6">
          {myPayroll ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left 2 Cols: Itemized Breakdown Card */}
              <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">Current Salary Breakdown</h3>
                    <p className="text-xs text-slate-400">Pay Period: {myPayroll.payPeriod} • Direct Bank Transfer (NEFT/IMPS)</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {myPayroll.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                  {/* Earnings */}
                  <div className="space-y-3">
                    <div className="font-bold text-slate-900 text-xs uppercase tracking-wider pb-1 border-b border-slate-100">
                      Earnings & Allowances
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Basic Salary:</span>
                      <span className="font-mono font-semibold text-slate-900">₹{myPayroll.basicSalary.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Housing Rent Allowance (HRA):</span>
                      <span className="font-mono font-medium text-slate-800">₹{myPayroll.allowances.housing.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Transport & Commute:</span>
                      <span className="font-mono font-medium text-slate-800">₹{myPayroll.allowances.transport.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Medical Allowance:</span>
                      <span className="font-mono font-medium text-slate-800">₹{myPayroll.allowances.medical.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Performance Bonus / Special:</span>
                      <span className="font-mono font-medium text-slate-800">₹{myPayroll.allowances.bonus.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-slate-100 font-bold text-slate-900">
                      <span>Gross Earnings:</span>
                      <span className="font-mono">
                        ₹{(myPayroll.basicSalary + myPayroll.allowances.housing + myPayroll.allowances.transport + myPayroll.allowances.medical + myPayroll.allowances.bonus).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Deductions */}
                  <div className="space-y-3">
                    <div className="font-bold text-slate-900 text-xs uppercase tracking-wider pb-1 border-b border-slate-100">
                      Deductions & Withholdings
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Income Tax (TDS):</span>
                      <span className="font-mono font-medium text-rose-600">-₹{myPayroll.deductions.tax.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Health Insurance Premium (ESI):</span>
                      <span className="font-mono font-medium text-rose-600">-₹{myPayroll.deductions.healthInsurance.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Provident Fund (EPF):</span>
                      <span className="font-mono font-medium text-rose-600">-₹{myPayroll.deductions.providentFund.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Professional Tax (PT) & Other:</span>
                      <span className="font-mono font-medium text-rose-600">-₹{myPayroll.deductions.other.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between pt-6 border-t border-slate-100 font-bold text-rose-700">
                      <span>Total Deductions:</span>
                      <span className="font-mono">
                        -₹{(myPayroll.deductions.tax + myPayroll.deductions.healthInsurance + myPayroll.deductions.providentFund + myPayroll.deductions.other).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-indigo-50/80 border border-indigo-100 flex items-center justify-between">
                  <div>
                    <span className="text-xs uppercase tracking-wider font-bold text-indigo-900">Net Take-Home Pay</span>
                    <p className="text-[11px] text-indigo-600 mt-0.5">Credited to bank account ending in ••••{myPayroll.bankAccount.slice(-4)}</p>
                  </div>
                  <span className="text-2xl font-bold font-mono text-indigo-950">
                    ₹{myPayroll.netSalary.toLocaleString('en-IN')} INR
                  </span>
                </div>
              </div>

              {/* Right Col: Quick Actions & Bank Account Info */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs text-xs space-y-4">
                  <h4 className="font-bold text-slate-900 pb-2 border-b border-slate-100">Disbursement Information</h4>
                  <div className="space-y-2.5 text-slate-600">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Bank Name:</span>
                      <span className="font-medium text-slate-900">HDFC Corporate Banking</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Account Number:</span>
                      <span className="font-mono font-medium text-slate-900">{myPayroll.bankAccount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Payment Date:</span>
                      <span className="font-medium text-slate-900">{myPayroll.paymentDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Tax Filing Status:</span>
                      <span className="font-medium text-slate-900">New Tax Regime (India)</span>
                    </div>
                  </div>

                  <button
                    id="btn-open-payslip-emp"
                    onClick={() => setSelectedPayslip(myPayroll)}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <FileText className="w-4 h-4" /> View & Print Payslip
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-xs text-slate-400">
              No payroll record mapped for this account yet. Contact HR Administrator.
            </div>
          )}
        </div>
      )}

      {/* Admin Workforce Payroll Table */}
      {isAdmin && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex items-center">
            <Search className="w-4 h-4 text-slate-400 ml-2 mr-3" />
            <input
              id="input-search-payroll"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search payroll by employee name, ID, or department..."
              className="w-full text-xs bg-transparent border-none focus:outline-hidden"
            />
          </div>

          {employeesWithoutSalary.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
              <div>
                <h3 className="font-bold text-sm text-amber-900">Salary Not Configured</h3>
                <p className="text-xs text-amber-700">{employeesWithoutSalary.length} employee{employeesWithoutSalary.length === 1 ? '' : 's'} need a salary structure.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {employeesWithoutSalary.map((employee) => (
                  <div key={employee.id} className="flex items-center justify-between rounded-xl bg-white border border-amber-100 px-3 py-2">
                    <div><p className="text-xs font-semibold text-slate-900">{employee.name}</p><p className="text-[10px] text-slate-400">{employee.employeeId} • {employee.department}</p></div>
                    <button onClick={() => handleOpenAddSalary(employee)} className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700"><Plus className="h-3 w-3" />Set Salary</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Employee Salary Structures</h3>
                <p className="text-xs text-slate-400">Click edit icon to modify allowances or withholding percentages</p>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {filteredPayroll.length} employees
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="px-5 py-3">Employee</th>
                    <th className="px-5 py-3">Department</th>
                    <th className="px-5 py-3">Basic (₹)</th>
                    <th className="px-5 py-3">Allowances (₹)</th>
                    <th className="px-5 py-3">Deductions (₹)</th>
                    <th className="px-5 py-3">Net Monthly (₹)</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        Loading payroll structures...
                      </td>
                    </tr>
                  ) : filteredPayroll.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        {employees.length > 0 ? 'No salary structures match this query.' : 'No employee accounts are available.'}
                      </td>
                    </tr>
                  ) : (
                    filteredPayroll.map((rec) => {
                      const totalAllow = (rec.allowances.housing || 0) + (rec.allowances.transport || 0) + (rec.allowances.medical || 0) + (rec.allowances.bonus || 0);
                      const totalDeduct = (rec.deductions.tax || 0) + (rec.deductions.healthInsurance || 0) + (rec.deductions.providentFund || 0) + (rec.deductions.other || 0);

                      return (
                        <tr key={rec.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-5 py-3.5 font-semibold text-slate-900">
                            {rec.employeeName}
                            <span className="font-mono text-slate-400 block text-[10px] font-normal">
                              {rec.employeeId}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-slate-600">{rec.department}</td>
                          <td className="px-5 py-3.5 font-mono font-medium text-slate-900">
                            ₹{rec.basicSalary.toLocaleString('en-IN')}
                          </td>
                          <td className="px-5 py-3.5 font-mono text-emerald-600 font-medium">
                            +₹{totalAllow.toLocaleString('en-IN')}
                          </td>
                          <td className="px-5 py-3.5 font-mono text-rose-600 font-medium">
                            -₹{totalDeduct.toLocaleString('en-IN')}
                          </td>
                          <td className="px-5 py-3.5 font-mono font-bold text-indigo-900 text-sm">
                            ₹{rec.netSalary.toLocaleString('en-IN')}
                          </td>
                          <td className="px-5 py-3.5">
                            <StatusBadge status={rec.status} size="sm" />
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                id={`btn-preview-slip-${rec.id}`}
                                onClick={() => setSelectedPayslip(rec)}
                                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
                                title="View Payslip"
                              >
                                <FileText className="w-4 h-4" />
                              </button>
                              <button
                                id={`btn-edit-salary-${rec.id}`}
                                onClick={() => handleOpenEditPayroll(rec)}
                                className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors cursor-pointer"
                                title="Edit Salary Structure"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Edit Salary Modal (Admin) */}
      <Modal
        isOpen={!!editingPayroll || !!salaryEmployee}
        onClose={() => { setEditingPayroll(null); setSalaryEmployee(null); }}
        title={editingPayroll ? 'Edit Salary Structure' : 'Add Salary Structure'}
        subtitle={`Configure monthly remuneration components for ${editingPayroll?.employeeName || salaryEmployee?.name}`}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveSalaryStructure} className="space-y-4 text-xs">
          {salaryEmployee && <div className="rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2 text-indigo-900"><span className="font-semibold">Employee:</span> {salaryEmployee.name} <span className="font-mono text-[10px] text-indigo-600">({salaryEmployee.employeeId})</span></div>}
          <div>
            <label className="block font-bold text-slate-900 mb-1">Basic Monthly Salary (₹ INR) *</label>
            <input
              id="input-edit-salary-basic"
              type="number"
              required
              value={editForm.basicSalary}
              onChange={(e) => setEditForm({ ...editForm, basicSalary: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-900 mb-1">Effective Date *</label>
            <input id="input-salary-effective-date" type="date" required value={editForm.effectiveDate} onChange={(e) => setEditForm({ ...editForm, effectiveDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>

          {/* Allowances Subgrid */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-3">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
              Allowances & Supplements (₹)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-slate-600 mb-1">Housing (HRA)</label>
                <input
                  type="number"
                  value={editForm.housing}
                  onChange={(e) => setEditForm({ ...editForm, housing: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Transport</label>
                <input
                  type="number"
                  value={editForm.transport}
                  onChange={(e) => setEditForm({ ...editForm, transport: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Medical</label>
                <input
                  type="number"
                  value={editForm.medical}
                  onChange={(e) => setEditForm({ ...editForm, medical: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Bonus</label>
                <input
                  type="number"
                  value={editForm.bonus}
                  onChange={(e) => setEditForm({ ...editForm, bonus: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono"
                />
              </div>
            </div>
          </div>

          {/* Deductions Subgrid */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-3">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
              Deductions & Withholdings (₹)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-slate-600 mb-1">Income Tax (TDS)</label>
                <input
                  type="number"
                  value={editForm.tax}
                  onChange={(e) => setEditForm({ ...editForm, tax: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Health Insurance (ESI)</label>
                <input
                  type="number"
                  value={editForm.healthInsurance}
                  onChange={(e) => setEditForm({ ...editForm, healthInsurance: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">EPF (Provident Fund)</label>
                <input
                  type="number"
                  value={editForm.providentFund}
                  onChange={(e) => setEditForm({ ...editForm, providentFund: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Other / PT</label>
                <input
                  type="number"
                  value={editForm.other}
                  onChange={(e) => setEditForm({ ...editForm, other: Number(e.target.value) })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingPayroll(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingSalary}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs cursor-pointer disabled:opacity-50"
            >
              {savingSalary ? 'Recalculating...' : 'Save & Update Salary'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Payslip Modal */}
      <PayslipModal
        isOpen={!!selectedPayslip}
        onClose={() => setSelectedPayslip(null)}
        payroll={selectedPayslip}
        user={user}
      />
    </div>
  );
};
