import React from 'react';
import { ShieldCheck, Cpu, Database, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

export const ArchitectureHighlights: React.FC = () => {
  const highlights = [
    {
      icon: Cpu,
      title: 'Modular Business Architecture',
      description: 'Built with isolated, extensible modules. The upcoming Quotation Generator, Service Tracker, and Inventory Modules snap directly into the core foundation without code conflicts.',
    },
    {
      icon: Lock,
      title: 'Staff Role-Based Security',
      description: 'Granular permissions ensure management, sales engineers, and field technicians have secure, appropriate access to client records, cost margins, and quotation generation.',
    },
    {
      icon: Database,
      title: 'Reliable Business Records',
      description: 'Structured database schemas designed to store client accounts, hardware price books, quotation revisions, and service histories with high availability and backups.',
    },
  ];

  return (
    <section id="architecture" className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 sm:p-12 lg:p-14">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              System Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-4 tracking-tight">
              Engineered for Scalable IT Business Management
            </h2>
            <p className="text-slate-600 text-base mt-2 leading-relaxed">
              CHS Management System provides CHS IT Solutions with an organized digital backbone. Every module is structured for speed, clean maintenance, and easy expansion as our service offerings grow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mt-10">
            {highlights.map((h, i) => {
              const Icon = h.icon;
              return (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-blue-700 flex items-center justify-center font-bold">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{h.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{h.description}</p>
                </div>
              );
            })}
          </div>

          {/* Bottom callout banner */}
          <div className="mt-10 p-6 bg-blue-700 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
            <div>
              <h3 className="text-lg font-bold">Authorized CHS IT Solutions Personnel</h3>
              <p className="text-sm text-blue-100 mt-0.5">Access the internal operations dashboard to manage business workflows.</p>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-800 hover:bg-blue-50 font-semibold rounded-xl text-sm transition-colors shrink-0 shadow-sm"
            >
              <span>Staff Login</span>
              <ShieldCheck className="w-4 h-4 text-blue-700" />
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
};
