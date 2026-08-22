export interface User {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  role: 'admin' | 'employee';
  emailVerified: boolean;
  profilePicture: string;
  phone: string;
  address: string;
  department: string;
  designation: string;
  joiningDate: string;
  employmentStatus: 'Active' | 'On Leave' | 'Probation' | 'Inactive';
  emergencyContact?: {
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

export interface AttendanceRecord {
  id: string;
  userId: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string;
  checkIn: string;
  checkOut: string | null;
  workingHours: number;
  status: 'Present' | 'Late' | 'Half-day' | 'Absent' | 'On Leave';
  notes?: string;
  createdAt: string;
}

export interface LeaveRequest {
  id: string;
  userId: string;
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: 'Paid Leave' | 'Sick Leave' | 'Casual Leave' | 'Unpaid Leave';
  startDate: string;
  endDate: string;
  numberOfDays: number;
  remarks: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
  adminComment?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PayrollRecord {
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
  payPeriod: string;
  effectiveDate?: string;
  status: 'Paid' | 'Processing' | 'Pending';
  paymentDate?: string;
  bankAccount: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'leave' | 'attendance' | 'payroll' | 'announcement' | 'system';
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface DocumentItem {
  id: string;
  userId: string;
  employeeId: string;
  title: string;
  category: 'Contract' | 'Tax' | 'Identification' | 'Certificate' | 'Policy';
  fileName: string;
  fileSize: string;
  filePath?: string;
  uploadedAt: string;
  status: 'Verified' | 'Pending Review';
  fileUrl?: string;
}

export interface DashboardStats {
  totalEmployees: number;
  presentToday: number;
  lateToday: number;
  absentToday: number;
  onLeaveToday: number;
  pendingLeaves: number;
  approvedLeaves: number;
  rejectedLeaves: number;
  totalPayroll: number;
  avgSalary: number;
}
