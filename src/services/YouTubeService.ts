// ============================================================
// Muci - Muci Music & Data API v3 Service
// ============================================================

import type { Song } from '../models/types';
import { preloadedYouTubeSongs } from '../data/youtubePreloadedData';
import { MusicService } from './MusicService';

export interface YouTubeVideo {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
  duration: string;
  durationSeconds: number;
  publishedAt: string;
  views?: string;
}

export interface YouTubeSearchResult {
  videos: YouTubeVideo[];
  songs: Song[];
  nextPageToken?: string;
  fromFallback?: boolean;
}

const DEFAULT_API_KEY = 'AIzaSyDmkELN5mDi98XLCKIhbpeqK4c0HaN1jXo';
const STORAGE_KEY = 'muci_yt_api_key';

function decodeHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function formatViews(countStr?: string): string | undefined {
  if (!countStr) return undefined;
  const n = Number(countStr);
  if (!Number.isFinite(n)) return undefined;
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B views`;
  if (n >= 1_000_000) return `${Math.round(n / 1_000_000)}M views`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K views`;
  return `${n} views`;
}

export class YouTubeService {
  private static apiKey: string = (() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || DEFAULT_API_KEY;
    } catch {
      return DEFAULT_API_KEY;
    }
  })();

  private static baseUrl = 'https://www.googleapis.com/youtube/v3';

  static setApiKey(key: string) {
    this.apiKey = key.trim() || DEFAULT_API_KEY;
    try {
      localStorage.setItem(STORAGE_KEY, this.apiKey);
    } catch {
      // ignore storage errors
    }
  }

  static getApiKey(): string {
    return this.apiKey;
  }

  static hasApiKey(): boolean {
    return this.apiKey.length > 0;
  }

  static extractVideoIdFromUrl(input: string): string | null {
    const trimmed = input.trim();
    const patterns = [
      /(?:youtube\.com\/watch\?v=|music\.youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
      /^([a-zA-Z0-9_-]{11})$/,
    ];
    if (trimmed.includes('youtu') || /^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
      for (const re of patterns) {
        const m = trimmed.match(re);
        if (m && m[1]) return m[1];
      }
    }
    return null;
  }

  static videoToSong(v: YouTubeVideo): Song {
    return {
      id: `yt-${v.id}`,
      youtubeId: v.id,
      title: v.title,
      artist: v.channelTitle,
      album: 'Muci Music',
      duration: v.durationSeconds > 0 ? v.durationSeconds : 220,
      artwork: v.thumbnail || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
      color: '#FA2D48',
      channelTitle: v.channelTitle,
      source: 'youtube',
      views: v.views,
    };
  }

  static async fetchVideoById(videoId: string): Promise<Song | null> {
    try {
      const params = new URLSearchParams({
        part: 'snippet,contentDetails,statistics',
        id: videoId,
        key: this.apiKey,
      });
      const res = await fetch(`${this.baseUrl}/videos?${params}`);
      if (res.ok) {
        const data = await res.json();
        const item = data.items?.[0];
        if (item) {
          const secs = this.parseDurationSeconds(item.contentDetails?.duration || '');
          const song: Song = {
            id: `yt-${videoId}`,
            youtubeId: videoId,
            title: decodeHtml(item.snippet?.title || 'YouTube Track'),
            artist: decodeHtml(item.snippet?.channelTitle || 'Muci Music'),
            album: 'Muci Music',
            duration: secs > 0 ? secs : 220,
            artwork:
              item.snippet?.thumbnails?.high?.url ||
              item.snippet?.thumbnails?.medium?.url ||
              `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
            color: '#FA2D48',
            channelTitle: decodeHtml(item.snippet?.channelTitle || 'YouTube'),
            source: 'youtube',
            views: formatViews(item.statistics?.viewCount),
          };
          MusicService.registerSongs([song]);
          return song;
        }
      }
    } catch {
      // fallback below
    }

    // Fallback via direct videoId metadata
    const fallbackSong: Song = {
      id: `yt-${videoId}`,
      youtubeId: videoId,
      title: `YouTube Track (${videoId})`,
      artist: 'Muci Music Stream',
      album: 'YouTube Direct Link',
      duration: 240,
      artwork: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      color: '#FA2D48',
      channelTitle: 'YouTube',
      source: 'youtube',
    };
    MusicService.registerSongs([fallbackSong]);
    return fallbackSong;
  }

  static async search(query: string, maxResults = 16): Promise<YouTubeSearchResult> {
    const cleanQuery = query.trim();
    if (!cleanQuery) {
      return { videos: [], songs: [] };
    }

    // Direct YouTube URL / Video ID support
    const directVideoId = this.extractVideoIdFromUrl(cleanQuery);
    if (directVideoId) {
      const song = await this.fetchVideoById(directVideoId);
      if (song) {
        const video: YouTubeVideo = {
          id: directVideoId,
          title: song.title,
          channelTitle: song.artist,
          thumbnail: song.artwork,
          duration: MusicService.formatDuration(song.duration),
          durationSeconds: song.duration,
          publishedAt: new Date().toISOString(),
          views: song.views,
        };
        return { videos: [video], songs: [song] };
      }
    }

    try {
      const params = new URLSearchParams({
        part: 'snippet',
        q: cleanQuery.toLowerCase().includes('music') || cleanQuery.toLowerCase().includes('song') || cleanQuery.toLowerCase().includes('audio')
          ? cleanQuery
          : `${cleanQuery} song`,
        type: 'video',
        videoEmbeddable: 'true',
        maxResults: maxResults.toString(),
        key: this.apiKey,
      });

      const response = await fetch(`${this.baseUrl}/search?${params}`);
      if (!response.ok) {
        throw new Error(`YouTube API status ${response.status}`);
      }

      const data = await response.json();
      const rawItems = (data.items || []).filter(
        (item: { id?: { videoId?: string } }) => Boolean(item?.id?.videoId)
      );

      if (rawItems.length === 0) {
        return this.searchFallback(cleanQuery);
      }

      const videoIds = rawItems
        .map((item: { id: { videoId: string } }) => item.id.videoId)
        .join(',');

      const durationMap = new Map<string, { formatted: string; seconds: number }>();
      const viewsMap = new Map<string, string>();

      try {
        const detailsParams = new URLSearchParams({
          part: 'contentDetails,statistics',
          id: videoIds,
          key: this.apiKey,
        });
        const detailsResponse = await fetch(`${this.baseUrl}/videos?${detailsParams}`);
        if (detailsResponse.ok) {
          const detailsData = await detailsResponse.json();
          detailsData.items?.forEach(
            (item: {
              id: string;
              contentDetails?: { duration?: string };
              statistics?: { viewCount?: string };
            }) => {
              const iso = item.contentDetails?.duration || '';
              durationMap.set(item.id, {
                formatted: this.parseDuration(iso),
                seconds: this.parseDurationSeconds(iso),
              });
              const v = formatViews(item.statistics?.viewCount);
              if (v) viewsMap.set(item.id, v);
            }
          );
        }
      } catch {
        // non-fatal if details call fails
      }

      const videos: YouTubeVideo[] = rawItems.map(
        (item: {
          id: { videoId: string };
          snippet: {
            title: string;
            channelTitle: string;
            publishedAt: string;
            thumbnails: {
              high?: { url: string };
              medium?: { url: string };
              default?: { url: string };
            };
          };
        }) => {
          const vid = item.id.videoId;
          const dur = durationMap.get(vid);
          return {
            id: vid,
            title: decodeHtml(item.snippet.title),
            channelTitle: decodeHtml(item.snippet.channelTitle),
            thumbnail:
              item.snippet.thumbnails.high?.url ||
              item.snippet.thumbnails.medium?.url ||
              item.snippet.thumbnails.default?.url ||
              `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
            duration: dur?.formatted || '3:45',
            durationSeconds: dur?.seconds || 225,
            publishedAt: item.snippet.publishedAt,
            views: viewsMap.get(vid),
          };
        }
      );

      const songs = videos.map(v => this.videoToSong(v));
      MusicService.registerSongs(songs);

      return { videos, songs, nextPageToken: data.nextPageToken };
    } catch {
      return this.searchFallback(cleanQuery);
    }
  }

  private static searchFallback(query: string): YouTubeSearchResult {
    const q = query.toLowerCase();
    const matched = preloadedYouTubeSongs.filter(
      s =>
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q) ||
        s.album.toLowerCase().includes(q) ||
        (s.channelTitle && s.channelTitle.toLowerCase().includes(q))
    );
    const finalSongs = matched.length > 0 ? matched : preloadedYouTubeSongs.slice(0, 8);
    const videos: YouTubeVideo[] = finalSongs.map(s => ({
      id: s.youtubeId || s.id.replace('yt-', ''),
      title: s.title,
      channelTitle: s.channelTitle || s.artist,
      thumbnail: s.artwork,
      duration: MusicService.formatDuration(s.duration),
      durationSeconds: s.duration,
      publishedAt: new Date().toISOString(),
      views: s.views,
    }));
    return { videos, songs: finalSongs, fromFallback: true };
  }

  static async getTrending(regionCode = 'IN'): Promise<YouTubeSearchResult> {
    try {
      const params = new URLSearchParams({
        part: 'snippet,contentDetails,statistics',
        chart: 'mostPopular',
        videoCategoryId: '10',
        regionCode,
        maxResults: '12',
        key: this.apiKey,
      });

      const response = await fetch(`${this.baseUrl}/videos?${params}`);
      if (!response.ok) throw new Error('Trending fetch failed');
      const data = await response.json();

      const videos: YouTubeVideo[] = (data.items || []).map(
        (item: {
          id: string;
          snippet: {
            title: string;
            channelTitle: string;
            publishedAt: string;
            thumbnails: { high?: { url: string }; medium?: { url: string } };
          };
          contentDetails?: { duration?: string };
          statistics?: { viewCount?: string };
        }) => {
          const iso = item.contentDetails?.duration || '';
          return {
            id: item.id,
            title: decodeHtml(item.snippet.title),
            channelTitle: decodeHtml(item.snippet.channelTitle),
            thumbnail:
              item.snippet.thumbnails.high?.url ||
              item.snippet.thumbnails.medium?.url ||
              `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`,
            duration: this.parseDuration(iso) || '3:30',
            durationSeconds: this.parseDurationSeconds(iso) || 210,
            publishedAt: item.snippet.publishedAt,
            views: formatViews(item.statistics?.viewCount),
          };
        }
      );

      if (videos.length === 0) throw new Error('No trending items');
      const songs = videos.map(v => this.videoToSong(v));
      MusicService.registerSongs(songs);
      return { videos, songs };
    } catch {
      const fallback = preloadedYouTubeSongs.slice(0, 12);
      return {
        videos: fallback.map(s => ({
          id: s.youtubeId || '',
          title: s.title,
          channelTitle: s.channelTitle || s.artist,
          thumbnail: s.artwork,
          duration: MusicService.formatDuration(s.duration),
          durationSeconds: s.duration,
          publishedAt: new Date().toISOString(),
          views: s.views,
        })),
        songs: fallback,
        fromFallback: true,
      };
    }
  }

  static async findEmbeddableReplacement(song: Song): Promise<string | null> {
    try {
      const params = new URLSearchParams({
        part: 'snippet',
        q: `${song.title} ${song.artist} lyrics audio`,
        type: 'video',
        videoEmbeddable: 'true',
        maxResults: '5',
        key: this.apiKey,
      });
      const res = await fetch(`${this.baseUrl}/search?${params}`);
      if (!res.ok) return null;
      const data = await res.json();
      for (const item of data.items || []) {
        const vid = item?.id?.videoId;
        if (vid && vid !== song.youtubeId) {
          return vid;
        }
      }
      return null;
    } catch {
      return null;
    }
  }

  static getEmbedUrl(videoId: string): string {
    return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1`;
  }

  static getVideoUrl(videoId: string): string {
    return `https://www.youtube.com/watch?v=${videoId}`;
  }

  private static parseDurationSeconds(iso: string): number {
    const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 0;
    const hours = parseInt(match[1] || '0', 10);
    const minutes = parseInt(match[2] || '0', 10);
    const seconds = parseInt(match[3] || '0', 10);
    return hours * 3600 + minutes * 60 + seconds;
  }

  private static parseDuration(iso: string): string {
    const total = this.parseDurationSeconds(iso);
    if (total <= 0) return '3:30';
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }
}
