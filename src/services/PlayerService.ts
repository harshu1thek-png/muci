import type { Song } from '../models/types';

export class PlayerService {
  private static queue: Song[] = [];
  private static currentIndex = 0;

  static setQueue(songs: Song[], startIndex = 0) {
    this.queue = songs;
    this.currentIndex = startIndex;
  }

  static getCurrentSong(): Song | undefined {
    return this.queue[this.currentIndex];
  }

  static getNextSong(shuffle = false): Song | undefined {
    if (this.queue.length === 0) return undefined;
    if (shuffle) {
      this.currentIndex = Math.floor(Math.random() * this.queue.length);
    } else {
      this.currentIndex = (this.currentIndex + 1) % this.queue.length;
    }
    return this.queue[this.currentIndex];
  }

  static getPrevSong(): Song | undefined {
    if (this.queue.length === 0) return undefined;
    this.currentIndex = (this.currentIndex - 1 + this.queue.length) % this.queue.length;
    return this.queue[this.currentIndex];
  }

  static getQueue(): Song[] {
    return this.queue;
  }
}
