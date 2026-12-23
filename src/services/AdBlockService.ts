// ============================================================
// Muci - Ad Blocker Service
// ============================================================

export type AdBlockStatus = 'active' | 'inactive' | 'paused';

export interface AdBlockStats {
  adsBlocked: number;
  timeSaved: number; // in seconds
  dataSaved: number; // in MB
}

export class AdBlockService {
  private static status: AdBlockStatus = 'active';
  private static stats: AdBlockStats = {
    adsBlocked: 47,
    timeSaved: 312, // seconds
    dataSaved: 18.5, // MB
  };

  static getStatus(): AdBlockStatus {
    return this.status;
  }

  static setStatus(status: AdBlockStatus) {
    this.status = status;
  }

  static toggle() {
    this.status = this.status === 'active' ? 'inactive' : 'active';
  }

  static getStats(): AdBlockStats {
    return { ...this.stats };
  }

  static incrementBlocked() {
    this.stats.adsBlocked += 1;
    this.stats.timeSaved += 15; // assume 15 seconds per ad
    this.stats.dataSaved += 0.5; // assume 0.5MB per ad
  }

  static formatTimeSaved(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  }

  static getProtectedCategories() {
    return [
      { name: 'Pre-roll ads', blocked: true, icon: 'skip' },
      { name: 'Mid-roll ads', blocked: true, icon: 'pause' },
      { name: 'Banner ads', blocked: true, icon: 'x' },
      { name: 'Overlay ads', blocked: true, icon: 'layers' },
      { name: 'Sponsored cards', blocked: true, icon: 'credit' },
      { name: 'Tracking pixels', blocked: true, icon: 'eye' },
    ];
  }
}
