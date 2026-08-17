import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Search,
  Image as ImageIcon,
  FileText,
  FolderOpen,
  Zap,
  ShieldCheck,
  Download,
  UploadCloud,
  Loader2,
} from 'lucide-react';
import { SendTextModal } from '../components/SendTextModal.jsx';
import { SendDocumentModal } from '../components/SendDocumentModal.jsx';
import { UploadModal } from '../components/UploadModal.jsx';


export const HomePage = ({ onCreateClick }) => {
  const [searchCode, setSearchCode] = useState('');
  const [searchError, setSearchError] = useState('');
  
  // Modals state for immediate uploads
  const [activeModal, setActiveModal] = useState(null); // 'photos' | 'text' | 'documents'

  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const clean = searchCode.trim().toUpperCase();
    if (!clean) { setSearchError('Enter a gallery code to search.'); return; }
    setSearchError('');
    navigate(`/g/${clean}`);
  };

  const handleUploadSuccess = (code, tab) => {
    setActiveModal(null);
    navigate(`/g/${code}?tab=${tab}&owner=true`);
  };

  const actionTypes = [
    {
      type: 'photos',
      label: 'Send Photos',
      icon: ImageIcon,
      description: 'Upload photos to a new gallery',
      color: 'bg-indigo-500/10 text-indigo-400',
      border: 'border-indigo-500/20',
      gradient: 'from-indigo-600 to-violet-600',
    },
    {
      type: 'text',
      label: 'Send Text',
      icon: FileText,
      description: 'Compose & share a text note',
      color: 'bg-sky-500/10 text-sky-400',
      border: 'border-sky-500/20',
      gradient: 'from-sky-600 to-indigo-600',
    },
    {
      type: 'documents',
      label: 'Send Documents',
      icon: FolderOpen,
      description: 'Upload files to a new gallery',
      color: 'bg-violet-500/10 text-violet-400',
      border: 'border-violet-500/20',
      gradient: 'from-violet-600 to-purple-600',
    },
  ];

  return (
    <div className="space-y-20 py-10 sm:py-14">
      {/* ── Hero ── */}
      <section className="text-center max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel text-[11px] tracking-wider uppercase font-bold text-indigo-300 border border-indigo-500/10 shadow-lg shadow-indigo-950/20">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span>Instant, Secure File Sharing</span>
        </div>

        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight leading-none">
          Share Anything.{' '}
          <span className="block mt-1 bg-gradient-to-r from-indigo-400 via-violet-400 to-sky-400 bg-clip-text text-transparent">
            Instantly.
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-400 max-w-xl mx-auto leading-relaxed">
          Create a gallery in one click. Share photos, text notes, and documents with anyone using a unique 6-character code — no login required.
        </p>

        {/* ── Search Bar ── */}
        <div className="pt-4">
          <form onSubmit={handleSearch} className="relative max-w-md mx-auto">
            <div className={`flex gap-0 rounded-2xl overflow-hidden border ${searchError ? 'border-rose-500/40' : 'border-slate-700/80'} glass-panel shadow-2xl shadow-slate-950/50 focus-within:border-indigo-500/50 transition-colors`}>
              <div className="flex items-center pl-4 text-slate-400 pointer-events-none">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                placeholder="Enter gallery code..."
                value={searchCode}
                onChange={(e) => { setSearchCode(e.target.value.toUpperCase()); setSearchError(''); }}
                maxLength={10}
                className="flex-1 bg-transparent px-3 py-4 text-base font-mono tracking-widest uppercase text-white placeholder-slate-600 outline-none"
              />
              <button
                type="submit"
                className="px-6 py-3 m-1.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-md shadow-indigo-600/25 transition-all active:scale-95 cursor-pointer flex items-center gap-2 whitespace-nowrap"
              >
                Search <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            {searchError && (
              <p className="text-xs text-rose-400 mt-2 text-center">{searchError}</p>
            )}
          </form>
        </div>

        {/* ── 3 Action Tiles ── */}
        <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
          {actionTypes.map((action) => {
            return (
              <button
                key={action.type}
                onClick={() => setActiveModal(action.type)}
                className={`group glass-panel p-6 rounded-2xl border ${action.border} text-left space-y-3 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/40 cursor-pointer relative overflow-hidden`}
              >
                {/* Hover glow */}
                <div className={`absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-2xl bg-gradient-to-r ${action.gradient}`} />

                <div className={`w-11 h-11 rounded-xl ${action.color} flex items-center justify-center shadow-sm`}>
                  <action.icon className="w-5 h-5" />
                </div>

                <div>
                  <p className="text-sm font-bold text-white">{action.label}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{action.description}</p>
                </div>

                <div className={`text-[10px] font-semibold bg-gradient-to-r ${action.gradient} bg-clip-text text-transparent flex items-center gap-1`}>
                  Click to start <ArrowRight className="w-3 h-3 text-indigo-400" />
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-600">
          Want to customize your gallery?{' '}
          <button
            onClick={onCreateClick}
            className="text-indigo-400 hover:text-indigo-300 cursor-pointer transition-colors font-medium"
          >
            Create with options
          </button>
        </p>
      </section>

      {/* ── Features Grid ── */}
      <section className="max-w-5xl mx-auto">
        <h2 className="text-center text-xs font-bold text-slate-500 uppercase tracking-widest mb-8">
          Why PhotoShare?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Zap,          color: 'text-indigo-400 bg-indigo-500/10',  title: '6-Char Unique Code', desc: 'Instantly share galleries with a simple short code.' },
            { icon: UploadCloud,  color: 'text-violet-400 bg-violet-500/10',  title: 'Batch Uploads',      desc: 'Upload up to 50 photos or 10 documents at once.' },
            { icon: Download,     color: 'text-sky-400 bg-sky-500/10',        title: 'ZIP Export',         desc: 'Download entire galleries as a ZIP archive (Premium).' },
            { icon: ShieldCheck,  color: 'text-emerald-400 bg-emerald-500/10',title: 'Zero Login',         desc: 'Friction-free sharing — no accounts, no barriers.' },
          ].map(({ icon: Icon, color, title, desc }) => (
            <div key={title} className="glass-card p-5 rounded-2xl border border-slate-800 space-y-3 hover:border-slate-700 transition-colors">
              <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">{title}</h4>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Composing/Uploading Modals for Immediate Creation ── */}
      <UploadModal
        isOpen={activeModal === 'photos'}
        onClose={() => setActiveModal(null)}
        galleryCode={undefined} // pass undefined so it triggers gallery creation on upload success
        onUploadSuccess={(code) => handleUploadSuccess(code, 'photos')}
      />

      <SendTextModal
        isOpen={activeModal === 'text'}
        onClose={() => setActiveModal(null)}
        galleryCode={undefined} // pass undefined so it triggers gallery creation on upload success
        onSuccess={(code) => handleUploadSuccess(code, 'text')}
      />

      <SendDocumentModal
        isOpen={activeModal === 'documents'}
        onClose={() => setActiveModal(null)}
        galleryCode={undefined} // pass undefined so it triggers gallery creation on upload success
        onSuccess={(code) => handleUploadSuccess(code, 'documents')}
      />
    </div>
  );
};

