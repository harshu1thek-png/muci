import { useState } from 'react';
import {
  Palette,
  Volume2,
  ChevronRight,
  Speaker,
  Headphones,
  Bluetooth,
  Key,
  ShieldCheck,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { YouTubeService } from '../services/YouTubeService';
import { AdBlockService } from '../services/AdBlockService';
import ApiKeyModal from '../components/ui/ApiKeyModal';
import type { AudioMode, OutputDevice, WallpaperTheme } from '../models/types';

export default function Settings() {
  const {
    audioMode,
    outputDevice,
    equalizer,
    wallpaperTheme,
    setWallpaperTheme,
    setAudioMode,
    setOutputDevice,
    setEqualizer,
  } = usePlayer();

  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [adActive, setAdActive] = useState(AdBlockService.getStatus() === 'active');
  const hasApiKey = YouTubeService.hasApiKey();

  const audioModes: { id: AudioMode; label: string }[] = [
    { id: 'balanced', label: 'Spatial' },
    { id: 'bass-boost', label: 'Deep Bass' },
    { id: 'vocal', label: 'Pure Vocal' },
    { id: 'gaming', label: 'Studio Reference' },
  ];

  const devices: { id: OutputDevice; label: string; icon: typeof Speaker }[] = [
    { id: 'speaker', label: 'Mac / Speakers', icon: Speaker },
    { id: 'headphone', label: 'AirPods / Wired', icon: Headphones },
    { id: 'bluetooth', label: 'Bluetooth Audio', icon: Bluetooth },
  ];

  const themes: { id: WallpaperTheme; label: string; desc: string }[] = [
    { id: 'tahoe', label: 'Tahoe Silk', desc: 'Warm coral, amber & sapphire glass backdrop' },
    { id: 'crystal', label: 'Crystal Ice', desc: 'Cool glacier blue & pearl quartz waves' },
    { id: 'dynamic', label: 'Dynamic Artwork', desc: 'Refracts the active YouTube album cover' },
    { id: 'daylight', label: 'Cupertino Sky', desc: 'Airy sunlit ocean-blue glass atmosphere' },
  ];

  return (
    <div className="page-transition space-y-6 pb-36 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-white/70 text-sm">
          Customize Muci atmosphere, YouTube API & audio engine
        </p>
      </div>

      {/* Theme */}
      <section className="liquid-glass-strong rounded-[28px] p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Palette className="w-5 h-5 text-[#FA2D48]" />
          <div>
            <h2 className="text-lg font-bold text-white">Theme</h2>
            <p className="text-xs text-white/70">
              Select the ambient canvas refracted behind translucent glass panels
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {themes.map(t => (
            <button
              key={t.id}
              onClick={() => setWallpaperTheme(t.id)}
              className={`p-4 rounded-2xl text-left transition-all cursor-pointer ${
                wallpaperTheme === t.id
                  ? 'bg-white/26 border border-white/50 shadow-md'
                  : 'bg-white/10 border border-white/20 hover:bg-white/16'
              }`}
            >
              <p className="text-sm font-semibold text-white">{t.label}</p>
              <p className="text-xs text-white/70 mt-0.5">{t.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Music API */}
      <section className="liquid-glass-strong rounded-[28px] p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FA2D48] flex items-center justify-center border border-white/35">
            <Key className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold text-white">Music Connection</h2>
            <p className="text-xs text-white/70">
              Live search, regional charts & embeddable audio fallback
            </p>
          </div>
          {hasApiKey && (
            <span className="px-3 py-1 rounded-full bg-[#32D74B]/25 border border-[#32D74B]/40 text-emerald-200 text-xs font-semibold">
              API Active
            </span>
          )}
        </div>

        <button
          onClick={() => setShowApiKeyModal(true)}
          className="w-full px-4 py-3 rounded-2xl bg-white/14 hover:bg-white/22 border border-white/28 text-sm text-white font-semibold transition-colors flex items-center justify-between cursor-pointer"
        >
          <span>Manage YouTube Data API v3 Key</span>
          <ChevronRight className="w-4 h-4 text-white/75" />
        </button>

        <ApiKeyModal open={showApiKeyModal} onClose={() => setShowApiKeyModal(false)} />
      </section>

      {/* AdShield Toggle */}
      <section className="liquid-glass-strong rounded-[28px] p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-[#32D74B]/85 flex items-center justify-center border border-white/35">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">YouTube AdShield</h2>
            <p className="text-xs text-white/70">
              Privacy-enhanced embeds (`youtube-nocookie`), zero overlays & zero banner ads
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            AdBlockService.toggle();
            setAdActive(AdBlockService.getStatus() === 'active');
          }}
          className={`relative w-14 h-8 rounded-full transition-colors border border-white/30 cursor-pointer shrink-0 ${
            adActive ? 'bg-[#32D74B]' : 'bg-white/20'
          }`}
        >
          <div
            className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform ${
              adActive ? 'translate-x-7' : 'translate-x-1'
            }`}
          />
        </button>
      </section>

      {/* Audio Experience */}
      <section className="liquid-glass-strong rounded-[28px] p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Volume2 className="w-5 h-5 text-sky-300" />
          <h2 className="text-lg font-bold text-white">Audio & Spatial Tuning</h2>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider font-semibold text-white/60 mb-3">
            Output Route
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {devices.map(d => {
              const Icon = d.icon;
              const active = outputDevice === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => setOutputDevice(d.id)}
                  className={`flex flex-col items-center gap-2 p-3.5 rounded-2xl transition-all cursor-pointer ${
                    active
                      ? 'bg-white/26 border border-white/45 text-white font-semibold'
                      : 'bg-white/10 border border-white/18 text-white/75 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs">{d.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider font-semibold text-white/60 mb-3">
            Sound Profile
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {audioModes.map(m => (
              <button
                key={m.id}
                onClick={() => setAudioMode(m.id)}
                className={`px-3 py-2.5 rounded-full text-xs font-semibold cursor-pointer ${
                  audioMode === m.id
                    ? 'liquid-pill-primary'
                    : 'liquid-pill text-white/80 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider font-semibold text-white/60 mb-3">
            Custom EQ
          </p>
          <div className="space-y-3">
            {Object.entries(equalizer).map(([key, value]) => (
              <div key={key} className="flex items-center gap-3">
                <span className="text-xs font-medium text-white/75 w-16 capitalize">{key}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={value}
                  onChange={e => setEqualizer({ ...equalizer, [key]: Number(e.target.value) })}
                  className="flex-1 h-1 accent-white cursor-pointer"
                />
                <span className="text-xs text-white/75 w-8 text-right tabular-nums">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
