import { useState } from 'react';
import { Play, Pause, Heart, ListPlus, Check } from 'lucide-react';
import type { Song } from '../../models/types';
import { usePlayer } from '../../context/PlayerContext';
import { MusicService } from '../../services/MusicService';

interface TrackRowProps {
  song: Song;
  index: number;
  queue?: Song[];
}

export default function TrackRow({ song, index, queue }: TrackRowProps) {
  const {
    playSong,
    currentSong,
    playerState,
    togglePlay,
    toggleFavorite,
    favorites,
    addToQueue,
  } = usePlayer();

  const [queued, setQueued] = useState(false);
  const isCurrentSong = currentSong?.id === song.id;
  const isFavorite = favorites.includes(song.id);

  return (
    <div
      onClick={() => (isCurrentSong ? togglePlay() : playSong(song, queue))}
      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl cursor-pointer transition-all group ${
        isCurrentSong
          ? 'bg-white/22 border border-white/40 shadow-sm'
          : 'hover:bg-white/12 border border-transparent'
      }`}
    >
      <div className="w-6 text-center shrink-0">
        {isCurrentSong && playerState === 'playing' ? (
          <div className="flex items-end justify-center gap-0.5 h-4">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className={`w-1 bg-[#FA2D48] rounded-full voice-wave-${i}`}
                style={{ height: '6px' }}
              />
            ))}
          </div>
        ) : isCurrentSong ? (
          <Pause className="w-3.5 h-3.5 text-white mx-auto" fill="currentColor" />
        ) : (
          <>
            <span className="text-xs text-white/65 group-hover:hidden tabular-nums">
              {index + 1}
            </span>
            <Play
              className="w-3.5 h-3.5 text-white hidden group-hover:block mx-auto"
              fill="currentColor"
            />
          </>
        )}
      </div>

      <img
        src={song.artwork}
        alt={song.title}
        className="w-11 h-11 rounded-xl object-cover shrink-0 border border-white/25"
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p
            className={`text-sm font-semibold truncate ${
              isCurrentSong ? 'text-white' : 'text-white/95'
            }`}
          >
            {song.title}
          </p>
          {song.youtubeId && (
            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-white/18 text-white/90 border border-white/25 shrink-0">
              YT
            </span>
          )}
        </div>
        <p className="text-xs text-white/68 truncate">
          {song.artist}
          {song.views ? ` • ${song.views}` : ''}
        </p>
      </div>

      <p className="text-xs text-white/60 hidden lg:block w-36 truncate">{song.album}</p>

      <button
        onClick={e => {
          e.stopPropagation();
          addToQueue(song);
          setQueued(true);
          setTimeout(() => setQueued(false), 1400);
        }}
        title="Add to Queue"
        className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center text-white/65 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
      >
        {queued ? (
          <Check className="w-4 h-4 text-[#32D74B]" />
        ) : (
          <ListPlus className="w-4 h-4" />
        )}
      </button>

      <button
        onClick={e => {
          e.stopPropagation();
          toggleFavorite(song.id);
        }}
        title="Favorite"
        className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
      >
        <Heart
          className={`w-4 h-4 ${
            isFavorite ? 'fill-[#FA2D48] text-[#FA2D48]' : 'text-white/60 hover:text-white'
          }`}
        />
      </button>

      <span className="text-xs text-white/68 w-11 text-right tabular-nums">
        {MusicService.formatDuration(song.duration)}
      </span>
    </div>
  );
}
