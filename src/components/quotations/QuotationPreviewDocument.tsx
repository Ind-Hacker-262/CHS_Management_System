import React from 'react';
import type { QuotationData } from '../../types/quotation';
import { FormattedText } from '../common/RichText';
import { 
  FileText, 
  Calendar, 
  Clock, 
  MapPin, 
  Building, 
  Settings, 
  Phone, 
  Mail,
  ShieldAlert,
  X
} from 'lucide-react';

interface Props {
  quotation: QuotationData;
}

export const QuotationPreviewDocument: React.FC<Props> = ({ quotation }) => {
  const isBlueTheme = quotation.themeColor !== 'orange';
  const isApproved =
    quotation.status === 'APPROVED' ||
    quotation.status === 'ISSUED' ||
    quotation.status === 'ACCEPTED';

  // Dynamic Theme Colors
  const theme = isBlueTheme
    ? {
        primary: 'bg-blue-600',
        primaryDark: 'bg-blue-800',
        primaryHover: 'hover:bg-blue-700',
        primaryBorder: 'border-blue-600',
        primaryLightBg: 'bg-blue-50',
        primaryText: 'text-blue-600',
        tableHeader: 'bg-[#1D68D8] text-white',
        summaryBar: 'bg-[#1D68D8] text-white',
        specsPill: 'bg-[#1D68D8] text-white',
        specsBox: 'bg-[#1D68D8] text-white',
        cornerRibbon: '#1D68D8',
        outerBorder: 'border-blue-600',
        iconBg: 'bg-blue-600',
        footerBorder: 'border-blue-600',
      }
    : {
        primary: 'bg-[#FF7A00]',
        primaryDark: 'bg-[#EA580C]',
        primaryHover: 'hover:bg-orange-600',
        primaryBorder: 'border-orange-500',
        primaryLightBg: 'bg-orange-50',
        primaryText: 'text-orange-600',
        tableHeader: 'bg-[#FF7A00] text-slate-950',
        summaryBar: 'bg-[#FF7A00] text-slate-950',
        specsPill: 'bg-[#FF7A00] text-slate-950',
        specsBox: 'bg-[#FF7A00] text-slate-950',
        cornerRibbon: '#FF7A00',
        outerBorder: 'border-orange-500',
        iconBg: 'bg-[#FF7A00]',
        footerBorder: 'border-orange-500',
      };

  return (
    <div className={`quotation-print-area w-full max-w-[210mm] mx-auto bg-white text-slate-900 shadow-2xl rounded-2xl border-2 ${theme.outerBorder} overflow-hidden font-sans relative flex flex-col justify-between selection:bg-blue-600 selection:text-white print:border-none print:shadow-none print:rounded-none print:max-w-none print:w-[210mm] print:min-h-[296mm] print:h-auto print:overflow-visible`}>
      
      {/* ========================================================
          BACKGROUND POLYGONAL GEOMETRIC MESH (MATCHING REFERENCE)
          ======================================================== */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.06] z-0"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        viewBox="0 0 800 1100"
      >
        <polygon points="0,0 200,0 120,250 0,180" fill="#000" />
        <polygon points="200,0 500,0 350,300 120,250" fill="#000" opacity="0.5" />
        <polygon points="0,180 120,250 80,550 0,400" fill="#000" opacity="0.7" />
        <polygon points="120,250 350,300 240,650 80,550" fill="#000" />
        <polygon points="350,300 800,0 650,450 240,650" fill="#000" opacity="0.4" />
        <polygon points="80,550 240,650 180,950 0,900" fill="#000" opacity="0.6" />
        <polygon points="240,650 650,450 500,900 180,950" fill="#000" />
        <polygon points="650,450 800,0 800,800 500,900" fill="#000" opacity="0.5" />
        <polygon points="180,950 500,900 600,1100 0,1100" fill="#000" opacity="0.7" />
        <polygon points="500,900 800,800 800,1100 600,1100" fill="#000" />
      </svg>

      {/* Top-Left Corner Geometric Parallelogram Ribbons */}
      <div 
        aria-hidden="true" 
        className="absolute top-0 left-0 w-28 h-28 pointer-events-none overflow-hidden z-10"
      >
        <div 
          className="absolute -top-10 -left-10 w-24 h-24 rotate-45 transform origin-bottom-right"
          style={{ backgroundColor: theme.cornerRibbon }}
        ></div>
        <div className="absolute top-0 left-0 w-6 h-16 bg-slate-900 -skew-x-12 transform origin-top-left"></div>
      </div>

      {/* Bottom-Right Corner Geometric Parallelogram Ribbons */}
      <div 
        aria-hidden="true" 
        className="absolute bottom-0 right-0 w-16 h-16 pointer-events-none overflow-hidden z-30"
      >
        <div 
          className="absolute -bottom-7 -right-7 w-14 h-14 rotate-45 transform origin-top-left"
          style={{ backgroundColor: theme.cornerRibbon }}
        ></div>
        <div className="absolute bottom-0 right-0 w-3.5 h-10 bg-slate-900 skew-x-12 transform origin-bottom-right"></div>
      </div>

      {/* Unapproved Draft / Pending Watermark */}
      {!isApproved && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-40 pointer-events-none flex items-center justify-center overflow-hidden"
        >
          <div className="-rotate-30 border-4 border-red-500/45 rounded-2xl px-8 py-3 bg-red-500/5 text-center select-none">
            <div className="flex items-center justify-center gap-2 text-red-600/55 font-black text-3xl sm:text-5xl tracking-[0.2em] uppercase">
              <ShieldAlert className="w-8 h-8 sm:w-11 sm:h-11" />
              <span>INVALID</span>
            </div>
            <p className="text-[11px] sm:text-xs font-extrabold tracking-widest uppercase text-red-600/60 mt-1">
              {quotation.status === 'PENDING_APPROVAL' ? 'Pending Admin Confirmation' : 'Draft — Not Approved by Admin'}
            </p>
          </div>
        </div>
      )}

      {/* Inner Printable Document Canvas - Full A4 height flex container */}
      <div className="relative z-20 flex-1 flex flex-col justify-between p-4 sm:p-6 print:p-5 pb-0 sm:pb-0 print:pb-0">
        
        {/* Top Flow Area (Header through Signature) */}
        <div className="space-y-2.5 sm:space-y-3.5 print:space-y-1.5">
        
        {/* ========================================================
            HEADER: "QUOTATION" PARALLELOGRAM BADGE & CHS LOGO
            ======================================================== */}
        <div className="flex flex-row items-center justify-between gap-4 pt-1 pb-3 print:pb-1">
          
          {/* Left: Exact "QUOTATION" Badge with Angled Chevrons */}
          <div className="relative pl-3 sm:pl-5 print:pl-2">
            <div className="inline-block relative">
              {/* Backing Colored Theme Ribbon */}
              <div 
                className="absolute -top-1 -right-2 w-full h-full rounded skew-x-[-14deg]"
                style={{ backgroundColor: theme.cornerRibbon }}
              ></div>

              {/* Front Dark Parallelogram Header */}
              <div className="relative bg-[#0F172A] text-white px-8 py-3 print:px-6 print:py-2.5 rounded skew-x-[-14deg] shadow-lg flex items-center border border-slate-800">
                <span className="skew-x-[14deg] tracking-widest font-black text-2xl sm:text-3xl print:text-3xl uppercase">
                  QUOTATION
                </span>
              </div>
            </div>
          </div>

          {/* Right: CHS IT Solutions Brand Emblem */}
          <div className="flex items-center gap-3">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 print:w-14 print:h-14 rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-black">
              <img 
                src="/assets/chs-badge-clean.png" 
                alt="CHS IT Solutions Logo" 
                className={`w-full h-full object-contain rounded-full ${!isApproved ? 'opacity-65' : ''}`}
              />
              {!isApproved && (
                <div
                  aria-label="Invalid unapproved quotation"
                  className="absolute inset-0 bg-red-600/35 flex items-center justify-center rounded-full border-2 border-red-600"
                >
                  <X className="w-10 h-10 text-red-600 stroke-[3.5]" />
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-950 text-lg sm:text-xl print:text-xl tracking-tight block leading-tight font-['Space_Grotesk']">
                  CHS IT SOLUTIONS
                </span>
                {!isApproved && (
                  <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[9px] font-black uppercase tracking-wider">
                    INVALID
                  </span>
                )}
              </div>
              <span className="text-xs print:text-[11px] tracking-widest uppercase font-bold text-slate-500 font-['JetBrains_Mono']">
                Where Hardware Meets Software
              </span>
            </div>
          </div>

        </div>

        {/* ========================================================
            METADATA 3-COLUMN SECTION (IDENTICAL IN PREVIEW & PRINT)
            ======================================================== */}
        <div className="flex flex-row items-start justify-between gap-3 sm:gap-4 pt-1 print:pt-0 text-[13px] sm:text-sm print:text-[13px]">
          
          {/* Column 1: Quotation No, Date, Validity (42% width, non-wrapping) */}
          <div className="w-[42%] shrink-0 space-y-1.5 print:space-y-1 text-slate-900">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <FileText className="w-4 h-4 text-slate-700 shrink-0" />
              <span className="font-black uppercase tracking-wider text-xs sm:text-[13px] print:text-xs whitespace-nowrap shrink-0">
                QUOTATION NO :
              </span>
              <span className="font-mono font-bold text-slate-900 text-xs sm:text-[13px] print:text-xs whitespace-nowrap">
                {quotation.quotationNo}
              </span>
            </div>

            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <Calendar className="w-4 h-4 text-slate-700 shrink-0" />
              <span className="font-black uppercase tracking-wider text-xs sm:text-[13px] print:text-xs whitespace-nowrap shrink-0">
                DATE:
              </span>
              <span className="font-semibold text-slate-800 text-xs sm:text-[13px] print:text-xs whitespace-nowrap">
                {quotation.date}
              </span>
            </div>

            <div className="flex items-start gap-1.5">
              <Clock className="w-4 h-4 text-slate-700 shrink-0 mt-0.5" />
              <div className="flex flex-wrap items-baseline gap-1">
                <span className="font-black uppercase tracking-wider text-xs sm:text-[13px] print:text-xs whitespace-nowrap shrink-0">
                  VALIDITY:
                </span>
                <span className="font-semibold text-slate-800 text-xs sm:text-[13px] print:text-xs">
                  {quotation.validity}
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: TO. Address (27% width) */}
          <div className="w-[27%] shrink-0 space-y-1 print:space-y-0.5 text-slate-900">
            <div className="flex items-center gap-1.5 font-black uppercase tracking-wider text-xs sm:text-[13px] print:text-xs">
              <MapPin className="w-4 h-4 text-slate-700 shrink-0" />
              <span>TO,</span>
            </div>
            <p className="font-bold text-slate-900 text-xs sm:text-[13px] print:text-[12.5px] pl-5 print:pl-4 whitespace-pre-line">
              <FormattedText text={quotation.toAddress.clientName || 'Client Name'} />
            </p>
            <p className="text-slate-700 text-xs print:text-[11.5px] pl-5 print:pl-4 whitespace-pre-line leading-relaxed">
              <FormattedText text={quotation.toAddress.location || 'Client Site Location'} />
            </p>
            {quotation.toAddress.phone && (
              <p className="text-xs print:text-[11.5px] text-slate-600 font-mono pl-5 print:pl-4 whitespace-pre-line">
                Ph: <FormattedText text={quotation.toAddress.phone} />
              </p>
            )}
          </div>

          {/* Column 3: FROM, Address (31% width) */}
          <div className="w-[31%] shrink-0 space-y-1 print:space-y-0.5 text-slate-900">
            <div className="flex items-center gap-1.5 font-black uppercase tracking-wider text-xs sm:text-[13px] print:text-xs">
              <Building className="w-4 h-4 text-slate-700 shrink-0" />
              <span>FROM,</span>
            </div>
            <p className="font-bold text-slate-900 text-xs sm:text-[13px] print:text-[12.5px] pl-5 print:pl-4 whitespace-pre-line">
              <FormattedText text={quotation.fromAddress.companyName} />
            </p>
            <p className="text-slate-700 text-xs print:text-[11.5px] pl-5 print:pl-4 whitespace-pre-line">
              <FormattedText text={quotation.fromAddress.division} />
            </p>
            <p className="text-slate-700 text-xs print:text-[11.5px] pl-5 print:pl-4 whitespace-pre-line">
              <FormattedText text={quotation.fromAddress.coverage} />
            </p>
          </div>

        </div>

        {/* ========================================================
            LINE ITEMS TABLE (SAME TO SAME WITH BLUE/ORANGE THEME)
            ======================================================== */}
        <div className="border border-slate-200 rounded-lg overflow-hidden print:overflow-visible shadow-xs mt-3 print:mt-1.5">
          <table className="w-full table-fixed text-left border-collapse">
            <thead>
              <tr className={`${theme.tableHeader} font-black text-[13px] sm:text-sm uppercase tracking-wider print:text-[13px]`}>
                <th className="py-2.5 px-2 print:py-1.5 print:px-1.5 text-center w-10 border-r border-white/20">#</th>
                <th className="py-2.5 px-3 print:py-1.5 print:px-2.5 border-r border-white/20">ITEM / DESCRIPTION</th>
                <th className="py-2.5 px-2 print:py-1.5 print:px-1.5 text-center w-16 print:w-14 border-r border-white/20">Image</th>
                <th className="py-2.5 px-2 print:py-1.5 print:px-1.5 text-center w-14 print:w-12 border-r border-white/20">QTY</th>
                <th className="py-2.5 px-2 print:py-1.5 print:px-2 text-center w-24 print:w-22 border-r border-white/20">RATE (₹)</th>
                <th className="py-2.5 px-2 print:py-1.5 print:px-2 text-center w-28 print:w-24">AMOUNT (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px] sm:text-sm print:text-[13px] bg-white">
              {quotation.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 px-4 text-center text-slate-400 italic">
                    No items added yet.
                  </td>
                </tr>
              ) : (
                quotation.items.map((item, index) => (
                <tr
                  key={item.id}
                  className={`hover:bg-slate-50/60 transition-colors print:break-inside-avoid ${
                    index > 0 && index % 10 === 0 ? 'print:break-before-page' : ''
                  }`}
                >
                  {/* # */}
                  <td className="py-2.5 px-2 print:py-1.5 print:px-1.5 text-center font-bold text-slate-700 border-r border-slate-100">
                    {index + 1}
                  </td>

                  {/* ITEM / DESCRIPTION */}
                  <td className="py-2.5 px-3 print:py-1.5 print:px-2.5 font-semibold text-slate-900 border-r border-slate-100 leading-snug whitespace-pre-line [overflow-wrap:anywhere]">
                    <FormattedText text={item.description} />
                  </td>

                  {/* Image */}
                  <td className="py-1.5 px-2 print:py-1 print:px-1 text-center border-r border-slate-100">
                    {item.imageUrl ? (
                      <div className="w-10 h-10 print:w-8 print:h-8 mx-auto rounded-lg overflow-hidden border border-slate-200 bg-white p-0.5 shadow-2xs flex items-center justify-center">
                        <img 
                          src={item.imageUrl} 
                          alt="Product" 
                          className="w-full h-full object-contain" 
                        />
                      </div>
                    ) : (
                      <div className="w-9 h-9 print:w-7 print:h-7 mx-auto rounded-lg bg-slate-100 flex items-center justify-center text-[11px] text-slate-400">
                        Item
                      </div>
                    )}
                  </td>

                  {/* QTY */}
                  <td className="py-2.5 px-3 print:py-1.5 print:px-2 text-center font-bold text-slate-800 border-r border-slate-100 font-mono">
                    {item.qty}
                  </td>

                  {/* RATE (₹) */}
                  <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-center font-mono font-medium text-slate-800 border-r border-slate-100">
                    {Number(item.rate).toFixed(2)}
                  </td>

                  {/* AMOUNT (₹) */}
                  <td className="py-2.5 px-4 print:py-1.5 print:px-2 text-center font-mono font-bold text-slate-950">
                    {Number(item.amount).toFixed(2)}
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>

        {/* ========================================================
            FINANCIAL TOTALS (SAME TO SAME BARS ON THE RIGHT)
            ======================================================== */}
        <div className="flex justify-end pt-1.5 print:pt-1 print:break-inside-avoid">
          <div className="w-full sm:w-80 print:w-72 space-y-1 print:space-y-0.5 font-bold text-xs sm:text-[13px] print:text-xs">
            
            {/* Sub Total Bar */}
            <div className={`flex items-center justify-between px-5 py-1.5 print:px-3.5 print:py-1 ${theme.summaryBar} rounded shadow-2xs font-bold`}>
              <span className="uppercase tracking-wide font-black">Sub Total</span>
              <span className="font-mono text-sm sm:text-base print:text-sm">₹{Number(quotation.subTotal).toFixed(2)}</span>
            </div>

            {/* Tax Bar */}
            <div className={`flex items-center justify-between px-5 py-1.5 print:px-3.5 print:py-1 ${theme.summaryBar} rounded shadow-2xs font-bold`}>
              <span className="uppercase tracking-wide font-black">Tax</span>
              <span className="font-mono text-sm sm:text-base print:text-sm">{quotation.taxRate}%</span>
            </div>

            {/* Discount Bar */}
            <div className={`flex items-center justify-between px-5 py-1.5 print:px-3.5 print:py-1 ${theme.summaryBar} rounded shadow-2xs font-bold`}>
              <span className="uppercase tracking-wide font-black">Discount (-)</span>
              <span className="font-mono text-sm sm:text-base print:text-sm">-₹{Number(quotation.discount ?? 0).toFixed(2)}</span>
            </div>

            {/* Round Off Bar */}
            <div className={`flex items-center justify-between px-5 py-1.5 print:px-3.5 print:py-1 ${theme.summaryBar} rounded shadow-2xs font-bold`}>
              <span className="uppercase tracking-wide font-black">Round Off (-)</span>
              <span className="font-mono text-sm sm:text-base print:text-sm">-₹{Number(quotation.roundOff ?? 0).toFixed(2)}</span>
            </div>

            {/* Total Bar */}
            <div className={`flex items-center justify-between px-5 py-1.5 print:px-3.5 print:py-1 ${theme.summaryBar} rounded shadow-2xs font-bold`}>
              <span className="uppercase tracking-wide font-black">Total</span>
              <span className="font-mono text-base sm:text-lg print:text-base font-black">₹{Number(quotation.total).toFixed(2)}</span>
            </div>

          </div>
        </div>

        {/* ========================================================
            SYSTEM FEATURES & SPECIFICATIONS (SAME TO SAME PILL & BOX)
            ======================================================== */}
        <div className="space-y-1.5 pt-1.5 print:pt-1 print:break-inside-avoid">
          
          {/* Header Pill with Cog Icon */}
          <div className={`inline-flex items-center gap-2 px-4 py-1.5 print:py-1 print:px-3 rounded-lg ${theme.specsPill} font-black text-[13px] sm:text-sm print:text-[13px] uppercase tracking-wider shadow-xs`}>
            <div className="w-4 h-4 print:w-3.5 print:h-3.5 rounded-full bg-white/20 flex items-center justify-center">
              <Settings className="w-3 h-3 print:w-2.5 print:h-2.5 text-white" />
            </div>
            <span>SYSTEM FEATURES &amp; SPECIFICATIONS</span>
          </div>

          {/* Solid Theme Box with Content */}
          <div className={`${theme.specsBox} p-4 sm:p-5 print:p-3.5 rounded-xl shadow-xs space-y-1.5 print:space-y-1 text-[13px] sm:text-sm print:text-[13px]`}>
            {quotation.featuresAndSpecs && quotation.featuresAndSpecs.length > 0 ? (
              <ul className="space-y-1 print:space-y-0.5 font-medium leading-relaxed">
                {quotation.featuresAndSpecs.map((spec, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-white/80 shrink-0" />
                    <span className="whitespace-pre-line">
                      <FormattedText text={spec} />
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="italic text-white/80">Standard specifications apply.</p>
            )}
          </div>

        </div>

        {/* ========================================================
            TERMS & CONDITIONS (SAME TO SAME)
            ======================================================== */}
        <div className="space-y-1.5 print:space-y-1 pt-1.5 print:pt-1 print:break-inside-avoid">
          <h3 className="font-black text-slate-950 text-[13px] sm:text-sm print:text-[13px] uppercase tracking-wider">
            TERMS &amp; CONDITIONS
          </h3>
          <div className="text-slate-700 text-xs sm:text-[13px] print:text-xs space-y-1 print:space-y-0.5 leading-relaxed font-medium">
            {quotation.termsAndConditions && quotation.termsAndConditions.length > 0 ? (
              quotation.termsAndConditions.map((term, i) => (
                <p key={i} className="whitespace-pre-line">
                  <FormattedText text={term} />
                </p>
              ))
            ) : (
              <p>Standard payment and delivery terms as per agreement.</p>
            )}
          </div>
        </div>

        {/* ========================================================
            SEAL & SIGNATURE (ONLY SHOWN AFTER ADMIN APPROVAL)
            ======================================================== */}
        <div className="flex justify-end pt-1 pb-0 print:pt-1 print:pb-0 print:break-inside-avoid">
          {isApproved ? (
            <div className="text-center space-y-0.5 pr-4 sm:pr-8 print:pr-2">
              
              {/* Real Seal & Signature Placement */}
              <div className="relative w-24 h-24 print:w-20 print:h-20 mx-auto flex items-center justify-center">
                
                {/* Official Seal Image */}
                <img 
                  src="/assets/chs-seal.png" 
                  alt="CHS Seal" 
                  className="w-20 h-20 print:w-16 print:h-16 object-contain filter drop-shadow-xs"
                />

                {/* Official Handwritten Signature */}
                <img 
                  src="/assets/darshan-signature.png" 
                  alt="Darshan Signature" 
                  className="absolute inset-0 w-full h-full object-contain scale-110 filter drop-shadow-sm"
                />

              </div>

              <p className="font-extrabold text-slate-900 text-[13px] sm:text-sm print:text-[13px] tracking-wider whitespace-pre-line">
                <FormattedText text={quotation.signatoryTitle || 'authorized & signature'} />
              </p>
            </div>
          ) : (
            <div className="text-center pr-4 sm:pr-8 print:pr-2 py-3">
              <div className="border-2 border-dashed border-red-300 bg-red-50/70 rounded-xl px-4 py-2 text-[11px] font-bold text-red-600 uppercase tracking-wider">
                No Seal &amp; Sign • Pending Admin Approval
              </div>
            </div>
          )}
        </div>

        {/* End of Top Flow Area */}
        </div>

        {/* ========================================================
            BOTTOM CONTACT STRIP (ANCHORED TO VERY BOTTOM OF A4)
            ======================================================== */}
        <div className="-mx-4 sm:-mx-6 print:-mx-5 mt-4 sm:mt-5 print:mt-auto print:break-inside-avoid">
          <div className={`bg-[#0F172A] text-white px-5 py-2 sm:px-6 sm:py-2.5 pr-20 sm:pr-24 print:px-5 print:py-2 print:pb-2.5 print:pr-20 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold border-t-2 ${theme.footerBorder}`}>
            
            <div className="flex items-center gap-2">
              <div className={`w-5 h-5 print:w-4 print:h-4 rounded-full ${theme.iconBg} flex items-center justify-center text-white shrink-0 shadow-2xs`}>
                <Phone className="w-3 h-3 print:w-2.5 print:h-2.5" />
              </div>
              <span className="font-medium text-xs sm:text-[13px] print:text-xs whitespace-pre-line">
                <FormattedText text={quotation.contactInfo.phones} />
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className={`w-5 h-5 print:w-4 print:h-4 rounded-full ${theme.iconBg} flex items-center justify-center text-white shrink-0 shadow-2xs`}>
                <Mail className="w-3 h-3 print:w-2.5 print:h-2.5" />
              </div>
              <span className="font-medium text-xs sm:text-[13px] print:text-xs whitespace-pre-line">
                <FormattedText text={quotation.contactInfo.email} />
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className={`w-5 h-5 print:w-4 print:h-4 rounded-full ${theme.iconBg} flex items-center justify-center text-white shrink-0 shadow-2xs`}>
                <MapPin className="w-3 h-3 print:w-2.5 print:h-2.5" />
              </div>
              <span className="font-medium text-xs sm:text-[13px] print:text-xs whitespace-pre-line">
                <FormattedText text={quotation.contactInfo.location} />
              </span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
