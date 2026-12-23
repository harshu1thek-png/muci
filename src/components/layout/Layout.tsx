import React from 'react';
import { Music2 } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import Sidebar from './Sidebar';
import TopSearchBar from './TopSearchBar';
import FloatingPlayer from '../player/FloatingPlayer';
import YouTubeAudioEngine from '../youtube/YouTubeAudioEngine';
import Home from '../../pages/Home';
import YouTubeHub from '../../pages/YouTubeHub';
import Search from '../../pages/Search';
import Library from '../../pages/Library';
import Favorites from '../../pages/Favorites';
import Playlists from '../../pages/Playlists';
import RecentlyPlayed from '../../pages/RecentlyPlayed';
import Settings from '../../pages/Settings';

const pages: Record<string, () => React.JSX.Element> = {
  home: Home,
  youtube: YouTubeHub,
  search: Search,
  library: Library,
  favorites: Favorites,
  playlists: Playlists,
  recent: RecentlyPlayed,
  settings: Settings,
};

export default function Layout() {
  const { currentPage, currentSong } = usePlayer();
  const PageComponent = pages[currentPage] || Home;

  return (
    <div className="min-h-screen relative text-white selection:bg-[#FA2D48]/40">
      {/* ========================================================
          Sky Blue Muci Backdrop + Muci Logo
          ======================================================== */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        {/* Sky Blue Gradient Base */}
        <div
          className="w-full h-full"
          style={{
            background:
              'linear-gradient(160deg, #0c1929 0%, #0f2744 25%, #1a4a6e 50%, #2d7da8 75%, #4facce 100%)',
          }}
        />

        {/* Sky blue ambient orbs */}
        <div className="absolute top-[-10%] left-[10%] w-[40rem] h-[40rem] rounded-full bg-sky-400/20 blur-[160px]" />
        <div className="absolute bottom-[-10%] right-[5%] w-[35rem] h-[35rem] rounded-full bg-cyan-300/15 blur-[140px]" />
        <div className="absolute top-[40%] left-[50%] w-[30rem] h-[30rem] rounded-full bg-blue-500/10 blur-[120px]" />

        {/* Current song artwork as ambient color wash */}
        {currentSong?.artwork && (
          <img
            src={currentSong.artwork}
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-20 blur-[120px] scale-125 transition-all duration-1000"
          />
        )}

        {/* Muci Logo — centered behind glass */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative flex flex-col items-center gap-4 opacity-[0.06]">
            {/* Music note icon */}
            <svg width="180" height="180" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
            {/* MUCI text */}
            <span
              className="text-white font-black tracking-[0.3em] uppercase"
              style={{ fontSize: '5rem', letterSpacing: '0.3em' }}
            >
              Muci
            </span>
            <span className="text-white text-sm tracking-[0.5em] uppercase font-light">
              Your music. Your voice.
            </span>
          </div>
        </div>

        {/* Subtle darkening overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0c1929]/30 via-transparent to-[#0c1929]/50" />
      </div>

      {/* Floating Left Muci Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="md:ml-72 px-4 sm:px-6 pt-4 pb-8 min-h-screen">
        {/* Mobile Brand Header */}
        <div className="md:hidden flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF556B] to-[#FA2D48] flex items-center justify-center border border-white/40 shadow">
              <Music2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white tracking-tight">Muci</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 border border-white/30 text-white font-semibold">
              Music
            </span>
          </div>
        </div>

        {/* Always-Visible Manual YouTube Search Bar + Quick YT Chips + Atmosphere */}
        <TopSearchBar />

        {/* Active Page */}
        <PageComponent />
      </main>

      {/* Persistent YouTube Audio & Video PIP Engine */}
      <YouTubeAudioEngine />

      {/* Floating Muci Now Playing Bar */}
      <FloatingPlayer />

      {/* Mobile Bottom Muci Tab Bar */}
      <MobileNav />
    </div>
  );
}

function MobileNav() {
  const { currentPage, setCurrentPage, openPlaylist } = usePlayer();
  const items = [
    { id: 'home' as const, label: 'Listen' },
    { id: 'youtube' as const, label: 'Discover' },
    { id: 'search' as const, label: 'Search' },
    { id: 'playlists' as const, label: 'Playlists' },
    { id: 'settings' as const, label: 'Settings' },
  ];

  return (
    <div className="md:hidden fixed bottom-28 left-3 right-3 z-40 liquid-glass-dock rounded-full p-1.5 flex justify-around">
      {items.map(item => (
        <button
          key={item.id}
          onClick={() => {
            if (item.id === 'playlists') openPlaylist(null);
            setCurrentPage(item.id);
          }}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            currentPage === item.id
              ? 'bg-white text-[#111318] shadow'
              : 'text-white/80 hover:text-white'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
