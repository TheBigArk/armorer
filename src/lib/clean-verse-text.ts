// USFM source archives sometimes carry word-level Strong's annotations through
// as literal text. Strip those annotations from displayed verses, not Scripture.
export function cleanVerseText(value: string) {
  return value
    .replace(/\|(?:strong|lemma|morph|x-[a-z0-9_-]+)="[^"]*"/gi, '')
    .replace(/\\\+?w\*/g, '')
    .replace(/\+w\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
