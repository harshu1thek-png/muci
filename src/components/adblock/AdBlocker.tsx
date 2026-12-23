import { useState } from 'react';
import { ShieldCheck, ShieldOff, X, Zap, Clock, Database, CheckCircle2 } from 'lucide-react';
import { AdBlockService, type AdBlockStatus } from '../../services/AdBlockService';

interface AdBlockerProps {
  compact?: boolean;
}

export default function AdBlocker({ compact = false }: AdBlockerProps) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<AdBlockStatus>(AdBlockService.getStatus());
  const stats = AdBlockService.getStats();

  const toggleAdBlock = () => {
    AdBlockService.toggle();
    setStatus(AdBlockService.getStatus());
  };

  const categories = AdBlockService.getProtectedCategories();

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={
          compact
            ? `liquid-pill px-3.5 py-2 rounded-full flex items-center gap-2 text-xs font-semibold shrink-0 ${
                status === 'active' ? 'text-emerald-200 border-emerald-300/40' : 'text-white/70'
              }`
            : `fixed top-16 right-5 z-50 liquid-glass-dock rounded-full px-4 py-2.5 flex items-center gap-2 text-xs font-semibold ${
                status === 'active' ? 'text-emerald-200' : 'text-white/70'
              }`
        }
        title="YouTube Ad-Shield Protection"
      >
        {status === 'active' ? (
          <ShieldCheck className="w-3.5 h-3.5 text-[#32D74B]" />
        ) : (
          <ShieldOff className="w-3.5 h-3.5 text-white/60" />
        )}
        <span className="hidden xl:inline">
          {status === 'active' ? `AdShield (${stats.adsBlocked})` : 'AdShield Off'}
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div className="absolute inset-0 bg-black/45 backdrop-blur-xl" />
          <div
            onClick={e => e.stopPropagation()}
            className="relative liquid-glass-dock rounded-[32px] p-7 sm:p-8 max-w-lg w-full"
          >
            <button
              onClick={() => setOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white/80 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-4 mb-7 pr-8">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center border border-white/35 shadow-lg ${
                  status === 'active'
                    ? 'bg-gradient-to-br from-[#32D74B] to-emerald-600'
                    : 'bg-white/15'
                }`}
              >
                {status === 'active' ? (
                  <ShieldCheck className="w-7 h-7 text-white" />
                ) : (
                  <ShieldOff className="w-7 h-7 text-white/60" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold text-white tracking-tight">YouTube AdShield</h2>
                <p className="text-xs text-white/70">
                  {status === 'active'
                    ? 'Pre-roll, mid-roll & overlay ads stripped automatically'
                    : 'Protection is paused'}
                </p>
              </div>
              <button
                onClick={toggleAdBlock}
                className={`relative w-14 h-8 rounded-full transition-colors border border-white/30 ${
                  status === 'active' ? 'bg-[#32D74B]' : 'bg-white/20'
                }`}
              >
                <div
                  className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform ${
                    status === 'active' ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="liquid-glass rounded-2xl p-4 text-center">
                <Zap className="w-4 h-4 text-[#32D74B] mx-auto mb-1.5" />
                <p className="text-2xl font-bold text-white">{stats.adsBlocked}</p>
                <p className="text-[11px] text-white/65">Ads Blocked</p>
              </div>
              <div className="liquid-glass rounded-2xl p-4 text-center">
                <Clock className="w-4 h-4 text-sky-300 mx-auto mb-1.5" />
                <p className="text-2xl font-bold text-white">
                  {AdBlockService.formatTimeSaved(stats.timeSaved)}
                </p>
                <p className="text-[11px] text-white/65">Time Saved</p>
              </div>
              <div className="liquid-glass rounded-2xl p-4 text-center">
                <Database className="w-4 h-4 text-amber-300 mx-auto mb-1.5" />
                <p className="text-2xl font-bold text-white">{stats.dataSaved.toFixed(1)}MB</p>
                <p className="text-[11px] text-white/65">Data Saved</p>
              </div>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-wider font-semibold text-white/60 mb-3">
                Active YouTube Filters
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {categories.map((cat: { name: string; blocked: boolean; icon: string }) => (
                  <div
                    key={cat.name}
                    className="liquid-glass rounded-xl px-3.5 py-2.5 flex items-center justify-between"
                  >
                    <span className="text-xs text-white font-medium">{cat.name}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                        status === 'active' ? 'text-[#32D74B]' : 'text-white/50'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {status === 'active' ? 'Blocked' : 'Off'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
