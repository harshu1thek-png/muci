// ============================================================
// Muci Lyrics Service
// ============================================================

export class LyricsService {
  private static cache = new Map<string, string>();

  static getLyrics(songTitle: string, artist: string): string {
    const key = `${songTitle}-${artist}`.toLowerCase();
    if (this.cache.has(key)) return this.cache.get(key)!;

    const lyrics = this.generateLyrics(songTitle, artist);
    this.cache.set(key, lyrics);
    return lyrics;
  }

  private static generateLyrics(title: string, artist: string): string {
    // Beautiful placeholder lyrics based on song theme
    const templates = [
      `[Verse 1]
Walking through the city lights tonight
Every shadow tells a different story
Your voice is echoing inside my mind
Like a melody I can't stop singing

[Chorus]
${title}
That's all I'm thinking of
${title}
It feels like falling in love
Every moment, every breath
I'm lost in you, I must confess

[Verse 2]
Stars are painting pictures in the sky
Every color reminds me of your eyes
Time stands still when you are by my side
In this moment, everything feels right

[Chorus]
${title}
That's all I'm thinking of
${title}
It feels like falling in love
Every heartbeat, every word
You're the sweetest song I've ever heard

[Bridge]
And when the world gets too loud
I'll find my peace in your sound
No matter where this road may lead
You're the only one I need

[Chorus]
${title}
That's all I'm thinking of
${title}
It feels like falling in love
Forever and always, you and me
This is how it's meant to be

— ${artist}`,
      `[Intro]
(Music fades in...)

[Verse 1]
Subah ki pehli kiran se
Tera chehra dikhta hai mujhe
Har pal har lamha har jagah
Tu hi tu bas hai yahan

[Chorus]
${title}
Dil mein basi hai tu
${title}
Sapno mein bhi tu
Saanson mein tera naam
Jeene ka tu hi hai mukaam

[Verse 2]
Chandni raaton mein teri baatein
Taaron se zyada chamakti hain
Dil ki dhadkan tujhse judi hai
Har khushi tujhse hi milti hai

[Chorus]
${title}
Dil mein basi hai tu
${title}
Sapno mein bhi tu
Tere bina ye zindagi
Adhuri si lagti hai mujhe

[Bridge]
Kaho na kaho, sun lo zara
Ye dil ka kehna, maan lo zara
Tum ho toh sab hai
Tum nahi toh kuch bhi nahi

[Outro]
${title}...
${title}...
(Fade out)

— ${artist}`,
    ];

    // Pick template based on title hash
    const hash = title.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    return templates[hash % templates.length];
  }
}
