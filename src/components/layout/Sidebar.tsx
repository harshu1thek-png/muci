import {
  Home,
  Search,
  Library,
  Heart,
  ListMusic,
  Clock,
  Settings,
  Music2,
  PlayCircle,
} from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import type { PageView } from '../../models/types';

const navItems: { id: PageView; label: string; icon: typeof Home; badge?: string }[] = [
  { id: 'home', label: 'Listen Now', icon: Home },
  { id: 'youtube', label: 'Discover', icon: PlayCircle },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'playlists', label: 'Playlists', icon: ListMusic },
  { id: 'favorites', label: 'Favorites', icon: Heart },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'recent', label: 'Recently Played', icon: Clock },
];

export default function Sidebar() {
  const { currentPage, setCurrentPage, playlists, openPlaylist, selectedPlaylistId } = usePlayer();

  return (
    <aside className="hidden md:flex flex-col w-64 h-[calc(100vh-116px)] liquid-glass-strong rounded-[28px] p-4 fixed left-4 top-4 z-40 overflow-y-auto no-scrollbar">
      {/* Muci Brand Header */}
      <div className="flex items-center gap-3 mb-6 px-2 pt-1">
        <div
          className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg border border-white/40 shrink-0"
          style={{
            background: 'linear-gradient(145deg, #FF556B 0%, #FA2D48 100%)',
            boxShadow: '0 8px 20px rgba(250, 45, 72, 0.35), inset 0 1px 1px rgba(255,255,255,0.6)',
          }}
        >
          <Music2 className="w-5 h-5 text-white" />
        </div>
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight text-white leading-tight">Muci</h1>
          <p className="text-[10px] text-white/50 tracking-wider font-medium">
            Your music. Your voice.
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="mb-4">
        <nav className="space-y-0.5">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'playlists') openPlaylist(null);
                  setCurrentPage(item.id);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-[13px] font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-white/24 text-white border border-white/38 shadow-sm font-semibold'
                    : 'text-white/75 hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    active
                      ? 'text-[#FF4760]'
                      : item.id === 'youtube'
                      ? 'text-[#FA2D48]'
                      : 'text-white/75'
                  }`}
                />
                <span className="truncate">{item.label}</span>
                {item.badge && (
                  <span className="ml-auto px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-[#FA2D48] text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Preloaded YouTube Playlists Quick Access in Sidebar */}
      <div className="flex-1 min-h-0 border-t border-white/18 pt-3.5">
        <div className="flex items-center justify-between px-3 mb-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-white/55">
            Preloaded Mixes
          </p>
          <button
            onClick={() => {
              openPlaylist(null);
              setCurrentPage('playlists');
            }}
            className="text-[10px] font-semibold text-white/75 hover:text-white cursor-pointer"
          >
            All ({playlists.length})
          </button>
        </div>
        <div className="space-y-1">
          {playlists.slice(0, 5).map(pl => {
            const isSelected = currentPage === 'playlists' && selectedPlaylistId === pl.id;
            return (
              <button
                key={pl.id}
                onClick={() => openPlaylist(pl.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white/22 border border-white/35 text-white'
                    : 'hover:bg-white/10 text-white/78 hover:text-white border border-transparent'
                }`}
              >
                <img
                  src={pl.artwork}
                  alt={pl.name}
                  className="w-7 h-7 rounded-lg object-cover shrink-0 border border-white/25"
                />
                <span className="text-xs font-medium truncate">{pl.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Settings Footer */}
      <div className="border-t border-white/18 pt-3 mt-3">
        <button
          onClick={() => setCurrentPage('settings')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-[13px] font-medium transition-all cursor-pointer ${
            currentPage === 'settings'
              ? 'bg-white/24 text-white border border-white/38 font-semibold'
              : 'text-white/75 hover:text-white hover:bg-white/10 border border-transparent'
          }`}
        >
          <Settings
            className={`w-[18px] h-[18px] ${
              currentPage === 'settings' ? 'text-[#FF4760]' : 'text-white/75'
            }`}
          />
          <span>Settings & API</span>
        </button>
      </div>
    </aside>
  );
}
