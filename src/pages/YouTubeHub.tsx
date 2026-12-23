import { useEffect, useState } from 'react';
import { Search, Flame, Globe2, Loader2, Play, Tv } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { YouTubeService } from '../services/YouTubeService';
import type { Song } from '../models/types';
import PlaylistCard from '../components/music/PlaylistCard';
import MusicCard from '../components/music/MusicCard';

const moodCategories = [
  'All',
  'Bollywood',
  'Romance',
  'Punjabi',
  'Indie & Folk',
  'Lo-Fi & Soul',
  'Global Pop',
  'Workout',
  'Retro Classics',
];

const regions = [
  { code: 'IN', label: 'India Charts' },
  { code: 'US', label: 'Global / US' },
  { code: 'GB', label: 'UK Top Music' },
];

export default function YouTubeHub() {
  const {
    playlists,
    playSong,
    submitYouTubeSearch,
    setVideoPipMode,
    videoPipMode,
  } = usePlayer();

  const [manualInput, setManualInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [region, setRegion] = useState('IN');
  const [chartSongs, setChartSongs] = useState<Song[]>([]);
  const [loadingChart, setLoadingChart] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingChart(true);
    YouTubeService.getTrending(region)
      .then(res => {
        if (active) setChartSongs(res.songs);
      })
      .finally(() => {
        if (active) setLoadingChart(false);
      });
    return () => {
      active = false;
    };
  }, [region]);

  const filteredPlaylists =
    selectedCategory === 'All'
      ? playlists
      : playlists.filter(
          p =>
            p.category?.toLowerCase() === selectedCategory.toLowerCase() ||
            p.name.toLowerCase().includes(selectedCategory.toLowerCase())
        );

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualInput.trim()) {
      submitYouTubeSearch(manualInput.trim());
    }
  };

  return (
    <div className="page-transition space-y-8 pb-36">
      {/* Music Studio Banner + Dedicated Manual Search */}
      <section className="liquid-glass-strong rounded-[32px] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#FA2D48] flex items-center justify-center shadow-lg border border-white/40">
              <Play className="w-6 h-6 text-white ml-0.5" fill="currentColor" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Music Hub
              </h1>
              <p className="text-xs sm:text-sm text-white/75">
                Direct YouTube Data API v3 search, preloaded editorial playlists & ad-free video PIP
              </p>
            </div>
          </div>

          <button
            onClick={() => setVideoPipMode(videoPipMode === 'hidden' ? 'pip' : 'hidden')}
            className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 cursor-pointer ${
              videoPipMode !== 'hidden' ? 'liquid-pill-coral' : 'liquid-pill text-white'
            }`}
          >
            <Tv className="w-4 h-4" />
            <span>{videoPipMode !== 'hidden' ? 'Video PIP Active' : 'Enable Video PIP'}</span>
          </button>
        </div>

        {/* Prominent Manual Search & Direct URL Box */}
        <form
          onSubmit={handleManualSubmit}
          className="liquid-glass rounded-2xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
        >
          <div className="flex items-center gap-2.5 flex-1 px-3 py-1.5">
            <Search className="w-5 h-5 text-white/75 shrink-0" />
            <input
              type="text"
              value={manualInput}
              onChange={e => setManualInput(e.target.value)}
              placeholder="Type any YouTube song, singer, movie album, or paste https://youtu.be/… link"
              className="flex-1 bg-transparent outline-none text-sm sm:text-base text-white placeholder-white/55"
            />
          </div>
          <button
            type="submit"
            className="liquid-pill-primary px-6 py-2.5 rounded-xl text-sm font-semibold cursor-pointer shrink-0"
          >
            Search YouTube Now
          </button>
        </form>
      </section>

      {/* Preloaded YouTube Playlists with Mood Filter */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Preloaded YouTube Playlists
            </h2>
            <p className="text-xs text-white/70">
              Filter by mood or click any playlist to inspect & fetch more live tracks
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {moodCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'liquid-pill-primary'
                  : 'liquid-pill text-white/85 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredPlaylists.map((pl, idx) => (
            <PlaylistCard key={pl.id} playlist={pl} index={idx} />
          ))}
        </div>
      </section>

      {/* Live YouTube Regional Music Charts */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-[#FA2D48]" />
            <h2 className="text-xl font-bold text-white tracking-tight">
              Live Music Charts
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <Globe2 className="w-4 h-4 text-white/70 mr-1" />
            {regions.map(r => (
              <button
                key={r.code}
                onClick={() => setRegion(r.code)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  region === r.code
                    ? 'liquid-pill-coral'
                    : 'liquid-pill text-white/80 hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {loadingChart ? (
          <div className="liquid-glass rounded-[26px] p-12 flex items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 text-white animate-spin" />
            <span className="text-sm text-white/80 font-medium">Loading live YouTube charts…</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {chartSongs.slice(0, 12).map((song, idx) => (
              <MusicCard
                key={`${region}-${song.id}`}
                song={song}
                queue={chartSongs}
                index={idx}
              />
            ))}
          </div>
        )}

        {chartSongs.length > 0 && (
          <div className="flex justify-center pt-2">
            <button
              onClick={() => playSong(chartSongs[0], chartSongs)}
              className="liquid-pill px-5 py-2.5 rounded-full text-xs font-semibold text-white cursor-pointer"
            >
              Play All Chart Tracks ({chartSongs.length})
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
