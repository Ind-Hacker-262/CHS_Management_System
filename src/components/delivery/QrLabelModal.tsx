import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { DeliveryVerification } from '../../types/delivery';
import { X, Download, Printer, PackageCheck } from 'lucide-react';

interface QrLabelModalProps {
  delivery: DeliveryVerification | null;
  onClose: () => void;
}

/** Displays a printable/downloadable Box QR Sticker for a dispatch record. */
export const QrLabelModal: React.FC<QrLabelModalProps> = ({ delivery, onClose }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (!delivery) return;
    let active = true;
    void QRCode.toDataURL(delivery.trackingCode, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
    }).then((url) => {
      if (active) setQrDataUrl(url);
    });
    return () => {
      active = false;
    };
  }, [delivery]);

  if (!delivery) return null;

  const totalItemsCount = delivery.stockItems.length + delivery.additionalItems.length;

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${delivery.trackingCode}-QR.png`;
    link.click();
  };

  const handlePrintSticker = () => {
    if (!qrDataUrl) return;
    const win = window.open('', '_blank', 'width=420,height=540');
    if (!win) return;
    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>${delivery.trackingCode} Box Label</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; display: flex; justify-content: center; padding: 16px; margin: 0; }
            .card { border: 2px solid #0f172a; border-radius: 12px; padding: 18px; width: 320px; text-align: center; }
            .brand { font-size: 13px; font-weight: 900; letter-spacing: 0.08em; text-transform: uppercase; color: #0f172a; }
            .sub { font-size: 10px; font-weight: 700; color: #475569; margin-bottom: 10px; }
            img { width: 220px; height: 220px; display: block; margin: 0 auto; }
            .code { font-family: monospace; font-size: 22px; font-weight: 900; letter-spacing: 0.12em; margin-top: 8px; color: #1d4ed8; }
            .meta { font-size: 11px; color: #334155; margin-top: 8px; border-top: 1px dashed #cbd5e1; padding-top: 8px; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="brand">CHS IT SOLUTIONS</div>
            <div class="sub">DELIVERY VERIFICATION BOX LABEL</div>
            <img src="${qrDataUrl}" alt="${delivery.trackingCode}" />
            <div class="code">${delivery.trackingCode}</div>
            <div class="meta">
              ${delivery.customerName ? `<div><strong>To:</strong> ${delivery.customerName}</div>` : ''}
              ${delivery.destination ? `<div>${delivery.destination}</div>` : ''}
              <div><strong>Items:</strong> ${totalItemsCount} • <strong>Date:</strong> ${new Date(delivery.createdAt).toLocaleDateString()}</div>
            </div>
          </div>
          <script>window.onload = () => { window.print(); };</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-5 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs">
            <PackageCheck className="w-4 h-4" />
            <span>Box QR Sticker Ready</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="border-2 border-slate-900 rounded-2xl p-4 bg-white space-y-2">
          <p className="text-xs font-black tracking-widest uppercase text-slate-900">
            CHS IT SOLUTIONS
          </p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Stick This QR on Dispatch Box
          </p>
          {qrDataUrl && (
            <img
              src={qrDataUrl}
              alt={`QR Code for ${delivery.trackingCode}`}
              className="w-52 h-52 mx-auto"
            />
          )}
          <p className="font-mono text-xl font-black tracking-widest text-blue-700">
            {delivery.trackingCode}
          </p>
          <div className="text-[11px] text-slate-600 border-t border-dashed border-slate-200 pt-2 space-y-0.5">
            {delivery.customerName && (
              <p className="font-bold text-slate-800">{delivery.customerName}</p>
            )}
            <p>
              {totalItemsCount} Item{totalItemsCount === 1 ? '' : 's'} •{' '}
              {new Date(delivery.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={handleDownloadQr}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Save QR PNG</span>
          </button>
          <button
            type="button"
            onClick={handlePrintSticker}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print Label</span>
          </button>
        </div>
      </div>
    </div>
  );
};
