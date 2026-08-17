import React, { useEffect } from 'react';
import { X, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { getSinglePhotoDownloadUrl } from '../services/api.js';

export const PhotoLightbox = ({ photo, photos = [], onClose, onNavigate }) => {
  if (!photo) return null;

  const currentIndex = photos.findIndex((p) => p.id === photo.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < photos.length - 1;

  const handlePrev = (e) => {
    e?.stopPropagation();
    if (hasPrev) onNavigate(photos[currentIndex - 1]);
  };

  const handleNext = (e) => {
    e?.stopPropagation();
    if (hasNext) onNavigate(photos[currentIndex + 1]);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) handlePrev();
      if (e.key === 'ArrowRight' && hasNext) handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, photos]);

  const downloadUrl = getSinglePhotoDownloadUrl(photo.id);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-xl animate-in fade-in duration-200"
    >
      {/* Top Header Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute top-0 inset-x-0 p-4 flex items-center justify-between z-10 glass-panel border-b-0"
      >
        <div className="text-sm font-medium text-slate-200 truncate max-w-xs sm:max-w-md">
          {photo.filename || 'Photo Preview'}
        </div>
        <div className="flex items-center gap-3">
          <a
            href={downloadUrl}
            download
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </a>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Navigation Arrows */}
      {hasPrev && (
        <button
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-2xl glass-panel text-slate-300 hover:text-white hover:scale-110 transition-all z-20 cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {hasNext && (
        <button
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-2xl glass-panel text-slate-300 hover:text-white hover:scale-110 transition-all z-20 cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Main Image Display */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-5xl max-h-[80vh] flex items-center justify-center p-2"
      >
        <img
          src={photo.url}
          alt={photo.filename || 'Preview'}
          className="max-w-full max-h-[75vh] object-contain rounded-2xl shadow-2xl border border-slate-800"
        />
      </div>
    </div>
  );
};
