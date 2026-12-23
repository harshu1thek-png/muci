// ============================================================
// Muci - Core Type Definitions (Muci + Muci Music)
// ============================================================

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // seconds
  artwork: string;
  color: string;
  youtubeId?: string;
  channelTitle?: string;
  source?: 'youtube' | 'local';
  views?: string;
}

export interface Artist {
  id: string;
  name: string;
  image: string;
  followers: string;
  genre: string;
  youtubeQuery?: string;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  artwork: string;
  year: number;
  songs: Song[];
  color: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  artwork: string;
  songs: Song[];
  createdBy: string;
  color: string;
  badge?: string;
  category?: string;
  youtubeQuery?: string;
  isYouTube?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  favorites: string[];
  playlists: Playlist[];
  recentlyPlayed: Song[];
}

export type PlayerState = 'playing' | 'paused' | 'idle';
export type RepeatMode = 'off' | 'all' | 'one';
export type VoiceState = 'idle' | 'listening' | 'processing' | 'responding';
export type PageView = 'home' | 'youtube' | 'search' | 'playlists' | 'favorites' | 'library' | 'recent' | 'settings';
export type AudioMode = 'balanced' | 'bass-boost' | 'vocal' | 'gaming';
export type OutputDevice = 'speaker' | 'headphone' | 'bluetooth';
export type PlayerMode = 'full' | 'mini';
export type WallpaperTheme = 'tahoe' | 'crystal' | 'dynamic' | 'daylight';
export type VideoPipMode = 'hidden' | 'pip' | 'theater';
