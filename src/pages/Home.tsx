import { useEffect, useState } from 'react';
import { Play, Shuffle, Flame, Disc3, ArrowRight, Sparkles } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { preloadedYouTubeSongs, preloadedArtists } from '../data/youtubePreloadedData';
import { YouTubeService } from '../services/YouTubeService';
import type { Song } from '../models/types';
import MusicCard from '../components/music/MusicCard';
import PlaylistCard from '../components/music/PlaylistCard';
import TrackRow from '../components/music/TrackRow';

export default function Home() {
  const {
    playSong,
    playlists,
    setCurrentPage,
    submitYouTubeSearch,
    openPlaylist,
  } = usePlayer();

  const [trendingSongs, setTrendingSongs] = useState<Song[]>(preloadedYouTubeSongs.slice(0, 6));

  useEffect(() => {
    let active = true;
    YouTubeService.getTrending('IN').then(res => {
      if (active && res.songs.length > 0) {
        setTrendingSongs(res.songs.slice(0, 6));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const quickPicks = preloadedYouTubeSongs.slice(0, 8);
  const heroMix = playlists[0];

  return (
    <div className="page-transition space-y-9 pb-36">
      {/* Muci Editorial Hero */}
      <section className="liquid-glass-strong rounded-[32px] p-6 sm:p-8 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/18 border border-white/35 text-xs font-semibold text-white">
              <span className="w-2 h-2 rounded-full bg-[#32D74B]" />
              Connected • AdShield Active
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.12]">
              {greeting}. Stream YouTube in pure{' '}
              <span className="text-gradient">Muci.</span>
            </h1>

            <p className="text-sm sm:text-base text-white/78 max-w-xl leading-relaxed">
              Search any song or artist manually above, explore preloaded YouTube playlists, and
              enjoy uninterrupted ad-free audio & picture-in-picture video.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() =>
                  heroMix?.songs[0] && playSong(heroMix.songs[0], heroMix.songs)
                }
                className="liquid-pill-primary px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" fill="currentColor" />
                Play Bollywood Superhits
              </button>

              <button
                onClick={() => {
                  const shuffled = [...preloadedYouTubeSongs].sort(() => Math.random() - 0.5);
                  if (shuffled[0]) playSong(shuffled[0], shuffled);
                }}
                className="liquid-pill px-5 py-2.5 rounded-full text-sm font-semibold text-white flex items-center gap-2 cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                Shuffle All Tracks
              </button>

              <button
                onClick={() => setCurrentPage('youtube')}
                className="liquid-pill-coral px-4 py-2.5 rounded-full text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Open YouTube Hub</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Spotlight Stack */}
          <div className="lg:col-span-5 liquid-glass rounded-[24px] p-4 space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/75 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#FA2D48]" />
                Instant YouTube Picks
              </span>
              <button
                onClick={() => openPlaylist(playlists[0]?.id || null)}
                className="text-xs font-semibold text-white/80 hover:text-white cursor-pointer"
              >
                Open Mix
              </button>
            </div>

            {preloadedYouTubeSongs.slice(0, 3).map(track => (
              <div
                key={track.id}
                onClick={() => playSong(track, preloadedYouTubeSongs)}
                className="flex items-center gap-3 p-2 rounded-2xl hover:bg-white/16 transition-colors cursor-pointer group"
              >
                <img
                  src={track.artwork}
                  alt={track.title}
                  className="w-12 h-12 rounded-xl object-cover border border-white/30 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{track.title}</p>
                  <p className="text-xs text-white/70 truncate">{track.artist}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/90 text-[#111318] flex items-center justify-center shadow group-hover:scale-105 transition-transform shrink-0">
                  <Play className="w-3.5 h-3.5 ml-0.5" fill="currentColor" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Preloaded YouTube Playlists — Front and Center */}
      <section>
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Preloaded YouTube Playlists
            </h2>
            <p className="text-xs sm:text-sm text-white/70">
              Handpicked music mixes ready to play — tap any card to explore tracks
            </p>
          </div>
          <button
            onClick={() => {
              openPlaylist(null);
              setCurrentPage('playlists');
            }}
            className="liquid-pill px-3.5 py-1.5 rounded-full text-xs font-semibold text-white cursor-pointer shrink-0"
          >
            See All ({playlists.length})
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {playlists.slice(0, 8).map((pl, i) => (
            <PlaylistCard key={pl.id} playlist={pl} index={i} />
          ))}
        </div>
      </section>

      {/* Live Trending on Muci Music India */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FA2D48]/90 flex items-center justify-center border border-white/35">
              <Flame className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Trending on YouTube India
              </h2>
              <p className="text-xs text-white/70">Live chartbusters & top music videos</p>
            </div>
          </div>
          <button
            onClick={() => setCurrentPage('youtube')}
            className="text-xs font-semibold text-white/80 hover:text-white cursor-pointer"
          >
            More Charts →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {trendingSongs.map((song, i) => (
            <MusicCard key={song.id} song={song} queue={trendingSongs} index={i} />
          ))}
        </div>
      </section>

      {/* Quick Picks Track List */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center border border-white/35">
              <Disc3 className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                YouTube Quick Picks
              </h2>
              <p className="text-xs text-white/70">One-tap playback with real YouTube streams</p>
            </div>
          </div>
        </div>

        <div className="liquid-glass rounded-[26px] p-3 grid grid-cols-1 lg:grid-cols-2 gap-1">
          {quickPicks.map((song, i) => (
            <TrackRow key={song.id} song={song} index={i} queue={quickPicks} />
          ))}
        </div>
      </section>

      {/* Search by Artist on YouTube */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Popular YouTube Artists
            </h2>
            <p className="text-xs text-white/70">
              Tap an artist to search all their songs live on YouTube
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {preloadedArtists.map(artist => (
            <button
              key={artist.id}
              onClick={() => submitYouTubeSearch(artist.youtubeQuery || artist.name)}
              className="liquid-card rounded-[24px] p-4 text-center cursor-pointer group"
            >
              <img
                src={artist.image}
                alt={artist.name}
                className="w-20 h-20 rounded-full mx-auto mb-3 object-cover border-2 border-white/35 shadow-lg group-hover:scale-105 transition-transform"
              />
              <h3 className="text-sm font-semibold text-white truncate">{artist.name}</h3>
              <p className="text-[11px] text-white/65 truncate mt-0.5">{artist.genre}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
