import React from 'react';
import { Download, Maximize2 } from 'lucide-react';
import { getSinglePhotoDownloadUrl } from '../services/api.js';

export const PhotoCard = ({ photo, onClick }) => {
  const downloadUrl = getSinglePhotoDownloadUrl(photo.id);

  const handleDownload = (e) => {
    e.stopPropagation();
    // Direct browser trigger
    window.location.href = downloadUrl;
  };

  const formattedSize = photo.size
    ? `${(photo.size / (1024 * 1024)).toFixed(2)} MB`
    : null;

  return (
    <div
      onClick={onClick}
      className="group relative glass-card rounded-2xl overflow-hidden cursor-pointer border border-slate-700/60 shadow-lg hover:shadow-indigo-500/10 hover:border-indigo-500/40 transition-all duration-300 transform hover:-translate-y-1 aspect-[4/3]"
    >
      <img
        src={photo.url}
        alt={photo.filename || 'Gallery photo'}
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* Dark Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3">
        {/* Top Actions */}
        <div className="flex justify-end">
          <span className="p-1.5 rounded-lg bg-slate-900/80 backdrop-blur text-white opacity-90 hover:opacity-100">
            <Maximize2 className="w-4 h-4" />
          </span>
        </div>

        {/* Bottom Details & Download */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">
              {photo.filename || 'Photo'}
            </p>
            {formattedSize && (
              <p className="text-[10px] text-slate-400 font-mono">{formattedSize}</p>
            )}
          </div>

          <button
            onClick={handleDownload}
            title="Download Single Photo"
            className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md active:scale-95 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
