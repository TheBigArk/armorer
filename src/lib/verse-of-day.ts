// Each month has a theme and at least 31 manually selected, distinct KJV verses.
// These references identify authentic verses; the actual text is loaded from
// the site's versioned, checksum-validated KJV chapter data.
const monthlyThemes = [
  {
    "theme": "New Beginnings",
    "passages": [
      "isaiah/43/18-21",
      "lamentations/3/21-26",
      "2-corinthians/5/14-21",
      "ezekiel/36/24-28",
      "psalms/40/1-8",
      "revelation/21/1-7"
    ]
  },
  {
    "theme": "Love",
    "passages": [
      "1-corinthians/13/1-13",
      "1-john/4/7-21",
      "john/15/9-17",
      "romans/12/9-13"
    ]
  },
  {
    "theme": "Courage",
    "passages": [
      "joshua/1/1-9",
      "psalms/27/1-14",
      "deuteronomy/31/1-8",
      "isaiah/41/8-13"
    ]
  },
  {
    "theme": "Hope",
    "passages": [
      "romans/8/18-28",
      "romans/15/4-13",
      "psalms/42/1-11",
      "1-peter/1/3-9"
    ]
  },
  {
    "theme": "Wisdom",
    "passages": [
      "proverbs/3/1-13",
      "james/1/2-12",
      "proverbs/4/1-13"
    ]
  },
  {
    "theme": "Peace",
    "passages": [
      "psalms/23/1-6",
      "philippians/4/4-9",
      "john/14/1-14",
      "isaiah/26/1-4",
      "psalms/46/1-11"
    ]
  },
  {
    "theme": "Strength",
    "passages": [
      "isaiah/40/27-31",
      "psalms/18/1-19",
      "ephesians/6/10-18"
    ]
  },
  {
    "theme": "Faith",
    "passages": [
      "hebrews/11/1-16",
      "mark/9/17-29",
      "2-corinthians/4/7-18"
    ]
  },
  {
    "theme": "Guidance",
    "passages": [
      "psalms/119/97-112",
      "proverbs/3/1-12",
      "psalms/25/1-10"
    ]
  },
  {
    "theme": "Gratitude",
    "passages": [
      "psalms/100/1-5",
      "psalms/103/1-18",
      "colossians/3/12-17",
      "1-thessalonians/5/12-22"
    ]
  },
  {
    "theme": "Perseverance",
    "passages": [
      "james/1/2-12",
      "romans/5/1-11",
      "hebrews/12/1-13"
    ]
  },
  {
    "theme": "Joy",
    "passages": [
      "luke/2/1-20",
      "psalms/98/1-9",
      "philippians/4/4-9"
    ]
  }
] as const;

export interface DailyVerse {
  theme: string;
  bookSlug: string;
  chapter: number;
  verse: number;
  localDate: string;
}

function expandPassage(reference: string) {
  const match = /^([a-z0-9-]+)\/(\d+)\/(\d+)-(\d+)$/.exec(reference);
  if (!match) throw new Error('Invalid curated Scripture reference: ' + reference);
  const [, bookSlug, rawChapter, rawFirst, rawLast] = match;
  const chapter = Number(rawChapter);
  const first = Number(rawFirst);
  const last = Number(rawLast);
  if (first < 1 || last < first) throw new Error('Invalid Scripture verse range: ' + reference);
  return Array.from({ length: last - first + 1 }, (_, index) => ({
    bookSlug,
    chapter,
    verse: first + index
  }));
}

const monthlyVerses = monthlyThemes.map(({ theme, passages }) => {
  const verses = passages.flatMap(expandPassage);
  if (verses.length < 31) throw new Error('Not enough curated verses for ' + theme);
  return { theme, verses };
});

export function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function nextLocalMidnightDelay(date: Date): number {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  return Math.max(50, next.getTime() - date.getTime() + 100);
}

export function verseForLocalDate(date: Date): DailyVerse {
  const month = monthlyVerses[date.getMonth()];
  const reference = month.verses[date.getDate() - 1];
  return { theme: month.theme, ...reference, localDate: localDateKey(date) };
}

export function allCuratedDailyVerses() {
  return monthlyVerses.map(month => month.verses.slice(0, 31));
}
