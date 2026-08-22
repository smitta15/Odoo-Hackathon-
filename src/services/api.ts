import {
  User,
  AttendanceRecord,
  LeaveRequest,
  PayrollRecord,
  AppNotification,
  DocumentItem,
  DashboardStats
} from '../types';

const BASE_URL = '/api';

function getAuthHeader(): HeadersInit {
  const token = localStorage.getItem('dayflow_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  // Auth
  async login(email: string, password: string): Promise<{ token: string; user: User; message: string }> {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return handleResponse(res);
  },

  async signup(data: any): Promise<{ token: string; user: User; message: string }> {
    const res = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  async getMe(): Promise<{ user: User }> {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async resetData(): Promise<{ message: string }> {
    const res = await fetch(`${BASE_URL}/auth/reset-data`, {
      method: 'POST',
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  // Employees
  async getEmployees(params?: { search?: string; department?: string; status?: string }): Promise<{ employees: User[]; count: number }> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.department) query.append('department', params.department);
    if (params?.status) query.append('status', params.status);

    const res = await fetch(`${BASE_URL}/employees?${query.toString()}`, {
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async getEmployeeById(id: string): Promise<{
    employee: User;
    payroll?: PayrollRecord;
    documents: DocumentItem[];
    recentLeaves: LeaveRequest[];
    totalAttendanceDays: number;
  }> {
    const res = await fetch(`${BASE_URL}/employees/${id}`, {
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async updateEmployee(id: string, updates: Partial<User>): Promise<{ employee: User; message: string }> {
    const res = await fetch(`${BASE_URL}/employees/${id}`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: JSON.stringify(updates)
    });
    return handleResponse(res);
  },

  async createEmployee(data: any): Promise<{ employee: User; message: string }> {
    const res = await fetch(`${BASE_URL}/employees`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  async deleteEmployee(id: string): Promise<{ message: string }> {
    const res = await fetch(`${BASE_URL}/employees/${id}`, {
      method: 'DELETE',
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async getDocuments(): Promise<{ documents: DocumentItem[] }> {
    const res = await fetch(`${BASE_URL}/documents`, {
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async uploadDocument(data: { title: string; category: string; file: File }): Promise<{ document: DocumentItem }> {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('category', data.category);
    formData.append('file', data.file);
    const token = localStorage.getItem('dayflow_token');
    const res = await fetch(`${BASE_URL}/documents`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData
    });
    return handleResponse(res);
  },

  async getDocumentFile(id: string): Promise<Blob> {
    const res = await fetch(`${BASE_URL}/documents/${id}/file`, {
      headers: getAuthHeader()
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || 'Unable to open document.');
    }
    return res.blob();
  },

  async deleteDocument(id: string): Promise<{ message: string }> {
    const res = await fetch(`${BASE_URL}/documents/${id}`, {
      method: 'DELETE',
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  // Attendance
  async checkIn(notes?: string): Promise<{ message: string; record: AttendanceRecord }> {
    const res = await fetch(`${BASE_URL}/attendance/check-in`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({ notes })
    });
    return handleResponse(res);
  },

  async checkOut(): Promise<{ message: string; record: AttendanceRecord }> {
    const res = await fetch(`${BASE_URL}/attendance/check-out`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({})
    });
    return handleResponse(res);
  },

  async getMyAttendance(): Promise<{
    todayRecord: AttendanceRecord | null;
    records: AttendanceRecord[];
    summary: {
      totalDays: number;
      presentDays: number;
      lateDays?: number;
      absentDays?: number;
      halfDays: number;
      totalHours: number;
      averageHours: number;
    };
  }> {
    const res = await fetch(`${BASE_URL}/attendance/my`, {
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async getAllAttendance(params?: { date?: string; department?: string; status?: string; search?: string }): Promise<{
    records: AttendanceRecord[];
    count: number;
    summary?: {
      presentToday: number;
      lateToday: number;
      absentToday: number;
      totalHours: number;
    };
  }> {
    const query = new URLSearchParams();
    if (params?.date) query.append('date', params.date);
    if (params?.department) query.append('department', params.department);
    if (params?.status) query.append('status', params.status);
    if (params?.search) query.append('search', params.search);

    const res = await fetch(`${BASE_URL}/attendance/all?${query.toString()}`, {
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async manualLogAttendance(data: any): Promise<{ message: string; record: AttendanceRecord }> {
    const res = await fetch(`${BASE_URL}/attendance/check-in`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  // Leaves
  async applyLeave(data: {
    leaveType: string;
    startDate: string;
    endDate: string;
    remarks: string;
  }): Promise<{ message: string; leave: LeaveRequest }> {
    const res = await fetch(`${BASE_URL}/leaves`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  async getMyLeaves(): Promise<{
    leaveBalances: User['leaveBalances'];
    leaves: LeaveRequest[];
  }> {
    const res = await fetch(`${BASE_URL}/leaves/my`, {
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async getAllLeaves(params?: { status?: string; department?: string; search?: string }): Promise<{
    leaves: LeaveRequest[];
    count: number;
  }> {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.department) query.append('department', params.department);
    if (params?.search) query.append('search', params.search);

    const res = await fetch(`${BASE_URL}/leaves?${query.toString()}`, {
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async cancelLeave(id: string, reason?: string): Promise<{ message: string; leave?: LeaveRequest; leaveBalances?: User['leaveBalances'] }> {
    const res = await fetch(`${BASE_URL}/leaves/${id}/cancel`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: JSON.stringify({ reason })
    });
    return handleResponse(res);
  },

  async approveLeave(id: string, adminComment?: string): Promise<{ message: string; leave: LeaveRequest }> {
    const res = await fetch(`${BASE_URL}/leaves/${id}/approve`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: JSON.stringify({ adminComment })
    });
    return handleResponse(res);
  },

  async rejectLeave(id: string, adminComment?: string): Promise<{ message: string; leave: LeaveRequest }> {
    const res = await fetch(`${BASE_URL}/leaves/${id}/reject`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: JSON.stringify({ adminComment })
    });
    return handleResponse(res);
  },

  // Payroll
  async getMyPayroll(): Promise<{ payroll: PayrollRecord; history: PayrollRecord[] }> {
    const res = await fetch(`${BASE_URL}/payroll/my`, {
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async getAllPayroll(params?: { search?: string; department?: string }): Promise<{
    payrolls: PayrollRecord[];
    summary: {
      totalDisbursed: number;
      totalBasic: number;
      totalAllowances: number;
      totalDeductions: number;
    };
  }> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.department) query.append('department', params.department);

    const res = await fetch(`${BASE_URL}/payroll?${query.toString()}`, {
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async updatePayroll(employeeId: string, data: any): Promise<{ message: string; payroll: PayrollRecord }> {
    const res = await fetch(`${BASE_URL}/payroll/${employeeId}`, {
      method: 'PUT',
      headers: getAuthHeader(),
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },

  // Notifications
  async getNotifications(): Promise<{ unreadCount: number; notifications: AppNotification[] }> {
    const res = await fetch(`${BASE_URL}/notifications`, {
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async markNotificationRead(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${BASE_URL}/notifications/${id}/read`, {
      method: 'PUT',
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async markAllNotificationsRead(): Promise<{ success: boolean }> {
    const res = await fetch(`${BASE_URL}/notifications/read-all`, {
      method: 'PUT',
      headers: getAuthHeader()
    });
    return handleResponse(res);
  },

  async broadcastAnnouncement(title: string, message: string): Promise<{ notification: AppNotification }> {
    const res = await fetch(`${BASE_URL}/notifications/broadcast`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify({ title, message })
    });
    return handleResponse(res);
  },

  // Reports
  async getAnalyticsSummary(): Promise<{
    stats: DashboardStats;
    weeklyAttendance: { day: string; date: string; present: number; late: number; onLeave: number }[];
    departmentDistribution: { name: string; count: number }[];
    leaveDistribution: { name: string; value: number }[];
    recentLeaves: LeaveRequest[];
    recentAttendance: AttendanceRecord[];
    recentPayroll?: PayrollRecord[];
  }> {
    const res = await fetch(`${BASE_URL}/reports/summary`, {
      headers: getAuthHeader()
    });
    return handleResponse(res);
  }
};
