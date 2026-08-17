import React, { useState } from 'react';
import { addTextNote } from '../services/api.js';
import { X, FileText, Send, Loader2 } from 'lucide-react';

/**
 * Modal for composing and sending a text note to a gallery.
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {Function} props.onClose
 * @param {string} props.galleryCode - Code of the target gallery
 * @param {Function} props.onSuccess - Callback after note is added
 */
export const SendTextModal = ({ isOpen, onClose, galleryCode, onSuccess }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleClose = () => {
    setTitle('');
    setContent('');
    setError('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('Please enter some text content.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      let activeCode = galleryCode;
      if (!activeCode) {
        // Create the gallery dynamically upon submission
        const { createGallery } = await import('../services/api.js');
        const res = await createGallery({ title: '' });
        activeCode = res.data?.code;
      }
      const response = await addTextNote(activeCode, { title: title.trim() || undefined, content: content.trim() });
      handleClose();
      if (onSuccess) onSuccess(activeCode);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add text note. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const charCount = content.length;
  const maxChars = 10000;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={handleClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative w-full max-w-lg glass-panel rounded-3xl border border-indigo-500/20 shadow-2xl shadow-indigo-950/50 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Send Text Note</h2>
              <p className="text-[11px] text-slate-400">Gallery: <span className="font-mono text-indigo-300">{galleryCode?.toUpperCase()}</span></p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Title <span className="text-slate-600 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Meeting Notes, Event Details..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-white placeholder-slate-600 focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Content <span className="text-rose-400">*</span>
              </label>
              <span className={`text-[10px] font-mono ${charCount > maxChars * 0.9 ? 'text-amber-400' : 'text-slate-600'}`}>
                {charCount.toLocaleString()} / {maxChars.toLocaleString()}
              </span>
            </div>
            <textarea
              placeholder="Write your note here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={maxChars}
              rows={8}
              className="w-full px-4 py-3 rounded-xl glass-input text-sm text-white placeholder-slate-600 focus:ring-2 focus:ring-indigo-500 transition-all resize-none leading-relaxed"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !content.trim()}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/25 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</>
              ) : (
                <><Send className="w-4 h-4" /> Send Note</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
