// ============================================================
// Muci - Unified Muci Music Catalog Data
// ============================================================

import type { Song, Artist, Album, Playlist, User } from '../models/types';
import {
  preloadedYouTubeSongs,
  preloadedYouTubePlaylists,
  preloadedArtists,
} from './youtubePreloadedData';

export const mockSongs: Song[] = preloadedYouTubeSongs;

export const mockArtists: Artist[] = preloadedArtists;

export const mockAlbums: Album[] = [
  {
    id: 'al-brahmastra',
    title: 'Brahmāstra (Original Motion Picture Soundtrack)',
    artist: 'Pritam, Arijit Singh',
    artwork: 'https://i.ytimg.com/vi/BddP6PYo2gs/hqdefault.jpg',
    year: 2023,
    songs: preloadedYouTubeSongs.slice(0, 6),
    color: '#FA2D48',
  },
  {
    id: 'al-making-memories',
    title: 'Making Memories & Punjabi Hits',
    artist: 'Karan Aujla, Diljit Dosanjh',
    artwork: 'https://i.ytimg.com/vi/cWMxCE2HTag/hqdefault.jpg',
    year: 2024,
    songs: preloadedYouTubeSongs.slice(12, 18),
    color: '#F59E0B',
  },
  {
    id: 'al-rockstar',
    title: 'Rockstar & Tamasha Classics',
    artist: 'A.R. Rahman',
    artwork: 'https://i.ytimg.com/vi/0fYi8SGA20k/hqdefault.jpg',
    year: 2015,
    songs: preloadedYouTubeSongs.slice(18, 23),
    color: '#D97706',
  },
  {
    id: 'al-coke-studio',
    title: 'Coke Studio Anthology',
    artist: 'Various Artists',
    artwork: 'https://i.ytimg.com/vi/t10sQb0Zmjs/hqdefault.jpg',
    year: 2024,
    songs: preloadedYouTubeSongs.slice(23, 28),
    color: '#10B981',
  },
  {
    id: 'al-global-afterhours',
    title: 'After Hours & Global Pop',
    artist: 'The Weeknd & Friends',
    artwork: 'https://i.ytimg.com/vi/4NRXx6U8ABQ/hqdefault.jpg',
    year: 2025,
    songs: preloadedYouTubeSongs.slice(28, 34),
    color: '#3B82F6',
  },
];

export const mockPlaylists: Playlist[] = preloadedYouTubePlaylists;

export const mockUser: User = {
  id: 'u1',
  name: 'Muci Listener',
  email: 'listener@muci.music',
  avatar: 'https://images.pexels.com/photos/3394653/pexels-photo-3394653.jpeg?auto=compress&cs=tinysrgb&dpr=1&fit=crop&h=200&w=200',
  favorites: ['yt-BddP6PYo2gs', 'yt-VAdGW7QDJiU', 'yt-mH_LFkWxpI0', 'yt-t10sQb0Zmjs', 'yt-0fYi8SGA20k'],
  playlists: preloadedYouTubePlaylists,
  recentlyPlayed: preloadedYouTubeSongs.slice(0, 8),
};

export const searchCategories = ['All YouTube', 'Songs & Audio', 'Music Videos', 'Playlists'] as const;

export const genreColors = [
  '#FA2D48', '#F59E0B', '#38BDF8', '#10B981', '#FB7185',
  '#F97316', '#0EA5E9', '#EAB308', '#14B8A6', '#EF4444',
  '#60A5FA', '#34D399',
];

export const genres = [
  'Bollywood Hits',
  'Punjabi Pop',
  'Arijit Singh',
  'Hindi Lo-Fi',
  'Coke Studio',
  'Indie Acoustic',
  'Global Pop',
  '90s Evergreen',
  'Sufi & Soul',
  'Gym & Workout',
  'A.R. Rahman',
  'Desi Hip-Hop',
];
