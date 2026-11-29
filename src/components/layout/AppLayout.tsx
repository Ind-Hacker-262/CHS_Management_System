import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Cpu, 
  LayoutDashboard, 
  FileSpreadsheet, 
  Server, 
  Network, 
  LogOut, 
  Menu, 
  X, 
  ChevronRight,
  Users
} from 'lucide-react';

export const AppLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const isAdmin = 
    user?.role === 'SUPER_ADMIN' || 
    user?.role === 'DIRECTOR' || 
    user?.username.toLowerCase() === 'darshan262' ||
    user?.assignedModules?.includes('users');

  const navItems = [
    {
      id: 'dashboard',
      label: 'Operations Dashboard',
      icon: LayoutDashboard,
      path: '/dashboard',
      status: 'active',
    },
    {
      id: 'quotations',
      label: 'Quotation Generator',
      icon: FileSpreadsheet,
      path: '/dashboard/quotations',
      status: 'active',
      badge: 'Active',
    },
    {
      id: 'projects',
      label: 'IT Projects & CCTV',
      icon: Network,
      path: '/projects',
      status: 'planned',
      badge: 'Planned',
    },
    {
      id: 'inventory',
      label: 'Hardware & Pricing',
      icon: Server,
      path: '/dashboard/inventory',
      status: 'active',
      badge: 'Active',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row selection:bg-blue-600 selection:text-white">
      
      {/* Mobile Header */}
      <div className="no-print md:hidden bg-slate-900 text-white flex items-center justify-between px-4 py-3 border-b border-slate-800 sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-sm tracking-tight">CHS IT Solutions</span>
            <p className="text-[10px] text-slate-400">Management System</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 text-slate-300 hover:text-white rounded-lg focus:outline-none"
          aria-label="Toggle Navigation"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar for Desktop & Mobile Drawer */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-30 h-screen w-72 bg-slate-950 text-slate-200 flex flex-col justify-between border-r border-slate-800 transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-5 flex flex-col flex-1 overflow-y-auto">
          
          {/* Brand header */}
          <div className="flex items-center gap-3 pb-6 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/30">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-white text-base tracking-tight">CHS <span className="text-blue-400">IT Solutions</span></span>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Management System</p>
            </div>
          </div>

          {/* User Profile Mini Card */}
          <div className="mt-5 p-3 rounded-xl bg-slate-900/90 border border-slate-800/80 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-500/30 shrink-0">
              {user?.name.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-bold text-white truncate">{user?.name}</p>
                {user?.isCustomRole && (
                  <span className="text-[9px] font-semibold text-blue-400 bg-blue-950 px-1 rounded border border-blue-800">Custom</span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 truncate">{user?.role} • {user?.department}</p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="mt-6 space-y-1.5 flex-1">
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-3 mb-2">
              System Modules
            </p>

            {/* Core & Assigned Modules */}
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              const isAvailable = item.status === 'active';

              if (isAvailable) {
                return (
                  <Link
                    key={item.id}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                      isActive 
                        ? 'bg-blue-600 text-white shadow-sm' 
                        : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                  </Link>
                );
              }

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:bg-slate-900/40 cursor-not-allowed select-none transition-colors"
                  title={`${item.label} will be enabled in the upcoming module phase`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-slate-400" />
                    <span>{item.label}</span>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                    item.badge === 'Module 1' 
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                      : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}>
                    {item.badge}
                  </span>
                </div>
              );
            })}

            {/* Admin Section */}
            {isAdmin && (
              <div className="pt-4 mt-2 border-t border-slate-800/80">
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-3 mb-2">
                  Administration
                </p>
                <Link
                  to="/dashboard/users"
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    location.pathname === '/dashboard/users'
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-blue-400" />
                    <span>User Management</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-blue-500/20 text-blue-300 rounded border border-blue-500/30">
                    Admin
                  </span>
                </Link>
              </div>
            )}
          </div>

          {/* System Environment Status */}
          <div className="pt-4 border-t border-slate-800/80 text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Secure Internal Session
              </span>
              <span className="font-mono text-[10px] text-slate-400">{user?.role}</span>
            </div>
            <p className="text-[10px] text-slate-400">{user?.organization}</p>
          </div>

        </div>

        {/* Logout action */}
        <div className="p-4 border-t border-slate-800">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all focus:outline-none"
          >
            <LogOut className="w-4 h-4 text-slate-400 hover:text-red-400" />
            <span>Sign Out of Workspace</span>
          </button>
        </div>

      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen">
        
        {/* Desktop Header */}
        <header className="hidden md:flex items-center justify-between h-16 px-8 bg-white border-b border-slate-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>CHS Management System</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900">
              {location.pathname === '/dashboard/users'
                ? 'Staff & User Management'
                : location.pathname === '/dashboard/inventory'
                ? 'Hardware Stock & Pricing'
                : location.pathname === '/dashboard/quotations'
                ? 'Quotation Generator'
                : 'Operations Console'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs font-bold text-slate-900">{user?.name} (@{user?.username})</p>
              <p className="text-[11px] text-slate-500 font-medium">{user?.role} • {user?.department}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Routed Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>

      </div>

    </div>
  );
};
