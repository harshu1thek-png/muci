import { useState } from 'react';
import { Key, X, Check } from 'lucide-react';
import { YouTubeService } from '../../services/YouTubeService';

interface ApiKeyModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ApiKeyModal({ open, onClose }: ApiKeyModalProps) {
  const [key, setKey] = useState(YouTubeService.getApiKey());
  const [saved, setSaved] = useState(false);

  if (!open) return null;

  const handleSave = () => {
    if (key.trim()) {
      YouTubeService.setApiKey(key.trim());
      setSaved(true);
      setTimeout(() => {
        onClose();
        setSaved(false);
      }, 1100);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-xl" />
      <div
        onClick={e => e.stopPropagation()}
        className="relative liquid-glass-dock rounded-[32px] p-8 max-w-md w-full"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-13 h-13 rounded-2xl bg-[#FA2D48] flex items-center justify-center shadow-lg border border-white/40">
            <Key className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">YouTube Data API Key</h2>
            <p className="text-xs text-white/70">Connected to Muci Music v3</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-white/65 block mb-2">
              Active API Key
            </label>
            <input
              type="text"
              value={key}
              onChange={e => setKey(e.target.value)}
              placeholder="Enter YouTube Data API v3 key"
              className="w-full px-4 py-3 rounded-2xl bg-white/15 border border-white/30 text-white placeholder-white/50 outline-none focus:border-white/60 transition-all text-sm"
              onKeyDown={e => e.key === 'Enter' && handleSave()}
            />
          </div>

          <button
            onClick={handleSave}
            disabled={!key.trim()}
            className={`w-full py-3 rounded-full font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
              saved
                ? 'bg-[#32D74B] text-white'
                : key.trim()
                ? 'liquid-pill-primary'
                : 'bg-white/10 text-white/45 cursor-not-allowed'
            }`}
          >
            {saved ? (
              <>
                <Check className="w-4 h-4" /> API Key Updated!
              </>
            ) : (
              'Save API Key'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
