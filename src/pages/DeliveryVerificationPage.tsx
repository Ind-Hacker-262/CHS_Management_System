import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { StockItem } from '../types/quotation';
import type { DeliveryStockLine, DeliveryVerification } from '../types/delivery';
import { quotationService, compressImageFile } from '../services/quotationService';
import { deliveryService, parseScannedTrackingCode } from '../services/deliveryService';
import { QrScannerBox } from '../components/delivery/QrScannerBox';
import { QrLabelModal } from '../components/delivery/QrLabelModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import {
  QrCode,
  PackagePlus,
  ScanLine,
  Camera,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Search,
  Package,
  Truck,
  ClipboardCheck,
  Lock,
  Loader2,
} from 'lucide-react';

export const DeliveryVerificationPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin =
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'DIRECTOR' ||
    user?.username.toLowerCase() === 'darshan262';
  const hasAccess = isAdmin || user?.assignedModules?.includes('delivery');

  const [activeTab, setActiveTab] = useState<'scan' | 'create' | 'history'>(() =>
    isAdmin ? 'create' : 'scan'
  );
  const [deliveries, setDeliveries] = useState<DeliveryVerification[]>(() => deliveryService.getAll());
  const [stockCatalog, setStockCatalog] = useState<StockItem[]>(() => quotationService.getStockCatalog());
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Create Dispatch state
  const [dispatchPhotoUrl, setDispatchPhotoUrl] = useState('');
  const [selectedStockLines, setSelectedStockLines] = useState<DeliveryStockLine[]>([]);
  const [additionalItems, setAdditionalItems] = useState<DeliveryStockLine[]>([]);
  const [extraItemName, setExtraItemName] = useState('');
  const [extraItemQty, setExtraItemQty] = useState<number>(1);
  const [stockSearch, setStockSearch] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [destination, setDestination] = useState('');
  const [dispatchNote, setDispatchNote] = useState('');
  const [isSavingDispatch, setIsSavingDispatch] = useState(false);

  // QR Label Modal & Delete Confirm
  const [qrModalDelivery, setQrModalDelivery] = useState<DeliveryVerification | null>(null);
  const [pendingDelete, setPendingDelete] = useState<DeliveryVerification | null>(null);

  // Scan & Confirm state
  const detailsCardRef = useRef<HTMLDivElement | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [scannedDelivery, setScannedDelivery] = useState<DeliveryVerification | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedAnimKey, setVerifiedAnimKey] = useState(0);
  const [receivedPhotoUrl, setReceivedPhotoUrl] = useState('');
  const [receiverNote, setReceiverNote] = useState('');
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  // History filter
  const [historyFilter, setHistoryFilter] = useState<'ALL' | 'DISPATCHED' | 'DELIVERED'>('ALL');
  const [historySearch, setHistorySearch] = useState('');

  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setFeedback({ type, message });
    toastTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
      toastTimerRef.current = null;
    }, type === 'error' ? 5000 : 3000);
  };

  useEffect(() => {
    if (!hasAccess) return;
    void deliveryService
      .fetchAll()
      .then(setDeliveries)
      .catch((err) =>
        showToast(err instanceof Error ? err.message : 'Failed to load deliveries.', 'error')
      );
    void quotationService
      .fetchStockCatalog()
      .then(setStockCatalog)
      .catch(() => {});
  }, [hasAccess]);

  if (!hasAccess) {
    return (
      <div className="max-w-xl mx-auto mt-16 bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Module Access Restricted</h2>
        <p className="text-xs text-slate-500">
          Ask an administrator to assign the <strong>Delivery Verification</strong> module to your account.
        </p>
      </div>
    );
  }

  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 600);
      setter(compressed);
    } catch {
      showToast('Could not process uploaded photo.', 'error');
    }
  };

  const handleToggleStockItem = (stock: StockItem) => {
    setSelectedStockLines((prev) => {
      const exists = prev.find((line) => line.stockItemId === stock.id);
      if (exists) {
        return prev.map((line) =>
          line.stockItemId === stock.id ? { ...line, qty: line.qty + 1 } : line
        );
      }
      return [
        ...prev,
        {
          stockItemId: stock.id,
          name: stock.name,
          qty: 1,
          imageUrl: stock.imageUrl,
          isAdditional: false,
        },
      ];
    });
  };

  const handleAddAdditionalItem = () => {
    if (!extraItemName.trim()) return;
    setAdditionalItems((prev) => [
      ...prev,
      {
        name: extraItemName.trim(),
        qty: Math.max(1, Number(extraItemQty) || 1),
        isAdditional: true,
      },
    ]);
    setExtraItemName('');
    setExtraItemQty(1);
  };

  const handleCreateDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchPhotoUrl) {
      showToast('Please upload or capture a dispatch box photo first.', 'error');
      return;
    }
    if (selectedStockLines.length === 0 && additionalItems.length === 0) {
      showToast('Please select at least one stock item or add an additional item.', 'error');
      return;
    }

    setIsSavingDispatch(true);
    try {
      const created = await deliveryService.createDispatch({
        dispatchPhotoUrl,
        stockItems: selectedStockLines,
        additionalItems,
        note: dispatchNote.trim(),
        customerName: customerName.trim(),
        destination: destination.trim(),
        createdBy: user?.username || 'staff',
        createdByName: user?.name || user?.username || 'Staff',
      });
      setDeliveries(deliveryService.getAll());
      setQrModalDelivery(created);
      setDispatchPhotoUrl('');
      setSelectedStockLines([]);
      setAdditionalItems([]);
      setCustomerName('');
      setDestination('');
      setDispatchNote('');
      showToast(`Generated tracking code ${created.trackingCode}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create dispatch.', 'error');
    } finally {
      setIsSavingDispatch(false);
    }
  };

  const handleLookupCode = async (raw: string) => {
    setLookupError(null);
    setConfirmError(null);
    setReceivedPhotoUrl('');
    setReceiverNote('');

    const normalized = parseScannedTrackingCode(raw);
    if (!normalized) {
      setScannedDelivery(null);
      setLookupError('Invalid QR/code format. Expected 12-character code starting with CHS (e.g. CHS51496BG15).');
      return;
    }
    setManualCode(normalized);
    setIsVerifying(true);

    try {
      const found = await deliveryService.findByTrackingCode(normalized);
      if (!found) {
        setScannedDelivery(null);
        setLookupError(`No dispatch found for tracking code "${normalized}".`);
        return;
      }
      setScannedDelivery(found);
      setVerifiedAnimKey((k) => k + 1);
      showToast(`Code ${found.trackingCode} verified!`);
      requestAnimationFrame(() =>
        detailsCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      );
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Failed to look up tracking code.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleConfirmDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scannedDelivery) return;
    if (!receivedPhotoUrl) {
      const msg = 'Please capture or upload the received box photo to confirm.';
      setConfirmError(msg);
      showToast(msg, 'error');
      return;
    }

    setConfirmError(null);
    setIsConfirming(true);
    try {
      const updated = await deliveryService.confirmReceipt(scannedDelivery.id, {
        receivedPhotoUrl,
        receiverNote,
        confirmedBy: user?.username || 'tech',
        confirmedByName: user?.name || user?.username || 'Technician',
      });
      setScannedDelivery(updated);
      setVerifiedAnimKey((k) => k + 1);
      setDeliveries(deliveryService.getAll());
      setReceivedPhotoUrl('');
      setReceiverNote('');
      showToast(`Delivery ${updated.trackingCode} confirmed!`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to confirm delivery.';
      setConfirmError(msg);
      showToast(msg, 'error');
    } finally {
      setIsConfirming(false);
    }
  };

  const confirmDeleteDispatch = async () => {
    if (!pendingDelete) return;
    try {
      await deliveryService.deleteDispatch(pendingDelete.id);
      setDeliveries(deliveryService.getAll());
      if (scannedDelivery?.id === pendingDelete.id) setScannedDelivery(null);
      setPendingDelete(null);
      showToast('Delivery record deleted.');
    } catch (err) {
      setPendingDelete(null);
      showToast(err instanceof Error ? err.message : 'Failed to delete record.', 'error');
    }
  };

  const filteredStock = stockCatalog.filter((s) =>
    s.name.toLowerCase().includes(stockSearch.toLowerCase())
  );

  const filteredDeliveries = deliveries.filter((d) => {
    const matchesStatus = historyFilter === 'ALL' || d.status === historyFilter;
    const q = historySearch.toLowerCase();
    const matchesSearch =
      !q ||
      d.trackingCode.toLowerCase().includes(q) ||
      (d.customerName || '').toLowerCase().includes(q) ||
      (d.destination || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-10">
      {feedback && (
        <div
          className={`fixed top-4 right-4 left-4 sm:left-auto z-50 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold border animate-verify-pop ${
            feedback.type === 'error'
              ? 'bg-red-950 text-red-100 border-red-700'
              : 'bg-slate-900 text-white border-slate-700'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Header & Mobile-Friendly Tabs */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                Delivery Verification
              </h1>
              <p className="text-xs text-slate-500">
                Box QR dispatch tracking & field technician receipt confirmation
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('scan')}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'scan'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ScanLine className="w-4 h-4 shrink-0" />
            <span className="truncate">Scan &amp; Verify</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('create')}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'create'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <PackagePlus className="w-4 h-4 shrink-0" />
            <span className="truncate">Create Box QR</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'history'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Truck className="w-4 h-4 shrink-0" />
            <span className="truncate">Dispatches ({deliveries.length})</span>
          </button>
        </div>
      </div>

      {/* ============================================================
          TAB 1: TECH PERSON SCAN QR & CONFIRM DELIVERY
          ============================================================ */}
      {activeTab === 'scan' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">1. Scan Box QR Code</h2>
              <p className="text-xs text-slate-500">
                Scan the QR sticker on the box or enter the 12-character CHS tracking code.
              </p>
            </div>

            <QrScannerBox onScan={handleLookupCode} />

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleLookupCode(manualCode);
              }}
              className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100"
            >
              <input
                type="text"
                value={manualCode}
                onChange={(e) =>
                  setManualCode(e.target.value.replace(/\s+/g, '').toUpperCase().slice(0, 12))
                }
                placeholder="Enter 12-char code (e.g. CHS51496BG15)"
                className="flex-1 px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-mono font-bold uppercase tracking-wider focus:outline-none focus:border-blue-600"
              />
              <button
                type="submit"
                disabled={isVerifying}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 transition-all active:scale-95 flex items-center justify-center gap-2 shrink-0"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify Code</span>
                  </>
                )}
              </button>
            </form>

            {lookupError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{lookupError}</span>
              </div>
            )}
          </div>

          {scannedDelivery && (
            <div
              ref={detailsCardRef}
              key={`${scannedDelivery.id}-${verifiedAnimKey}`}
              className="bg-white rounded-2xl p-4 sm:p-6 border border-emerald-200 shadow-xs space-y-5 animate-verify-pop scroll-mt-4"
            >
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {scannedDelivery.status === 'DELIVERED'
                    ? 'Code Verified — Delivery Already Confirmed'
                    : 'Code Verified — Check Box & Confirm Receipt Below'}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Tracking Code
                  </span>
                  <span className="font-mono text-lg font-black text-blue-700 tracking-wider">
                    {scannedDelivery.trackingCode}
                  </span>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    scannedDelivery.status === 'DELIVERED'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}
                >
                  {scannedDelivery.status === 'DELIVERED' ? 'Delivered & Confirmed' : 'Dispatched — Awaiting Receipt'}
                </span>
              </div>

              {/* Dispatch Info + Packed Photo */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-5 space-y-2">
                  <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Dispatch Packing Photo
                  </p>
                  <img
                    src={scannedDelivery.dispatchPhotoUrl}
                    alt="Dispatched Box"
                    className="w-full max-h-64 object-contain rounded-xl border border-slate-200 bg-slate-50"
                  />
                  <div className="text-[11px] text-slate-500 space-y-0.5 pt-1">
                    <p>
                      <strong>Packed By:</strong> {scannedDelivery.createdByName}
                    </p>
                    <p>
                      <strong>Dispatched:</strong>{' '}
                      {new Date(scannedDelivery.createdAt).toLocaleString()}
                    </p>
                    {scannedDelivery.customerName && (
                      <p>
                        <strong>Customer / Site:</strong> {scannedDelivery.customerName}
                        {scannedDelivery.destination ? ` — ${scannedDelivery.destination}` : ''}
                      </p>
                    )}
                  </div>
                </div>

                <div className="md:col-span-7 space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                      Items in Box ({scannedDelivery.stockItems.length + scannedDelivery.additionalItems.length})
                    </h3>
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs">
                      {scannedDelivery.stockItems.map((item, idx) => (
                        <div key={`st_${idx}`} className="p-2.5 flex items-center justify-between gap-3 bg-white">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                className="w-9 h-9 rounded-lg object-contain border border-slate-200 shrink-0"
                              />
                            ) : (
                              <Package className="w-5 h-5 text-slate-400 shrink-0" />
                            )}
                            <span className="font-semibold text-slate-900 truncate">{item.name}</span>
                          </div>
                          <span className="font-mono font-bold text-blue-700 shrink-0">
                            Qty: {item.qty}
                          </span>
                        </div>
                      ))}
                      {scannedDelivery.additionalItems.map((item, idx) => (
                        <div key={`ex_${idx}`} className="p-2.5 flex items-center justify-between gap-3 bg-slate-50/70">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="px-1.5 py-0.5 rounded bg-orange-100 text-orange-700 text-[10px] font-bold uppercase shrink-0">
                              Extra
                            </span>
                            <span className="font-semibold text-slate-900 truncate">{item.name}</span>
                          </div>
                          <span className="font-mono font-bold text-slate-800 shrink-0">
                            Qty: {item.qty}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {scannedDelivery.note && (
                    <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-slate-800">
                      <span className="font-bold text-blue-900 block mb-0.5">Dispatch Note:</span>
                      <p className="whitespace-pre-line">{scannedDelivery.note}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Confirm Receipt Form OR Already Delivered Summary */}
              {scannedDelivery.status === 'DISPATCHED' ? (
                <form
                  onSubmit={handleConfirmDelivery}
                  className="pt-4 border-t border-slate-200 space-y-4"
                >
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                    <span>2. Upload Received Box Photo &amp; Confirm Receipt</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                    <div className="space-y-2">
                      <label className="cursor-pointer w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300">
                        <Camera className="w-4 h-4" />
                        <span>
                          {receivedPhotoUrl ? 'Change Received Photo' : 'Take / Upload Received Photo *'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          onChange={(e) =>
                            void handlePhotoUpload(e, (url) => {
                              setReceivedPhotoUrl(url);
                              setConfirmError(null);
                            })
                          }
                          className="hidden"
                        />
                      </label>
                      {receivedPhotoUrl && (
                        <img
                          src={receivedPhotoUrl}
                          alt="Received Proof"
                          className="w-full max-h-48 object-contain rounded-xl border border-emerald-300 bg-slate-50"
                        />
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-700">
                        Receiver Note (Optional)
                      </label>
                      <textarea
                        rows={3}
                        value={receiverNote}
                        onChange={(e) => setReceiverNote(e.target.value)}
                        placeholder="Condition on arrival, handover person, remarks..."
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>

                  {confirmError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 animate-shake">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{confirmError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isConfirming}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 transition-all active:scale-95 shadow-sm flex items-center justify-center gap-2"
                  >
                    {isConfirming ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Confirming...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirm Delivery Received</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="pt-4 border-t border-slate-200 bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 space-y-3 animate-verify-pop">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      Delivery Confirmed by {scannedDelivery.confirmedByName} on{' '}
                      {scannedDelivery.confirmedAt
                        ? new Date(scannedDelivery.confirmedAt).toLocaleString()
                        : ''}
                    </span>
                  </div>
                  {scannedDelivery.receiverNote && (
                    <p className="text-xs text-slate-700">
                      <strong>Note:</strong> {scannedDelivery.receiverNote}
                    </p>
                  )}
                  {scannedDelivery.receivedPhotoUrl && (
                    <img
                      src={scannedDelivery.receivedPhotoUrl}
                      alt="Confirmed Receipt"
                      className="max-h-52 rounded-xl border border-emerald-200 bg-white object-contain"
                    />
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          TAB 2: CREATE DISPATCH & GENERATE CHS 12-CHAR + QR
          ============================================================ */}
      {activeTab === 'create' && (
        <form onSubmit={handleCreateDispatch} className="space-y-5">
          {/* 1. Required Dispatch Photo */}
          <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">1. Dispatch Box Photo *</h2>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <label className="w-full sm:w-auto cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors">
                <Camera className="w-4 h-4" />
                <span>{dispatchPhotoUrl ? 'Replace Photo' : 'Capture / Upload Box Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => void handlePhotoUpload(e, setDispatchPhotoUrl)}
                  className="hidden"
                />
              </label>
              {dispatchPhotoUrl && (
                <img
                  src={dispatchPhotoUrl}
                  alt="Dispatch Box Preview"
                  className="w-36 h-36 object-contain rounded-xl border border-slate-200 bg-slate-50"
                />
              )}
            </div>
          </div>

          {/* 2. Stock Catalog Items */}
          <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                2. Select Hardware from Stock ({selectedStockLines.length} selected)
              </h2>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={stockSearch}
                  onChange={(e) => setStockSearch(e.target.value)}
                  placeholder="Search stock..."
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            {stockCatalog.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                No stock items in catalog yet. You can add additional items below or add stock in Hardware &amp; Pricing.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
                {filteredStock.map((item) => {
                  const selected = selectedStockLines.find((s) => s.stockItemId === item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleToggleStockItem(item)}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors ${
                        selected
                          ? 'border-blue-600 bg-blue-50/70'
                          : 'border-slate-200 hover:border-blue-300 bg-white'
                      }`}
                    >
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-10 h-10 rounded-lg object-contain border border-slate-200 bg-white shrink-0"
                        />
                      ) : (
                        <Package className="w-6 h-6 text-slate-300 shrink-0" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 truncate">{item.name}</p>
                        <p className="text-[10px] text-slate-500">
                          {item.category} {selected ? `• Qty: ${selected.qty}` : '• Tap to add'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {selectedStockLines.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                {selectedStockLines.map((line) => (
                  <div
                    key={line.stockItemId}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <span className="font-semibold text-slate-900 truncate">{line.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="number"
                        min={1}
                        value={line.qty}
                        onChange={(e) => {
                          const q = Math.max(1, Number(e.target.value) || 1);
                          setSelectedStockLines((prev) =>
                            prev.map((s) =>
                              s.stockItemId === line.stockItemId ? { ...s, qty: q } : s
                            )
                          );
                        }}
                        className="w-16 px-2 py-1 border border-slate-300 rounded-lg text-center font-mono font-bold bg-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedStockLines((prev) =>
                            prev.filter((s) => s.stockItemId !== line.stockItemId)
                          )
                        }
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Additional Items & Note */}
          <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              3. Additional Items &amp; Dispatch Note
            </h2>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={extraItemName}
                onChange={(e) => setExtraItemName(e.target.value)}
                placeholder="Additional item (e.g. Mounting Clamps, PVC Box)"
                className="flex-1 px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:border-blue-600"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={extraItemQty}
                  onChange={(e) => setExtraItemQty(Math.max(1, Number(e.target.value) || 1))}
                  className="w-20 px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono font-bold text-center"
                />
                <button
                  type="button"
                  onClick={handleAddAdditionalItem}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Item</span>
                </button>
              </div>
            </div>

            {additionalItems.length > 0 && (
              <div className="space-y-1.5">
                {additionalItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-orange-50/50 border border-orange-200 text-xs"
                  >
                    <span className="font-semibold text-slate-900">
                      {item.name} <span className="font-mono text-orange-700">× {item.qty}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAdditionalItems((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Customer / Client (Optional)
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Client or Project name"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Site / Destination (Optional)
                </label>
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Delivery location"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Note
              </label>
              <textarea
                rows={2}
                value={dispatchNote}
                onChange={(e) => setDispatchNote(e.target.value)}
                placeholder="Instructions for tech person or box contents note..."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:border-blue-600"
              />
            </div>

            <button
              type="submit"
              disabled={isSavingDispatch}
              className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 shadow-sm transition-colors inline-flex items-center justify-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              <span>
                {isSavingDispatch ? 'Generating...' : 'Generate Unique CHS Code & QR'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* ============================================================
          TAB 3: ALL DISPATCHES & HISTORY
          ============================================================ */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search CHS code or customer..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-600"
              />
            </div>
            <div className="flex gap-1.5">
              {(['ALL', 'DISPATCHED', 'DELIVERED'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setHistoryFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold ${
                    historyFilter === st
                      ? 'bg-orange-500 text-white'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredDeliveries.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
              No delivery dispatches found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDeliveries.map((d) => (
                <div
                  key={d.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3 shadow-2xs"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={d.dispatchPhotoUrl}
                      alt={d.trackingCode}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-black text-blue-700">
                          {d.trackingCode}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            d.status === 'DELIVERED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {d.status}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-800 truncate mt-0.5">
                        {d.customerName || 'Dispatch Box'}
                        {d.destination ? ` • ${d.destination}` : ''}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {d.stockItems.length + d.additionalItems.length} item(s) •{' '}
                        {new Date(d.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                    <button
                      type="button"
                      onClick={() => setQrModalDelivery(d)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 inline-flex items-center gap-1"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>QR Label</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setScannedDelivery(d);
                          setManualCode(d.trackingCode);
                          setLookupError(null);
                          setConfirmError(null);
                          setReceivedPhotoUrl('');
                          setReceiverNote('');
                          setVerifiedAnimKey((k) => k + 1);
                          setActiveTab('scan');
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700"
                      >
                        {d.status === 'DISPATCHED' ? 'Verify' : 'Details'}
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => setPendingDelete(d)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                          title="Delete Dispatch"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <QrLabelModal delivery={qrModalDelivery} onClose={() => setQrModalDelivery(null)} />

      <ConfirmModal
        isOpen={!!pendingDelete}
        title="Delete Delivery Record"
        message={`Remove delivery dispatch ${pendingDelete?.trackingCode}?`}
        confirmLabel="Delete"
        onConfirm={confirmDeleteDispatch}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};

