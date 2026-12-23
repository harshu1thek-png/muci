import type { Song, Album, Playlist } from '../models/types';
import { mockSongs, mockAlbums, mockPlaylists } from '../data/mockData';

export class MusicService {
  private static dynamicSongsMap = new Map<string, Song>();

  static registerSongs(songs: Song[]) {
    songs.forEach(s => this.dynamicSongsMap.set(s.id, s));
  }

  static getSongs(): Song[] {
    return mockSongs;
  }

  static getFeatured(): Song[] {
    return mockSongs.slice(0, 6);
  }

  static getRecentlyPlayed(): Song[] {
    return mockSongs.slice(0, 8);
  }

  static getRecommended(): Song[] {
    return mockSongs.slice(12, 18);
  }

  static getAlbums(): Album[] {
    return mockAlbums;
  }

  static getPlaylists(): Playlist[] {
    return mockPlaylists;
  }

  static getFavorites(favoriteIds: string[]): Song[] {
    const allKnown = new Map<string, Song>();
    mockSongs.forEach(s => allKnown.set(s.id, s));
    this.dynamicSongsMap.forEach((s, id) => allKnown.set(id, s));
    return favoriteIds
      .map(id => allKnown.get(id))
      .filter((s): s is Song => Boolean(s));
  }

  static getSongById(id: string): Song | undefined {
    return mockSongs.find(s => s.id === id) || this.dynamicSongsMap.get(id);
  }

  static formatDuration(seconds: number): string {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const total = Math.floor(seconds);
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
