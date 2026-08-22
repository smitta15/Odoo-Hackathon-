import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarRange,
  DollarSign,
  FileText,
  BarChart3,
  Bell,
  Settings,
  User,
  Shield,
  X,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  isOpen,
  onClose
}) => {
  const { user, isAdmin } = useAuth();
  const [pendingLeaveCount, setPendingLeaveCount] = useState(0);

  useEffect(() => {
    if (isAdmin) {
      api.getAllLeaves({ status: 'Pending' })
        .then(res => setPendingLeaveCount(res.count || 0))
        .catch(() => {});
    }
  }, [isAdmin, currentPage]);

  interface NavLinkItem {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }

  const employeeLinks: NavLinkItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'leaves', label: 'Leave Requests', icon: CalendarRange },
    { id: 'payroll', label: 'Payroll & Slips', icon: DollarSign },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'notifications', label: 'Notifications', icon: Bell }
  ];

  const adminLinks: NavLinkItem[] = [
    { id: 'dashboard', label: 'HR Dashboard', icon: LayoutDashboard },
    { id: 'employees', label: 'Employees Directory', icon: Users },
    { id: 'attendance', label: 'Attendance Monitoring', icon: CalendarCheck },
    { id: 'leaves', label: 'Leave Approvals', icon: CalendarRange, badge: pendingLeaveCount },
    { id: 'payroll', label: 'Payroll & Salaries', icon: DollarSign },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'notifications', label: 'Announcements', icon: Bell },
    { id: 'settings', label: 'System Settings', icon: Settings }
  ];

  const links = isAdmin ? adminLinks : employeeLinks;

  const handleNavClick = (pageId: string) => {
    onNavigate(pageId);
    onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500 flex items-center justify-center text-white font-black text-lg shadow-sm">
              D
            </div>
            <div>
              <span className="font-bold text-white tracking-tight text-base block leading-tight">Dayflow</span>
              <span className="text-[10px] text-slate-400 font-medium block">
                HR Management System
              </span>
            </div>
          </div>
          <button
            id="btn-close-sidebar"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role Pill Banner */}
        <div className="px-4 py-3 border-b border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isAdmin ? (
                <Shield className="w-4 h-4 text-purple-400 shrink-0" />
              ) : (
                <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <div>
                <span className="text-xs font-semibold text-white block capitalize">
                  {isAdmin ? 'HR & Admin Portal' : 'Employee Workspace'}
                </span>
                <span className="text-[10px] text-slate-400 block font-mono">
                  {user?.employeeId}
                </span>
              </div>
            </div>
            <span
              className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                isAdmin ? 'bg-purple-900/60 text-purple-200 border border-purple-700/50' : 'bg-emerald-900/60 text-emerald-200 border border-emerald-700/50'
              }`}
            >
              {user?.role}
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = currentPage === link.id;

            return (
              <button
                key={link.id}
                id={`nav-${link.id}`}
                onClick={() => handleNavClick(link.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{link.label}</span>
                </div>

                {link.badge !== undefined && link.badge > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-500 text-slate-950 animate-pulse">
                    {link.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Dayflow v1.0 • HRMS</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
        </div>
      </aside>
    </>
  );
};
