import { THEMES, Theme } from './content';

const clean = (s: string) =>
  s.toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

const stem = (w: string) =>
  w.length > 4 ? w.replace(/(iness|ness|ingly|ing|edly|ed|ies|es|s|ly|y)$/, '') : w;

const near = (a: string, b: string) => {
  // one typo allowed in longer words
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  let j = 0;
  while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const swap = a.length === b.length && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  return Math.max(a.length, b.length) - i - j <= 1 || swap;
};

const INDEX = THEMES.map((t) => {
  const phrases: string[] = [];
  const words: { raw: string; stem: string }[] = [];
  for (const w of t.words) (w.includes(' ') ? phrases.push(w) : words.push({ raw: w, stem: stem(w) }));
  return { t, phrases, words };
});

export function matchThemes(input: string): Theme[] {
  const text = clean(input);
  if (!text) return [];
  const tokens = text.split(' ');
  const padded = ` ${text} `;
  const scored = INDEX.map(({ t, phrases, words }) => {
    let score = 0;
    for (const p of phrases) if (padded.includes(` ${p} `)) score += 2.5 * p.split(' ').length;
    const negated = (i: number) => ['not', 'no', 'never', 'isnt', 'dont'].includes(tokens[i - 1]) || (tokens[i - 2] === 'not' && ['very', 'so', 'really', 'feeling'].includes(tokens[i - 1]));
    tokens.forEach((tok, i) => {
      const hit = words.find((w) => w.raw === tok || (tok.length > 4 && w.stem === stem(tok)));
      // "not happy" should not count as happy
      if (hit) score += negated(i) ? 0 : 3;
      else if (tok.length >= 6 && words.some((w) => w.raw.length >= 6 && near(w.raw, tok))) score += 2;
    });
    return { t, score };
  });
  return scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 4).map((x) => x.t);
}

export type Support = 'crisis' | 'abuse' | null;

// Errs on the side of showing the support card. Showing it when not needed costs nothing.
const CRISIS = [
  /\bsuicid/, /\bkill(ing)? myself\b/, /\b(someone|somebody|please|god|allah) (to |would |could |just )*kill me\b/, /\bkms\b/, /\bend(ing)? (my life|it all|everything|things)\b/, /\bend it\b/,
  /\btak(e|ing) my (own )?life\b/, /\b(want|wanna|wanted|ready|going|wish|rather) (to )?(die|be dead|disappear forever)\b/, /\bwish i (was|were) (dead|never born)\b/,
  /\bwish i (would|could|wouldnt|didnt|dont|never) (just |ever )?(die|wake|exist)/, /\b(dont|do not|cant) (want|wanna|wish)?( to)? ?(live|be alive|exist|wake up|be here)( anymore)?\b/,
  /\bhurt(ing)? myself\b/, /\bself ?harm/, /\bcut(ting)? myself\b/, /\bbetter off (dead|without me)\b/, /\bno reason to live\b/, /\bnot worth living\b/, /\btired of (living|life|being alive)\b(?! (alone|in|at|out)\b)/, /\boverdos/,
];
const ABUSE = [
  /\babus(e|ed|ive|ing)\b/, /\b(he|she|they|husband|wife|father|mother|dad|mum|mom|partner|brother|uncle) (is |keeps |kept )?(hit|hits|hitting|beat|beats|beating|chokes?d?|slaps?|slapped)( me)?\b/,
  /\b(raped?|molested|assaulted)\b/, /\bdomestic violence\b/, /\bafraid of my (husband|wife|partner|father|dad|boyfriend)\b/, /\bscared of my (husband|wife|partner|father|dad|boyfriend)\b/,
];

export function supportFor(input: string): Support {
  const t = clean(input);
  if (CRISIS.some((r) => r.test(t))) return 'crisis';
  if (ABUSE.some((r) => r.test(t))) return 'abuse';
  return null;
}
