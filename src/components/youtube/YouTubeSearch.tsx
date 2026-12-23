import { useState, useEffect } from 'react';
import { Play, Pause, Loader2, ListPlus, Tv, Heart, Check } from 'lucide-react';
import { YouTubeService } from '../../services/YouTubeService';
import { usePlayer } from '../../context/PlayerContext';
import type { Song } from '../../models/types';

const YouTubeIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

interface YouTubeSearchProps {
  query: string;
  triggerCount?: number;
}

export default function YouTubeSearch({ query, triggerCount = 0 }: YouTubeSearchProps) {
  const {
    playSong,
    currentSong,
    playerState,
    togglePlay,
    addToQueue,
    favorites,
    toggleFavorite,
    setVideoPipMode,
  } = usePlayer();

  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchedQuery, setSearchedQuery] = useState('');
  const [queuedId, setQueuedId] = useState<string | null>(null);

  const executeSearch = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setLoading(true);
    setSearchedQuery(trimmed);
    try {
      const results = await YouTubeService.search(trimmed, 16);
      setSongs(results.songs);
    } catch {
      setSongs([]);
    } finally {
      setLoading(false);
    }
  };

  // Run immediately when user clicks Search / Quick Chip (triggerCount), or debounced while typing
  useEffect(() => {
    if (!query.trim()) {
      setSongs([]);
      return;
    }
    const timer = setTimeout(() => {
      executeSearch(query);
    }, 320);
    return () => clearTimeout(timer);
  }, [query, triggerCount]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FA2D48]/90 border border-white/35 flex items-center justify-center shadow-lg">
            <YouTubeIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Music Results {searchedQuery ? `for “${searchedQuery}”` : ''}
            </h2>
            <p className="text-xs text-white/70">
              Click any track to stream audio + optional PIP video ad-free
            </p>
          </div>
        </div>

        {query.trim() && (
          <button
            onClick={() => executeSearch(query)}
            className="liquid-pill px-4 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
          >
            Refresh Results
          </button>
        )}
      </div>

      {loading && (
        <div className="liquid-glass rounded-[26px] p-12 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 text-white animate-spin" />
          <p className="text-sm text-white/80 font-medium">Searching Muci Music…</p>
        </div>
      )}

      {!loading && songs.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {songs.map(song => {
            const isCurrent = currentSong?.id === song.id;
            const isPlaying = isCurrent && playerState === 'playing';
            const isFav = favorites.includes(song.id);

            return (
              <div
                key={song.id}
                onClick={() => (isCurrent ? togglePlay() : playSong(song, songs))}
                className={`liquid-card rounded-[22px] overflow-hidden cursor-pointer group flex flex-col ${
                  isCurrent ? 'border-white/55 bg-white/24' : ''
                }`}
              >
                <div className="relative aspect-video overflow-hidden bg-black/30">
                  <img
                    src={song.artwork}
                    alt={song.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                  <div className="absolute inset-0 flex items-center justify-center">
                    <div
                      className={`w-12 h-12 rounded-full bg-white/95 text-[#111318] flex items-center justify-center shadow-2xl transition-all duration-200 ${
                        isCurrent
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100'
                      }`}
                    >
                      {isPlaying ? (
                        <Pause className="w-5 h-5" fill="currentColor" />
                      ) : (
                        <Play className="w-5 h-5 ml-0.5" fill="currentColor" />
                      )}
                    </div>
                  </div>

                  {song.views && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/55 backdrop-blur-md text-white border border-white/20">
                      {song.views}
                    </span>
                  )}
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                  <div>
                    <h3 className="text-sm font-semibold text-white line-clamp-2 leading-snug mb-1">
                      {song.title}
                    </h3>
                    <p className="text-xs text-white/70 truncate">{song.artist}</p>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-white/15">
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        setVideoPipMode('theater');
                        playSong(song, songs);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/85 hover:text-white cursor-pointer"
                    >
                      <Tv className="w-3.5 h-3.5 text-[#FA2D48]" />
                      Watch Video
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          addToQueue(song);
                          setQueuedId(song.id);
                          setTimeout(() => setQueuedId(null), 1200);
                        }}
                        className="w-7 h-7 rounded-full hover:bg-white/20 flex items-center justify-center text-white/75 hover:text-white cursor-pointer"
                        title="Add to Queue"
                      >
                        {queuedId === song.id ? (
                          <Check className="w-3.5 h-3.5 text-[#32D74B]" />
                        ) : (
                          <ListPlus className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        onClick={e => {
                          e.stopPropagation();
                          toggleFavorite(song.id);
                        }}
                        className="w-7 h-7 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
                        title="Favorite"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isFav ? 'fill-[#FA2D48] text-[#FA2D48]' : 'text-white/75 hover:text-white'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
