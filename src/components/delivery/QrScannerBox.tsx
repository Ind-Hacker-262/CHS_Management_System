import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, StopCircle, Upload, AlertCircle } from 'lucide-react';

interface QrScannerBoxProps {
  onScan: (rawText: string) => void;
}

/** Mobile-friendly QR scanner supporting live rear camera (iOS Safari + Android Chrome) and QR image upload via jsQR. */
export const QrScannerBox: React.FC<QrScannerBoxProps> = ({ onScan }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setScanError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError(
        'Live camera is unavailable in this browser/context. Use "Scan from QR Photo" or enter the code below.'
      );
      return;
    }

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      const video = videoRef.current;
      if (!video) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      // Keep playsinline attribute explicitly for iOS Safari WebKit
      video.setAttribute('playsinline', 'true');
      video.muted = true;
      video.srcObject = stream;
      setIsScanning(true);

      await video.play();

      const scanFrame = () => {
        const v = videoRef.current;
        const canvas = canvasRef.current;
        if (!v || !canvas || !streamRef.current) return;

        if (v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0) {
          canvas.width = v.videoWidth;
          canvas.height = v.videoHeight;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
              inversionAttempts: 'attemptBoth',
            });
            if (decoded?.data) {
              stopCamera();
              onScan(decoded.data);
              return;
            }
          }
        }
        rafRef.current = requestAnimationFrame(scanFrame);
      };

      rafRef.current = requestAnimationFrame(scanFrame);
    } catch (err) {
      const wasCancelled = err instanceof DOMException && err.name === 'AbortError' && !streamRef.current;
      stopCamera();
      if (wasCancelled) return;
      const detail = err instanceof Error ? ` (${err.name}: ${err.message})` : '';
      setScanError(
        `Could not open camera${detail}. Use "Scan from QR Photo" to open your iPhone camera directly, or enter the CHS code below.`
      );
    }
  };

  const handlePhotoScan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setScanError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current || document.createElement('canvas');
        const maxDim = 1000;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });
        if (decoded?.data) {
          onScan(decoded.data);
        } else {
          setScanError('No QR code detected in that photo. Try a clearer photo or enter the 12-character code.');
        }
      };
      img.onerror = () => setScanError('Could not read the selected image.');
      img.src = reader.result as string;
    };
    reader.onerror = () => setScanError('Failed to read the selected image file.');
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2.5">
        {!isScanning ? (
          <button
            type="button"
            onClick={startCamera}
            className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
          >
            <Camera className="w-4 h-4" />
            <span>Scan Box QR (Camera)</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopCamera}
            className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 shadow-xs transition-colors"
          >
            <StopCircle className="w-4 h-4" />
            <span>Stop Camera</span>
          </button>
        )}

        <label className="flex-1 min-w-[160px] cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-colors">
          <Upload className="w-4 h-4" />
          <span>Scan from QR Photo</span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handlePhotoScan}
            className="hidden"
          />
        </label>
      </div>

      {/* Keep <video> always mounted so iOS Safari binds srcObject & plays immediately on click */}
      <div
        className={
          isScanning
            ? 'relative rounded-2xl overflow-hidden bg-slate-950 border-2 border-blue-500 aspect-[4/3] max-h-80 mx-auto'
            : 'hidden'
        }
      >
        <video
          ref={videoRef}
          playsInline
          autoPlay
          muted
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-44 h-44 border-2 border-emerald-400 rounded-2xl shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
        </div>
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-slate-950/80 text-white text-[10px] font-semibold px-3 py-1 rounded-full whitespace-nowrap">
          Point camera at Box QR code
        </span>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {scanError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{scanError}</span>
        </div>
      )}
    </div>
  );
};
