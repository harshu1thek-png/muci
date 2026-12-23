import type { Song, Playlist } from '../models/types';
import { mockSongs, mockPlaylists } from '../data/mockData';

export class SearchService {
  static search(query: string): { songs: Song[]; playlists: Playlist[] } {
    const q = query.trim().toLowerCase();
    if (!q) return { songs: [], playlists: [] };
    return {
      songs: mockSongs.filter(
        s =>
          s.title.toLowerCase().includes(q) ||
          s.artist.toLowerCase().includes(q) ||
          s.album.toLowerCase().includes(q) ||
          (s.channelTitle && s.channelTitle.toLowerCase().includes(q))
      ),
      playlists: mockPlaylists.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.category && p.category.toLowerCase().includes(q))
      ),
    };
  }
}
