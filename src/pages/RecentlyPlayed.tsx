import { Clock, Play } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import TrackRow from '../components/music/TrackRow';

export default function RecentlyPlayed() {
  const { recentSongs, playSong } = usePlayer();

  return (
    <div className="page-transition space-y-6 pb-36">
      <div className="liquid-glass-strong rounded-[28px] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-lg border border-white/40">
            <Clock className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Recently Played
            </h1>
            <p className="text-white/70 text-sm">
              Your latest listening history ({recentSongs.length} tracks)
            </p>
          </div>
        </div>

        {recentSongs.length > 0 && (
          <button
            onClick={() => playSong(recentSongs[0], recentSongs)}
            className="liquid-pill-primary px-5 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" fill="currentColor" />
            Resume Session
          </button>
        )}
      </div>

      <div className="liquid-glass rounded-[28px] p-3 space-y-1">
        {recentSongs.map((song, i) => (
          <TrackRow key={`${song.id}-${i}`} song={song} index={i} queue={recentSongs} />
        ))}
      </div>
    </div>
  );
}
