import { useState } from 'react';
import {
  Plus,
  ListMusic,
  Play,
  Shuffle,
  ArrowLeft,
  Sparkles,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { YouTubeService } from '../services/YouTubeService';
import type { Song } from '../models/types';
import PlaylistCard from '../components/music/PlaylistCard';
import TrackRow from '../components/music/TrackRow';

export default function Playlists() {
  const {
    playlists,
    selectedPlaylistId,
    openPlaylist,
    playSong,
    createPlaylist,
    addSongToPlaylist,
    appendSongsToPlaylist,
  } = usePlayer();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const [loadingMore, setLoadingMore] = useState(false);
  const [addSearchQuery, setAddSearchQuery] = useState('');
  const [addSearchResults, setAddSearchResults] = useState<Song[]>([]);
  const [searchingAdd, setSearchingAdd] = useState(false);

  const selectedPlaylist = playlists.find(p => p.id === selectedPlaylistId) || null;

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = createPlaylist(newName.trim(), newDesc.trim() || 'Personal YouTube Mix');
    setNewName('');
    setNewDesc('');
    setShowCreateModal(false);
    openPlaylist(created.id);
  };

  const handleLoadMoreFromYT = async () => {
    if (!selectedPlaylist) return;
    setLoadingMore(true);
    try {
      const q = selectedPlaylist.youtubeQuery || `${selectedPlaylist.name} songs`;
      const res = await YouTubeService.search(q, 10);
      if (res.songs.length > 0) {
        appendSongsToPlaylist(selectedPlaylist.id, res.songs);
      }
    } finally {
      setLoadingMore(false);
    }
  };

  const handleInlineAddSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addSearchQuery.trim()) return;
    setSearchingAdd(true);
    try {
      const res = await YouTubeService.search(addSearchQuery.trim(), 6);
      setAddSearchResults(res.songs);
    } finally {
      setSearchingAdd(false);
    }
  };

  // ==========================================================
  // Playlist Detail View (Apple Music Album/Playlist Sheet)
  // ==========================================================
  if (selectedPlaylist) {
    return (
      <div className="page-transition space-y-6 pb-36">
        <button
          onClick={() => openPlaylist(null)}
          className="liquid-pill px-4 py-2 rounded-full text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          All YouTube Playlists
        </button>

        {/* Playlist Glass Header */}
        <section className="liquid-glass-strong rounded-[32px] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-end gap-6">
          <img
            src={selectedPlaylist.artwork}
            alt={selectedPlaylist.name}
            className="w-44 h-44 sm:w-52 sm:h-52 rounded-[26px] object-cover shadow-2xl border border-white/40 shrink-0"
          />

          <div className="flex-1 space-y-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/20 border border-white/35 text-white">
              {selectedPlaylist.badge || 'Curated Playlist'}
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {selectedPlaylist.name}
            </h1>
            <p className="text-sm text-white/75 max-w-2xl">{selectedPlaylist.description}</p>
            <p className="text-xs text-white/60 font-medium">
              Curated by {selectedPlaylist.createdBy} • {selectedPlaylist.songs.length} YouTube
              tracks
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() =>
                  selectedPlaylist.songs[0] &&
                  playSong(selectedPlaylist.songs[0], selectedPlaylist.songs)
                }
                disabled={selectedPlaylist.songs.length === 0}
                className="liquid-pill-primary px-6 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Play className="w-4 h-4" fill="currentColor" />
                Play Playlist
              </button>

              <button
                onClick={() => {
                  const shuffled = [...selectedPlaylist.songs].sort(() => Math.random() - 0.5);
                  if (shuffled[0]) playSong(shuffled[0], shuffled);
                }}
                disabled={selectedPlaylist.songs.length === 0}
                className="liquid-pill px-5 py-2.5 rounded-full text-sm font-semibold text-white inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Shuffle className="w-4 h-4" />
                Shuffle
              </button>

              <button
                onClick={handleLoadMoreFromYT}
                disabled={loadingMore}
                className="liquid-pill-coral px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {loadingMore ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{loadingMore ? 'Fetching YouTube…' : 'Load More Live from YT'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Tracklist */}
        {selectedPlaylist.songs.length > 0 ? (
          <div className="liquid-glass rounded-[28px] p-3 space-y-1">
            {selectedPlaylist.songs.map((song, i) => (
              <TrackRow
                key={`${selectedPlaylist.id}-${song.id}`}
                song={song}
                index={i}
                queue={selectedPlaylist.songs}
              />
            ))}
          </div>
        ) : (
          <div className="liquid-glass rounded-[28px] p-10 text-center">
            <p className="text-base font-semibold text-white mb-1">This playlist is empty</p>
            <p className="text-xs text-white/70">
              Search YouTube below to add songs straight into this mix!
            </p>
          </div>
        )}

        {/* Search & Add Any YouTube Song directly into this Playlist */}
        <section className="liquid-glass rounded-[28px] p-5 space-y-4">
          <h3 className="text-sm font-bold text-white">
            Add Songs from YouTube to “{selectedPlaylist.name}”
          </h3>
          <form onSubmit={handleInlineAddSearch} className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/15 border border-white/30">
              <Search className="w-4 h-4 text-white/70 shrink-0" />
              <input
                type="text"
                value={addSearchQuery}
                onChange={e => setAddSearchQuery(e.target.value)}
                placeholder="Search YouTube track to add…"
                className="flex-1 bg-transparent outline-none text-sm text-white placeholder-white/55"
              />
            </div>
            <button
              type="submit"
              className="liquid-pill-primary px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
            >
              {searchingAdd ? 'Searching…' : 'Find Song'}
            </button>
          </form>

          {addSearchResults.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {addSearchResults.map(song => {
                const alreadyIn = selectedPlaylist.songs.some(s => s.id === song.id);
                return (
                  <div
                    key={song.id}
                    className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/12 border border-white/20"
                  >
                    <img
                      src={song.artwork}
                      alt={song.title}
                      className="w-10 h-10 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{song.title}</p>
                      <p className="text-[11px] text-white/65 truncate">{song.artist}</p>
                    </div>
                    <button
                      onClick={() => addSongToPlaylist(selectedPlaylist.id, song)}
                      disabled={alreadyIn}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer shrink-0 ${
                        alreadyIn
                          ? 'bg-white/15 text-white/60'
                          : 'liquid-pill-coral'
                      }`}
                    >
                      {alreadyIn ? 'Added' : '+ Add'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  // ==========================================================
  // All Playlists Overview Grid
  // ==========================================================
  const ytPlaylists = playlists.filter(p => p.isYouTube);
  const customPlaylists = playlists.filter(p => !p.isYouTube);

  return (
    <div className="page-transition space-y-8 pb-36">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Curated Playlists
          </h1>
          <p className="text-white/70 text-sm">
            {ytPlaylists.length} preloaded YouTube mixes • {customPlaylists.length} personal mixes
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="liquid-pill-primary px-5 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Custom Playlist
        </button>
      </div>

      {/* Preloaded YouTube Mixes */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white">Preloaded YouTube Editorial Mixes</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {ytPlaylists.map((pl, i) => (
            <PlaylistCard key={pl.id} playlist={pl} index={i} />
          ))}
        </div>
      </section>

      {/* Custom User Playlists */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white">Your Personal Mixes</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {customPlaylists.map((pl, i) => (
            <PlaylistCard key={pl.id} playlist={pl} index={i} />
          ))}

          <button
            onClick={() => setShowCreateModal(true)}
            className="liquid-card rounded-[24px] p-6 cursor-pointer flex flex-col items-center justify-center aspect-square text-center"
          >
            <div className="w-14 h-14 rounded-2xl bg-white/18 border border-dashed border-white/45 flex items-center justify-center mb-3">
              <ListMusic className="w-6 h-6 text-white" />
            </div>
            <p className="text-sm font-semibold text-white">Create New Mix</p>
            <p className="text-xs text-white/65 mt-1">Add any song from YouTube</p>
          </button>
        </div>
      </section>

      {/* Create Playlist Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-[105] flex items-center justify-center p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-xl" />
          <form
            onSubmit={handleCreatePlaylist}
            onClick={e => e.stopPropagation()}
            className="relative liquid-glass-dock rounded-[32px] p-7 max-w-md w-full space-y-4"
          >
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="text-xl font-bold text-white">Create YouTube Playlist</h2>
            <div className="space-y-3">
              <input
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Playlist Name (e.g. Road Trip Vibes)"
                className="w-full px-4 py-3 rounded-2xl bg-white/15 border border-white/30 text-white placeholder-white/55 outline-none text-sm"
                autoFocus
              />
              <input
                type="text"
                value={newDesc}
                onChange={e => setNewDesc(e.target.value)}
                placeholder="Short description (optional)"
                className="w-full px-4 py-3 rounded-2xl bg-white/15 border border-white/30 text-white placeholder-white/55 outline-none text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full liquid-pill-primary py-3 rounded-full text-sm font-semibold cursor-pointer"
            >
              Create & Add YouTube Songs
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
