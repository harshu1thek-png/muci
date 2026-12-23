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

export interface PlayerContextType {
  // Song & Queue
  currentSong: Song | null;
  queue: Song[];
  queueIndex: number;
  recentSongs: Song[];

  // Playlists
  playlists: Playlist[];
  selectedPlaylistId: string | null;
  openPlaylist: (playlistId: string | null) => void;
  createPlaylist: (name: string, description?: string) => Playlist;
  addSongToPlaylist: (playlistId: string, song: Song) => void;
  appendSongsToPlaylist: (playlistId: string, songs: Song[]) => void;

  // Playback
  playerState: PlayerState;
  progress: number; // seconds
  duration: number; // seconds
  volume: number; // 0-100
  shuffle: boolean;
  repeat: RepeatMode;
  playerMode: PlayerMode;
  videoPipMode: VideoPipMode;

  // Global Manual YouTube Search
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  submitYouTubeSearch: (q: string) => void;
  searchTriggerCount: number;

  // UI Navigation & Atmosphere
  currentPage: PageView;
  voiceState: VoiceState;
  wallpaperTheme: WallpaperTheme;
  setWallpaperTheme: (t: WallpaperTheme) => void;

  // Audio Settings
  audioMode: AudioMode;
  outputDevice: OutputDevice;
  equalizer: { bass: number; mid: number; treble: number; clarity: number };

  // Actions
  playSong: (song: Song, queue?: Song[]) => void;
  addToQueue: (song: Song) => void;
  togglePlay: () => void;
  nextSong: () => void;
  prevSong: () => void;
  seekTo: (seconds: number) => void;
  setProgress: (p: number) => void;
  setDuration: (d: number) => void;
  setPlayerStateDirect: (s: PlayerState) => void;
  replaceCurrentYoutubeId: (newVideoId: string) => void;
  registerSeekHandler: (fn: ((seconds: number) => void) | null) => void;
  setVolume: (v: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setPlayerMode: (m: PlayerMode) => void;
  setVideoPipMode: (m: VideoPipMode) => void;
  setCurrentPage: (p: PageView) => void;
  setVoiceState: (s: VoiceState) => void;
  setAudioMode: (m: AudioMode) => void;
  setOutputDevice: (d: OutputDevice) => void;
  setEqualizer: (eq: { bass: number; mid: number; treble: number; clarity: number }) => void;
  toggleFavorite: (id: string) => void;
  favorites: string[];
}
