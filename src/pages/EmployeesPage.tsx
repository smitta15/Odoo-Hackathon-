import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  Plus,
  Mail,
  Phone,
  Building2,
  Calendar,
  MoreVertical,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  Shield
} from 'lucide-react';
import { User } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';

interface EmployeesPageProps {
  onSelectEmployee?: (id: string) => void;
  onNavigate: (page: string) => void;
}

export const EmployeesPage: React.FC<EmployeesPageProps> = ({ onSelectEmployee, onNavigate }) => {
  const { logout } = useAuth();
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Edit Modal State
  const [editingEmployee, setEditingEmployee] = useState<User | null>(null);
  const [editFormData, setEditFormData] = useState<any>({});
  const [isSaving, setIsSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Add Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [newEmpData, setNewEmpData] = useState({
    name: '',
    email: '',
    password: '',
    department: 'Engineering',
    designation: 'Software Engineer',
    phone: '+91 98765 43210',
    address: 'Bengaluru, Karnataka',
    basicSalary: 65000,
    role: 'employee'
  });

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const res = await api.getEmployees({
        search: searchTerm || undefined,
        department: selectedDept !== 'All' ? selectedDept : undefined,
        status: selectedStatus !== 'All' ? selectedStatus : undefined
      });
      setEmployees(res.employees);
    } catch (err) {
      console.error('Failed to load employees:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, [searchTerm, selectedDept, selectedStatus]);

  const handleOpenEdit = (emp: User) => {
    setEditingEmployee(emp);
    setEditFormData({
      name: emp.name,
      email: emp.email,
      phone: emp.phone,
      address: emp.address,
      department: emp.department,
      designation: emp.designation,
      employmentStatus: emp.employmentStatus,
      role: emp.role
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee) return;
    setIsSaving(true);
    try {
      await api.updateEmployee(editingEmployee.id, editFormData);
      setToastMsg(`Employee ${editFormData.name} updated successfully.`);
      setEditingEmployee(null);
      loadEmployees();
    } catch (err: any) {
      alert(err.message || 'Failed to update employee');
    } finally {
      setIsSaving(false);
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const handleDeleteEmployee = async (emp: User) => {
    if (!window.confirm(`Are you sure you want to remove ${emp.name} (${emp.employeeId})?`)) return;
    try {
      await api.deleteEmployee(emp.id);
      setToastMsg(`Employee removed.`);
      loadEmployees();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    } finally {
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createEmployee(newEmpData);
      sessionStorage.setItem('dayflow_pending_login', JSON.stringify({
        email: newEmpData.email,
        password: newEmpData.password || (newEmpData.role === 'admin' ? 'admin123' : 'employee123')
      }));
      setShowAddModal(false);
      logout();
    } catch (err: any) {
      alert(err.message || 'Failed to create');
    } finally {
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const departments = ['All', 'Engineering', 'Product & Design', 'Infrastructure & DevOps', 'Marketing & Growth', 'Human Resources', 'Finance & Operations'];
  const statuses = ['All', 'Active', 'On Leave', 'Probation', 'Inactive'];

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed top-16 right-6 z-50 p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 text-xs animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Employee Directory</h1>
          <p className="text-xs text-slate-500">
            Manage company staff profiles, job roles, salary links, and status
          </p>
        </div>

        <button
          id="btn-open-add-emp-modal"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="input-search-employees"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, employee ID, or role..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            id="select-filter-dept"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full md:w-auto px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 focus:ring-2 focus:ring-indigo-500/20"
          >
            {departments.map((d) => (
              <option key={d} value={d}>
                Dept: {d}
              </option>
            ))}
          </select>

          <select
            id="select-filter-status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full md:w-auto px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 focus:ring-2 focus:ring-indigo-500/20"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                Status: {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Employee Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full py-12 text-center text-xs text-slate-400">
            Loading employees directory...
          </div>
        ) : employees.length === 0 ? (
          <div className="col-span-full py-12 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200">
            No employees match the specified filters.
          </div>
        ) : (
          employees.map((emp) => (
            <div
              key={emp.id}
              id={`emp-card-${emp.employeeId}`}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Card Top */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={emp.profilePicture}
                      alt={emp.name}
                      className="w-12 h-12 rounded-xl object-cover ring-2 ring-slate-100 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm leading-tight">{emp.name}</h3>
                      <p className="text-[11px] font-mono text-slate-400 mt-0.5">{emp.employeeId}</p>
                    </div>
                  </div>
                  <StatusBadge status={emp.employmentStatus} size="sm" />
                </div>

                {/* Info Block */}
                <div className="mt-4 space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-800">{emp.designation}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500">
                    <span className="text-[11px] font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                      {emp.department}
                    </span>
                    {emp.role === 'admin' && (
                      <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                        Admin Officer
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-slate-500 truncate pt-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{emp.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{emp.phone}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  id={`btn-view-profile-${emp.employeeId}`}
                  onClick={() => onNavigate('profile')}
                  className="flex-1 py-1.5 px-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-slate-500" /> View Profile
                </button>

                <button
                  id={`btn-edit-emp-${emp.employeeId}`}
                  onClick={() => handleOpenEdit(emp)}
                  className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
                  title="Edit details"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>

                {emp.role !== 'admin' && (
                  <button
                    id={`btn-del-emp-${emp.employeeId}`}
                    onClick={() => handleDeleteEmployee(emp)}
                    className="p-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Delete employee"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit Employee Modal */}
      <Modal
        isOpen={!!editingEmployee}
        onClose={() => setEditingEmployee(null)}
        title="Edit Employee Information"
        subtitle={`Updating profile records for ${editingEmployee?.name} (${editingEmployee?.employeeId})`}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                id="edit-emp-name"
                type="text"
                required
                value={editFormData.name || ''}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email</label>
              <input
                id="edit-emp-email"
                type="email"
                required
                value={editFormData.email || ''}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Department</label>
              <select
                id="edit-emp-dept"
                value={editFormData.department || 'Engineering'}
                onChange={(e) => setEditFormData({ ...editFormData, department: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                {departments.filter(d => d !== 'All').map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Designation</label>
              <input
                id="edit-emp-designation"
                type="text"
                value={editFormData.designation || ''}
                onChange={(e) => setEditFormData({ ...editFormData, designation: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                id="edit-emp-phone"
                type="text"
                value={editFormData.phone || ''}
                onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Employment Status</label>
              <select
                id="edit-emp-status"
                value={editFormData.employmentStatus || 'Active'}
                onChange={(e) => setEditFormData({ ...editFormData, employmentStatus: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Probation">Probation</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Address</label>
            <input
              id="edit-emp-address"
              type="text"
              value={editFormData.address || ''}
              onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              id="btn-cancel-edit-emp"
              onClick={() => setEditingEmployee(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-save-edit-emp"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Employee Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={newEmpData.role === 'admin' ? 'Add New Admin' : 'Add New Employee'}
        subtitle="Register profile and assign system credentials"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateEmployee} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
              <input
                id="add-emp-name"
                type="text"
                required
                value={newEmpData.name}
                onChange={(e) => setNewEmpData({ ...newEmpData, name: e.target.value })}
                placeholder="e.g. Liam Ross"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Work Email *</label>
              <input
                id="add-emp-email"
                type="email"
                required
                value={newEmpData.email}
                onChange={(e) => setNewEmpData({ ...newEmpData, email: e.target.value })}
                placeholder="liam.ross@dayflow.com"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Department</label>
              <select
                id="add-emp-dept"
                value={newEmpData.department}
                onChange={(e) => setNewEmpData({ ...newEmpData, department: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                {departments.filter(d => d !== 'All').map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Designation</label>
              <input
                id="add-emp-designation"
                type="text"
                value={newEmpData.designation}
                onChange={(e) => setNewEmpData({ ...newEmpData, designation: e.target.value })}
                placeholder="e.g. Lead QA Engineer"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Basic Salary (₹ INR)</label>
              <input
                id="add-emp-salary"
                type="number"
                value={newEmpData.basicSalary}
                onChange={(e) => setNewEmpData({ ...newEmpData, basicSalary: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">System Role</label>
              <select
                id="add-emp-role"
                value={newEmpData.role}
                onChange={(e) => setNewEmpData({ ...newEmpData, role: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="employee">Standard Employee</option>
                <option value="admin">HR / Admin Officer</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Initial Password (Optional)</label>
            <div className="relative">
              <input
                id="add-emp-password"
                type={showAddPassword ? 'text' : 'password'}
                value={newEmpData.password}
                onChange={(e) => setNewEmpData({ ...newEmpData, password: e.target.value })}
                placeholder={`Defaults to ${newEmpData.role === 'admin' ? 'admin123' : 'employee123'} if left blank`}
                className="w-full pl-3 pr-9 py-2 rounded-xl border border-slate-200"
              />
              <button
                type="button"
                id="btn-toggle-add-emp-password"
                onClick={() => setShowAddPassword(!showAddPassword)}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                aria-label={showAddPassword ? 'Hide password' : 'Show password'}
              >
                {showAddPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Leave empty to use the standard default password ({newEmpData.role === 'admin' ? 'admin123' : 'employee123'}).
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              id="btn-cancel-add-emp-modal"
              onClick={() => setShowAddModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-submit-add-emp-modal"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs cursor-pointer"
            >
              {newEmpData.role === 'admin' ? 'Save Admin' : 'Save Employee'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
