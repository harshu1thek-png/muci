import { Play, Pause, Heart } from 'lucide-react';
import type { Song } from '../../models/types';
import { usePlayer } from '../../context/PlayerContext';
import { MusicService } from '../../services/MusicService';

interface MusicCardProps {
  song: Song;
  queue?: Song[];
  index?: number;
}

export default function MusicCard({ song, queue }: MusicCardProps) {
  const { playSong, currentSong, playerState, togglePlay, favorites, toggleFavorite } = usePlayer();
  const isCurrent = currentSong?.id === song.id;
  const isPlaying = isCurrent && playerState === 'playing';
  const isFav = favorites.includes(song.id);

  return (
    <div
      className={`liquid-card rounded-[22px] p-3 cursor-pointer group relative ${
        isCurrent ? 'border-white/55 bg-white/22' : ''
      }`}
      onClick={() => (isCurrent ? togglePlay() : playSong(song, queue))}
    >
      <div className="relative mb-3 overflow-hidden rounded-[16px] aspect-square bg-black/25">
        <img
          src={song.artwork}
          alt={song.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Subtle Muci Music Pill */}
        {song.youtubeId && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wide bg-black/55 backdrop-blur-md text-white border border-white/25">
            YT
          </span>
        )}

        {/* Duration chip */}
        <span className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-black/55 backdrop-blur-md text-white/90">
          {MusicService.formatDuration(song.duration)}
        </span>

        {/* Favorite button */}
        <button
          onClick={e => {
            e.stopPropagation();
            toggleFavorite(song.id);
          }}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/45 backdrop-blur-md border border-white/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          title="Favorite"
        >
          <Heart
            className={`w-3.5 h-3.5 ${
              isFav ? 'fill-[#FA2D48] text-[#FA2D48]' : 'text-white'
            }`}
          />
        </button>

        {/* Frosted Apple Play Button */}
        <div
          className={`absolute bottom-2 right-2 w-10 h-10 rounded-full bg-white/95 text-[#111318] flex items-center justify-center shadow-xl transition-all duration-300 ${
            isCurrent
              ? 'opacity-100 scale-100'
              : 'opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0'
          }`}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" fill="currentColor" />
          ) : (
            <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
          )}
        </div>
      </div>

      <h3 className="text-[13px] font-semibold text-white truncate leading-snug">{song.title}</h3>
      <p className="text-xs text-white/70 truncate mt-0.5">{song.artist}</p>
    </div>
  );
}
