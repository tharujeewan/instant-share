import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Sparkles, X } from 'lucide-react';

export const PricingPage = () => {
  return (
    <div className="py-12 max-w-4xl mx-auto space-y-12">

      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold text-white tracking-tight sm:text-5xl">
          Simple, Transparent <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-sky-400 bg-clip-text text-transparent">Pricing</span>
        </h1>
        <p className="text-slate-400 max-w-md mx-auto text-base">
          Share your memories beautifully. Upgrade anytime to unlock password protection, zero ads, and extended duration.
        </p>
      </div>

      {/* Plans Grid */}
      <div className="grid md:grid-cols-2 gap-8 items-start">
        {/* Free Plan */}
        <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6 relative overflow-hidden">
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">Free Plan</h3>
            <p className="text-xs text-slate-400">Perfect for quick sharing with friends</p>
          </div>

          <div className="flex items-baseline text-white">
            <span className="text-5xl font-extrabold tracking-tight">$0</span>
            <span className="ml-1 text-xl font-semibold text-slate-400">/ forever</span>
          </div>

          <ul className="space-y-3.5 text-sm text-slate-300">
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Gallery expires in <strong>1 hour</strong></span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Up to <strong>20 photos</strong></span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Max size: <strong>50 MB</strong></span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Unique share code</span>
            </li>
            <li className="flex items-center gap-3">
              <X className="w-4 h-4 text-rose-500 shrink-0" />
              <span className="text-slate-500">No password protection</span>
            </li>
            <li className="flex items-center gap-3">
              <X className="w-4 h-4 text-rose-500 shrink-0" />
              <span className="text-slate-500">No ZIP download feature</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="w-4 text-center text-xs font-bold text-slate-500">Ad</span>
              <span className="text-slate-400">Contains sponsored ads</span>
            </li>
          </ul>

          <Link
            to="/"
            className="block w-full py-3 px-4 text-center text-sm font-semibold rounded-2xl bg-slate-800 hover:bg-slate-700 text-white transition-colors"
          >
            Get Started Free
          </Link>
        </div>

        {/* Premium Plan (Recommended) */}
        <div className="glass-panel p-8 rounded-3xl border-2 border-indigo-500/80 space-y-6 relative overflow-hidden shadow-xl shadow-indigo-500/10">
          <div className="absolute top-4 right-4 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 fill-indigo-300" />
            Recommended
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">Premium Plan</h3>
            <p className="text-xs text-indigo-300/80">Full control & extended storage for events</p>
          </div>

          <div className="flex items-baseline text-white">
            <span className="text-5xl font-extrabold tracking-tight">$3</span>
            <span className="ml-1 text-xl font-semibold text-slate-400">/ month</span>
          </div>

          <ul className="space-y-3.5 text-sm text-slate-300">
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Gallery expires in <strong>7 days</strong></span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Up to <strong>500 photos</strong></span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Max size: <strong>5 GB</strong></span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Password protected galleries</span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Download full gallery as ZIP</span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Priority uploading & processing</span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Views & Downloads statistics</span>
            </li>
            <li className="flex items-center gap-3">
              <Check className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="text-indigo-200">100% Ad-Free experience</span>
            </li>
          </ul>

          <Link
            to="/coming-soon"
            className="block w-full py-3 px-4 text-center text-sm font-semibold rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 active:scale-95 transition-all"
          >
            Upgrade to Premium
          </Link>
        </div>
      </div>
    </div>
  );
};
