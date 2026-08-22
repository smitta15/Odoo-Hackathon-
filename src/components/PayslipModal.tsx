import React from 'react';
import { Printer, Download, Building2, CheckCircle2 } from 'lucide-react';
import { PayrollRecord, User } from '../types';
import { Modal } from './Modal';

interface PayslipModalProps {
  isOpen: boolean;
  onClose: () => void;
  payroll: PayrollRecord | null;
  user: User | null;
}

export const PayslipModal: React.FC<PayslipModalProps> = ({
  isOpen,
  onClose,
  payroll,
  user
}) => {
  if (!payroll) return null;

  const handlePrint = () => {
    window.print();
  };

  const totalAllowances =
    (payroll.allowances.housing || 0) +
    (payroll.allowances.transport || 0) +
    (payroll.allowances.medical || 0) +
    (payroll.allowances.bonus || 0);

  const grossEarnings = payroll.basicSalary + totalAllowances;

  const totalDeductions =
    (payroll.deductions.tax || 0) +
    (payroll.deductions.healthInsurance || 0) +
    (payroll.deductions.providentFund || 0) +
    (payroll.deductions.other || 0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Official Salary Slip" maxWidth="2xl">
      <div id="printable-payslip" className="text-slate-800 text-sm space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-xs">
              D
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">DAYFLOW TECHNOLOGIES</h2>
              <p className="text-xs text-slate-500">Every workday, perfectly aligned.</p>
              <p className="text-xs text-slate-400 mt-0.5">Embassy TechVillage, Outer Ring Road, Bellandur, Bengaluru, Karnataka 560103</p>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> {payroll.status.toUpperCase()}
            </span>
            <p className="text-xs font-mono text-slate-400 mt-1.5">Slip ref: #{payroll.id}</p>
            <p className="text-xs font-bold text-slate-700 mt-0.5">Period: {payroll.payPeriod}</p>
          </div>
        </div>

        {/* Employee Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Employee Name</span>
            <span className="font-semibold text-slate-900 mt-0.5 block">{payroll.employeeName || user?.name}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Employee ID</span>
            <span className="font-semibold font-mono text-slate-900 mt-0.5 block">{payroll.employeeId}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Department</span>
            <span className="font-semibold text-slate-900 mt-0.5 block">{payroll.department}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Designation</span>
            <span className="font-semibold text-slate-900 mt-0.5 block">{payroll.designation}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Payment Mode</span>
            <span className="font-semibold text-slate-900 mt-0.5 block">NEFT / Direct Bank Transfer</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Bank Account</span>
            <span className="font-semibold font-mono text-slate-900 mt-0.5 block">{payroll.bankAccount}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Disbursement Date</span>
            <span className="font-semibold text-slate-900 mt-0.5 block">{payroll.paymentDate || '2026-08-01'}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Tax Assessment (TDS)</span>
            <span className="font-semibold text-slate-900 mt-0.5 block">New Tax Regime</span>
          </div>
        </div>

        {/* Breakdown Tables */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Earnings */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex justify-between font-semibold text-xs text-slate-700">
              <span>Earnings</span>
              <span>Amount (₹ INR)</span>
            </div>
            <div className="p-3 space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600">Basic Salary</span>
                <span className="font-medium font-mono">₹{payroll.basicSalary.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600">Housing Rent Allowance (HRA)</span>
                <span className="font-medium font-mono">₹{payroll.allowances.housing.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600">Transport & Commute Allowance</span>
                <span className="font-medium font-mono">₹{payroll.allowances.transport.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600">Medical Allowance</span>
                <span className="font-medium font-mono">₹{payroll.allowances.medical.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-600">Performance Bonus / Special Allowance</span>
                <span className="font-medium font-mono">₹{payroll.allowances.bonus.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="bg-slate-50/80 px-4 py-2.5 border-t border-slate-200 flex justify-between font-semibold text-xs text-slate-900">
              <span>Gross Earnings</span>
              <span className="font-mono">₹{grossEarnings.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Deductions */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex justify-between font-semibold text-xs text-slate-700">
              <span>Deductions</span>
              <span>Amount (₹ INR)</span>
            </div>
            <div className="p-3 space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600">Income Tax (TDS)</span>
                <span className="font-medium font-mono">₹{payroll.deductions.tax.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600">Employees' Provident Fund (EPF)</span>
                <span className="font-medium font-mono">₹{payroll.deductions.providentFund.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-600">Health Insurance Premium (ESI / Group Cover)</span>
                <span className="font-medium font-mono">₹{payroll.deductions.healthInsurance.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-600">Professional Tax (PT) & Other</span>
                <span className="font-medium font-mono">₹{payroll.deductions.other.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="bg-slate-50/80 px-4 py-2.5 border-t border-slate-200 flex justify-between font-semibold text-xs text-slate-900">
              <span>Total Deductions</span>
              <span className="font-mono">₹{totalDeductions.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Net Salary Highlight */}
        <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between">
          <div>
            <span className="text-xs uppercase tracking-wider text-indigo-700 font-semibold">Net Pay Transferred</span>
            <p className="text-xs text-indigo-500 mt-0.5">Calculated as Gross Earnings minus Total Statutory Deductions</p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold font-mono text-indigo-900 tracking-tight">
              ₹{payroll.netSalary.toLocaleString('en-IN')}
            </span>
            <span className="block text-[10px] text-indigo-600 uppercase font-medium">INR Net</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            id="btn-print-payslip"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Slip
          </button>
          <button
            id="btn-close-payslip"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};
