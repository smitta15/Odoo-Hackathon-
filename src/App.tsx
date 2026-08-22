import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { EmployeeDashboard } from './pages/EmployeeDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { EmployeesPage } from './pages/EmployeesPage';
import { ProfilePage } from './pages/ProfilePage';
import { AttendancePage } from './pages/AttendancePage';
import { LeavePage } from './pages/LeavePage';
import { PayrollPage } from './pages/PayrollPage';
import { ReportsPage } from './pages/ReportsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { SettingsPage } from './pages/SettingsPage';
import { Sparkles, ArrowRight, Shield, UserCheck } from 'lucide-react';

const AppContent: React.FC = () => {
  const { user, isAuthenticated, loading, isAdmin } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-bold text-2xl animate-pulse shadow-md mb-4">
          D
        </div>
        <p className="text-sm font-semibold text-slate-700">Loading Dayflow HRMS...</p>
        <p className="text-xs text-slate-400 mt-1">Synchronizing workspace session</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return isAdmin ? (
          <AdminDashboard onNavigate={setCurrentPage} />
        ) : (
          <EmployeeDashboard onNavigate={setCurrentPage} />
        );
      case 'employees':
        return isAdmin ? (
          <EmployeesPage onNavigate={setCurrentPage} />
        ) : (
          <ProfilePage />
        );
      case 'profile':
        return <ProfilePage />;
      case 'attendance':
        return <AttendancePage />;
      case 'leaves':
        return <LeavePage />;
      case 'payroll':
        return <PayrollPage />;
      case 'reports':
        return isAdmin ? (
          <ReportsPage />
        ) : (
          <EmployeeDashboard onNavigate={setCurrentPage} />
        );
      case 'documents':
        return <DocumentsPage />;
      case 'notifications':
        return <NotificationsPage onNavigate={setCurrentPage} />;
      case 'settings':
        return <SettingsPage />;
      default:
        return isAdmin ? (
          <AdminDashboard onNavigate={setCurrentPage} />
        ) : (
          <EmployeeDashboard onNavigate={setCurrentPage} />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Top Navigation */}
      <Navbar
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onNavigate={setCurrentPage}
        currentPage={currentPage}
      />

      {/* Main Body with Sidebar */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Responsive Sidebar */}
        <Sidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Content View Area */}
        <main className="flex-1 lg:pl-64 p-4 sm:p-6 lg:p-8 min-w-0 transition-all">
          {/* Dynamic Page Router */}
          {renderCurrentPage()}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
