import { useState, useRef, useEffect } from 'react';
import { X, Music, Type } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { LyricsService } from '../../services/LyricsService';

// Parse lyrics into timed lines (approximate timing based on song duration)
interface LyricLine {
  text: string;
  startTime: number; // seconds
  type: 'header' | 'lyric' | 'empty' | 'artist';
}

function parseTimedLyrics(rawLyrics: string, duration: number): LyricLine[] {
  const lines = rawLyrics.split('\n');
  const contentLines = lines.filter(l => l.trim() !== '');
  const lyricCount = contentLines.filter(l => !l.startsWith('[') && !l.startsWith('—')).length;
  const timePerLine = lyricCount > 0 ? (duration * 0.85) / lyricCount : 5;

  let currentTime = duration * 0.05; // start at 5% of song
  const result: LyricLine[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === '') {
      result.push({ text: '', startTime: currentTime, type: 'empty' });
      continue;
    }
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      result.push({ text: trimmed, startTime: currentTime, type: 'header' });
      continue;
    }
    if (trimmed.startsWith('—')) {
      result.push({ text: trimmed, startTime: currentTime, type: 'artist' });
      continue;
    }
    result.push({ text: trimmed, startTime: currentTime, type: 'lyric' });
    currentTime += timePerLine;
  }

  return result;
}

export default function LyricsPanel() {
  const { currentSong, progress, duration, seekTo } = usePlayer();
  const [open, setOpen] = useState(false);
  const activeLineRef = useRef<HTMLParagraphElement | null>(null);

  if (!currentSong) return null;

  const rawLyrics = LyricsService.getLyrics(currentSong.title, currentSong.artist);
  const timedLines = parseTimedLyrics(rawLyrics, duration || currentSong.duration || 220);

  // Find current active line
  const activeIndex = timedLines.reduce((acc, line, i) => {
    if (line.type === 'lyric' && line.startTime <= progress) return i;
    return acc;
  }, -1);

  // Auto-scroll to active line
  useEffect(() => {
    if (activeLineRef.current && open) {
      activeLineRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeIndex, open]);

  const handleLineClick = (line: LyricLine) => {
    if (line.type === 'lyric' && line.startTime > 0) {
      seekTo(Math.floor(line.startTime));
    }
  };

  return (
    <>
      {/* Lyrics toggle button */}
      <button
        onClick={() => setOpen(!open)}
        className={`hidden md:flex w-9 h-9 rounded-full items-center justify-center transition-colors ${
          open ? 'text-[#FA2D48] bg-[#FA2D48]/15' : 'text-white/60 hover:text-white hover:bg-white/10'
        }`}
        title="Lyrics"
      >
        <Type className="w-4 h-4" />
      </button>

      {/* Lyrics Overlay */}
      {open && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6">
          <div className="absolute inset-0 bg-black/85 backdrop-blur-3xl" onClick={() => setOpen(false)} />

          <div className="relative w-full max-w-5xl h-[90vh] rounded-[28px] overflow-hidden flex flex-col md:flex-row" style={{ background: 'rgba(12, 16, 24, 0.97)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 25px 60px rgba(0,0,0,0.6)' }}>
            {/* LEFT: Song Poster */}
            <div className="md:w-[45%] relative flex-shrink-0 flex items-center justify-center p-6 md:p-10" style={{ background: 'rgba(8, 10, 18, 0.95)', borderRight: '1px solid rgba(255,255,255,0.06)' }}>
              {/* Close button */}
              <button
                onClick={() => setOpen(false)}
                className="absolute top-4 left-4 md:left-6 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col items-center text-center gap-5 w-full">
                {/* Album Art - large */}
                <div className="relative">
                  <img
                    src={currentSong.artwork}
                    alt={currentSong.title}
                    className="w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 rounded-3xl object-cover shadow-2xl"
                  />
                  {/* Glow behind artwork */}
                  <div className="absolute inset-0 rounded-3xl blur-3xl opacity-30 -z-10 scale-110" style={{ background: `linear-gradient(135deg, ${currentSong.color || '#FA2D48'}, #38BDF8)` }} />
                </div>

                {/* Song Info */}
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-1">{currentSong.title}</h2>
                  <p className="text-base text-white/60">{currentSong.artist}</p>
                  {currentSong.album && <p className="text-sm text-white/40 mt-1">{currentSong.album}</p>}
                </div>

                {/* Now Playing indicator */}
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm">
                  <Music className="w-4 h-4 text-[#FA2D48]" />
                  <span className="text-xs font-semibold text-white/80">Now Playing</span>
                </div>
              </div>
            </div>

            {/* RIGHT: Lyrics */}
            <div className="md:w-[55%] flex flex-col min-h-0" style={{ background: 'rgba(14, 18, 28, 0.98)' }}>
              {/* Lyrics Header */}
              <div className="px-6 pt-5 pb-3 border-b border-white/8 flex items-center gap-3 shrink-0">
                <Type className="w-5 h-5 text-[#FA2D48]" />
                <h3 className="text-lg font-bold text-white">Lyrics</h3>
                <span className="text-xs text-white/30 ml-auto">Tap any line to jump there</span>
              </div>

              {/* Lyrics Body - scrollable */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-0.5">
                {timedLines.map((line, i) => {
                  if (line.type === 'empty') return <div key={i} className="h-5" />;

                  if (line.type === 'header') {
                    return (
                      <p key={i} className="text-xs font-bold text-[#FA2D48]/80 uppercase tracking-[0.2em] mt-8 mb-3 first:mt-0">
                        {line.text}
                      </p>
                    );
                  }

                  if (line.type === 'artist') {
                    return (
                      <p key={i} className="text-sm text-white/30 italic mt-10">
                        {line.text}
                      </p>
                    );
                  }

                  // Lyric line
                  const isActive = i === activeIndex;
                  const isPast = i < activeIndex;

                  return (
                    <p
                      key={i}
                      ref={isActive ? activeLineRef : null}
                      onClick={() => handleLineClick(line)}
                      className={`text-lg md:text-xl leading-relaxed py-1.5 cursor-pointer transition-all duration-300 rounded-lg px-2 -mx-2 ${
                        isActive
                          ? 'text-white font-bold scale-[1.02] bg-white/5'
                          : isPast
                          ? 'text-white/30'
                          : 'text-white/60 hover:text-white/90 hover:bg-white/5'
                      }`}
                    >
                      {line.text}
                    </p>
                  );
                })}
                <div className="h-32" /> {/* bottom spacer for scroll */}
              </div>

              {/* Footer */}
              <div className="px-6 py-3 border-t border-white/8 shrink-0 flex items-center justify-between">
                <p className="text-[11px] text-white/30">
                  Lyrics by Muci • Tap lines to seek
                </p>
                <button
                  onClick={() => setOpen(false)}
                  className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
