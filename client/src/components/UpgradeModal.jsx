import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Check,
  ShieldCheck,
  Clock,
  Archive,
  Image as ImageIcon,
  Lock,
  Loader2,
  CreditCard,
  Zap,
} from 'lucide-react';
import { createCheckoutSession } from '../services/api.js';

export const UpgradeModal = ({ isOpen, onClose, galleryCode, onUpgradeSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleCheckout = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await createCheckoutSession(galleryCode);
      if (response.success && response.data?.url) {
        // Redirect to Stripe checkout (or dev sandbox)
        window.location.href = response.data.url;
      } else {
        throw new Error('Failed to create checkout session.');
      }
    } catch (err) {
      console.error('Upgrade checkout error:', err);
      setError(
        err.response?.data?.message ||
          'Failed to initiate checkout. Please try again in a few moments.'
      );
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl border border-indigo-500/30 overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute -top-20 -left-20 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isLoading}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800/60 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Badge & Title */}
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 text-amber-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
            Gallery #{galleryCode}
          </span>
          <span className="text-xs text-slate-400">One-Time Upgrade</span>
        </div>

        <div className="space-y-1 mb-6">
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Upgrade to <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-sky-400 bg-clip-text text-transparent">Premium</span>
          </h3>
          <p className="text-sm text-slate-400">
            Extend your gallery lifespan to 7 full days and unlock high-speed ZIP export & ad-free sharing.
          </p>
        </div>

        {/* Price Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-slate-900/60 border border-indigo-500/30 mb-6 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold text-indigo-300">Total Price</div>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-3xl font-black text-white">$3.00</span>
              <span className="text-xs text-slate-400">USD • one-time</span>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
              <Zap className="w-3 h-3 fill-emerald-400" />
              Instant Activation
            </span>
          </div>
        </div>

        {/* Feature List */}
        <div className="space-y-3 mb-6">
          <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">Included Perks</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-300">
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-900/40 border border-slate-800/80">
              <Clock className="w-4 h-4 text-indigo-400 shrink-0" />
              <span><strong>7 Days</strong> Active Expiry</span>
            </div>
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-900/40 border border-slate-800/80">
              <Archive className="w-4 h-4 text-emerald-400 shrink-0" />
              <span><strong>Full ZIP</strong> Archive Export</span>
            </div>
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-900/40 border border-slate-800/80">
              <ImageIcon className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Up to <strong>500 Photos (5 GB)</strong></span>
            </div>
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-900/40 border border-slate-800/80">
              <ShieldCheck className="w-4 h-4 text-violet-400 shrink-0" />
              <span><strong>100% Ad-Free</strong> Experience</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-3 mb-5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Checkout Button */}
        <div className="space-y-3">
          <button
            onClick={handleCheckout}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Preparing Secure Checkout...
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                Proceed to Checkout • $3.00
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-3 text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <Lock className="w-3 h-3 text-slate-400" />
              256-bit SSL Encryption
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-indigo-400" />
              Stripe Secure Checkout
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
