import React, { useEffect, useState } from 'react';
import {
  FiX,
  FiZoomIn,
  FiZoomOut,
  FiRotateCw,
  FiDownload,
  FiExternalLink,
  FiFileText,
  FiAlertCircle,
} from 'react-icons/fi';

function inferMimeFromBytesAndUrl(bytes, url, headerMime) {
  if (bytes && bytes.length >= 4) {
    if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
      return 'application/pdf';
    }
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
      return 'image/png';
    }
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
      return 'image/jpeg';
    }
    if (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    ) {
      return 'image/webp';
    }
  }

  const cleanUrl = String(url || '').split('?')[0].toLowerCase();
  if (cleanUrl.endsWith('.pdf')) return 'application/pdf';
  if (cleanUrl.endsWith('.png')) return 'image/png';
  if (cleanUrl.endsWith('.webp')) return 'image/webp';
  if (cleanUrl.endsWith('.gif')) return 'image/gif';
  if (cleanUrl.endsWith('.svg')) return 'image/svg+xml';
  if (headerMime && headerMime !== 'application/octet-stream') return headerMime;
  return 'image/jpeg';
}

export default function DocumentPreviewModal({ doc, onClose }) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [objectUrl, setObjectUrl] = useState('');
  const [mimeType, setMimeType] = useState('image/jpeg');

  const sourceUrl = doc?.url || '';

  useEffect(() => {
    setZoom(1);
    setRotation(0);
    setError(false);

    if (!sourceUrl) {
      setLoading(false);
      setObjectUrl('');
      return;
    }

    if (sourceUrl.startsWith('data:')) {
      const mimeMatch = sourceUrl.match(/^data:([^;]+);/);
      setMimeType(mimeMatch ? mimeMatch[1] : 'image/jpeg');
      setObjectUrl(sourceUrl);
      setLoading(false);
      return;
    }

    let cancelled = false;
    let createdUrl = '';

    const loadPreviewBlob = async () => {
      try {
        setLoading(true);
        const res = await fetch(sourceUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const arrayBuffer = await res.arrayBuffer();
        if (cancelled) return;

        const bytes = new Uint8Array(arrayBuffer.slice(0, 16));
        const detectedMime = inferMimeFromBytesAndUrl(
          bytes,
          sourceUrl,
          res.headers.get('content-type')
        );
        const typedBlob = new Blob([arrayBuffer], { type: detectedMime });
        createdUrl = URL.createObjectURL(typedBlob);

        setMimeType(detectedMime);
        setObjectUrl(createdUrl);
        setError(false);
      } catch (err) {
        if (!cancelled) {
          // Fallback to direct URL rendering if fetch/CORS fails
          const clean = sourceUrl.split('?')[0].toLowerCase();
          setMimeType(clean.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
          setObjectUrl(sourceUrl);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPreviewBlob();

    return () => {
      cancelled = true;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [sourceUrl]);

  if (!doc) return null;

  const isPdf = mimeType === 'application/pdf';

  const handleDownload = async () => {
    try {
      const targetUrl = objectUrl || sourceUrl;
      if (!targetUrl) return;
      const ext = isPdf ? 'pdf' : mimeType.split('/')[1]?.split('+')[0] || 'jpg';
      const safeName = `${(doc.title || 'document').replace(/[^a-z0-9_-]+/gi, '_')}.${ext}`;
      const link = document.createElement('a');
      link.href = targetUrl;
      link.download = safeName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (_) {
      window.open(sourceUrl, '_blank', 'noreferrer');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <FiFileText size={16} />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-slate-900 truncate">{doc.title || 'Document Preview'}</h4>
              <p className="text-[11px] text-slate-500 uppercase font-semibold">
                {isPdf ? 'PDF Document' : 'Image Preview'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {!isPdf && !error && (
              <>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}
                  title="Zoom Out"
                  className="p-2 text-slate-600 hover:bg-slate-200/70 rounded-xl transition-colors"
                >
                  <FiZoomOut size={16} />
                </button>
                <span className="text-xs font-bold text-slate-600 min-w-[42px] text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))}
                  title="Zoom In"
                  className="p-2 text-slate-600 hover:bg-slate-200/70 rounded-xl transition-colors"
                >
                  <FiZoomIn size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  title="Rotate 90°"
                  className="p-2 text-slate-600 hover:bg-slate-200/70 rounded-xl transition-colors"
                >
                  <FiRotateCw size={16} />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleDownload}
              title="Download File"
              className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl flex items-center gap-1.5 transition-colors ml-1"
            >
              <FiDownload size={14} />
              <span className="hidden sm:inline">Download</span>
            </button>

            <a
              href={objectUrl || sourceUrl}
              target="_blank"
              rel="noreferrer"
              title="Open in New Tab"
              className="p-2 text-slate-600 hover:bg-slate-200/70 rounded-xl transition-colors"
            >
              <FiExternalLink size={16} />
            </a>

            <button
              type="button"
              onClick={onClose}
              title="Close Preview"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 rounded-xl transition-colors"
            >
              <FiX size={18} />
            </button>
          </div>
        </div>

        {/* Viewer Body */}
        <div className="flex-1 bg-slate-900/95 flex items-center justify-center p-4 overflow-auto min-h-[380px] max-h-[76vh]">
          {loading ? (
            <div className="text-center text-slate-300 space-y-2">
              <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
              <p className="text-xs font-semibold">Loading document preview...</p>
            </div>
          ) : error || !objectUrl ? (
            <div className="text-center text-slate-300 max-w-sm space-y-3 py-10">
              <FiAlertCircle size={36} className="mx-auto text-amber-400" />
              <p className="text-sm font-bold text-white">Unable to preview this file</p>
              <p className="text-xs text-slate-400">
                The file may have been removed from the server or uses an unsupported format.
              </p>
              <button
                type="button"
                onClick={handleDownload}
                className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-xl hover:bg-primary/90 inline-flex items-center gap-1.5"
              >
                <FiDownload size={14} /> Download File
              </button>
            </div>
          ) : isPdf ? (
            <iframe
              src={objectUrl}
              title={doc.title || 'PDF Preview'}
              className="w-full h-[70vh] rounded-xl bg-white border-0"
            />
          ) : (
            <img
              src={objectUrl}
              alt={doc.title || 'Document'}
              onError={() => setError(true)}
              style={{
                transform: `scale(${zoom}) rotate(${rotation}deg)`,
                transition: 'transform 150ms ease',
              }}
              className="max-h-[68vh] max-w-full object-contain rounded-lg shadow-lg select-none"
            />
          )}
        </div>
      </div>
    </div>
  );
}
