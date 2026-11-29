import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          
          {/* Company & Purpose */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                CHS <span className="text-blue-400">IT Solutions</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Technology Solutions. Simplified Business Operations. Providing enterprise IT services, 
              hardware solutions, CCTV surveillance systems, networking infrastructure, and technical support.
            </p>
            <div className="flex items-center gap-2 pt-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Internal System Active
              </span>
              <span>•</span>
              <span>v1.0.0 Architecture</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Portal Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#overview" className="hover:text-white transition-colors">Overview</a>
              </li>
              <li>
                <a href="#modules" className="hover:text-white transition-colors">Business Modules</a>
              </li>
              <li>
                <a href="#quotation-module" className="hover:text-white transition-colors">Quotation Engine</a>
              </li>
              <li>
                <a href="#architecture" className="hover:text-white transition-colors">Architecture</a>
              </li>
            </ul>
          </div>

          {/* Access & Security */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Internal Access</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1.5">
                  <span>Authorized Staff Portal</span>
                  <ShieldCheck className="w-4 h-4" />
                </Link>
              </li>
              <li className="text-xs text-slate-400 pt-2 leading-relaxed">
                CHS Management System is reserved strictly for authorized CHS IT Solutions team members and project administrators.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} CHS IT Solutions. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-300 transition-colors">IT Infrastructure</span>
            <span className="hover:text-slate-300 transition-colors">CCTV & Networking</span>
            <span className="hover:text-slate-300 transition-colors">Managed Services</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
