import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Eye, EyeOff } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { YouTubeService } from '../../services/YouTubeService';
import { AdBlockService } from '../../services/AdBlockService';

interface YTPlayerInstance {
  loadVideoById: (videoId: string, startSeconds?: number) => void;
  cueVideoById: (videoId: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string | HTMLElement,
        options: {
          videoId?: string;
          host?: string;
          width?: string | number;
          height?: string | number;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayerInstance }) => void;
            onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
            onError?: (e: { data: number }) => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

type ViewMode = 'pip' | 'hidden' | 'theater';

export default function YouTubeAudioEngine() {
  const {
    currentSong,
    playerState,
    volume,
    setProgress,
    setDuration,
    nextSong,
    registerSeekHandler,
    replaceCurrentYoutubeId,
  } = usePlayer();

  // KEY: hostRef is ALWAYS mounted — never conditionally rendered
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const isReadyRef = useRef(false);
  const retriedIdsRef = useRef<Set<string>>(new Set());

  const currentSongRef = useRef(currentSong);
  const nextSongRef = useRef(nextSong);
  currentSongRef.current = currentSong;
  nextSongRef.current = nextSong;

  const loadedIdRef = useRef<string | null>(null);
  const isLoadingRef = useRef(false);

  const [viewMode, setViewMode] = useState<ViewMode>('pip');

  // ============================
  // 1. Create YouTube Player (once — never destroyed)
  // ============================
  useEffect(() => {
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const createPlayer = () => {
      if (!hostRef.current || playerRef.current || !window.YT?.Player) return;

      playerRef.current = new window.YT.Player(hostRef.current, {
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            isReadyRef.current = true;
          },
          onStateChange: (event) => {
            if (event.data === 0) {
              nextSongRef.current();
              return;
            }
            if (event.data === 1 || event.data === 3) {
              try {
                const dur = event.target.getDuration?.();
                if (dur > 0) setDuration(Math.floor(dur));
              } catch { /* */ }
            }
            if (event.data === 1) isLoadingRef.current = false;
          },
          onError: async () => {
            isLoadingRef.current = false;
            const song = currentSongRef.current;
            if (!song) return;
            if (!retriedIdsRef.current.has(song.id)) {
              retriedIdsRef.current.add(song.id);
              const replacement = await YouTubeService.findEmbeddableReplacement(song);
              if (replacement) replaceCurrentYoutubeId(replacement);
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      createPlayer();
    } else {
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(s);
      }
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (prev) prev();
        createPlayer();
      };
    }

    registerSeekHandler((seconds: number) => {
      if (playerRef.current && isReadyRef.current) {
        try { playerRef.current.seekTo(seconds, true); } catch { /* */ }
      }
    });

    pollTimer = setInterval(() => {
      if (!playerRef.current || !isReadyRef.current) return;
      try {
        const state = playerRef.current.getPlayerState?.();
        if (state === 1 || state === 3) {
          const cur = playerRef.current.getCurrentTime?.();
          if (typeof cur === 'number' && Number.isFinite(cur)) setProgress(Math.floor(cur));
        }
      } catch { /* */ }
    }, 500);

    return () => {
      if (pollTimer) clearInterval(pollTimer);
      registerSeekHandler(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ============================
  // 2. Song changed → loadVideoById
  // ============================
  useEffect(() => {
    const vid = currentSong?.youtubeId;
    if (!vid || !playerRef.current || !isReadyRef.current) return;
    if (loadedIdRef.current === vid) return;

    isLoadingRef.current = true;
    loadedIdRef.current = vid;
    AdBlockService.incrementBlocked();

    try {
      playerRef.current.loadVideoById(vid);
    } catch {
      setTimeout(() => {
        try { playerRef.current?.loadVideoById(vid); } catch { /* */ }
      }, 300);
    }
  }, [currentSong?.youtubeId]);

  // ============================
  // 3. Pause/Resume on same song
  // ============================
  useEffect(() => {
    if (!playerRef.current || !isReadyRef.current || isLoadingRef.current) return;
    const vid = currentSong?.youtubeId;
    if (!vid || loadedIdRef.current !== vid) return;

    try {
      const ytState = playerRef.current.getPlayerState?.();
      if (playerState === 'paused' && ytState === 1) playerRef.current.pauseVideo();
      else if (playerState === 'playing' && ytState === 2) playerRef.current.playVideo();
    } catch { /* */ }
  }, [playerState, currentSong?.youtubeId]);

  // ============================
  // 4. Volume
  // ============================
  useEffect(() => {
    if (!playerRef.current || !isReadyRef.current) return;
    try {
      playerRef.current.setVolume(volume);
      volume === 0 ? playerRef.current.mute() : playerRef.current.unMute();
    } catch { /* */ }
  }, [volume]);

  // ============================================================
  // RENDER: hostRef div is ALWAYS in the DOM (never unmounted!)
  // Only the WRAPPER changes position/visibility
  // ============================================================

  // Container styles based on view mode
  const wrapperStyle: React.CSSProperties =
    viewMode === 'hidden'
      ? { position: 'fixed', top: -9999, left: -9999, width: 640, height: 360, opacity: 0.01, zIndex: -999, pointerEvents: 'none' }
      : viewMode === 'theater'
      ? {}
      : {};

  const wrapperClass =
    viewMode === 'hidden'
      ? ''
      : viewMode === 'theater'
      ? 'fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-8 bg-black/70 backdrop-blur-2xl'
      : 'fixed bottom-28 right-4 sm:right-5 z-[60] w-[220px] sm:w-[280px]';

  return (
    <>
      {/* Theater overlay click-to-close */}
      {viewMode === 'theater' && (
        <div className="fixed inset-0 z-[89] bg-black/70 backdrop-blur-2xl" onClick={() => setViewMode('pip')} />
      )}

      <div className={wrapperClass} style={wrapperStyle}>
        <div
          className={
            viewMode === 'theater'
              ? 'w-full max-w-5xl liquid-glass-dock rounded-[24px] overflow-hidden shadow-2xl relative z-[91]'
              : viewMode === 'hidden'
              ? ''
              : 'liquid-glass-dock rounded-[18px] overflow-hidden shadow-2xl'
          }
        >
          {/* Controls bar (PIP / Theater only) */}
          {viewMode !== 'hidden' && (
            <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/10 bg-white/5">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${playerState === 'playing' ? 'bg-emerald-400' : 'bg-white/30'}`} />
                <span className="text-[10px] font-semibold text-white/70 truncate">
                  {currentSong?.title || 'Muci Player'}
                </span>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                {viewMode === 'theater' ? (
                  <button onClick={() => setViewMode('pip')} className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center text-white/50 hover:text-white">
                    <Minimize2 className="w-3 h-3" />
                  </button>
                ) : (
                  <button onClick={() => setViewMode('theater')} className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center text-white/50 hover:text-white">
                    <Maximize2 className="w-3 h-3" />
                  </button>
                )}
                <button onClick={() => setViewMode('hidden')} className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center text-white/50 hover:text-white">
                  <EyeOff className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* YouTube Player Host — ALWAYS present, NEVER unmounted */}
          <div className="relative w-full aspect-video bg-black/80">
            <div ref={hostRef} className="w-full h-full" />
          </div>
        </div>
      </div>

      {/* Audio-only mode: floating eye button to bring video back */}
      {viewMode === 'hidden' && (
        <button
          onClick={() => setViewMode('pip')}
          className="fixed bottom-28 right-4 z-[60] w-10 h-10 rounded-full liquid-glass-dock flex items-center justify-center text-white/60 hover:text-white"
          title="Show Video"
        >
          <Eye className="w-4 h-4" />
        </button>
      )}
    </>
  );
}
