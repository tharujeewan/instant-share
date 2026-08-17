import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Sparkles, FolderPlus, Loader2, Key, ShieldCheck } from 'lucide-react';
import { createGallery } from '../services/api.js';

export const CreateGalleryModal = ({ isOpen, onClose }) => {
  const [title, setTitle] = useState('');
  const [plan, setPlan] = useState('FREE');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    setIsLoading(true);
    try {
      const response = await createGallery({ title, plan, password });
      if (response.success && response.data?.code) {
        onClose();
        setTitle('');
        setPlan('FREE');
        setPassword('');
        navigate(`/g/${response.data.code}?owner=true`);
      }
    } catch (err) {
      console.error('Failed to create gallery:', err);
      setError(err.response?.data?.message || 'Failed to create gallery. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md glass-panel rounded-2xl p-6 shadow-2xl border border-slate-700/60">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/60 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
              <FolderPlus className="w-6 h-6 text-indigo-400" />
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              Create New Gallery
            </h3>
            <p className="text-xs text-slate-400">Generates a unique share code instantly</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Gallery Title <span className="text-slate-500 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Summer Vacation, Birthday Party..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>

          {/* Plan Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Choose Plan
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPlan('FREE')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  plan === 'FREE'
                    ? 'border-indigo-500 bg-indigo-500/10 text-white'
                    : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="font-bold text-sm">Free</div>
                <div className="text-[10px] text-slate-400 mt-1">1h expiry • 20 photos • Ads</div>
              </button>
              <button
                type="button"
                onClick={() => setPlan('PREMIUM')}
                className={`p-3 rounded-xl border text-left transition-all relative overflow-hidden ${
                  plan === 'PREMIUM'
                    ? 'border-indigo-500 bg-indigo-500/10 text-white'
                    : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="font-bold text-sm flex items-center gap-1">
                  Premium
                  <Sparkles className="w-3 h-3 text-indigo-400 fill-indigo-400/25" />
                </div>
                <div className="text-[10px] text-slate-400 mt-1">7d expiry • 500 photos • Ad-Free</div>
              </button>
            </div>
          </div>

          {/* Password (if premium selected) */}
          {plan === 'PREMIUM' && (
            <div className="space-y-1.5 animate-in slide-in-from-top-2 duration-200">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                <Key className="w-3.5 h-3.5 text-indigo-400" />
                Password Protection <span className="text-slate-500 font-normal">(Optional)</span>
              </label>
              <input
                type="password"
                placeholder="Secure access password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/30 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : plan === 'PREMIUM' ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  Continue to Upgrade
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Create Gallery
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
