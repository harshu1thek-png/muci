import { Heart, Play } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { MusicService } from '../services/MusicService';
import TrackRow from '../components/music/TrackRow';

export default function Favorites() {
  const { favorites, playSong } = usePlayer();
  const songs = MusicService.getFavorites(favorites);

  return (
    <div className="page-transition space-y-6 pb-36">
      <div className="liquid-glass-strong rounded-[28px] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FF5970] to-[#FA2D48] flex items-center justify-center shadow-lg border border-white/40">
            <Heart className="w-7 h-7 text-white fill-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Favorite Songs
            </h1>
            <p className="text-white/70 text-sm">{songs.length} liked tracks</p>
          </div>
        </div>

        {songs.length > 0 && (
          <button
            onClick={() => playSong(songs[0], songs)}
            className="liquid-pill-primary px-5 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" fill="currentColor" />
            Play Favorites
          </button>
        )}
      </div>

      {songs.length > 0 ? (
        <div className="liquid-glass rounded-[28px] p-3 space-y-1">
          {songs.map((song, i) => (
            <TrackRow key={song.id} song={song} index={i} queue={songs} />
          ))}
        </div>
      ) : (
        <div className="liquid-glass rounded-[28px] p-12 text-center">
          <Heart className="w-11 h-11 text-white/55 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white mb-1">No favorites yet</h3>
          <p className="text-sm text-white/70">
            Tap the heart icon on any YouTube track or playlist song to save it here
          </p>
        </div>
      )}
    </div>
  );
}
