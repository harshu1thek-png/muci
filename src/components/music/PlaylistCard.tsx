import { Play } from 'lucide-react';
import type { Playlist } from '../../models/types';
import { usePlayer } from '../../context/PlayerContext';

interface PlaylistCardProps {
  playlist: Playlist;
  index?: number;
}

export default function PlaylistCard({ playlist }: PlaylistCardProps) {
  const { playSong, openPlaylist } = usePlayer();

  return (
    <div
      className="liquid-card rounded-[24px] p-3 cursor-pointer group flex flex-col"
      onClick={() => openPlaylist(playlist.id)}
    >
      <div className="relative mb-3 overflow-hidden rounded-[18px] aspect-square bg-black/25">
        <img
          src={playlist.artwork}
          alt={playlist.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.58) 100%)`,
          }}
        />

        {/* Editorial Badge */}
        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/22 backdrop-blur-xl text-white border border-white/35 shadow-sm">
          {playlist.badge || 'Playlist'}
        </span>

        {/* Track Count */}
        <span className="absolute bottom-2.5 left-2.5 text-[11px] font-semibold text-white/90">
          {playlist.songs.length} tracks
        </span>

        {/* Instant Play Playlist Button */}
        <button
          onClick={e => {
            e.stopPropagation();
            if (playlist.songs[0]) {
              playSong(playlist.songs[0], playlist.songs);
            } else {
              openPlaylist(playlist.id);
            }
          }}
          className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-[#FA2D48] hover:bg-[#FF425B] text-white flex items-center justify-center shadow-xl border border-white/40 transition-transform duration-200 hover:scale-105 cursor-pointer"
          title={`Play ${playlist.name}`}
        >
          <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
        </button>
      </div>

      <h3 className="text-sm font-semibold text-white truncate leading-snug">{playlist.name}</h3>
      <p className="text-xs text-white/70 line-clamp-2 mt-0.5 leading-relaxed">
        {playlist.description}
      </p>
    </div>
  );
}
