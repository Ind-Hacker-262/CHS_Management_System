import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Server, Shield, FileSpreadsheet, CheckCircle2, ChevronRight, Layers, Network, Wrench } from 'lucide-react';

export const Hero: React.FC = () => {
  return (
    <section id="overview" className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-white via-slate-50 to-slate-100">
      {/* Background tech grid pattern */}
      <div 
        aria-hidden="true" 
        className="absolute inset-0 opacity-[0.03] pointer-events-none [background-image:linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] [background-size:32px_32px]" 
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Mission & Identity */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold tracking-wide shadow-xs">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span>
              <span>CHS IT Solutions • Internal Management Platform</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.18]">
              Technology Solutions. <br className="hidden sm:inline" />
              <span className="text-blue-700">Simplified Business Operations.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              CHS Management System is an integrated business management platform developed by <strong className="text-slate-800 font-semibold">CHS IT Solutions</strong> to streamline business operations, organize workflows, and manage essential business activities through a centralized digital workspace.
            </p>

            {/* CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 rounded-xl shadow-md shadow-blue-700/20 hover:shadow-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <span>Access Management Portal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#modules"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                <Layers className="w-4 h-4 text-slate-500" />
                <span>Explore Business Modules</span>
              </a>
            </div>

            {/* Core Capability Pillars */}
            <div className="pt-6 border-t border-slate-200 grid grid-cols-3 gap-4 text-left">
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-slate-500">Core Engine</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">Centralized Hub</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-slate-500">First Module</p>
                <p className="text-sm font-bold text-blue-700 mt-0.5">Quotation Generator</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-slate-500">IT Services</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">Projects & Support</p>
              </div>
            </div>
          </div>

          {/* Right Column: Visual IT Operations Preview Card */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Decorative Tech Glow */}
              <div aria-hidden="true" className="absolute -inset-1.5 bg-gradient-to-tr from-blue-600 to-cyan-500 rounded-2xl opacity-15 blur-lg"></div>

              {/* Main Console Card */}
              <div className="relative bg-white rounded-2xl border border-slate-200 shadow-xl p-5 sm:p-6 space-y-5">
                
                {/* Header of Simulated Workspace */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 font-bold">
                      <Server className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">CHS IT Solutions Operations</h2>
                      <p className="text-xs text-slate-500">Internal Enterprise Environment</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                    Portal Ready
                  </span>
                </div>

                {/* Operations Key Metrics */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
                      <Network className="w-3.5 h-3.5 text-blue-600" />
                      <span>IT Deployments</span>
                    </div>
                    <p className="text-xl font-bold text-slate-900 mt-1">Networking & CCTV</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Infrastructure & Hardware</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
                      <Wrench className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Technical Support</span>
                    </div>
                    <p className="text-xl font-bold text-emerald-700 mt-1">Active SLA</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Client Support & Maintenance</p>
                  </div>
                </div>

                {/* Upcoming Module Spotlight */}
                <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-blue-700" />
                      <span className="text-xs font-bold text-blue-900 uppercase tracking-wide">Module in Development</span>
                    </div>
                    <span className="text-[10px] font-semibold bg-blue-200 text-blue-900 px-2 py-0.5 rounded">Priority #1</span>
                  </div>
                  <p className="text-xs text-slate-700 font-medium leading-relaxed">
                    <strong>Quotation Generator:</strong> Standardized creation of client estimates for IT hardware, network installation, surveillance systems, and service AMC contracts.
                  </p>
                </div>

                {/* Security Footnote */}
                <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Shield className="w-3.5 h-3.5 text-blue-600" />
                    Authorized Staff Access Only
                  </span>
                  <Link to="/login" className="text-blue-700 hover:text-blue-800 font-semibold flex items-center gap-0.5">
                    <span>Staff Sign In</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
