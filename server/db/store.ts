import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

export interface IUser {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'employee';
  emailVerified: boolean;
  profilePicture: string;
  phone: string;
  address: string;
  department: string;
  designation: string;
  joiningDate: string;
  employmentStatus: 'Active' | 'On Leave' | 'Probation' | 'Inactive';
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  leaveBalances: {
    paid: number;
    sick: number;
    casual: number;
    unpaid: number;
  };
  createdAt: string;
}

export interface IAttendance {
  id: string;
  userId: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string; // YYYY-MM-DD
  checkIn: string; // HH:MM:SS or ISO
  checkOut: string | null;
  workingHours: number; // in hours (e.g. 8.5)
  status: 'Present' | 'Late' | 'Half-day' | 'Absent' | 'On Leave';
  notes?: string;
  createdAt: string;
}

export interface ILeaveRequest {
  id: string;
  userId: string;
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: 'Paid Leave' | 'Sick Leave' | 'Casual Leave' | 'Unpaid Leave';
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  numberOfDays: number;
  remarks: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
  adminComment?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IPayroll {
  id: string;
  userId: string;
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  basicSalary: number;
  allowances: {
    housing: number;
    transport: number;
    medical: number;
    bonus: number;
  };
  deductions: {
    tax: number;
    healthInsurance: number;
    providentFund: number;
    other: number;
  };
  netSalary: number;
  payPeriod: string; // e.g. "August 2026"
  effectiveDate?: string;
  status: 'Paid' | 'Processing' | 'Pending';
  paymentDate?: string;
  bankAccount: string;
  updatedAt: string;
}

export interface INotification {
  id: string;
  userId: string; // Target user or 'ALL'
  title: string;
  message: string;
  type: 'leave' | 'attendance' | 'payroll' | 'announcement' | 'system';
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface IDocument {
  id: string;
  userId: string;
  employeeId: string;
  title: string;
  category: 'Contract' | 'Tax' | 'Identification' | 'Certificate' | 'Policy' | 'Benefits' | 'Compliance' | 'Payroll';
  fileName: string;
  fileSize: string;
  filePath: string;
  uploadedAt: string;
  status: 'Verified' | 'Pending Review';
}

interface DatabaseSchema {
  users: IUser[];
  attendance: IAttendance[];
  leaves: ILeaveRequest[];
  payroll: IPayroll[];
  notifications: INotification[];
  documents: IDocument[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'dayflow_db.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function calculateNetSalary(basic: number, allowances: IPayroll['allowances'], deductions: IPayroll['deductions']): number {
  const totalAllowances = (allowances.housing || 0) + (allowances.transport || 0) + (allowances.medical || 0) + (allowances.bonus || 0);
  const totalDeductions = (deductions.tax || 0) + (deductions.healthInsurance || 0) + (deductions.providentFund || 0) + (deductions.other || 0);
  return Math.max(0, basic + totalAllowances - totalDeductions);
}

function getInitialSeedData(): DatabaseSchema {
  const salt = bcrypt.genSaltSync(10);
  const adminPassHash = bcrypt.hashSync('admin123', salt);

  const users: IUser[] = [
    {
      id: 'usr_admin_01',
      employeeId: 'EMP-1001',
      name: 'HR Administrator',
      email: 'admin@dayflow.com',
      passwordHash: adminPassHash,
      role: 'admin',
      emailVerified: true,
      profilePicture: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
      phone: '+91 98765 43210',
      address: 'Block 2A, Embassy TechVillage, Outer Ring Road, Bengaluru, Karnataka 560103',
      department: 'Human Resources',
      designation: 'HR Administrator',
      joiningDate: new Date().toISOString().split('T')[0],
      employmentStatus: 'Active',
      emergencyContact: {
        name: 'Emergency Contact',
        relationship: 'Primary',
        phone: '+91 98765 00000'
      },
      leaveBalances: { paid: 20, sick: 10, casual: 6, unpaid: 0 },
      createdAt: new Date().toISOString()
    }
  ];

  const attendance: IAttendance[] = [];
  const leaves: ILeaveRequest[] = [];
  const payroll: IPayroll[] = [];
  const notifications: INotification[] = [];
  const documents: IDocument[] = [];

  return { users, attendance, leaves, payroll, notifications, documents };
}

class Store {
  private data: DatabaseSchema;

  constructor() {
    ensureDataDir();
    if (fs.existsSync(DB_FILE)) {
      try {
        const content = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(content);
      } catch (err) {
        console.error('Error reading Dayflow database file, regenerating initial seeds...', err);
        this.data = getInitialSeedData();
        this.save();
      }
    } else {
      this.data = getInitialSeedData();
      this.save();
    }
  }

  private save() {
    try {
      ensureDataDir();
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving Dayflow DB:', err);
    }
  }

  // Users
  getUsers(): IUser[] {
    return this.data.users;
  }

  getUserById(id: string): IUser | undefined {
    return this.data.users.find(u => u.id === id || u.employeeId === id);
  }

  getUserByEmail(email: string): IUser | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  addUser(user: IUser): IUser {
    this.data.users.push(user);
    this.save();
    return user;
  }

  updateUser(id: string, updates: Partial<IUser>): IUser | null {
    const idx = this.data.users.findIndex(u => u.id === id || u.employeeId === id);
    if (idx === -1) return null;
    this.data.users[idx] = { ...this.data.users[idx], ...updates };
    this.save();
    return this.data.users[idx];
  }

  deleteUser(id: string): boolean {
    const initialLen = this.data.users.length;
    this.data.users = this.data.users.filter(u => u.id !== id && u.employeeId !== id);
    if (this.data.users.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Attendance
  getAttendance(): IAttendance[] {
    return this.data.attendance;
  }

  getUserAttendance(userId: string): IAttendance[] {
    const user = this.getUserById(userId);
    return this.data.attendance.filter(a => a.userId === userId || (user && a.employeeId === user.employeeId));
  }

  getTodayAttendanceForUser(userId: string, dateStr: string): IAttendance | undefined {
    const user = this.getUserById(userId);
    return this.data.attendance.find(a => 
      (a.userId === userId || (user && a.employeeId === user.employeeId)) && 
      a.date === dateStr
    );
  }

  addAttendance(record: IAttendance): IAttendance {
    this.data.attendance.unshift(record);
    this.save();
    return record;
  }

  updateAttendance(id: string, updates: Partial<IAttendance>): IAttendance | null {
    const idx = this.data.attendance.findIndex(a => a.id === id);
    if (idx === -1) return null;
    this.data.attendance[idx] = { ...this.data.attendance[idx], ...updates };
    this.save();
    return this.data.attendance[idx];
  }

  // Leaves
  getLeaves(): ILeaveRequest[] {
    return this.data.leaves;
  }

  getUserLeaves(userId: string): ILeaveRequest[] {
    const user = this.getUserById(userId);
    return this.data.leaves.filter(l => l.userId === userId || (user && l.employeeId === user.employeeId));
  }

  getLeaveById(id: string): ILeaveRequest | undefined {
    return this.data.leaves.find(l => l.id === id);
  }

  addLeave(leave: ILeaveRequest): ILeaveRequest {
    this.data.leaves.unshift(leave);
    this.save();
    return leave;
  }

  updateLeave(id: string, updates: Partial<ILeaveRequest>): ILeaveRequest | null {
    const idx = this.data.leaves.findIndex(l => l.id === id);
    if (idx === -1) return null;
    this.data.leaves[idx] = { ...this.data.leaves[idx], ...updates, updatedAt: new Date().toISOString() };
    this.save();
    return this.data.leaves[idx];
  }

  // Payroll
  getPayrollList(): IPayroll[] {
    return this.data.payroll;
  }

  getUserPayroll(userId: string): IPayroll[] {
    const user = this.getUserById(userId);
    return this.data.payroll.filter(p => p.userId === userId || (user && p.employeeId === user.employeeId));
  }

  getPayrollById(id: string): IPayroll | undefined {
    return this.data.payroll.find(p => p.id === id);
  }

  getPayrollByEmployeeId(empIdOrUserId: string): IPayroll | undefined {
    return this.data.payroll.find(p => p.userId === empIdOrUserId || p.employeeId === empIdOrUserId);
  }

  upsertPayroll(payroll: IPayroll): IPayroll {
    const idx = this.data.payroll.findIndex(p => p.employeeId === payroll.employeeId || p.userId === payroll.userId);
    payroll.netSalary = calculateNetSalary(payroll.basicSalary, payroll.allowances, payroll.deductions);
    payroll.updatedAt = new Date().toISOString();
    if (idx !== -1) {
      this.data.payroll[idx] = { ...this.data.payroll[idx], ...payroll };
    } else {
      this.data.payroll.push(payroll);
    }
    this.save();
    return idx !== -1 ? this.data.payroll[idx] : payroll;
  }

  // Notifications
  getNotifications(): INotification[] {
    return this.data.notifications;
  }

  getUserNotifications(userId: string): INotification[] {
    return this.data.notifications.filter(n => n.userId === userId || n.userId === 'ALL');
  }

  addNotification(notif: INotification): INotification {
    this.data.notifications.unshift(notif);
    this.save();
    return notif;
  }

  markNotificationAsRead(id: string): boolean {
    const notif = this.data.notifications.find(n => n.id === id);
    if (notif) {
      notif.isRead = true;
      this.save();
      return true;
    }
    return false;
  }

  markAllNotificationsAsRead(userId: string): void {
    this.data.notifications.forEach(n => {
      if (n.userId === userId || n.userId === 'ALL') {
        n.isRead = true;
      }
    });
    this.save();
  }

  // Documents
  getUserDocuments(userId: string): IDocument[] {
    const user = this.getUserById(userId);
    return this.data.documents.filter(d => d.userId === userId || (user && d.employeeId === user.employeeId));
  }

  addDocument(doc: IDocument): IDocument {
    this.data.documents.unshift(doc);
    this.save();
    return doc;
  }

  getDocuments(): IDocument[] {
    return this.data.documents;
  }

  deleteDocument(id: string): IDocument | null {
    const index = this.data.documents.findIndex(d => d.id === id);
    if (index === -1) return null;
    const [document] = this.data.documents.splice(index, 1);
    this.save();
    return document;
  }

  resetToDefaults() {
    this.data = getInitialSeedData();
    this.save();
    return true;
  }
}

export const db = new Store();
