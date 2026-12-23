import { Search as SearchIcon, X } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { SearchService } from '../services/SearchService';
import { genres, genreColors } from '../data/mockData';
import YouTubeSearch from '../components/youtube/YouTubeSearch';
import PlaylistCard from '../components/music/PlaylistCard';
import TrackRow from '../components/music/TrackRow';
import { preloadedYouTubeSongs } from '../data/youtubePreloadedData';

export default function Search() {
  const {
    globalSearchQuery,
    setGlobalSearchQuery,
    submitYouTubeSearch,
    searchTriggerCount,
  } = usePlayer();

  const localMatches = globalSearchQuery.trim()
    ? SearchService.search(globalSearchQuery)
    : { songs: [], playlists: [] };

  return (
    <div className="page-transition space-y-8 pb-36">
      {/* Dedicated Page Manual Search Box */}
      <form
        onSubmit={e => {
          e.preventDefault();
          if (globalSearchQuery.trim()) submitYouTubeSearch(globalSearchQuery);
        }}
        className="liquid-glass-strong rounded-[26px] p-2.5 flex items-center gap-3"
      >
        <SearchIcon className="w-5 h-5 text-white/75 ml-3 shrink-0" />
        <input
          type="text"
          value={globalSearchQuery}
          onChange={e => setGlobalSearchQuery(e.target.value)}
          placeholder="Type song, artist, album, lyric, or paste YouTube URL…"
          className="flex-1 bg-transparent outline-none text-white placeholder-white/55 text-base py-1.5"
        />
        {globalSearchQuery && (
          <button
            type="button"
            onClick={() => setGlobalSearchQuery('')}
            className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center text-white/75 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          type="submit"
          className="liquid-pill-primary px-5 py-2 rounded-full text-xs sm:text-sm font-semibold cursor-pointer shrink-0"
        >
          Search YouTube
        </button>
      </form>

      {globalSearchQuery.trim() ? (
        <div className="space-y-8">
          {/* Live YouTube Results FIRST */}
          <YouTubeSearch query={globalSearchQuery} triggerCount={searchTriggerCount} />

          {/* Matching Preloaded Playlists */}
          {localMatches.playlists.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-white">Matching Preloaded Playlists</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {localMatches.playlists.map((pl, i) => (
                  <PlaylistCard key={pl.id} playlist={pl} index={i} />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Browse YouTube Categories */}
          <section>
            <h2 className="text-xl font-bold text-white tracking-tight mb-4">
              Browse Music Categories
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
              {genres.map((genre, i) => {
                const tint = genreColors[i % genreColors.length];
                return (
                  <button
                    key={genre}
                    onClick={() => submitYouTubeSearch(genre)}
                    className="h-28 liquid-card rounded-[22px] p-4 relative overflow-hidden flex items-end text-left cursor-pointer"
                    style={{
                      background: `linear-gradient(140deg, ${tint}48 0%, rgba(255,255,255,0.12) 100%)`,
                    }}
                  >
                    <span className="text-sm font-bold text-white leading-snug">{genre}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Popular Right Now */}
          <section>
            <h2 className="text-xl font-bold text-white tracking-tight mb-4">
              Most Streamed on Muci
            </h2>
            <div className="liquid-glass rounded-[26px] p-3 space-y-1">
              {preloadedYouTubeSongs.slice(0, 6).map((song, i) => (
                <TrackRow
                  key={song.id}
                  song={song}
                  index={i}
                  queue={preloadedYouTubeSongs.slice(0, 6)}
                />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
