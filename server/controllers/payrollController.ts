import { Response } from 'express';
import { db, IPayroll } from '../db/store';
import { AuthenticatedRequest } from '../middleware/auth';

// GET My Payroll (Employee - Read Only)
export const getMyPayroll = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const payrollRecords = db.getUserPayroll(user.id);
    const latest = payrollRecords[0] || db.getPayrollByEmployeeId(user.employeeId);

    if (!latest) {
      // Auto generate a fallback payroll structure
      const base = 8000;
      const created = db.upsertPayroll({
        id: `pay_${Date.now()}`,
        userId: user.id,
        employeeId: user.employeeId,
        employeeName: user.name,
        department: user.department,
        designation: user.designation,
        basicSalary: base,
        allowances: { housing: 1400, transport: 400, medical: 500, bonus: 500 },
        deductions: { tax: 1600, healthInsurance: 300, providentFund: 480, other: 0 },
        netSalary: base + 1400 + 400 + 500 + 500 - (1600 + 300 + 480),
        payPeriod: 'Current Month',
        status: 'Paid',
        bankAccount: '•••• •••• •••• 9821',
        updatedAt: new Date().toISOString()
      });
      return res.json({ success: true, payroll: created, history: [created] });
    }

    return res.json({
      success: true,
      payroll: latest,
      history: payrollRecords
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve payroll data.' });
  }
};

// GET All Payroll (Admin)
export const getAllPayroll = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { search, department } = req.query;
    const employeeIds = new Set(db.getUsers().filter(user => user.role === 'employee').map(user => user.employeeId));
    let records = db.getPayrollList().filter(record => employeeIds.has(record.employeeId));

    if (department && typeof department === 'string' && department !== 'All') {
      records = records.filter(p => p.department.toLowerCase() === department.toLowerCase());
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      records = records.filter(p => 
        p.employeeName.toLowerCase().includes(q) || 
        p.employeeId.toLowerCase().includes(q)
      );
    }

    const totalDisbursed = records.reduce((acc, p) => acc + (p.netSalary || 0), 0);
    const totalBasic = records.reduce((acc, p) => acc + (p.basicSalary || 0), 0);
    const totalAllowances = records.reduce((acc, p) => 
      acc + (p.allowances.housing + p.allowances.transport + p.allowances.medical + p.allowances.bonus), 0
    );
    const totalDeductions = records.reduce((acc, p) => 
      acc + (p.deductions.tax + p.deductions.healthInsurance + p.deductions.providentFund + p.deductions.other), 0
    );

    return res.json({
      success: true,
      count: records.length,
      payroll: records,
      payrolls: records,
      summary: {
        totalDisbursed,
        totalBasic,
        totalAllowances,
        totalDeductions
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve payroll records.' });
  }
};

// UPDATE Salary Structure (Admin Only)
export const updatePayroll = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { employeeId } = req.params;
    const {
      basicSalary,
      housingAllowance,
      transportAllowance,
      medicalAllowance,
      bonus,
      taxDeduction,
      healthInsurance,
      providentFund,
      otherDeduction,
      status,
      payPeriod,
      bankAccount,
      effectiveDate,
      allowances: allowanceInput,
      deductions: deductionInput
    } = req.body;

    const targetUser = db.getUserById(employeeId);
    if (!targetUser || targetUser.role !== 'employee') {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    const existingPayroll = db.getPayrollByEmployeeId(targetUser.id) || db.getPayrollByEmployeeId(targetUser.employeeId);

    const basic = basicSalary !== undefined ? Number(basicSalary) : (existingPayroll?.basicSalary || 8000);
    const inputAllowances = allowanceInput || {};
    const inputDeductions = deductionInput || {};
    const allowances = {
      housing: housingAllowance !== undefined ? Number(housingAllowance) : Number(inputAllowances.housing ?? existingPayroll?.allowances.housing ?? 0),
      transport: transportAllowance !== undefined ? Number(transportAllowance) : Number(inputAllowances.transport ?? existingPayroll?.allowances.transport ?? 0),
      medical: medicalAllowance !== undefined ? Number(medicalAllowance) : Number(inputAllowances.medical ?? existingPayroll?.allowances.medical ?? 0),
      bonus: bonus !== undefined ? Number(bonus) : Number(inputAllowances.bonus ?? existingPayroll?.allowances.bonus ?? 0)
    };
    const deductions = {
      tax: taxDeduction !== undefined ? Number(taxDeduction) : Number(inputDeductions.tax ?? existingPayroll?.deductions.tax ?? 0),
      healthInsurance: healthInsurance !== undefined ? Number(healthInsurance) : Number(inputDeductions.healthInsurance ?? existingPayroll?.deductions.healthInsurance ?? 0),
      providentFund: providentFund !== undefined ? Number(providentFund) : Number(inputDeductions.providentFund ?? existingPayroll?.deductions.providentFund ?? 0),
      other: otherDeduction !== undefined ? Number(otherDeduction) : Number(inputDeductions.other ?? existingPayroll?.deductions.other ?? 0)
    };

    const totalAllowances = allowances.housing + allowances.transport + allowances.medical + allowances.bonus;
    const totalDeductions = deductions.tax + deductions.healthInsurance + deductions.providentFund + deductions.other;
    const netSalary = Math.max(0, basic + totalAllowances - totalDeductions);

    const updatedPayroll: IPayroll = {
      id: existingPayroll?.id || `pay_${Date.now()}`,
      userId: targetUser.id,
      employeeId: targetUser.employeeId,
      employeeName: targetUser.name,
      department: targetUser.department,
      designation: targetUser.designation,
      basicSalary: basic,
      allowances,
      deductions,
      netSalary,
      payPeriod: payPeriod || existingPayroll?.payPeriod || 'August 2026',
      effectiveDate: effectiveDate || existingPayroll?.effectiveDate || new Date().toISOString().split('T')[0],
      status: status || existingPayroll?.status || 'Paid',
      paymentDate: existingPayroll?.paymentDate || new Date().toISOString().split('T')[0],
      bankAccount: bankAccount || existingPayroll?.bankAccount || '•••• •••• •••• 9812',
      updatedAt: new Date().toISOString()
    };

    db.upsertPayroll(updatedPayroll);

    // Notify employee of compensation structure update
    db.addNotification({
      id: `notif_${Date.now()}`,
      userId: targetUser.id,
      title: 'Salary Structure Updated',
      message: `Your compensation breakdown has been adjusted by HR. Net Monthly Salary: $${netSalary.toLocaleString()}.`,
      type: 'payroll',
      link: '/payroll',
      isRead: false,
      createdAt: new Date().toISOString()
    });

    return res.json({
      success: true,
      message: `Payroll details updated successfully for ${targetUser.name}.`,
      payroll: updatedPayroll
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update payroll.' });
  }
};
