import React, { useState, useRef } from 'react';
import { X, UploadCloud, Image as ImageIcon, Trash2, Loader2, CheckCircle } from 'lucide-react';
import { uploadPhotos } from '../services/api.js';

export const UploadModal = ({ isOpen, onClose, galleryCode, onUploadSuccess }) => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFilesSelect = (incomingFiles) => {
    setError(null);
    const validFiles = [];
    const newPreviews = [...previews];

    Array.from(incomingFiles).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        setError('Only image files (JPEG, PNG, WebP, GIF) are allowed.');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError(`File "${file.name}" exceeds 10MB limit.`);
        return;
      }
      validFiles.push(file);
      newPreviews.push({
        file,
        url: URL.createObjectURL(file),
      });
    });

    setSelectedFiles((prev) => [...prev, ...validFiles]);
    setPreviews(newPreviews);
  };

  const handleRemoveFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => {
      URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesSelect(e.dataTransfer.files);
    }
  };

  const handleUploadSubmit = async () => {
    if (selectedFiles.length === 0) return;
    setIsUploading(true);
    setProgress(0);
    setError(null);

    try {
      let activeCode = galleryCode;
      if (!activeCode) {
        // Create the gallery dynamically upon submission
        const { createGallery } = await import('../services/api.js');
        const res = await createGallery({ title: '' });
        activeCode = res.data?.code;
      }
      const result = await uploadPhotos(activeCode, selectedFiles, (percent) => {
        setProgress(percent);
      });

      if (result.success) {
        // Reset state
        previews.forEach((p) => URL.revokeObjectURL(p.url));
        setSelectedFiles([]);
        setPreviews([]);
        onUploadSuccess(activeCode);
        onClose();
      }
    } catch (err) {
      console.error('Upload failed:', err);
      setError(err.response?.data?.message || 'Failed to upload photos. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl glass-panel rounded-2xl p-6 shadow-2xl border border-slate-700/60 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              Upload Photos to Gallery
            </h3>
            <p className="text-xs text-slate-400 font-mono">CODE: {galleryCode}</p>
          </div>
          <button
            onClick={onClose}
            disabled={isUploading}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Dropzone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`mt-4 border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 ${
            isDragging
              ? 'border-indigo-400 bg-indigo-500/10 scale-[0.99]'
              : 'border-slate-700 hover:border-indigo-500/60 bg-slate-900/40'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFilesSelect(e.target.files)}
          />
          <div className="w-12 h-12 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-3">
            <UploadCloud className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-200">
            Drag & drop your photos here, or <span className="text-indigo-400 underline">browse</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Supports JPEG, PNG, WebP, GIF (Max 10MB per file, up to 50 photos)
          </p>
        </div>

        {/* Previews Grid */}
        {previews.length > 0 && (
          <div className="mt-4 flex-1 overflow-y-auto pr-1">
            <p className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
              Selected Photos ({previews.length})
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {previews.map((preview, index) => (
                <div key={index} className="relative group rounded-xl overflow-hidden glass-card aspect-square border border-slate-700/60">
                  <img
                    src={preview.url}
                    alt={`Preview ${index}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFile(index);
                    }}
                    disabled={isUploading}
                    className="absolute top-1 right-1 bg-slate-950/80 hover:bg-rose-600 text-slate-300 hover:text-white p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/90 to-transparent p-1 text-[10px] text-slate-300 truncate">
                    {preview.file.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {isUploading && (
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between text-xs text-slate-300 font-medium">
              <span>Uploading photos to Cloudinary...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 to-violet-500 h-full transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleUploadSubmit}
            disabled={isUploading || selectedFiles.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/30 active:scale-95 transition-all disabled:opacity-40 cursor-pointer"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <UploadCloud className="w-4 h-4" />
                Upload {selectedFiles.length > 0 ? `(${selectedFiles.length})` : ''}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
