import React from 'react';
import { 
  FileSpreadsheet, 
  Calculator, 
  CheckCircle, 
  Clock, 
  FileText 
} from 'lucide-react';

export const QuotationPreview: React.FC = () => {
  return (
    <section id="quotation-module" className="py-16 sm:py-24 bg-slate-50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Banner Container */}
        <div className="bg-slate-900 rounded-3xl p-8 sm:p-12 lg:p-16 text-white relative overflow-hidden shadow-2xl">
          {/* Subtle Ambient Radial Lighting */}
          <div 
            aria-hidden="true" 
            className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" 
          />
          <div 
            aria-hidden="true" 
            className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-cyan-600/15 rounded-full blur-3xl pointer-events-none" 
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Column: Context & Specifications */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-semibold">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                <span>Primary Development Focus • Module 1</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
                IT Solutions <span className="text-blue-400">Quotation Generator</span>
              </h2>

              <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                The first functional module of the CHS Management System will enable CHS IT Solutions to rapidly assemble and issue professional, standardized commercial quotations for client IT projects, CCTV installations, network infrastructure, and computer hardware.
              </p>

              {/* Module Capabilities List */}
              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <div className="p-1 rounded-md bg-blue-500/20 text-blue-400 mt-0.5">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Reference-Matched Corporate Output</h4>
                    <p className="text-xs text-slate-400">Formatted to mirror the company reference specification precisely, including header branding, client details, payment terms, and warranty disclaimers.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-1 rounded-md bg-blue-500/20 text-blue-400 mt-0.5">
                    <Calculator className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Dynamic Calculations & Tax Breakdowns</h4>
                    <p className="text-xs text-slate-400">Automated quantity-rate multiplications, material sub-totals, installation labor charges, applicable GST/taxes, and discount computations.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-1 rounded-md bg-blue-500/20 text-blue-400 mt-0.5">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Clean PDF Export & Quotation History</h4>
                    <p className="text-xs text-slate-400">Generate high-fidelity, client-ready PDFs with unique serial numbering and version tracking for customer proposals.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-4">
                <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Status: Upcoming Module (Awaiting Reference Spec)
                </span>
                <span className="text-xs text-slate-400">
                  Architecture pre-configured for instant module integration
                </span>
              </div>
            </div>

            {/* Right Column: Visual Wireframe Mockup of IT Quotation Sheet */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl p-6 text-slate-900 shadow-xl border border-slate-700/40 space-y-4">
                
                {/* Simulated Document Header */}
                <div className="flex justify-between items-start border-b border-slate-200 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-blue-700" />
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">CHS IT Commercial Estimate</span>
                    </div>
                    <p className="text-sm font-extrabold text-slate-900 mt-0.5">QUOTE-IT-2026-089</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                      Upcoming Layout
                    </span>
                    <p className="text-[11px] text-slate-500 mt-1">Client: Apex Logistics Ltd</p>
                  </div>
                </div>

                {/* Simulated Line Items */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold text-slate-500 border-b border-slate-100 pb-1.5">
                    <span>Hardware / IT Service Scope</span>
                    <span>Computed (₹)</span>
                  </div>

                  <div className="flex justify-between text-xs py-1 border-b border-slate-50">
                    <div>
                      <p className="text-slate-800 font-medium">8-Ch 4K IP NVR & 4MP Cameras (x6)</p>
                      <p className="text-[10px] text-slate-400">Surveillance Hardware with 4TB HDD</p>
                    </div>
                    <span className="text-slate-900 font-bold">₹48,500.00</span>
                  </div>

                  <div className="flex justify-between text-xs py-1 border-b border-slate-50">
                    <div>
                      <p className="text-slate-800 font-medium">24-Port Gigabit Managed PoE Switch</p>
                      <p className="text-[10px] text-slate-400">Structured Network Backbone Rack</p>
                    </div>
                    <span className="text-slate-900 font-bold">₹18,200.00</span>
                  </div>

                  <div className="flex justify-between text-xs py-1 border-b border-slate-50">
                    <div>
                      <p className="text-slate-800 font-medium">Cat6 Cabling, Conduit & Testing Labor</p>
                      <p className="text-[10px] text-slate-400">Installation, Termination & Commissioning</p>
                    </div>
                    <span className="text-slate-900 font-bold">₹12,500.00</span>
                  </div>
                </div>

                {/* Summary Box */}
                <div className="bg-slate-50 p-3 rounded-xl space-y-1.5 border border-slate-200 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Hardware & Labor Subtotal</span>
                    <span>₹79,200.00</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>GST (18%)</span>
                    <span>₹14,256.00</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-slate-900 pt-1 border-t border-slate-200">
                    <span>Net Quotation Value</span>
                    <span className="text-blue-700">₹93,456.00</span>
                  </div>
                </div>

                {/* Notification */}
                <p className="text-[11px] text-slate-500 text-center italic">
                  * Dynamic fields and calculation rules will be modeled precisely from your reference image.
                </p>

              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
