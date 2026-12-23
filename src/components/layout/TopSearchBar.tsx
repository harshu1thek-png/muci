import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { youtubeQuickSearchChips } from '../../data/youtubePreloadedData';
import AdBlocker from '../adblock/AdBlocker';
import VoiceAssistant from '../voice/VoiceAssistant';

export default function TopSearchBar() {
  const {
    globalSearchQuery,
    submitYouTubeSearch,
    currentPage,
  } = usePlayer();

  const [inputValue, setInputValue] = useState(globalSearchQuery);

  useEffect(() => {
    setInputValue(globalSearchQuery);
  }, [globalSearchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      submitYouTubeSearch(inputValue.trim());
    }
  };

  return (
    <header className="sticky top-3 z-40 mb-6 space-y-2.5">
      <div className="flex items-center gap-2.5">
        {/* Search Capsule */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex-1 liquid-glass-strong rounded-full pl-3.5 pr-2 py-1.5 flex items-center gap-2.5 min-w-0"
        >
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/25 shrink-0">
            <span className="text-[11px] font-semibold text-white tracking-tight">Muci</span>
          </div>

          <Search className="w-4 h-4 text-white/70 shrink-0 sm:ml-0.5" />

          <input
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder="Search songs, singers, playlists…"
            className="flex-1 min-w-0 bg-transparent outline-none text-sm text-white placeholder-white/55 py-1.5"
          />

          {inputValue && (
            <button
              type="button"
              onClick={() => setInputValue('')}
              className="w-7 h-7 rounded-full hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="submit"
            className="liquid-pill-coral px-4 py-1.5 rounded-full text-xs font-semibold tracking-tight shrink-0 flex items-center gap-1.5 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
        </form>

        <AdBlocker compact />
        <VoiceAssistant compact />
      </div>

      {/* Quick Search Pills */}
      {(currentPage === 'home' || currentPage === 'youtube' || currentPage === 'search') && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <span className="text-[11px] font-semibold text-white/65 shrink-0 pl-1">
            Quick:
          </span>
          {youtubeQuickSearchChips.map(chip => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setInputValue(chip);
                submitYouTubeSearch(chip);
              }}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                globalSearchQuery.toLowerCase() === chip.toLowerCase() && currentPage === 'search'
                  ? 'liquid-pill-primary font-semibold'
                  : 'liquid-pill text-white/85 hover:text-white'
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
