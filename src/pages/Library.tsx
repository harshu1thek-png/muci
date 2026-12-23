import { useState } from 'react';
import { Music2, Disc3, Users, ListMusic } from 'lucide-react';
import { mockSongs, mockAlbums, mockArtists } from '../data/mockData';
import { usePlayer } from '../context/PlayerContext';
import TrackRow from '../components/music/TrackRow';
import MusicCard from '../components/music/MusicCard';
import PlaylistCard from '../components/music/PlaylistCard';

type Tab = 'songs' | 'playlists' | 'albums' | 'artists';

export default function Library() {
  const [tab, setTab] = useState<Tab>('songs');
  const { playlists, submitYouTubeSearch } = usePlayer();

  const tabs: { id: Tab; label: string; icon: typeof Music2 }[] = [
    { id: 'songs', label: 'Songs', icon: Music2 },
    { id: 'playlists', label: 'Playlists', icon: ListMusic },
    { id: 'albums', label: 'Soundtracks', icon: Disc3 },
    { id: 'artists', label: 'Artists', icon: Users },
  ];

  return (
    <div className="page-transition space-y-6 pb-36">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight mb-1">Library</h1>
        <p className="text-white/70 text-sm">
          All preloaded music tracks, playlists & artists in one place
        </p>
      </div>

      {/* Muci Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map(t => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                active
                  ? 'liquid-pill-primary'
                  : 'liquid-pill text-white/85 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'songs' && (
        <div className="liquid-glass rounded-[28px] p-3 space-y-1">
          {mockSongs.map((song, i) => (
            <TrackRow key={song.id} song={song} index={i} queue={mockSongs} />
          ))}
        </div>
      )}

      {tab === 'playlists' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {playlists.map((pl, i) => (
            <PlaylistCard key={pl.id} playlist={pl} index={i} />
          ))}
        </div>
      )}

      {tab === 'albums' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {mockAlbums.map((album, i) => (
            <MusicCard
              key={album.id}
              song={album.songs[0] || mockSongs[0]}
              queue={album.songs}
              index={i}
            />
          ))}
        </div>
      )}

      {tab === 'artists' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {mockArtists.map(artist => (
            <button
              key={artist.id}
              onClick={() => submitYouTubeSearch(artist.youtubeQuery || artist.name)}
              className="liquid-card rounded-[24px] p-4 text-center cursor-pointer"
            >
              <img
                src={artist.image}
                alt={artist.name}
                className="w-20 h-20 rounded-full mx-auto mb-3 object-cover border border-white/35"
              />
              <h3 className="text-sm font-semibold text-white truncate">{artist.name}</h3>
              <p className="text-[11px] text-white/65 truncate">{artist.followers}</p>
              <p className="text-[11px] text-white/85 font-medium mt-1">{artist.genre}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
