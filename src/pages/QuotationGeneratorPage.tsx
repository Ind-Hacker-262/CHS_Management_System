import React, { useState, useEffect } from 'react';
import type { QuotationData, QuotationItem, StockItem } from '../types/quotation';
import { quotationService } from '../services/quotationService';
import { QuotationPreviewDocument } from '../components/quotations/QuotationPreviewDocument';
import { StockImagePickerModal } from '../components/quotations/StockImagePickerModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { 
  Plus, 
  Trash2, 
  Printer, 
  Save, 
  RotateCcw, 
  History, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  Image as ImageIcon, 
  Layers, 
  Calculator, 
  FileText, 
  Settings, 
  MapPin, 
  Building 
} from 'lucide-react';

export const QuotationGeneratorPage: React.FC = () => {
  const [quotation, setQuotation] = useState<QuotationData>(() => quotationService.createBlankQuotation());
  const [savedQuotes, setSavedQuotes] = useState<QuotationData[]>([]);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [isNewQuoteConfirmOpen, setIsNewQuoteConfirmOpen] = useState(false);
  const [activeItemIndexForStock, setActiveItemIndexForStock] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Accordion active sections in form
  const [openSections, setOpenSections] = useState({
    meta: true,
    addresses: true,
    items: true,
    financials: true,
    features: false,
    terms: false,
    contact: false,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    setSavedQuotes(quotationService.getAllQuotations());
    void quotationService.fetchAllQuotations().then((quotes) => {
      setSavedQuotes(quotes);
      setQuotation((prev) => {
        if (prev.items.length === 0 && !prev.toAddress.clientName) {
          return { ...prev, quotationNo: quotationService.generateNextQuotationNumber() };
        }
        return prev;
      });
    }).catch((err) => {
      showToast(err instanceof Error ? err.message : 'Failed to load saved quotations.');
    });
  }, []);

  // Recalculate financials whenever items, tax rate, discount, or round off changes
  const updateFinancials = (
    items: QuotationItem[],
    taxRate: number,
    discount: number = quotation.discount ?? 0,
    roundOff: number = quotation.roundOff ?? 0
  ) => {
    const subTotal = items.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    const taxAmount = (subTotal * (Number(taxRate) || 0)) / 100;
    const total = Math.max(0, subTotal + taxAmount - (Number(discount) || 0) - (Number(roundOff) || 0));

    setQuotation((prev) => ({
      ...prev,
      items,
      subTotal,
      taxRate,
      taxAmount,
      discount,
      roundOff,
      total,
    }));
  };

  // Line item handlers
  const handleItemChange = (index: number, field: keyof QuotationItem, value: any) => {
    const updated = [...quotation.items];
    const current = { ...updated[index], [field]: value };

    // Auto calculate amount when qty or rate changes
    if (field === 'qty' || field === 'rate') {
      const q = field === 'qty' ? Number(value) || 0 : current.qty;
      const r = field === 'rate' ? Number(value) || 0 : current.rate;
      current.amount = q * r;
    }

    updated[index] = current;
    updateFinancials(updated, quotation.taxRate);
  };

  const handleAddItem = (preset?: StockItem) => {
    const newItem: QuotationItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      description: preset?.name || 'New Hardware / Service Item',
      imageUrl: preset?.imageUrl || '',
      qty: 1,
      rate: preset?.defaultRate || 100,
      amount: preset?.defaultRate || 100,
    };

    const updated = [...quotation.items, newItem];
    updateFinancials(updated, quotation.taxRate);

    // If item has features, add to features list if not already there
    if (preset?.features && preset.features.length > 0) {
      setQuotation((prev) => {
        const existing = new Set(prev.featuresAndSpecs);
        preset.features?.forEach((f) => existing.add(f));
        return {
          ...prev,
          featuresAndSpecs: Array.from(existing),
        };
      });
    }

    showToast(`Added: ${newItem.description}`);
  };

  const handleRemoveItem = (index: number) => {
    if (quotation.items.length <= 1) {
      showToast('Quotation must have at least one line item.');
      return;
    }
    const updated = quotation.items.filter((_, i) => i !== index);
    updateFinancials(updated, quotation.taxRate);
  };

  // Stock picker selection callback
  const handleStockItemSelected = (stock: StockItem) => {
    if (activeItemIndexForStock !== null && quotation.items[activeItemIndexForStock]) {
      // Replace active item
      const updated = [...quotation.items];
      updated[activeItemIndexForStock] = {
        ...updated[activeItemIndexForStock],
        description: stock.name,
        imageUrl: stock.imageUrl,
        rate: stock.defaultRate,
        amount: updated[activeItemIndexForStock].qty * stock.defaultRate,
      };
      updateFinancials(updated, quotation.taxRate);
      setActiveItemIndexForStock(null);
    } else {
      // Add as new item
      handleAddItem(stock);
    }
    setIsStockModalOpen(false);
  };

  const handleDirectImageSelected = (imageUrl: string) => {
    if (activeItemIndexForStock !== null && quotation.items[activeItemIndexForStock]) {
      const updated = [...quotation.items];
      updated[activeItemIndexForStock] = {
        ...updated[activeItemIndexForStock],
        imageUrl,
      };
      setQuotation((prev) => ({ ...prev, items: updated }));
      setActiveItemIndexForStock(null);
    }
    setIsStockModalOpen(false);
  };

  // Specifications handlers
  const handleAddFeature = () => {
    setQuotation((prev) => ({
      ...prev,
      featuresAndSpecs: [...prev.featuresAndSpecs, 'New system feature & specification parameter'],
    }));
  };

  const handleRemoveFeature = (index: number) => {
    setQuotation((prev) => ({
      ...prev,
      featuresAndSpecs: prev.featuresAndSpecs.filter((_, i) => i !== index),
    }));
  };

  const handleFeatureChange = (index: number, val: string) => {
    const updated = [...quotation.featuresAndSpecs];
    updated[index] = val;
    setQuotation((prev) => ({ ...prev, featuresAndSpecs: updated }));
  };

  // Terms handlers
  const handleAddTerm = () => {
    setQuotation((prev) => ({
      ...prev,
      termsAndConditions: [...prev.termsAndConditions, `${prev.termsAndConditions.length + 1}. Standard terms and conditions parameter.`],
    }));
  };

  const handleRemoveTerm = (index: number) => {
    setQuotation((prev) => ({
      ...prev,
      termsAndConditions: prev.termsAndConditions.filter((_, i) => i !== index),
    }));
  };

  const handleTermChange = (index: number, val: string) => {
    const updated = [...quotation.termsAndConditions];
    updated[index] = val;
    setQuotation((prev) => ({ ...prev, termsAndConditions: updated }));
  };

  // Actions
  const handleSave = async () => {
    try {
      await quotationService.saveQuotation(quotation);
      setSavedQuotes(quotationService.getAllQuotations());
      showToast(`Saved ${quotation.quotationNo} successfully!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save quotation.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleNewQuotation = () => {
    setIsNewQuoteConfirmOpen(true);
  };

  const confirmNewQuotation = () => {
    setQuotation(quotationService.createBlankQuotation());
    setIsNewQuoteConfirmOpen(false);
    showToast('New quotation template loaded.');
  };

  const handleLoadSavedQuote = (saved: QuotationData) => {
    setQuotation(saved);
    setIsHistoryModalOpen(false);
    showToast(`Loaded ${saved.quotationNo}`);
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 print:space-y-0 print:m-0 print:p-0">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="no-print fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold border border-slate-700 animate-fadeIn">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP WORKSPACE TOOLBAR */}
      <div className="no-print bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        <div>
          <span className="text-xs font-mono font-bold text-slate-500">{quotation.quotationNo}</span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
            Quotation Generator
          </h1>
        </div>

        {/* Action Controls & Theme Toggle */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Theme Selector Pill */}
          <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setQuotation({ ...quotation, themeColor: 'blue' })}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                quotation.themeColor !== 'orange'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-blue-300"></span>
              <span>Blue Theme</span>
            </button>
            <button
              type="button"
              onClick={() => setQuotation({ ...quotation, themeColor: 'orange' })}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                quotation.themeColor === 'orange'
                  ? 'bg-orange-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-orange-200"></span>
              <span>Orange Theme</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleNewQuotation}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Quote</span>
          </button>

          <button
            type="button"
            onClick={() => setIsHistoryModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            <History className="w-3.5 h-3.5" />
            <span>Saved ({savedQuotes.length})</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 shadow-xs transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Quote</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-500 hover:from-orange-500 hover:to-orange-600 shadow-md shadow-orange-500/20 transition-all focus:outline-none"
          >
            <Printer className="w-4 h-4 text-slate-950" />
            <span>Print / Export PDF</span>
          </button>
        </div>

      </div>

      {/* TWO-COLUMN WORKSTATION LAYOUT */}
      <div className="quotation-workstation-grid grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ====================================================
            LEFT COLUMN: DYNAMIC DATA ENTRY & PARAMETER EDITOR
            ==================================================== */}
        <div className="quotation-editor-sidebar lg:col-span-6 space-y-4 no-print">
          
          {/* SECTION 1: QUOTATION NO, DATE & VALIDITY */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('meta')}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left bg-slate-50/70 hover:bg-slate-100/70 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-orange-600" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  1. Quotation Identification & Validity
                </span>
              </div>
              {openSections.meta ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {openSections.meta && (
              <div className="p-5 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Quotation No (Auto-Assigned)
                    </label>
                    <input
                      type="text"
                      value={quotation.quotationNo}
                      onChange={(e) => setQuotation({ ...quotation, quotationNo: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs font-bold text-blue-700 bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Date (Auto-Generated)
                    </label>
                    <input
                      type="text"
                      value={quotation.date}
                      onChange={(e) => setQuotation({ ...quotation, date: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Validity Period (Days)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={quotation.validityDays}
                      onChange={(e) => {
                        const days = Number(e.target.value) || 30;
                        const validityText = quotationService.getFormattedValidity(new Date(), days);
                        setQuotation({ ...quotation, validityDays: days, validity: validityText });
                      }}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-orange-50/70 border border-orange-200/70 text-[11px] text-orange-900 flex items-center gap-2">
                  <span className="font-bold">Calculated Validity:</span>
                  <span>{quotation.validity}</span>
                </div>
              </div>
            )}
          </div>

          {/* SECTION 2: TO ADDRESS & FROM ADDRESS */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('addresses')}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left bg-slate-50/70 hover:bg-slate-100/70 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-orange-600" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  2. Recipient (TO) & Issuer (FROM) Addresses
                </span>
              </div>
              {openSections.addresses ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {openSections.addresses && (
              <div className="p-5 space-y-4 text-xs">
                
                {/* TO ADDRESS */}
                <div className="space-y-3 pb-4 border-b border-slate-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900 block">
                    Customer / Client Details (TO)
                  </span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Client / Customer Name *
                      </label>
                      <input
                        type="text"
                        value={quotation.toAddress.clientName}
                        onChange={(e) => setQuotation({
                          ...quotation,
                          toAddress: { ...quotation.toAddress, clientName: e.target.value }
                        })}
                        placeholder="e.g. Th Location / Apex Logistics"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Client Contact / Phone
                      </label>
                      <input
                        type="text"
                        value={quotation.toAddress.phone || ''}
                        onChange={(e) => setQuotation({
                          ...quotation,
                          toAddress: { ...quotation.toAddress, phone: e.target.value }
                        })}
                        placeholder="e.g. +91 9876543210"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Site Location / Address
                    </label>
                    <textarea
                      rows={2}
                      value={quotation.toAddress.location}
                      onChange={(e) => setQuotation({
                        ...quotation,
                        toAddress: { ...quotation.toAddress, location: e.target.value }
                      })}
                      placeholder="Enter delivery / installation site location"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                {/* FROM ADDRESS */}
                <div className="space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900 block">
                    Company Header (FROM)
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={quotation.fromAddress.companyName}
                        onChange={(e) => setQuotation({
                          ...quotation,
                          fromAddress: { ...quotation.fromAddress, companyName: e.target.value }
                        })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Division
                      </label>
                      <input
                        type="text"
                        value={quotation.fromAddress.division}
                        onChange={(e) => setQuotation({
                          ...quotation,
                          fromAddress: { ...quotation.fromAddress, division: e.target.value }
                        })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Coverage
                      </label>
                      <input
                        type="text"
                        value={quotation.fromAddress.coverage}
                        onChange={(e) => setQuotation({
                          ...quotation,
                          fromAddress: { ...quotation.fromAddress, coverage: e.target.value }
                        })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* SECTION 3: LINE ITEMS, HARDWARE & STOCK PICKER */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('items')}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left bg-slate-50/70 hover:bg-slate-100/70 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4 text-orange-600" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  3. Line Items & Product Hardware ({quotation.items.length})
                </span>
              </div>
              {openSections.items ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {openSections.items && (
              <div className="p-5 space-y-4 text-xs">
                
                {/* Add Item Actions */}
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveItemIndexForStock(null);
                      setIsStockModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-orange-950 bg-orange-100 hover:bg-orange-200 border border-orange-300 transition-colors"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-orange-700" />
                    <span>Select From Stock Catalog</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAddItem()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add Custom Item</span>
                  </button>
                </div>

                {/* Items List */}
                <div className="space-y-3">
                  {quotation.items.map((item, idx) => (
                    <div 
                      key={item.id} 
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 relative group hover:border-orange-300 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[11px] text-orange-600 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                          Item #{idx + 1}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove Line Item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Item Fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                        
                        {/* Image Preview & Change */}
                        <div className="sm:col-span-3 flex items-center gap-2">
                          <div className="w-14 h-14 rounded-xl border border-slate-200 bg-white p-1 overflow-hidden shrink-0 flex items-center justify-center shadow-2xs">
                            {item.imageUrl ? (
                              <img src={item.imageUrl} alt="Item" className="w-full h-full object-contain" />
                            ) : (
                              <span className="text-[10px] text-slate-400">No Image</span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveItemIndexForStock(idx);
                              setIsStockModalOpen(true);
                            }}
                            className="text-[10px] font-semibold text-blue-700 hover:underline leading-tight"
                          >
                            Change Photo
                          </button>
                        </div>

                        {/* Description */}
                        <div className="sm:col-span-5">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                            Description
                          </label>
                          <textarea
                            rows={2}
                            value={item.description}
                            onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                            placeholder="Enter item description (press Enter for new line)"
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold focus:outline-none focus:border-blue-600 bg-white resize-y"
                          />
                        </div>

                        {/* Qty */}
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                            Qty
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={item.qty}
                            onChange={(e) => handleItemChange(idx, 'qty', e.target.value)}
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-bold text-center focus:outline-none focus:border-blue-600 bg-white"
                          />
                        </div>

                        {/* Rate */}
                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                            Rate (₹)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.rate}
                            onChange={(e) => handleItemChange(idx, 'rate', e.target.value)}
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-mono font-medium text-right focus:outline-none focus:border-blue-600 bg-white"
                          />
                        </div>

                      </div>

                      {/* Calculated Amount */}
                      <div className="pt-2 border-t border-slate-200/60 flex justify-between items-center text-[11px]">
                        <span className="text-slate-500">
                          Calculation: {item.qty} × ₹{Number(item.rate).toFixed(2)}
                        </span>
                        <span className="font-mono font-bold text-slate-900">
                          Amount: ₹{Number(item.amount).toFixed(2)}
                        </span>
                      </div>

                    </div>
                  ))}
                </div>

              </div>
            )}
          </div>

          {/* SECTION 4: TAX & FINANCIAL CALCULATIONS */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('financials')}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left bg-slate-50/70 hover:bg-slate-100/70 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Calculator className="w-4 h-4 text-orange-600" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  4. Tax Rates & Financial Calculations
                </span>
              </div>
              {openSections.financials ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {openSections.financials && (
              <div className="p-5 space-y-4 text-xs">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Applicable Tax Rate (%)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={quotation.taxRate}
                          onChange={(e) => updateFinancials(quotation.items, Number(e.target.value) || 0)}
                          className="w-24 px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-center focus:outline-none focus:border-blue-600"
                        />
                        <span className="text-slate-500 font-semibold">% (e.g. 10% or 18% GST)</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Discount (- ₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={quotation.discount ?? 0}
                          onChange={(e) =>
                            updateFinancials(
                              quotation.items,
                              quotation.taxRate,
                              Math.max(0, Number(e.target.value) || 0),
                              quotation.roundOff ?? 0
                            )
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-center focus:outline-none focus:border-blue-600"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Round Off (- ₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={quotation.roundOff ?? 0}
                          onChange={(e) =>
                            updateFinancials(
                              quotation.items,
                              quotation.taxRate,
                              quotation.discount ?? 0,
                              Math.max(0, Number(e.target.value) || 0)
                            )
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-center focus:outline-none focus:border-blue-600"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Summary Box in form */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Sub Total:</span>
                      <span className="font-mono font-bold">₹{Number(quotation.subTotal).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Tax Amount ({quotation.taxRate}%):</span>
                      <span className="font-mono font-bold">₹{Number(quotation.taxAmount).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Discount (-):</span>
                      <span className="font-mono font-bold">-₹{Number(quotation.discount ?? 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Round Off (-):</span>
                      <span className="font-mono font-bold">-₹{Number(quotation.roundOff ?? 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-900 font-extrabold pt-1 border-t border-slate-200">
                      <span>Grand Total:</span>
                      <span className="font-mono text-orange-600">₹{Number(quotation.total).toFixed(2)}</span>
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* SECTION 5: SYSTEM FEATURES & SPECIFICATIONS */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('features')}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left bg-slate-50/70 hover:bg-slate-100/70 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Settings className="w-4 h-4 text-orange-600" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  5. System Features & Specifications ({quotation.featuresAndSpecs.length})
                </span>
              </div>
              {openSections.features ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {openSections.features && (
              <div className="p-5 space-y-3 text-xs">
                <p className="text-[11px] text-slate-500">
                  Hardware highlights and technical specifications printed under the table.
                </p>

                {quotation.featuresAndSpecs.map((spec, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={spec}
                      onChange={(e) => handleFeatureChange(i, e.target.value)}
                      className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveFeature(i)}
                      className="p-1 text-slate-400 hover:text-red-600 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddFeature}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline pt-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Feature Point</span>
                </button>
              </div>
            )}
          </div>

          {/* SECTION 6: TERMS & CONDITIONS */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('terms')}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left bg-slate-50/70 hover:bg-slate-100/70 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-orange-600" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  6. Terms & Conditions ({quotation.termsAndConditions.length})
                </span>
              </div>
              {openSections.terms ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {openSections.terms && (
              <div className="p-5 space-y-3 text-xs">
                {quotation.termsAndConditions.map((term, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={term}
                      onChange={(e) => handleTermChange(i, e.target.value)}
                      className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveTerm(i)}
                      className="p-1 text-slate-400 hover:text-red-600 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAddTerm}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline pt-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Term Point</span>
                </button>
              </div>
            )}
          </div>

          {/* SECTION 7: CONTACT & SIGNATURE */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('contact')}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left bg-slate-50/70 hover:bg-slate-100/70 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Building className="w-4 h-4 text-orange-600" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  7. Contact Information & Corporate Seal
                </span>
              </div>
              {openSections.contact ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {openSections.contact && (
              <div className="p-5 space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Phone Numbers
                    </label>
                    <input
                      type="text"
                      value={quotation.contactInfo.phones}
                      onChange={(e) => setQuotation({
                        ...quotation,
                        contactInfo: { ...quotation.contactInfo, phones: e.target.value }
                      })}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Official Email
                    </label>
                    <input
                      type="text"
                      value={quotation.contactInfo.email}
                      onChange={(e) => setQuotation({
                        ...quotation,
                        contactInfo: { ...quotation.contactInfo, email: e.target.value }
                      })}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Operating Location
                    </label>
                    <input
                      type="text"
                      value={quotation.contactInfo.location}
                      onChange={(e) => setQuotation({
                        ...quotation,
                        contactInfo: { ...quotation.contactInfo, location: e.target.value }
                      })}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Signatory Title
                  </label>
                  <input
                    type="text"
                    value={quotation.signatoryTitle}
                    onChange={(e) => setQuotation({ ...quotation, signatoryTitle: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>
            )}
          </div>

        </div>

        {/* ====================================================
            RIGHT COLUMN: LIVE REAL-TIME PRINTABLE PREVIEW SHEET
            ==================================================== */}
        <div className="lg:col-span-6 quotation-preview-container sticky top-6 max-h-[calc(100vh-2rem)] overflow-y-auto pr-1 print:pr-0 print:max-h-none print:overflow-visible">

          {/* Interactive Document Renderer */}
          <QuotationPreviewDocument quotation={quotation} />

        </div>

      </div>

      {/* STOCK HARDWARE IMAGE PICKER MODAL */}
      <StockImagePickerModal
        isOpen={isStockModalOpen}
        onClose={() => {
          setIsStockModalOpen(false);
          setActiveItemIndexForStock(null);
        }}
        onSelectStockItem={handleStockItemSelected}
        onDirectImageSelected={handleDirectImageSelected}
      />

      {/* SAVED QUOTATIONS HISTORY MODAL */}
      {isHistoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-5 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Saved Quotations Repository</h3>
              <button
                type="button"
                onClick={() => setIsHistoryModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            {savedQuotes.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                No quotations saved yet. Click "Save Quote" on the toolbar to store your current proposal.
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {savedQuotes.map((q) => (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition-colors flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{q.quotationNo}</p>
                      <p className="text-[11px] text-slate-500">
                        Client: {q.toAddress.clientName || 'N/A'} • Total: ₹{Number(q.total).toFixed(2)} • {q.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleLoadSavedQuote(q)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await quotationService.deleteQuotation(q.id);
                            setSavedQuotes(quotationService.getAllQuotations());
                          } catch (err) {
                            showToast(err instanceof Error ? err.message : 'Failed to delete quotation.');
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={isNewQuoteConfirmOpen}
        title="Start New Quotation"
        message="Create a new quotation? Any unsaved changes on the current quotation will be discarded."
        confirmLabel="Create New"
        tone="primary"
        onConfirm={confirmNewQuotation}
        onCancel={() => setIsNewQuoteConfirmOpen(false)}
      />

    </div>
  );
};
