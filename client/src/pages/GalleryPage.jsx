import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { getGallery, getGalleryZipDownloadUrl } from '../services/api.js';
import { PhotoCard } from '../components/PhotoCard.jsx';
import { PhotoLightbox } from '../components/PhotoLightbox.jsx';
import { UploadModal } from '../components/UploadModal.jsx';
import { SendTextModal } from '../components/SendTextModal.jsx';
import { SendDocumentModal } from '../components/SendDocumentModal.jsx';
import {
  UploadCloud,
  Download,
  Copy,
  Check,
  Image as ImageIcon,
  Loader2,
  AlertTriangle,
  ArrowLeft,
  Lock,
  Sparkles,
  FileText,
  FolderOpen,
  Eye,
  File,
  Plus,
  Clock,
} from 'lucide-react';

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
const formatSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getDocIcon = (mimeType) => {
  if (!mimeType) return { emoji: '📄', color: 'text-indigo-400', bg: 'bg-indigo-500/10' };
  if (mimeType === 'application/pdf') return { emoji: '📑', color: 'text-rose-400', bg: 'bg-rose-500/10' };
  if (mimeType.includes('word')) return { emoji: '📝', color: 'text-sky-400', bg: 'bg-sky-500/10' };
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return { emoji: '📊', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return { emoji: '📋', color: 'text-amber-400', bg: 'bg-amber-500/10' };
  if (mimeType.includes('zip')) return { emoji: '🗜', color: 'text-violet-400', bg: 'bg-violet-500/10' };
  return { emoji: '📄', color: 'text-slate-400', bg: 'bg-slate-800' };
};

// ─────────────────────────────────────────────
// Tab definitions
// ─────────────────────────────────────────────
const TABS = [
  { id: 'photos',    label: 'Photos',     icon: ImageIcon  },
  { id: 'text',      label: 'Text Notes', icon: FileText   },
  { id: 'documents', label: 'Documents',  icon: FolderOpen },
];

// ─────────────────────────────────────────────
// GalleryPage
// ─────────────────────────────────────────────
export const GalleryPage = () => {
  const { code } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [gallery, setGallery] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [textNotes, setTextNotes] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [copiedNoteId, setCopiedNoteId] = useState(null);
  const [activePhoto, setActivePhoto] = useState(null);

  // Active tab — read from ?tab= query param
  const activeTab = TABS.find((t) => t.id === searchParams.get('tab'))?.id ?? 'photos';
  const setActiveTab = (tabId) => {
    const updated = new URLSearchParams(searchParams);
    updated.set('tab', tabId);
    setSearchParams(updated, { replace: true });
  };

  // Modals
  const [isUploadOpen, setIsUploadOpen]     = useState(false);
  const [isTextOpen, setIsTextOpen]         = useState(false);
  const [isDocumentOpen, setIsDocumentOpen] = useState(false);

  // Password
  const [password, setPassword]           = useState('');
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Countdown
  const [timeRemaining, setTimeRemaining] = useState(null);



  const fetchGalleryData = async (passwordInput = '') => {
    if (!code) return;
    setIsLoading(true);
    setError(null);
    setPasswordError('');
    try {
      const response = await getGallery(code, passwordInput);
      if (response.success && response.data) {
        setGallery(response.data);
        setPhotos(response.data.photos || []);
        setTextNotes(response.data.textNotes || []);
        setDocuments(response.data.documents || []);
        if (response.data.timeRemaining) {
          const total = response.data.timeRemaining.totalSeconds;
          setTimeRemaining({
            days: Math.floor(total / 86400),
            hours: Math.floor((total % 86400) / 3600),
            minutes: Math.floor((total % 3600) / 60),
            seconds: total % 60,
            totalSeconds: total
          });
        }
        setRequiresPassword(false);
      }
    } catch (err) {
      if (err.response?.status === 401 || err.response?.data?.requiresPassword) {
        setRequiresPassword(true);
        if (passwordInput) setPasswordError('Incorrect password. Please try again.');
      } else {
        setError(err.response?.data?.message || `Gallery code "${code}" not found.`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchGalleryData(); }, [code]);

  // Live countdown
  useEffect(() => {
    if (!timeRemaining || timeRemaining.totalSeconds <= 0) return;
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (!prev || prev.totalSeconds <= 1) {
          clearInterval(timer);
          fetchGalleryData(password);
          return { days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 };
        }
        const total = prev.totalSeconds - 1;
        return {
          days: Math.floor(total / 86400),
          hours: Math.floor((total % 86400) / 3600),
          minutes: Math.floor((total % 3600) / 60),
          seconds: total % 60,
          totalSeconds: total
        };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeRemaining]);

  const handlePasswordSubmit = (e) => { e.preventDefault(); fetchGalleryData(password); };
  const handleCopyCode = () => {
    navigator.clipboard.writeText(code.toUpperCase());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ─── Loading ───
  if (isLoading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
      <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
      <p className="text-sm text-slate-400">Loading gallery {code}...</p>
    </div>
  );

  // ─── Password prompt ───
  if (requiresPassword) return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="glass-panel p-8 rounded-3xl text-center max-w-md w-full space-y-5 border border-indigo-500/20">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Password Protected</h2>
          <p className="text-xs text-slate-400 mt-1">Enter password to view this premium gallery.</p>
        </div>
        <form onSubmit={handlePasswordSubmit} className="space-y-3">
          {passwordError && (
            <div className="text-[11px] text-rose-400 bg-rose-500/10 border border-rose-500/25 p-2 rounded-xl">{passwordError}</div>
          )}
          <input
            type="password" placeholder="Enter Gallery Password"
            value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl glass-input text-sm text-center focus:ring-2 focus:ring-indigo-500"
          />
          <button type="submit" className="w-full py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/30 transition-all cursor-pointer">
            Access Gallery
          </button>
        </form>
        <Link to="/" className="inline-flex items-center gap-2 text-xs text-slate-500 hover:text-slate-300 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Back Home
        </Link>
      </div>
    </div>
  );

  // ─── Error ───
  if (error) return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="glass-panel p-8 rounded-3xl text-center max-w-md space-y-4 border border-rose-500/20">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-white">Gallery Not Found</h2>
        <p className="text-sm text-slate-400">{error}</p>
        <Link to="/" className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Go Back Home
        </Link>
      </div>
    </div>
  );

  const isPremium = gallery?.plan === 'PREMIUM';
  const zipDownloadUrl = getGalleryZipDownloadUrl(code);

  return (
    <div className="space-y-6 py-6">

      {/* ── Expiry Timer ── */}
      {timeRemaining && (
        <div className="glass-panel px-5 py-3 rounded-2xl border border-indigo-500/10 bg-indigo-500/5 flex flex-wrap items-center justify-center gap-3 text-xs">
          <Clock className="w-4 h-4 text-indigo-400" />
          <span className="text-slate-300">Expires in:</span>
          <span className="font-mono font-bold text-indigo-300 text-sm tracking-widest">
            {timeRemaining.days > 0 ? `${timeRemaining.days}d ` : ''}
            {String(timeRemaining.hours).padStart(2, '0')}:{String(timeRemaining.minutes).padStart(2, '0')}:{String(timeRemaining.seconds).padStart(2, '0')}
          </span>
          <span className="text-[10px] text-slate-500">({isPremium ? '7-Day Premium' : '1-Hour Free'})</span>
        </div>
      )}

      {/* ── Owner Warning Banner ── */}
      {searchParams.get('owner') === 'true' && (
        <div className="glass-panel px-5 py-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 flex items-center gap-3 text-xs text-amber-300">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
          <span>
            <strong>Important:</strong> Please save this gallery code. If you forget it, you won't be able to recover it (Premium users have code recovery options).
          </span>
        </div>
      )}

      {/* ── Header ── */}
      <div className="glass-panel p-5 sm:p-7 rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Gallery Code</span>
            <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-mono font-bold tracking-widest text-lg">
              <span>{code.toUpperCase()}</span>
              <button onClick={handleCopyCode} title="Copy Code" className="p-1 hover:text-white transition-colors cursor-pointer">
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            {copied && <span className="text-xs text-emerald-400">Copied!</span>}
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isPremium ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white' : 'bg-slate-800 text-slate-300'}`}>
              {gallery?.plan}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            {gallery?.title || `Gallery ${code.toUpperCase()}`}
          </h1>
          <div className="flex items-center gap-3 flex-wrap text-xs text-slate-500">
            <span>Created {new Date(gallery?.createdAt).toLocaleDateString()}</span>
            <span>·</span>
            <span>{photos.length} photo{photos.length !== 1 ? 's' : ''}</span>
            <span>·</span>
            <span>{textNotes.length} note{textNotes.length !== 1 ? 's' : ''}</span>
            <span>·</span>
            <span>{documents.length} doc{documents.length !== 1 ? 's' : ''}</span>
            {isPremium && (
              <>
                <span>·</span>
                <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5 text-indigo-400" />{gallery?.views || 0} views</span>
                <span>·</span>
                <span className="flex items-center gap-1"><Download className="w-3.5 h-3.5 text-indigo-400" />{gallery?.downloads || 0} downloads</span>
              </>
            )}
          </div>
        </div>

        {/* Action buttons — change by active tab (Only shown if we are the owner who just created it, indicated by search query param `?owner=true` or similar, or we can look for `?tab=` since that is passed directly on redirection) */}
        <div className="flex items-center gap-2 flex-wrap">
          {searchParams.get('owner') === 'true' && (
            <>
              {activeTab === 'photos' && (
                <button
                  onClick={() => setIsUploadOpen(true)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/25 active:scale-95 transition-all cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4" /> Upload Photos
                </button>
              )}
              {activeTab === 'text' && (
                <button
                  onClick={() => setIsTextOpen(true)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white shadow-lg shadow-sky-600/25 active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Text Note
                </button>
              )}
              {activeTab === 'documents' && (
                <button
                  onClick={() => setIsDocumentOpen(true)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white shadow-lg shadow-violet-600/25 active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Upload Documents
                </button>
              )}
            </>
          )}

          {/* ZIP download */}
          {photos.length > 0 && (
            isPremium ? (
              <a href={zipDownloadUrl} download className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 active:scale-95 transition-all">
                <Download className="w-4 h-4 text-indigo-400" /> ZIP
              </a>
            ) : (
              <Link to="/pricing" className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-slate-900 border border-slate-800 text-slate-500 hover:text-indigo-300 hover:border-indigo-500/30 transition-all relative group" title="Premium only">
                <Lock className="w-3.5 h-3.5" /> ZIP
                <span className="absolute -top-2 -right-1 bg-indigo-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full">PRO</span>
              </Link>
            )
          )}
        </div>
      </div>

      {/* ── Ads Banner (Free plan) ── */}
      {!isPremium && (
        <div className="glass-panel p-4 rounded-2xl border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800 mr-2">Sponsor</span>
            <span className="text-xs text-slate-400">Go ad-free with 7-day galleries. Upgrade to Premium!</span>
          </div>
          <Link to="/pricing" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/25 transition-all whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5 fill-indigo-300/10" /> Upgrade $3/mo
          </Link>
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="flex gap-1 p-1 glass-panel rounded-2xl border border-slate-800 w-fit">
        {TABS.map((tab) => {
          const countMap = { photos: photos.length, text: textNotes.length, documents: documents.length };
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-500'}`}>
                {countMap[tab.id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Tab Content ── */}

      {/* PHOTOS */}
      {activeTab === 'photos' && (
        photos.length === 0 ? (
          <div className="glass-panel p-12 rounded-3xl text-center space-y-4 border border-dashed border-slate-800">
            <div className="w-16 h-16 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
              <ImageIcon className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white">No photos yet</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              This gallery has no photos uploaded.
            </p>
            {searchParams.get('owner') === 'true' && (
              <button
                onClick={() => setIsUploadOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 text-white shadow-lg shadow-indigo-600/30 cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" /> Upload Photos
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {photos.map((photo) => (
              <PhotoCard key={photo.id} photo={photo} onClick={() => setActivePhoto(photo)} />
            ))}
          </div>
        )
      )}

      {/* TEXT NOTES */}
      {activeTab === 'text' && (
        textNotes.length === 0 ? (
          <div className="glass-panel p-12 rounded-3xl text-center space-y-4 border border-dashed border-slate-800">
            <div className="w-16 h-16 rounded-full bg-sky-500/10 text-sky-400 flex items-center justify-center mx-auto">
              <FileText className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white">No text notes yet</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">This gallery has no text notes shared.</p>
            {searchParams.get('owner') === 'true' && (
              <button
                onClick={() => setIsTextOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 text-white shadow-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Text Note
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {textNotes.map((note) => (
              <div key={note.id} className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3 hover:border-slate-700 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      {note.title && <p className="text-sm font-bold text-white">{note.title}</p>}
                      <p className="text-[10px] text-slate-500">{new Date(note.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(note.content);
                      setCopiedNoteId(note.id);
                      setTimeout(() => setCopiedNoteId(null), 2000);
                    }}
                    title="Copy Note Content"
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer flex items-center justify-center"
                  >
                    {copiedNoteId === note.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-800">
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{note.content}</p>
                </div>
              </div>
            ))}
            {searchParams.get('owner') === 'true' && (
              <button
                onClick={() => setIsTextOpen(true)}
                className="glass-panel p-6 rounded-2xl border border-dashed border-slate-800 hover:border-sky-500/30 flex flex-col items-center justify-center gap-2 text-slate-500 hover:text-sky-400 transition-all cursor-pointer min-h-[120px]"
              >
                <Plus className="w-6 h-6" />
                <span className="text-sm font-semibold">Add another note</span>
              </button>
            )}
          </div>
        )
      )}

      {/* DOCUMENTS */}
      {activeTab === 'documents' && (
        documents.length === 0 ? (
          <div className="glass-panel p-12 rounded-3xl text-center space-y-4 border border-dashed border-slate-800">
            <div className="w-16 h-16 rounded-full bg-violet-500/10 text-violet-400 flex items-center justify-center mx-auto">
              <FolderOpen className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white">No documents yet</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">This gallery has no documents uploaded.</p>
            {searchParams.get('owner') === 'true' && (
              <button
                onClick={() => setIsDocumentOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 text-white shadow-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Upload Documents
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => {
              const { emoji, color, bg } = getDocIcon(doc.mimeType);
              return (
                <div key={doc.id} className="glass-panel px-5 py-4 rounded-2xl border border-slate-800 flex items-center gap-4 hover:border-slate-700 transition-colors group">
                  <div className={`w-11 h-11 rounded-xl ${bg} ${color} flex items-center justify-center text-xl flex-shrink-0`}>
                    {emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{doc.filename || 'Document'}</p>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                      {doc.size && <span>{formatSize(doc.size)}</span>}
                      {doc.size && <span>·</span>}
                      <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <a
                    href={doc.url}
                    download={doc.filename}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                </div>
              );
            })}
            {searchParams.get('owner') === 'true' && (
              <button
                onClick={() => setIsDocumentOpen(true)}
                className="w-full glass-panel px-5 py-4 rounded-2xl border border-dashed border-slate-800 hover:border-violet-500/30 flex items-center justify-center gap-2 text-slate-500 hover:text-violet-400 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="text-sm font-semibold">Upload more documents</span>
              </button>
            )}
          </div>
        )
      )}

      {/* ── Modals ── */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        galleryCode={code}
        onUploadSuccess={() => fetchGalleryData(password)}
      />

      <SendTextModal
        isOpen={isTextOpen}
        onClose={() => setIsTextOpen(false)}
        galleryCode={code}
        onSuccess={() => fetchGalleryData(password)}
      />

      <SendDocumentModal
        isOpen={isDocumentOpen}
        onClose={() => setIsDocumentOpen(false)}
        galleryCode={code}
        onSuccess={() => fetchGalleryData(password)}
      />

      <PhotoLightbox
        photo={activePhoto}
        photos={photos}
        onClose={() => setActivePhoto(null)}
        onNavigate={(photo) => setActivePhoto(photo)}
      />
    </div>
  );
};
