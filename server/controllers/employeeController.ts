import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { db, IUser } from '../db/store';
import { AuthenticatedRequest } from '../middleware/auth';

// GET all employees (Admin/HR only)
export const getAllEmployees = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { search, department, status } = req.query;
    let users = db.getUsers();

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      users = users.filter(u => 
        u.name.toLowerCase().includes(q) || 
        u.email.toLowerCase().includes(q) || 
        u.employeeId.toLowerCase().includes(q) ||
        u.designation.toLowerCase().includes(q)
      );
    }

    if (department && typeof department === 'string' && department !== 'All') {
      users = users.filter(u => u.department.toLowerCase() === department.toLowerCase());
    }

    if (status && typeof status === 'string' && status !== 'All') {
      users = users.filter(u => u.employmentStatus.toLowerCase() === status.toLowerCase());
    }

    // Strip password hashes
    const sanitized = users.map(u => {
      const { passwordHash, ...safe } = u;
      return safe;
    });

    return res.json({
      success: true,
      count: sanitized.length,
      employees: sanitized
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch employees' });
  }
};

// GET employee by ID (Admin can view anyone; Employee can only view their own)
export const getEmployeeById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const currentUser = req.user!;

    // Non-admin can only access their own profile
    if (currentUser.role !== 'admin' && currentUser.id !== id && currentUser.employeeId !== id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized. You do not have permission to view other employee records.'
      });
    }

    const user = db.getUserById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    const { passwordHash, ...safeUser } = user;
    const payroll = db.getPayrollByEmployeeId(user.id) || db.getPayrollByEmployeeId(user.employeeId);
    const documents = db.getUserDocuments(user.id);
    const recentLeaves = db.getUserLeaves(user.id).slice(0, 5);
    const attendanceStats = db.getUserAttendance(user.id);

    return res.json({
      success: true,
      employee: safeUser,
      payroll,
      documents,
      recentLeaves,
      totalAttendanceDays: attendanceStats.length
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch employee details.' });
  }
};

// UPDATE employee profile (Employees can edit limited fields; Admin can edit all)
export const updateEmployee = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const currentUser = req.user!;
    const userToUpdate = db.getUserById(id);

    if (!userToUpdate) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    // Role check
    const isAdmin = currentUser.role === 'admin';
    const isSelf = currentUser.id === userToUpdate.id;

    if (!isAdmin && !isSelf) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized. You can only update your own profile.'
      });
    }

    let updates: Partial<IUser> = {};

    if (isAdmin) {
      // Admin can update all fields
      const {
        name,
        email,
        phone,
        address,
        department,
        designation,
        employmentStatus,
        profilePicture,
        leaveBalances,
        emergencyContact,
        role
      } = req.body;

      if (name) updates.name = name;
      if (email) updates.email = email.toLowerCase();
      if (phone) updates.phone = phone;
      if (address) updates.address = address;
      if (department) updates.department = department;
      if (designation) updates.designation = designation;
      if (employmentStatus) updates.employmentStatus = employmentStatus;
      if (profilePicture) updates.profilePicture = profilePicture;
      if (leaveBalances) updates.leaveBalances = leaveBalances;
      if (emergencyContact) updates.emergencyContact = emergencyContact;
      if (role && (role === 'admin' || role === 'employee')) updates.role = role;
    } else {
      // Employee can ONLY update permitted personal fields: phone, address, emergencyContact, profilePicture
      const { phone, address, profilePicture, emergencyContact } = req.body;
      if (phone !== undefined) updates.phone = phone;
      if (address !== undefined) updates.address = address;
      if (profilePicture !== undefined) updates.profilePicture = profilePicture;
      if (emergencyContact !== undefined) updates.emergencyContact = emergencyContact;
    }

    const updated = db.updateUser(userToUpdate.id, updates);
    if (!updated) {
      return res.status(500).json({ success: false, message: 'Failed to update employee.' });
    }

    const { passwordHash, ...safeUser } = updated;

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      employee: safeUser
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update employee profile.' });
  }
};

// CREATE new employee (Admin/HR only)
export const createEmployee = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      name,
      email,
      password,
      role,
      department,
      designation,
      phone,
      address,
      joiningDate,
      basicSalary
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required.' });
    }

    const existing = db.getUserByEmail(email);
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email is already registered.' });
    }

    const empCount = db.getUsers().length;
    const employeeId = `EMP-${1000 + empCount + 1}`;

    const accountRole = role === 'admin' ? 'admin' : 'employee';
    const defaultPassword = accountRole === 'admin' ? 'admin123' : 'employee123';
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password || defaultPassword, salt);

    const newUser: IUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      employeeId,
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: accountRole,
      emailVerified: true,
      profilePicture: `https://images.unsplash.com/photo-${1530000000000 + Math.floor(Math.random() * 50000000)}?w=400&auto=format&fit=crop&q=80`,
      phone: phone || '+91 98765 43210',
      address: address || 'Bengaluru, Karnataka',
      department: department || 'Engineering',
      designation: designation || 'Associate Engineer',
      joiningDate: joiningDate || new Date().toISOString().split('T')[0],
      employmentStatus: 'Active',
      emergencyContact: {
        name: 'Primary Contact',
        relationship: 'Family',
        phone: '+91 98765 00001'
      },
      leaveBalances: { paid: 15, sick: 10, casual: 6, unpaid: 0 },
      createdAt: new Date().toISOString()
    };

    db.addUser(newUser);

    // Add payroll record (in INR)
    const base = Number(basicSalary) || 65000;
    const hra = Math.round(base * 0.40);
    const transport = 4000;
    const med = 3000;
    const bonus = 5000;
    const tds = Math.round(base * 0.10);
    const esi = 1500;
    const epf = 3600;
    const pt = 200;

    db.upsertPayroll({
      id: `pay_${Date.now()}`,
      userId: newUser.id,
      employeeId: newUser.employeeId,
      employeeName: newUser.name,
      department: newUser.department,
      designation: newUser.designation,
      basicSalary: base,
      allowances: { housing: hra, transport, medical: med, bonus },
      deductions: { tax: tds, healthInsurance: esi, providentFund: epf, other: pt },
      netSalary: Math.round(base + hra + transport + med + bonus - (tds + esi + epf + pt)),
      payPeriod: 'Current Month',
      status: 'Paid',
      bankAccount: 'HDFC •••• ' + Math.floor(1000 + Math.random() * 9000),
      updatedAt: new Date().toISOString()
    });

    const { passwordHash: _, ...safeUser } = newUser;
    return res.status(201).json({
      success: true,
      message: `${accountRole === 'admin' ? 'Admin' : 'Employee'} created successfully.`,
      employee: safeUser
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create employee.' });
  }
};

// DELETE employee (Admin only)
export const deleteEmployee = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const currentUser = req.user!;

    if (currentUser.id === id) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own admin account.' });
    }

    const success = db.deleteUser(id);
    if (!success) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    return res.json({ success: true, message: 'Employee removed successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete employee.' });
  }
};
