import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FileSpreadsheet, 
  Network, 
  ShieldCheck, 
  Cpu, 
  Activity,
  Users,
  ArrowRight,
  QrCode
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = 
    user?.role === 'SUPER_ADMIN' || 
    user?.role === 'DIRECTOR' || 
    user?.username.toLowerCase() === 'darshan262' ||
    user?.assignedModules?.includes('users');
  const canUseQuotations = isAdmin || user?.assignedModules?.includes('quotations');
  const canUseDelivery = isAdmin || user?.assignedModules?.includes('delivery');

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
            <Cpu className="w-3.5 h-3.5" />
            <span>CHS IT Solutions Operations</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome back, {user?.name}
          </h1>
          <p className="text-sm text-slate-600">
            Username: <strong className="text-slate-800 font-mono">@{user?.username}</strong> • Role: <strong className="text-blue-700 font-semibold">{user?.role}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {canUseQuotations && (
            <Link
              to="/dashboard/quotations"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-md shadow-orange-600/20 transition-all"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Create Quotation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}

          {canUseDelivery && (
            <Link
              to="/dashboard/delivery"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all"
            >
              <QrCode className="w-4 h-4" />
              <span>Delivery Verification</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}

          {isAdmin && (
            <Link
              to="/dashboard/users"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>User Management</span>
            </Link>
          )}
        </div>
      </div>

      {/* Operational Highlights Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {canUseQuotations && (
          <Link 
            to="/dashboard/quotations"
            className="bg-white p-5 rounded-xl border border-slate-200 hover:border-orange-400 hover:shadow-md transition-all space-y-2 group"
          >
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Module 1</span>
              <FileSpreadsheet className="w-4 h-4 text-orange-600 group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">Quotation</p>
            <p className="text-xs text-orange-600 font-bold flex items-center gap-1">
              <span>Open Generator</span>
              <ArrowRight className="w-3 h-3" />
            </p>
          </Link>
        )}

        {canUseDelivery && (
          <Link 
            to="/dashboard/delivery"
            className="bg-white p-5 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all space-y-2 group"
          >
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Module 2</span>
              <QrCode className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">Delivery QR</p>
            <p className="text-xs text-blue-600 font-bold flex items-center gap-1">
              <span>Scan &amp; Verify</span>
              <ArrowRight className="w-3 h-3" />
            </p>
          </Link>
        )}

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Service Scope</span>
            <Network className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">CCTV & Net</p>
          <p className="text-xs text-slate-500">Commercial Deployments</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Client Tech Support</span>
            <Activity className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">Active SLA</p>
          <p className="text-xs text-slate-500">Infrastructure Maintenance</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Platform Status</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-700">Healthy</p>
          <p className="text-xs text-slate-500">v1.0.0 Architecture</p>
        </div>

      </div>

      {/* Featured Card: Quotation Generator Live */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-orange-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        
        {/* Glow */}
        <div 
          aria-hidden="true" 
          className="absolute -top-12 -right-12 w-64 h-64 bg-orange-600/20 rounded-full blur-3xl pointer-events-none" 
        />

        <div className="max-w-2xl space-y-4 relative z-10">
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            CHS IT Solutions Quotation Generator
          </h2>

          <p className="text-slate-300 text-sm leading-relaxed">
            Re-designed according to your reference corporate layout with auto-assigned numbering (<code className="text-orange-400 font-mono">CHS/QUT/202627/001</code>), 30-day validity calculation, live dual-column data entry & A4 document preview, hardware stock image selector, dynamic GST calculations, system specifications, and printable PDF export.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to="/dashboard/quotations"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-slate-950 text-xs font-black shadow-md transition-all"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Launch Quotation Generator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

    </div>
  );
};
