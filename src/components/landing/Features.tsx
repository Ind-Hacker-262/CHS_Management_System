import React from 'react';
import { 
  FileSpreadsheet, 
  Server, 
  Users2, 
  Cpu, 
  Workflow, 
  ShieldCheck, 
  ArrowUpRight 
} from 'lucide-react';

export const Features: React.FC = () => {
  const businessCapabilities = [
    {
      icon: FileSpreadsheet,
      title: 'Professional Quotation Generation',
      description: 'Rapid creation of commercial quotes for IT hardware, network installation, CCTV security equipment, and service agreements following exact corporate layouts and calculations.',
      status: 'Upcoming Module #1',
      statusColor: 'bg-blue-100 text-blue-800 border-blue-200',
    },
    {
      icon: Server,
      title: 'IT Service & Project Management',
      description: 'Track client infrastructure deployments, network installations, structured cabling jobs, system setups, and scheduled maintenance contracts from kickoff to sign-off.',
      status: 'Planned Capability',
      statusColor: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    {
      icon: Users2,
      title: 'Customer & Business Record Management',
      description: 'Centralized directory of enterprise clients, corporate offices, site locations, primary technical contacts, past quotations, and active service histories.',
      status: 'Planned Capability',
      statusColor: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    {
      icon: Cpu,
      title: 'Product & Service Catalog',
      description: 'Standardized database of computer systems, network routers/switches, CCTV cameras, NVRs, cabling accessories, and standardized labor service rates.',
      status: 'Planned Capability',
      statusColor: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    {
      icon: Workflow,
      title: 'Centralized Business Operations',
      description: 'Single digital workspace replacing scattered spreadsheets, WhatsApp chats, and paper notes with unified operational oversight for CHS IT Solutions staff.',
      status: 'Core Foundation',
      statusColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    {
      icon: ShieldCheck,
      title: 'Role-Based Internal Access Control',
      description: 'Structured permissions for company directors, operations managers, technical engineers, and sales personnel ensuring business data security and confidentiality.',
      status: 'Core Foundation',
      statusColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
  ];

  return (
    <section id="modules" className="py-16 sm:py-24 bg-white border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider">
            Operational Capabilities
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Designed to Power CHS IT Solutions Workflows
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            CHS Management System is being developed systematically to centralize and automate every facet of our technology service business, beginning with automated client quotation workflows.
          </p>
        </div>

        {/* Capabilities Grid */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {businessCapabilities.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div 
                key={idx} 
                className="group relative bg-slate-50/60 hover:bg-white p-7 rounded-2xl border border-slate-200 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-200 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-blue-100/70 text-blue-700 flex items-center justify-center group-hover:bg-blue-700 group-hover:text-white transition-colors duration-200">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md border ${item.statusColor}`}>
                      {item.status}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-6 mt-4 border-t border-slate-200/60 flex items-center gap-1.5 text-xs font-semibold text-slate-500 group-hover:text-blue-700 transition-colors">
                  <span>CHS IT Operations Protocol</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
