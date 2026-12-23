import { useState, useRef, useCallback } from 'react';
import { Mic, X, Sparkles, Search, Volume2, VolumeX, SkipForward, SkipBack, Pause, Play, Shuffle } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { VoiceService, type VoiceCommand } from '../../services/VoiceService';

interface VoiceAssistantProps {
  compact?: boolean;
}

export default function VoiceAssistant({ compact = false }: VoiceAssistantProps) {
  const {
    voiceState, setVoiceState,
    submitYouTubeSearch,
    nextSong, prevSong, togglePlay, toggleShuffle,
    setVolume, volume, playerState,
  } = usePlayer();

  const [open, setOpen] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [recognizedCommand, setRecognizedCommand] = useState<VoiceCommand | null>(null);
  const recognitionRef = useRef<ReturnType<typeof VoiceService.createRecognition> | null>(null);
  const autoCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const closeAndReset = useCallback(() => {
    VoiceService.stopListening();
    setOpen(false);
    setVoiceState('idle');
    setTranscript('');
    setErrorMsg('');
    setRecognizedCommand(null);
    if (autoCloseTimer.current) clearTimeout(autoCloseTimer.current);
  }, [setVoiceState]);

  const executeCommand = useCallback((command: VoiceCommand) => {
    setRecognizedCommand(command);
    setVoiceState('responding');

    switch (command.type) {
      case 'play':
      case 'search':
        submitYouTubeSearch(command.query);
        autoCloseTimer.current = setTimeout(closeAndReset, 2000);
        break;
      case 'next':
        nextSong();
        autoCloseTimer.current = setTimeout(closeAndReset, 1500);
        break;
      case 'prev':
        prevSong();
        autoCloseTimer.current = setTimeout(closeAndReset, 1500);
        break;
      case 'pause':
        if (playerState === 'playing') togglePlay();
        autoCloseTimer.current = setTimeout(closeAndReset, 1500);
        break;
      case 'resume':
        if (playerState !== 'playing') togglePlay();
        autoCloseTimer.current = setTimeout(closeAndReset, 1500);
        break;
      case 'volume_up':
        setVolume(Math.min(100, volume + 15));
        autoCloseTimer.current = setTimeout(closeAndReset, 1500);
        break;
      case 'volume_down':
        setVolume(Math.max(0, volume - 15));
        autoCloseTimer.current = setTimeout(closeAndReset, 1500);
        break;
      case 'shuffle':
        toggleShuffle();
        autoCloseTimer.current = setTimeout(closeAndReset, 1500);
        break;
      default:
        // Unknown → search it anyway
        if (command.type === 'unknown' && command.text) {
          submitYouTubeSearch(command.text);
        }
        autoCloseTimer.current = setTimeout(closeAndReset, 2000);
    }
  }, [submitYouTubeSearch, nextSong, prevSong, togglePlay, toggleShuffle, setVolume, volume, playerState, setVoiceState, closeAndReset]);

  const startListening = useCallback(() => {
    setErrorMsg('');
    setTranscript('');
    setRecognizedCommand(null);
    setVoiceState('listening');

    const recognition = VoiceService.createRecognition(
      // onResult
      (text, isFinal) => {
        setTranscript(text);
        if (isFinal && text.trim()) {
          setVoiceState('processing');
          const command = VoiceService.parseCommand(text);
          setTimeout(() => executeCommand(command), 400);
        }
      },
      // onError
      (error) => {
        setErrorMsg(error);
        setVoiceState('idle');
      },
      // onEnd
      () => {
        // If still in listening state and no transcript, user didn't speak
        if (voiceState === 'listening' && !transcript) {
          setErrorMsg('Kuch suna nahi — dobara try karo!');
          setVoiceState('idle');
        }
      },
      // onStart
      () => {
        setVoiceState('listening');
      },
      // onSpeechStart
      () => {
        // User started speaking
      },
    );

    if (recognition) {
      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch (e) {
        setErrorMsg('Mic start nahi hua. Dobara try karo.');
        setVoiceState('idle');
      }
    }
  }, [voiceState, transcript, setVoiceState, executeCommand]);

  const getResponseText = (): string => {
    if (!recognizedCommand) return '';
    switch (recognizedCommand.type) {
      case 'play':
      case 'search':
        return `🎵 "${recognizedCommand.query}" search kar raha hoon...`;
      case 'next':
        return '⏭️ Next song baja raha hoon!';
      case 'prev':
        return '⏮️ Previous song!';
      case 'pause':
        return '⏸️ Music pause!';
      case 'resume':
        return '▶️ Music resume!';
      case 'volume_up':
        return '🔊 Volume badha diya!';
      case 'volume_down':
        return '🔉 Volume kam kar diya!';
      case 'shuffle':
        return '🔀 Shuffle on/off!';
      default:
        return `Searching "${(recognizedCommand as { text: string }).text}"...`;
    }
  };

  const getCommandIcon = () => {
    if (!recognizedCommand) return <Sparkles className="w-9 h-9 text-white" />;
    switch (recognizedCommand.type) {
      case 'play':
      case 'search':
        return <Search className="w-9 h-9 text-white" />;
      case 'next':
        return <SkipForward className="w-9 h-9 text-white" />;
      case 'prev':
        return <SkipBack className="w-9 h-9 text-white" />;
      case 'pause':
        return <Pause className="w-9 h-9 text-white" />;
      case 'resume':
        return <Play className="w-9 h-9 text-white" />;
      case 'volume_up':
        return <Volume2 className="w-9 h-9 text-white" />;
      case 'volume_down':
        return <VolumeX className="w-9 h-9 text-white" />;
      case 'shuffle':
        return <Shuffle className="w-9 h-9 text-white" />;
      default:
        return <Sparkles className="w-9 h-9 text-white" />;
    }
  };

  const isSupported = VoiceService.isSupported();

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={
          compact
            ? 'liquid-pill px-3.5 py-2 rounded-full flex items-center gap-2 text-xs font-semibold text-white shrink-0'
            : 'fixed top-5 right-5 z-50 liquid-glass-dock rounded-full px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-white'
        }
        title="Hey Muci Voice Search"
      >
        <Mic className="w-3.5 h-3.5 text-[#FA2D48]" />
        <span className="hidden lg:inline">Voice</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={closeAndReset}
        >
          <div className="absolute inset-0 bg-black/50 backdrop-blur-xl" />
          <div
            onClick={e => e.stopPropagation()}
            className="relative liquid-glass-dock rounded-[32px] p-8 max-w-md w-full"
          >
            <button
              onClick={closeAndReset}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white/80 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-5">
              {/* Mic Button */}
              <button
                onClick={() => {
                  if (voiceState === 'idle') {
                    startListening();
                  } else if (voiceState === 'listening') {
                    VoiceService.stopListening();
                    setVoiceState('idle');
                  }
                }}
                disabled={!isSupported || voiceState === 'processing' || voiceState === 'responding'}
                className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl border border-white/40 ${
                  voiceState === 'listening'
                    ? 'bg-[#FA2D48] scale-110 shadow-[0_0_40px_rgba(250,45,72,0.5)]'
                    : voiceState === 'processing'
                    ? 'bg-sky-500/80 animate-pulse'
                    : voiceState === 'responding'
                    ? 'bg-emerald-500/85'
                    : 'bg-white/20 hover:bg-white/30 hover:scale-105'
                }`}
              >
                {voiceState === 'idle' ? (
                  <Mic className="w-9 h-9 text-white" />
                ) : voiceState === 'listening' ? (
                  <div className="flex items-end gap-1.5 h-7">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div
                        key={i}
                        className={`w-1.5 bg-white rounded-full voice-wave-${i}`}
                        style={{ height: '8px' }}
                      />
                    ))}
                  </div>
                ) : (
                  getCommandIcon()
                )}
              </button>

              {/* Pulse rings when listening */}
              {voiceState === 'listening' && (
                <div className="absolute top-8 left-1/2 -translate-x-1/2 pointer-events-none">
                  <div className="relative w-24 h-24">
                    <div className="absolute inset-0 rounded-full border-2 border-[#FA2D48]/40 animate-ping" />
                    <div className="absolute inset-[-8px] rounded-full border border-[#FA2D48]/20 animate-ping" style={{ animationDelay: '0.5s' }} />
                  </div>
                </div>
              )}

              {/* Status Text */}
              <div className="min-h-[60px]">
                {voiceState === 'idle' && !errorMsg && (
                  <>
                    <p className="text-xl font-bold text-white tracking-tight mb-1">Hey Muci</p>
                    <p className="text-sm text-white/70">
                      {isSupported
                        ? 'Mic button dabao aur bolo kya chahiye'
                        : '⚠️ Speech recognition sirf Chrome/Edge me kaam karta hai'}
                    </p>
                  </>
                )}

                {voiceState === 'listening' && (
                  <>
                    <p className="text-xl font-bold text-white tracking-tight mb-1">
                      {transcript || 'Sun raha hoon... bolo!'}
                    </p>
                    <p className="text-sm text-white/60">
                      {transcript ? 'Bolo... aur bolo ya ruk jao' : 'Mic on hai — kuch bolo!'}
                    </p>
                  </>
                )}

                {voiceState === 'processing' && (
                  <>
                    <p className="text-xl font-bold text-white tracking-tight mb-1">
                      "{transcript}"
                    </p>
                    <p className="text-sm text-white/60">Process kar raha hoon...</p>
                  </>
                )}

                {voiceState === 'responding' && (
                  <>
                    <p className="text-xl font-bold text-emerald-300 tracking-tight mb-1">
                      {getResponseText()}
                    </p>
                    <p className="text-sm text-white/60">Done!</p>
                  </>
                )}

                {errorMsg && (
                  <>
                    <p className="text-lg font-semibold text-red-400 mb-1">⚠️ {errorMsg}</p>
                    <p className="text-sm text-white/60">Neeche ke commands try karo ya dobara mic dabao</p>
                  </>
                )}
              </div>

              {/* Quick Commands */}
              {voiceState === 'idle' && (
                <div className="w-full space-y-2 pt-2">
                  <p className="text-[11px] uppercase tracking-wider text-white/55 font-semibold">
                    Ya ye commands tap karo
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {VoiceService.getCommandSuggestions().map(q => (
                      <button
                        key={q}
                        onClick={() => {
                          setTranscript(q);
                          setVoiceState('processing');
                          const command = VoiceService.parseCommand(q);
                          setTimeout(() => executeCommand(command), 400);
                        }}
                        className="liquid-pill px-3.5 py-1.5 rounded-full text-xs text-white/90 hover:text-white flex items-center gap-1.5"
                      >
                        <Search className="w-3 h-3 text-white/70" />
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
