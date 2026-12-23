import {
  Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1,
  Volume2, VolumeX, ChevronDown, ChevronUp, Heart,
} from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { MusicService } from '../../services/MusicService';
import LyricsPanel from '../lyrics/LyricsPanel';

export default function FloatingPlayer() {
  const {
    currentSong, playerState, progress, duration, volume,
    shuffle, repeat, playerMode, favorites,
    togglePlay, nextSong, prevSong,
    seekTo, setVolume, toggleShuffle, cycleRepeat,
    setPlayerMode, toggleFavorite,
  } = usePlayer();

  if (!currentSong) return null;

  const isFav = favorites.includes(currentSong.id);
  const pct = duration > 0 ? (progress / duration) * 100 : 0;

  // ===== MINI PLAYER =====
  if (playerMode === 'mini') {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <div className="liquid-glass-dock rounded-2xl p-3 flex items-center gap-3 min-w-[260px]">
          <img src={currentSong.artwork} alt="" className="w-11 h-11 rounded-xl object-cover shadow-lg" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{currentSong.title}</p>
            <p className="text-[11px] text-white/50 truncate">{currentSong.artist}</p>
          </div>
          <button onClick={togglePlay} className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white">
            {playerState === 'playing' ? <Pause className="w-4 h-4" fill="currentColor" /> : <Play className="w-4 h-4 ml-0.5" fill="currentColor" />}
          </button>
          <button onClick={nextSong} className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white/60 hover:text-white">
            <SkipForward className="w-4 h-4" fill="currentColor" />
          </button>
          <button onClick={() => setPlayerMode('full')} className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white/60 hover:text-white">
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // ===== FULL FLOATING PLAYER =====
  return (
    <>
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-4xl">
        <div className="liquid-glass-dock rounded-[22px] px-5 py-4">
          {/* Progress bar */}
          <div
            className="h-1 rounded-full bg-white/10 mb-4 cursor-pointer group relative"
            onClick={e => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = (e.clientX - rect.left) / rect.width;
              seekTo(Math.floor(ratio * (duration || currentSong.duration)));
            }}
          >
            <div className="h-full rounded-full bg-gradient-to-r from-[#FA2D48] to-[#FF6B81] transition-all duration-150" style={{ width: `${pct}%` }}>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow opacity-0 group-hover:opacity-100 transition-opacity" style={{ marginRight: -6 }} />
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Song Info */}
            <div className="flex items-center gap-3.5 flex-1 min-w-0">
              <img src={currentSong.artwork} alt="" className="w-13 h-13 rounded-2xl object-cover shadow-xl flex-shrink-0" style={{ width: 52, height: 52 }} />
              <div className="min-w-0">
                <p className="text-[15px] font-semibold text-white truncate">{currentSong.title}</p>
                <p className="text-sm text-white/55 truncate">{currentSong.artist}</p>
              </div>
              <button onClick={() => toggleFavorite(currentSong.id)} className="ml-1 hidden sm:block flex-shrink-0">
                <Heart className={`w-[18px] h-[18px] transition-all ${isFav ? 'fill-[#FA2D48] text-[#FA2D48]' : 'text-white/40 hover:text-white/80'}`} />
              </button>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-1.5">
              <button onClick={toggleShuffle} className={`hidden sm:flex w-9 h-9 rounded-full items-center justify-center transition-colors ${shuffle ? 'text-[#FA2D48] bg-[#FA2D48]/15' : 'text-white/40 hover:text-white hover:bg-white/10'}`}>
                <Shuffle className="w-4 h-4" />
              </button>
              <button onClick={prevSong} className="w-9 h-9 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10">
                <SkipBack className="w-5 h-5" fill="currentColor" />
              </button>
              <button onClick={togglePlay} className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-black shadow-lg hover:scale-105 transition-transform">
                {playerState === 'playing' ? <Pause className="w-5 h-5" fill="currentColor" /> : <Play className="w-5 h-5 ml-0.5" fill="currentColor" />}
              </button>
              <button onClick={nextSong} className="w-9 h-9 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10">
                <SkipForward className="w-5 h-5" fill="currentColor" />
              </button>
              <button onClick={cycleRepeat} className={`hidden sm:flex w-9 h-9 rounded-full items-center justify-center transition-colors ${repeat !== 'off' ? 'text-[#FA2D48] bg-[#FA2D48]/15' : 'text-white/40 hover:text-white hover:bg-white/10'}`}>
                {repeat === 'one' ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
              </button>
            </div>

            {/* Time + Volume + Extras */}
            <div className="flex items-center gap-3 flex-1 justify-end">
              <span className="text-[11px] text-white/40 font-medium tabular-nums hidden sm:block">
                {MusicService.formatDuration(progress)} / {MusicService.formatDuration(duration || currentSong.duration)}
              </span>

              {/* Lyrics button */}
              <LyricsPanel />

              <div className="hidden md:flex items-center gap-2">
                <button onClick={() => setVolume(volume > 0 ? 0 : 75)} className="text-white/40 hover:text-white">
                  {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input type="range" min={0} max={100} value={volume} onChange={e => setVolume(Number(e.target.value))} className="w-20 h-1 accent-white cursor-pointer" />
              </div>

              <button onClick={() => setPlayerMode('mini')} className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white" title="Mini Player">
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
