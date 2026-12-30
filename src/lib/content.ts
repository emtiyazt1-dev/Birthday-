export const ADMIN_EMAIL = 'emtiyazt1@gmail.com';
export const YOUTUBE_VIDEO_ID = 'NZGHXy1IAHM';
export const BIRTHDAY_ISO = '2027-01-02T00:00:00';

export const ASSETS = {
  velvetCurtain: '/src/assets/images/velvet_curtain_tahu_1798590539092.jpg',
  magazineCover: '/src/assets/images/tahu_magazine_cover_1798590539396.jpg',
  letterFlatlay: '/src/assets/images/tahu_letter_flatlay_1798590538949.jpg',
} as const;

export interface ChatMessage {
  sender: 'me' | 'tahu';
  text: string;
  time: string;
}

export interface BirthdayContent {
  heroSubtitle: string;
  ribbonCaption: string;
  polaroidCaptions: string[];
  polaroidNotes: string[];
  butterflyWinMessage: string;
  magazineSubtitle: string;
  reasons: string[];
  herSmileTitle: string;
  herSmileBody: string;
  usTitle: string;
  usBody: string;
  thingsAboutTahu: string[];
  letterGreeting: string;
  letterBody: string;
  letterSignOff: string;
  promises: string[];
  photoDiaryNotes: string[];
  toManyMoreBody: string;
  galleryCaptions: string[];
  lanyardTitle: string;
  lanyardSubtitle: string;
  birthdayWishTitle: string;
  birthdayWishBody: string;
  chatHeader: string;
  chatMessages: ChatMessage[];
}

export const DEFAULT_BIRTHDAY_CONTENT: BirthdayContent = {
  heroSubtitle: 'For Tahita — the softest place my heart has ever known · 2 January 2027',
  ribbonCaption: 'Eight quiet frames from the film I never want to end',
  polaroidCaptions: [
    'Where golden hour lives',
    'The laugh I keep forever',
    'Softness in human form',
    'My hand, always yours',
    'A glow without trying',
    'Home has your name',
  ],
  polaroidNotes: [
    'Some people enter a room and change the lighting. You enter my life and rewrite the whole season.',
    'If I could press replay on one sound for the rest of my years, it would be your laugh caught completely off guard.',
    'You notice the fleeting beauty others rush past — warm light, quiet kindness, tiny rituals — and turn them into keepsakes.',
    'There is no bravery quite like knowing I never have to walk through an uncertain day without your hand beside mine.',
    'Grace is not something you perform; it simply follows you into every sentence, every glance, every morning.',
    'No map ever pointed to a place as peaceful as looking across the room and realizing I get to come home to you.',
  ],
  butterflyWinMessage: 'You caught them all, just like you caught my heart',
  magazineSubtitle: 'A Private Collector’s Edition · 2 January 2027',
  reasons: [
    'The quiet stillness you bring to even my loudest thoughts.',
    'The way you love people gently, faithfully, and without keeping score.',
    'How your eyes catch the light the second you speak about something dear to you.',
    'Your rare balance of delicate grace and unshakeable strength.',
    'The effortless magic that turns ordinary rooms into sanctuary the moment you arrive.',
    'Because with you, I do not just love better — I become gentler with the world.',
  ],
  herSmileTitle: 'A quiet sunrise on every ordinary day',
  herSmileBody:
    'Your smile never arrives loudly. It begins softly in the corners of your eyes, pauses for half a heartbeat, and then melts every heaviness I did not even realize I was carrying. Watching you smile is still the finest view I have ever been promised.',
  usTitle: 'Two silhouettes, one long song',
  usBody:
    'Ours was never a loud fairytale built for applause. It grew in late-night tea, quiet drives, inside jokes whispered in crowded rooms, and the steady miracle of waking up each morning and choosing the very same heart all over again.',
  thingsAboutTahu: [
    'The unmistakable warmth carried inside the way you say my name.',
    'The small, thoughtful kindnesses you tuck into ordinary Tuesdays.',
    'Your effortless poise — timeless even in the simplest morning light.',
    'How you remember the little details that tell someone they are truly seen.',
    'The way your heart stays tender in a world that forgets how.',
  ],
  letterGreeting: 'My dearest Tahu,',
  letterBody:
    'Happy Birthday, my love.\n\nBefore you, I thought time was simply something measured by calendars and passing seasons. With you, time turned into memory — warm evenings folded between soft conversations, quiet mornings illuminated by your voice, and the calm certainty of knowing my favorite place on earth is wherever you stand.\n\nThank you for your grace, your laughter, your endless patience, and the extraordinary care you pour into every corner of our life. Watching you dream, bloom, and carry so much light is the proudest privilege of my life.\n\nHere is to another year of holding you closer, celebrating every quiet victory, chasing golden horizons together, and discovering a thousand gentle new reasons to fall in love with you all over again.',
  letterSignOff: 'Always and wholly yours, Emtiyaz',
  promises: [
    'To listen with my full presence, especially on the days words come slowly.',
    'To guard your peace and keep our home gentle, warm, and safe.',
    'To stand in the front row for every dream your heart dares to name.',
    'To never stop courting you with small notes, soft glances, and quiet laughter.',
    'To keep choosing you — softly in calm seasons and fiercely in stormy ones.',
  ],
  photoDiaryNotes: [
    'A soft pause the camera was lucky enough to keep.',
    'Sunlight, laughter, and the calm of simply being beside you.',
    'Proof that beauty lingers longest when it is unhurried.',
    'One frame among thousands I still want to live inside.',
  ],
  toManyMoreBody:
    'This little magazine closes on page ten, yet our favorite chapters have not even been written. Here is to many more birthdays, passport stamps, shared cups of tea, midnight talks, and silver-haired mornings with your hand in mine.',
  galleryCaptions: [
    'First golden light',
    'Unforgettable hush',
    'Where my eyes always find you',
    'A smile worth framing',
    'Amber hour magic',
    'Wanderlust & warmth',
    'Closer than words',
    'Borrowed from a film',
    'Soft afternoon grace',
    'Quiet little forever',
    'My favorite silhouette',
    'Still, and always, you',
  ],
  lanyardTitle: 'Tahu',
  lanyardSubtitle: 'Queen of my heart',
  birthdayWishTitle: 'Every gentle blessing for 2027',
  birthdayWishBody:
    'May this new year wrap around you like warm linen in winter — bringing unhurried mornings, radiant health, fearless joy, and quiet answers to every prayer your heart has whispered. May you always feel seen, cherished, and deeply, unmistakably loved.',
  chatHeader: 'Emtiyaz',
  chatMessages: [
    { sender: 'me', text: 'Hey Tahu… are you still awake?', time: '11:58 PM' },
    { sender: 'me', text: 'Two quiet minutes until the world celebrates you.', time: '11:59 PM' },
    { sender: 'tahu', text: 'What little secret have you been hiding this time?', time: '11:59 PM' },
    { sender: 'me', text: 'Nothing loud — just a small fairytale written solely for my favorite person.', time: '12:00 AM' },
    { sender: 'me', text: 'Happy Birthday, my love. Thank you for turning my life into poetry.', time: '12:00 AM' },
    { sender: 'tahu', text: 'You always know how to steal my heart all over again.', time: '12:01 AM' },
    { sender: 'me', text: 'Always, Tahu. Here is to forever — and a thousand birthdays more.', time: '12:01 AM' },
  ],
};

function mergeArray<T>(incoming: unknown, fallback: T[], minLen?: number): T[] {
  if (!Array.isArray(incoming) || incoming.length === 0) return fallback;
  if (minLen && incoming.length < minLen) {
    return [...(incoming as T[]), ...fallback.slice(incoming.length)];
  }
  return incoming as T[];
}

export function normalizeContent(raw?: Record<string, unknown> | null): BirthdayContent {
  if (!raw) return DEFAULT_BIRTHDAY_CONTENT;
  const d = DEFAULT_BIRTHDAY_CONTENT;

  const str = (key: keyof BirthdayContent): string => {
    const val = raw[key];
    return typeof val === 'string' && val.trim().length > 0 ? val : (d[key] as string);
  };

  return {
    heroSubtitle: str('heroSubtitle'),
    ribbonCaption: str('ribbonCaption'),
    polaroidCaptions: mergeArray<string>(raw.polaroidCaptions, d.polaroidCaptions, 6).slice(0, 6),
    polaroidNotes: mergeArray<string>(raw.polaroidNotes, d.polaroidNotes, 6).slice(0, 6),
    butterflyWinMessage: str('butterflyWinMessage'),
    magazineSubtitle: str('magazineSubtitle'),
    reasons: mergeArray<string>(raw.reasons, d.reasons),
    herSmileTitle: str('herSmileTitle'),
    herSmileBody: str('herSmileBody'),
    usTitle: str('usTitle'),
    usBody: str('usBody'),
    thingsAboutTahu: mergeArray<string>(raw.thingsAboutTahu, d.thingsAboutTahu),
    letterGreeting: str('letterGreeting'),
    letterBody: str('letterBody'),
    letterSignOff: str('letterSignOff'),
    promises: mergeArray<string>(raw.promises, d.promises),
    photoDiaryNotes: mergeArray<string>(raw.photoDiaryNotes, d.photoDiaryNotes, 4).slice(0, 4),
    toManyMoreBody: str('toManyMoreBody'),
    galleryCaptions: mergeArray<string>(raw.galleryCaptions, d.galleryCaptions, 12).slice(0, 12),
    lanyardTitle: str('lanyardTitle'),
    lanyardSubtitle: str('lanyardSubtitle'),
    birthdayWishTitle: str('birthdayWishTitle'),
    birthdayWishBody: str('birthdayWishBody'),
    chatHeader: str('chatHeader'),
    chatMessages: mergeArray<ChatMessage>(raw.chatMessages, d.chatMessages).filter(
      (m) => m && typeof m.text === 'string' && m.text.trim().length > 0,
    ),
  };
}
