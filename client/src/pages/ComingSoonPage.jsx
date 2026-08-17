import React from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Sparkles, ArrowLeft, Hourglass } from 'lucide-react';

export const ComingSoonPage = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="glass-panel p-8 sm:p-12 rounded-3xl text-center max-w-lg space-y-6 border border-slate-800 shadow-2xl relative overflow-hidden">
        {/* Decorative ambient light */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-violet-500/10 rounded-full blur-2xl"></div>

        {/* Big Icon */}
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto shadow-inner border border-indigo-500/20">
          <Sparkles className="w-8 h-8 fill-indigo-400/20" />
        </div>

        {/* Typography */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
            Premium Feature
          </span>
          <h1 className="text-3xl font-extrabold text-white tracking-tight sm:text-4xl pt-2">
            Coming Soon!
          </h1>
          <p className="text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
            Stripe payment integration is currently under development. Soon you'll be able to unlock high storage limits and password protection.
          </p>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-950/40 border border-slate-900/60 text-left text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Hourglass className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>7 Days Expiration</span>
          </div>
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>Secure Stripe checkout</span>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/pricing"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Plans
          </Link>
          <button
            disabled
            className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold rounded-xl bg-indigo-600/30 text-indigo-300 border border-indigo-500/25 cursor-not-allowed"
          >
            Upgrade Disabled
          </button>
        </div>
      </div>
    </div>
  );
};
