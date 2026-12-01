// Curated, original selection of references. Actual Scripture text comes from the
// existing translation packages; this module never invents or paraphrases verses.
export const emotionThemes = [
  {
    "name": "Anxious",
    "intro": "Passages about peace and releasing worry.",
    "references": [
      "philippians/4/6",
      "philippians/4/7",
      "matthew/6/25",
      "matthew/6/26",
      "matthew/6/27",
      "matthew/6/28",
      "matthew/6/30",
      "matthew/6/31",
      "matthew/6/32",
      "matthew/6/33",
      "matthew/6/34",
      "1-peter/5/7",
      "john/14/1",
      "john/14/27",
      "psalms/55/22",
      "psalms/94/19",
      "isaiah/26/3",
      "isaiah/26/4",
      "psalms/46/1",
      "proverbs/12/25"
    ]
  },
  {
    "name": "Lonely",
    "intro": "Passages about comfort and companionship.",
    "references": [
      "psalms/27/10",
      "isaiah/41/10",
      "hebrews/13/5",
      "john/14/18",
      "psalms/23/4",
      "psalms/34/18",
      "psalms/68/5",
      "psalms/68/6",
      "psalms/139/7",
      "psalms/139/8",
      "psalms/139/9",
      "psalms/139/10",
      "psalms/147/3",
      "isaiah/43/2",
      "matthew/28/20",
      "romans/8/38",
      "romans/8/39",
      "deuteronomy/31/6",
      "deuteronomy/31/8",
      "john/16/32"
    ]
  },
  {
    "name": "Grateful",
    "intro": "Passages about thanksgiving.",
    "references": [
      "psalms/100/4",
      "psalms/100/5",
      "psalms/107/1",
      "psalms/107/8",
      "psalms/107/9",
      "psalms/103/1",
      "psalms/103/2",
      "psalms/103/3",
      "psalms/118/24",
      "psalms/136/1",
      "psalms/136/2",
      "psalms/136/3",
      "1-thessalonians/5/18",
      "colossians/3/15",
      "colossians/3/17",
      "philippians/4/6",
      "james/1/17",
      "1-chronicles/16/34",
      "psalms/95/2",
      "psalms/9/1"
    ]
  },
  {
    "name": "Hopeful",
    "intro": "Passages about hope and renewal.",
    "references": [
      "romans/15/13",
      "jeremiah/29/11",
      "lamentations/3/22",
      "lamentations/3/23",
      "lamentations/3/24",
      "lamentations/3/25",
      "lamentations/3/26",
      "isaiah/40/31",
      "romans/5/3",
      "romans/5/4",
      "romans/5/5",
      "romans/8/24",
      "romans/8/25",
      "romans/8/28",
      "hebrews/6/19",
      "psalms/42/11",
      "psalms/31/24",
      "psalms/130/5",
      "psalms/130/7",
      "1-peter/1/3"
    ]
  },
  {
    "name": "Sad",
    "intro": "Passages for times of sorrow.",
    "references": [
      "psalms/34/18",
      "matthew/5/4",
      "revelation/21/4",
      "psalms/42/11",
      "psalms/147/3",
      "psalms/30/5",
      "psalms/30/11",
      "psalms/30/12",
      "psalms/56/8",
      "psalms/6/9",
      "2-corinthians/1/3",
      "2-corinthians/1/4",
      "john/11/35",
      "isaiah/53/4",
      "psalms/126/5",
      "psalms/126/6",
      "romans/8/18",
      "1-peter/5/10",
      "psalms/23/4",
      "psalms/46/1"
    ]
  },
  {
    "name": "Afraid",
    "intro": "Passages about courage in difficulty.",
    "references": [
      "joshua/1/9",
      "psalms/56/3",
      "psalms/56/4",
      "isaiah/41/10",
      "isaiah/41/13",
      "2-timothy/1/7",
      "psalms/27/1",
      "psalms/27/3",
      "psalms/23/4",
      "psalms/118/6",
      "psalms/91/1",
      "psalms/91/2",
      "psalms/91/4",
      "psalms/91/5",
      "psalms/91/11",
      "psalms/91/12",
      "deuteronomy/31/6",
      "isaiah/43/1",
      "isaiah/43/2",
      "john/14/27"
    ]
  },
  {
    "name": "Confused",
    "intro": "Passages for seeking wisdom and direction.",
    "references": [
      "james/1/5",
      "proverbs/3/5",
      "proverbs/3/6",
      "psalms/119/105",
      "proverbs/2/6",
      "psalms/25/4",
      "psalms/25/5",
      "psalms/25/9",
      "psalms/32/8",
      "psalms/37/5",
      "psalms/37/23",
      "psalms/37/24",
      "psalms/143/8",
      "psalms/143/10",
      "isaiah/30/21",
      "proverbs/16/9",
      "proverbs/16/3",
      "ecclesiastes/3/1",
      "ecclesiastes/3/11",
      "philippians/4/7"
    ]
  },
  {
    "name": "Joyful",
    "intro": "Passages to celebrate and give thanks.",
    "references": [
      "philippians/4/4",
      "psalms/118/24",
      "nehemiah/8/10",
      "psalms/16/11",
      "psalms/100/1",
      "psalms/100/2",
      "psalms/98/4",
      "psalms/98/5",
      "psalms/98/6",
      "psalms/126/2",
      "psalms/126/3",
      "luke/2/10",
      "luke/2/11",
      "psalms/30/11",
      "psalms/47/1",
      "psalms/95/1",
      "psalms/95/2",
      "romans/15/13",
      "john/15/11",
      "1-thessalonians/5/16"
    ]
  }
] as const;

export function parseEmotionReference(path: string) {
  const match = /^([a-z0-9-]+)\/(\d+)\/(\d+)$/.exec(path);
  if (!match) throw new Error('Invalid curated Scripture reference: ' + path);
  return { bookSlug: match[1], chapter: Number(match[2]), verse: Number(match[3]) };
}

export function nextEmotionIndex(current: number, total: number) {
  if (total < 1) throw new Error('An emotion must have at least one verse');
  return (current + 1) % total;
}
