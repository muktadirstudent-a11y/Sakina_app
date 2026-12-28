import quranJson from './data/quran.json';
import hadithJson from './data/hadith.json';
import guideJson from './data/guide.json';

export type Surah = { n: number; name: string; en: string; place: string; ar: string[]; tr: string[] };
export type Range = [number, number, number];
export type Verse = { s: number; v: number };
export type Hadith = { title: string; text: string; ref: string; grade: string };
export type Story = { title: string; about: string; ranges: Range[] };
export type Theme = { key: string; title: string; intro: string; passages: Range[]; stories: string[]; hadith: string[]; words: string[] };

export const BISMILLAH: string = quranJson.bismillah;
export const SURAHS = quranJson.surahs as Surah[];
export const HADITH = hadithJson as Record<string, Hadith>;
export const STORIES = guideJson.stories as unknown as Record<string, Story>;
export const THEMES = guideJson.themes as unknown as Theme[];
export const CRISIS = guideJson.crisis as unknown as { title: string; intro: string; passages: Range[] };
const NOTES = guideJson.notes as Record<string, string>;

export const surah = (n: number) => SURAHS[n - 1];
export const arabic = (x: Verse) => surah(x.s).ar[x.v - 1];
export const meaning = (x: Verse) => surah(x.s).tr[x.v - 1];
export const note = (x: Verse): string | undefined => NOTES[`${x.s}:${x.v}`];
export const themeByKey = (k: string) => THEMES.find((t) => t.key === k)!;

export const expand = (ranges: Range[]): Verse[] =>
  ranges.flatMap(([s, a, b]) => Array.from({ length: b - a + 1 }, (_, i) => ({ s, v: a + i })));

export const rangeLabel = ([s, a, b]: Range) => `${surah(s).name} ${s}:${a}${b > a ? `-${b}` : ''}`;
