import React, { useState, useRef } from 'react';
import { uploadDocuments } from '../services/api.js';
import { X, FolderOpen, Upload, FileText, File, Loader2, CheckCircle, Trash2 } from 'lucide-react';

const ACCEPTED_TYPES = [
  '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
  '.txt', '.csv', '.zip',
];

const MIME_ICONS = {
  'application/pdf': { icon: FileText, color: 'text-rose-400', bg: 'bg-rose-500/10' },
  'application/msword': { icon: FileText, color: 'text-sky-400', bg: 'bg-sky-500/10' },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { icon: FileText, color: 'text-sky-400', bg: 'bg-sky-500/10' },
  'application/vnd.ms-excel': { icon: FileText, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': { icon: FileText, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
};

const getFileIcon = (mimeType) => {
  return MIME_ICONS[mimeType] || { icon: File, color: 'text-indigo-400', bg: 'bg-indigo-500/10' };
};

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/**
 * Modal for uploading document files to a gallery.
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {Function} props.onClose
 * @param {string} props.galleryCode
 * @param {Function} props.onSuccess
 */
export const SendDocumentModal = ({ isOpen, onClose, galleryCode, onSuccess }) => {
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [uploadDone, setUploadDone] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setFiles([]);
    setError('');
    setProgress(0);
    setUploadDone(false);
    onClose();
  };

  const addFiles = (newFiles) => {
    const fileArray = Array.from(newFiles);
    setFiles((prev) => {
      const combined = [...prev, ...fileArray].slice(0, 10);
      return combined;
    });
    setError('');
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      setError('Please select at least one document.');
      return;
    }

    setIsUploading(true);
    setError('');
    setProgress(0);

    try {
      let activeCode = galleryCode;
      if (!activeCode) {
        // Create the gallery dynamically upon submission
        const { createGallery } = await import('../services/api.js');
        const res = await createGallery({ title: '' });
        activeCode = res.data?.code;
      }
      await uploadDocuments(activeCode, files, (pct) => setProgress(pct));
      setUploadDone(true);
      setTimeout(() => {
        handleClose();
        if (onSuccess) onSuccess(activeCode);
      }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={handleClose}>
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-lg glass-panel rounded-3xl border border-indigo-500/20 shadow-2xl shadow-indigo-950/50 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Send Documents</h2>
              <p className="text-[11px] text-slate-400">Gallery: <span className="font-mono text-indigo-300">{galleryCode?.toUpperCase()}</span></p>
            </div>
          </div>
          <button onClick={handleClose} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && (
            <div className="text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {/* Drop zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-violet-500 bg-violet-500/10'
                : 'border-slate-700 hover:border-violet-500/50 hover:bg-violet-500/5'
            }`}
          >
            <Upload className={`w-8 h-8 mx-auto mb-3 ${isDragging ? 'text-violet-400' : 'text-slate-500'}`} />
            <p className="text-sm font-semibold text-slate-300">Drop files here or <span className="text-violet-400">browse</span></p>
            <p className="text-xs text-slate-500 mt-1">PDF, Word, Excel, PowerPoint, TXT, CSV, ZIP — max 50MB each, up to 10 files</p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_TYPES.join(',')}
              onChange={(e) => addFiles(e.target.files)}
              className="hidden"
            />
          </div>

          {/* File list */}
          {files.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{files.length} file{files.length !== 1 ? 's' : ''} selected</span>
                <span className="text-slate-500">{formatSize(totalSize)} total</span>
              </div>
              {files.map((file, idx) => {
                const { icon: Icon, color, bg } = getFileIcon(file.type);
                return (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                    <div className={`w-8 h-8 rounded-lg ${bg} ${color} flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-white truncate">{file.name}</p>
                      <p className="text-[10px] text-slate-500">{formatSize(file.size)}</p>
                    </div>
                    <button
                      onClick={() => removeFile(idx)}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Progress bar */}
          {isUploading && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-600 to-indigo-500 rounded-full transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {uploadDone && (
            <div className="flex items-center gap-2 text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 rounded-xl">
              <CheckCircle className="w-4 h-4" />
              Documents uploaded successfully!
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800/80 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={isUploading || files.length === 0 || uploadDone}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-violet-600/25 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer"
          >
            {isUploading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
            ) : (
              <><Upload className="w-4 h-4" /> Upload {files.length > 0 ? files.length : ''} Doc{files.length !== 1 ? 's' : ''}</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
