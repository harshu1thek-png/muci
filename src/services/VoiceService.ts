// ============================================================
// Muci Voice Service — Real Web Speech API Integration
// ============================================================

export type VoiceCommand =
  | { type: 'search'; query: string }
  | { type: 'play'; query: string }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'volume_up' }
  | { type: 'volume_down' }
  | { type: 'shuffle' }
  | { type: 'unknown'; text: string };

// SpeechRecognition types for cross-browser
interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionErrorEvent {
  error: string;
  message: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  onspeechstart: (() => void) | null;
  onspeechend: (() => void) | null;
}

export class VoiceService {
  private static recognition: SpeechRecognitionInstance | null = null;
  private static supported: boolean | null = null;

  static isSupported(): boolean {
    if (this.supported !== null) return this.supported;
    this.supported = !!(
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition
    );
    return this.supported;
  }

  static parseCommand(text: string): VoiceCommand {
    const lower = text.toLowerCase().trim();

    // Music control commands
    if (/^(next|skip|aage|agla)/.test(lower)) return { type: 'next' };
    if (/^(previous|prev|pichla|peeche|back)/.test(lower)) return { type: 'prev' };
    if (/^(pause|stop|ruko|ruk)/.test(lower)) return { type: 'pause' };
    if (/^(resume|play|chala|baja|continue)/.test(lower) && lower.split(' ').length <= 2) return { type: 'resume' };
    if (/volume.*(up|increase|badha|zyada|loud)/.test(lower)) return { type: 'volume_up' };
    if (/volume.*(down|decrease|kam|less|quiet|low)/.test(lower)) return { type: 'volume_down' };
    if (/shuffle|mix|random/.test(lower)) return { type: 'shuffle' };

    // "Play X" → search for X
    const playMatch = lower.match(/^(play|baja|chala|suna|sunao)\s+(.+)/);
    if (playMatch) return { type: 'play', query: playMatch[2] };

    // "Search for X" / "Find X"
    const searchMatch = lower.match(/^(search|find|dhund|khoj)\s+(for\s+)?(.+)/);
    if (searchMatch) return { type: 'search', query: searchMatch[3] };

    // Default: treat the whole thing as a search/play query
    if (lower.length > 0) return { type: 'play', query: text.trim() };

    return { type: 'unknown', text };
  }

  static createRecognition(
    onResult: (transcript: string, isFinal: boolean) => void,
    onError: (error: string) => void,
    onEnd: () => void,
    onStart: () => void,
    onSpeechStart: () => void,
  ): SpeechRecognitionInstance | null {
    if (!this.isSupported()) {
      onError('Speech recognition not supported in this browser. Use Chrome or Edge.');
      return null;
    }

    const SpeechRecognition =
      (window as unknown as Record<string, new () => SpeechRecognitionInstance>).SpeechRecognition ||
      (window as unknown as Record<string, new () => SpeechRecognitionInstance>).webkitSpeechRecognition;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-IN'; // English (India) — works for Hindi too
    recognition.maxAlternatives = 1;

    recognition.onstart = onStart;
    recognition.onspeechstart = onSpeechStart;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let transcript = '';
      let isFinal = false;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
        if (event.results[i].isFinal) isFinal = true;
      }
      onResult(transcript, isFinal);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === 'no-speech') {
        onError('Kuch suna nahi — dobara bolo!');
      } else if (event.error === 'not-allowed' || event.error === 'permission-denied') {
        onError('Mic permission denied. Browser settings me mic allow karo.');
      } else if (event.error === 'audio-capture') {
        onError('Mic nahi mila. Koi mic connect karo.');
      } else {
        onError(`Voice error: ${event.error}`);
      }
    };

    recognition.onend = onEnd;

    this.recognition = recognition;
    return recognition;
  }

  static stopListening() {
    if (this.recognition) {
      try { this.recognition.abort(); } catch { /* */ }
      this.recognition = null;
    }
  }

  static getCommandSuggestions(): string[] {
    return [
      'Play Kesariya Arijit Singh',
      'Chala Bollywood hits',
      'Next song',
      'Pause',
      'Volume up',
      'Search lofi remix',
    ];
  }
}
