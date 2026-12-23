import { createContext, useContext, useState, useRef, useEffect, type ReactNode } from 'react';
import type {
  Song,
  Playlist,
  PlayerState,
  RepeatMode,
  VoiceState,
  PageView,
  AudioMode,
  OutputDevice,
  PlayerMode,
  WallpaperTheme,
  VideoPipMode,
} from '../models/types';
import { preloadedYouTubeSongs, preloadedYouTubePlaylists } from '../data/youtubePreloadedData';
import { MusicService } from '../services/MusicService';
import { AdBlockService } from '../services/AdBlockService';
import type { PlayerContextType } from './PlayerContext.types';

const PlayerContext = createContext<PlayerContextType | null>(null);

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}

const FAV_KEY = 'muci_favorites_v2';
const CUSTOM_PL_KEY = 'muci_custom_playlists_v2';
const THEME_KEY = 'muci_wallpaper_theme_v2';

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentSong, setCurrentSong] = useState<Song | null>(preloadedYouTubeSongs[0]);
  const [queue, setQueue] = useState<Song[]>(preloadedYouTubeSongs.slice(0, 12));
  const [queueIndex, setQueueIndex] = useState(0);
  const [recentSongs, setRecentSongs] = useState<Song[]>(preloadedYouTubeSongs.slice(0, 8));

  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_PL_KEY);
      const custom: Playlist[] = saved ? JSON.parse(saved) : [];
      return [...preloadedYouTubePlaylists, ...custom];
    } catch {
      return preloadedYouTubePlaylists;
    }
  });
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);

  const [playerState, setPlayerState] = useState<PlayerState>('paused');
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(preloadedYouTubeSongs[0]?.duration || 240);
  const [volume, setVolume] = useState(80);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('off');
  const [playerMode, setPlayerMode] = useState<PlayerMode>('full');
  const [videoPipMode, setVideoPipMode] = useState<VideoPipMode>('pip');

  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [searchTriggerCount, setSearchTriggerCount] = useState(0);

  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [wallpaperTheme, setWallpaperThemeState] = useState<WallpaperTheme>(() => {
    try {
      const t = localStorage.getItem(THEME_KEY) as WallpaperTheme | null;
      return t || 'tahoe';
    } catch {
      return 'tahoe';
    }
  });

  const [audioMode, setAudioMode] = useState<AudioMode>('balanced');
  const [outputDevice, setOutputDevice] = useState<OutputDevice>('speaker');
  const [equalizer, setEqualizer] = useState({ bass: 58, mid: 52, treble: 56, clarity: 64 });
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      return raw
        ? JSON.parse(raw)
        : ['yt-BddP6PYo2gs', 'yt-VAdGW7QDJiU', 'yt-mH_LFkWxpI0', 'yt-t10sQb0Zmjs', 'yt-0fYi8SGA20k'];
    } catch {
      return ['yt-BddP6PYo2gs', 'yt-VAdGW7QDJiU', 'yt-mH_LFkWxpI0'];
    }
  });

  const seekHandlerRef = useRef<((seconds: number) => void) | null>(null);
  const nextSongRef = useRef<() => void>(() => {});
  const fallbackTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Persist favorites
  useEffect(() => {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  const setWallpaperTheme = (t: WallpaperTheme) => {
    setWallpaperThemeState(t);
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch {
      // ignore
    }
  };

  // Fallback timer ONLY if song has no youtubeId (non-YouTube local items)
  useEffect(() => {
    if (playerState === 'playing' && currentSong && !currentSong.youtubeId) {
      fallbackTimerRef.current = setInterval(() => {
        setProgress(prev => {
          if (prev >= (duration || currentSong.duration)) {
            setTimeout(() => nextSongRef.current(), 0);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else if (fallbackTimerRef.current) {
      clearInterval(fallbackTimerRef.current);
    }
    return () => {
      if (fallbackTimerRef.current) clearInterval(fallbackTimerRef.current);
    };
  }, [playerState, currentSong, duration]);

  const persistCustomPlaylists = (all: Playlist[]) => {
    try {
      const customOnly = all.filter(p => !p.isYouTube);
      localStorage.setItem(CUSTOM_PL_KEY, JSON.stringify(customOnly));
    } catch {
      // ignore
    }
  };

  const openPlaylist = (playlistId: string | null) => {
    setSelectedPlaylistId(playlistId);
    if (playlistId) {
      setCurrentPage('playlists');
    }
  };

  const createPlaylist = (name: string, description = 'Custom Muci Music Mix'): Playlist => {
    const newPl: Playlist = {
      id: `custom-${Date.now()}`,
      name: name.trim() || 'My Liquid Mix',
      description,
      artwork:
        'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
      songs: [],
      createdBy: 'You',
      color: '#FA2D48',
      badge: 'Personal Mix',
      category: 'Custom',
      isYouTube: false,
    };
    setPlaylists(prev => {
      const updated = [...prev, newPl];
      persistCustomPlaylists(updated);
      return updated;
    });
    return newPl;
  };

  const addSongToPlaylist = (playlistId: string, song: Song) => {
    MusicService.registerSongs([song]);
    setPlaylists(prev => {
      const updated = prev.map(pl => {
        if (pl.id !== playlistId) return pl;
        if (pl.songs.some(s => s.id === song.id)) return pl;
        return {
          ...pl,
          artwork: pl.songs.length === 0 ? song.artwork : pl.artwork,
          songs: [...pl.songs, song],
        };
      });
      persistCustomPlaylists(updated);
      return updated;
    });
  };

  const appendSongsToPlaylist = (playlistId: string, songs: Song[]) => {
    MusicService.registerSongs(songs);
    setPlaylists(prev =>
      prev.map(pl => {
        if (pl.id !== playlistId) return pl;
        const existingIds = new Set(pl.songs.map(s => s.id));
        const fresh = songs.filter(s => !existingIds.has(s.id));
        return { ...pl, songs: [...pl.songs, ...fresh] };
      })
    );
  };

  const playSong = (song: Song, newQueue?: Song[]) => {
    MusicService.registerSongs([song]);
    if (newQueue && newQueue.length > 0) {
      MusicService.registerSongs(newQueue);
      setQueue(newQueue);
      const idx = newQueue.findIndex(s => s.id === song.id);
      setQueueIndex(idx >= 0 ? idx : 0);
    } else {
      setQueue(prev => {
        const exists = prev.findIndex(s => s.id === song.id);
        if (exists >= 0) {
          setQueueIndex(exists);
          return prev;
        }
        const nextQ = [song, ...prev];
        setQueueIndex(0);
        return nextQ;
      });
    }
    setCurrentSong(song);
    setDuration(song.duration || 220);
    setProgress(0);
    setPlayerState('playing');

    // Track in Recently Played
    setRecentSongs(prev => [song, ...prev.filter(s => s.id !== song.id)].slice(0, 20));

    // AdBlock shield protects every stream start
    if (AdBlockService.getStatus() === 'active') {
      AdBlockService.incrementBlocked();
    }
  };

  const addToQueue = (song: Song) => {
    MusicService.registerSongs([song]);
    setQueue(prev => {
      if (prev.some(s => s.id === song.id)) return prev;
      return [...prev, song];
    });
  };

  const togglePlay = () => {
    if (!currentSong) {
      const first = preloadedYouTubeSongs[0];
      setCurrentSong(first);
      setDuration(first.duration);
      setPlayerState('playing');
      return;
    }
    setPlayerState(prev => (prev === 'playing' ? 'paused' : 'playing'));
  };

  const handleNext = () => {
    if (queue.length === 0) return;
    if (repeat === 'one' && currentSong) {
      seekTo(0);
      setPlayerState('playing');
      return;
    }
    let nextIdx: number;
    if (shuffle && queue.length > 1) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else {
      nextIdx = (queueIndex + 1) % queue.length;
    }
    const nextTrack = queue[nextIdx];
    setQueueIndex(nextIdx);
    setCurrentSong(nextTrack);
    setDuration(nextTrack.duration || 220);
    setProgress(0);
    setPlayerState('playing');
    setRecentSongs(prev => [nextTrack, ...prev.filter(s => s.id !== nextTrack.id)].slice(0, 20));
    if (AdBlockService.getStatus() === 'active') {
      AdBlockService.incrementBlocked();
    }
  };

  nextSongRef.current = handleNext;
  const nextSong = handleNext;

  const prevSong = () => {
    if (progress > 4) {
      seekTo(0);
      return;
    }
    if (queue.length === 0) return;
    const prevIdx = (queueIndex - 1 + queue.length) % queue.length;
    const prevTrack = queue[prevIdx];
    setQueueIndex(prevIdx);
    setCurrentSong(prevTrack);
    setDuration(prevTrack.duration || 220);
    setProgress(0);
    setPlayerState('playing');
  };

  const seekTo = (seconds: number) => {
    const clamped = Math.max(0, Math.min(seconds, duration || currentSong?.duration || 300));
    setProgress(clamped);
    if (seekHandlerRef.current) {
      seekHandlerRef.current(clamped);
    }
  };

  const registerSeekHandler = (fn: ((seconds: number) => void) | null) => {
    seekHandlerRef.current = fn;
  };

  const replaceCurrentYoutubeId = (newVideoId: string) => {
    setCurrentSong(prev => (prev ? { ...prev, youtubeId: newVideoId } : null));
  };

  const submitYouTubeSearch = (q: string) => {
    const trimmed = q.trim();
    setGlobalSearchQuery(trimmed);
    if (trimmed) {
      setSearchTriggerCount(c => c + 1);
      setCurrentPage('search');
    }
  };

  const toggleShuffle = () => setShuffle(s => !s);

  const cycleRepeat = () => {
    setRepeat(prev => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  };

  const toggleFavorite = (id: string) => {
    if (currentSong && currentSong.id === id) {
      MusicService.registerSongs([currentSong]);
    }
    setFavorites(prev => (prev.includes(id) ? prev.filter(f => f !== id) : [id, ...prev]));
  };

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        queue,
        queueIndex,
        recentSongs,
        playlists,
        selectedPlaylistId,
        openPlaylist,
        createPlaylist,
        addSongToPlaylist,
        appendSongsToPlaylist,
        playerState,
        progress,
        duration,
        volume,
        shuffle,
        repeat,
        playerMode,
        videoPipMode,
        globalSearchQuery,
        setGlobalSearchQuery,
        submitYouTubeSearch,
        searchTriggerCount,
        currentPage,
        voiceState,
        wallpaperTheme,
        setWallpaperTheme,
        audioMode,
        outputDevice,
        equalizer,
        playSong,
        addToQueue,
        togglePlay,
        nextSong,
        prevSong,
        seekTo,
        setProgress,
        setDuration,
        setPlayerStateDirect: setPlayerState,
        replaceCurrentYoutubeId,
        registerSeekHandler,
        setVolume,
        toggleShuffle,
        cycleRepeat,
        setPlayerMode,
        setVideoPipMode,
        setCurrentPage,
        setVoiceState,
        setAudioMode,
        setOutputDevice,
        setEqualizer,
        toggleFavorite,
        favorites,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}
