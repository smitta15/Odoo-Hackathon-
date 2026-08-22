import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { db, IUser } from '../db/store';
import { generateToken, AuthenticatedRequest } from '../middleware/auth';

export const signup = async (req: Request, res: Response) => {
  try {
    const { employeeId, name, email, password, confirmPassword, role, department, designation, phone, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required fields.'
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const accountRole = role === 'admin' ? 'admin' : 'employee';

    const existingUser = db.getUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    const generatedEmpId = accountRole === 'admin'
      ? ''
      : employeeId && employeeId.trim() !== ''
        ? employeeId.toUpperCase()
        : `EMP-${Math.floor(1000 + Math.random() * 9000)}`;

    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    const newUser: IUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      employeeId: generatedEmpId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      role: accountRole,
      emailVerified: true, // Auto-verified for seamless demo
      profilePicture: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 50000000)}?w=400&auto=format&fit=crop&q=80`,
      phone: phone || '+91 98765 43210',
      address: address || 'Bengaluru, Karnataka',
      department: accountRole === 'admin' ? '' : department || 'Engineering',
      designation: accountRole === 'admin' ? '' : designation || 'Software Engineer',
      joiningDate: new Date().toISOString().split('T')[0],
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

    // Create default payroll entry for new employee (in INR)
    const defaultBasic = newUser.role === 'admin' ? 85000 : 65000;
    const defaultHra = Math.round(defaultBasic * 0.40);
    const defaultTransport = 4000;
    const defaultMed = 3000;
    const defaultBonus = 5000;
    const defaultTds = Math.round(defaultBasic * 0.10);
    const defaultEsi = 1500;
    const defaultEpf = 3600;
    const defaultPt = 200;

    db.upsertPayroll({
      id: `pay_${Date.now()}`,
      userId: newUser.id,
      employeeId: newUser.employeeId,
      employeeName: newUser.name,
      department: newUser.department,
      designation: newUser.designation,
      basicSalary: defaultBasic,
      allowances: { housing: defaultHra, transport: defaultTransport, medical: defaultMed, bonus: defaultBonus },
      deductions: { tax: defaultTds, healthInsurance: defaultEsi, providentFund: defaultEpf, other: defaultPt },
      netSalary: defaultBasic + defaultHra + defaultTransport + defaultMed + defaultBonus - (defaultTds + defaultEsi + defaultEpf + defaultPt),
      payPeriod: 'Current Period',
      status: 'Paid',
      bankAccount: 'HDFC •••• ' + Math.floor(1000 + Math.random() * 9000),
      updatedAt: new Date().toISOString()
    });

    // Welcome notification
    db.addNotification({
      id: `notif_${Date.now()}`,
      userId: newUser.id,
      title: 'Welcome to Dayflow!',
      message: `Welcome aboard ${newUser.name}. Your employee ID is ${newUser.employeeId}.`,
      type: 'system',
      link: '/profile',
      isRead: false,
      createdAt: new Date().toISOString()
    });

    const token = generateToken(newUser);
    const { passwordHash: _, ...safeUser } = newUser;

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: safeUser
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during registration.'
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    const user = db.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = bcrypt.compareSync(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = generateToken(user);
    const { passwordHash: _, ...safeUser } = user;

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: safeUser
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during login.'
    });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Not authenticated' });
  }
  const { passwordHash: _, ...safeUser } = req.user;
  return res.json({
    success: true,
    user: safeUser
  });
};

export const verifyEmail = async (req: Request, res: Response) => {
  const { email } = req.query;
  if (!email || typeof email !== 'string') {
    return res.status(400).json({ success: false, message: 'Email query parameter is required.' });
  }

  const user = db.getUserByEmail(email);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  db.updateUser(user.id, { emailVerified: true });
  return res.json({
    success: true,
    message: 'Email successfully verified!'
  });
};

export const resetData = async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin permissions required to reset system data.' });
  }
  db.resetToDefaults();
  return res.json({ success: true, message: 'Database reset to default seed data.' });
};
