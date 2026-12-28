import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAudioPlaylist, setAudioModeAsync, type AudioPlaylist, type AudioPlaylistStatus } from 'expo-audio';
import { surah, type Verse } from './content';
import { RECITERS, arabicUrl, meaningUrl } from './reciters';

export type Queue = { title: string; verses: Verse[] };
type Track = { url: string; vi: number };
type State = {
  queue: Queue | null;
  index: number; // verse within the queue
  wants: boolean; // the listener pressed play
  sounding: boolean; // audio is actually coming out
  error: boolean;
  spoken: boolean; // read the meaning aloud after each verse
  repeat: boolean;
  reciter: string;
  sleepAt: number | null;
  sample: string | null; // reciter id being previewed
};

let state: State = {
  queue: null, index: 0, wants: false, sounding: false, error: false,
  spoken: true, repeat: false, reciter: RECITERS[0].id, sleepAt: null, sample: null,
};
const subs = new Set<() => void>();
const set = (p: Partial<State>) => {
  if ((Object.keys(p) as (keyof State)[]).every((k) => state[k] === p[k])) return;
  state = { ...state, ...p };
  subs.forEach((f) => f());
};
export const usePlayer = () =>
  useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => state, () => state);
export const currentReciter = () => RECITERS.find((r) => r.id === state.reciter) ?? RECITERS[0];

const WINDOW = 16; // keep a short run of verses queued, and top it up as it plays
let list: AudioPlaylist | null = null;
let tracks: Track[] = [];
let offset = 0;
let end = 0;
let ended = false;
let loadedAt = 0;
let stall: ReturnType<typeof setTimeout> | null = null;

function buildTracks() {
  const q = state.queue;
  if (!q) return [];
  const r = currentReciter();
  const forVerse = (vi: number): Track[] => {
    const { s, v } = q.verses[vi];
    const out: Track[] = [];
    // The Bismillah is recited before verse 1 of every surah except Al-Fatiha (where it is verse 1) and At-Tawbah.
    if (v === 1 && s !== 1 && s !== 9) out.push({ url: arabicUrl(r, 1, 1), vi });
    out.push({ url: arabicUrl(r, s, v), vi });
    if (state.spoken) out.push({ url: meaningUrl(s, v), vi });
    return out;
  };
  if (state.repeat) return Array.from({ length: 200 }, () => forVerse(state.index)).flat();
  return q.verses.flatMap((_, i) => forVerse(i));
}

function clearStall() { if (stall) clearTimeout(stall); stall = null; }
function watch(waited = 0) {
  clearStall();
  stall = setTimeout(() => {
    if (!list || !state.wants || list.playing) return;
    // Loaded and silent means it was paused from the lock screen, or by a phone call.
    if (list.isLoaded && !list.isBuffering) return set({ wants: false, sounding: false });
    if (waited >= 14000) { list.pause(); return set({ wants: false, sounding: false, error: true }); }
    watch(waited + 2000);
  }, 2000);
}

const lockInfo = () => {
  const v = state.queue!.verses[state.index];
  // Only the verse is shown on the lock screen, never the feeling it was chosen for.
  return { title: `${surah(v.s).name} ${v.s}:${v.v}`, artist: currentReciter().name, albumTitle: 'Sakina' };
};

function onStatus(st: AudioPlaylistStatus) {
  if (!list || !st.trackCount || !state.queue) return;
  // Ignore late news about the previous queue just after a jump.
  if (Date.now() - loadedAt < 300 && st.currentIndex > 0) return;
  const at = offset + st.currentIndex;
  const vi = tracks[at]?.vi ?? state.index;
  if (vi !== state.index) {
    set({ index: vi });
    list.updateLockScreenMetadata(lockInfo());
    save();
  }
  while (end < tracks.length && end - at < WINDOW / 2) list.add({ uri: tracks[end++].url });
  if (st.playing) {
    clearStall();
    set({ sounding: true, wants: true, error: false });
  } else {
    set({ sounding: false });
    if (state.wants && !stall) watch();
  }
  if (st.didJustFinish && at >= tracks.length - 1) {
    clearStall();
    ended = true;
    set({ wants: false, sounding: false });
  }
  if (state.sleepAt && Date.now() > state.sleepAt) { set({ sleepAt: null }); pause(); }
}

function load(verseIndex: number, autoplay: boolean) {
  stopSample();
  if (!list) {
    list = createAudioPlaylist({ updateInterval: 500 });
    list.addListener('playlistStatusUpdate', onStatus);
  }
  clearStall();
  ended = false;
  loadedAt = Date.now();
  list.pause();
  list.clear();
  set({ index: verseIndex, wants: autoplay, sounding: false, error: false });
  tracks = buildTracks();
  offset = state.repeat ? 0 : Math.max(0, tracks.findIndex((t) => t.vi === verseIndex));
  end = Math.min(offset + WINDOW, tracks.length);
  for (let i = offset; i < end; i++) list.add({ uri: tracks[i].url });
  list.setActiveForLockScreen(true, lockInfo(), { showNextTrack: true, showPreviousTrack: true });
  save();
  if (autoplay) { list.play(); watch(); }
}

export function open(queue: Queue, index = 0) {
  set({ queue, repeat: false });
  load(index, true);
}
export function pause() { clearStall(); set({ wants: false, sounding: false }); list?.pause(); }
export function toggle() {
  if (!state.queue) return;
  if (state.wants) return pause();
  // Nothing queued yet (reopened app), an error, or the end of the passage: start this verse again.
  if (!list || !tracks.length || state.error || ended) return load(ended && !state.repeat ? 0 : state.index, true);
  stopSample();
  set({ wants: true });
  list.play();
  watch();
}
export function goTo(index: number) {
  if (!state.queue || index < 0 || index >= state.queue.verses.length) return;
  load(index, state.wants);
}
function rebuild() { if (state.queue) load(state.index, state.wants); }
export function setReciter(id: string) { set({ reciter: id }); savePrefs(); rebuild(); }
export function setSpoken(on: boolean) { set({ spoken: on }); savePrefs(); rebuild(); }
export function setRepeat(on: boolean) { set({ repeat: on }); rebuild(); }
export function setSleep(minutes: number | null) { set({ sleepAt: minutes ? Date.now() + minutes * 60000 : null }); }

// ---- voice previews: the opening of Al-Fatiha
let sampler: AudioPlaylist | null = null;
export function playSample(id: string) {
  if (state.sample === id) return stopSample();
  stopSample();
  if (state.wants) pause();
  const r = RECITERS.find((x) => x.id === id)!;
  sampler = createAudioPlaylist({ sources: [1, 2, 3, 4].map((v) => ({ uri: arabicUrl(r, 1, v) })) });
  sampler.addListener('playlistStatusUpdate', (st) => { if (st.didJustFinish && st.currentIndex >= 3) stopSample(); });
  sampler.play();
  set({ sample: id });
}
export function stopSample() {
  if (sampler) { const s = sampler; sampler = null; s.pause(); s.destroy(); }
  set({ sample: null });
}

// ---- remembered between uses, on the phone only
const save = () => { AsyncStorage.setItem('last', JSON.stringify({ queue: state.queue, index: state.index })).catch(() => {}); };
const savePrefs = () => { AsyncStorage.setItem('prefs', JSON.stringify({ reciter: state.reciter, spoken: state.spoken })).catch(() => {}); };

export async function start() {
  await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
  try {
    const [prefs, last] = await Promise.all([AsyncStorage.getItem('prefs'), AsyncStorage.getItem('last')]);
    if (prefs) set(JSON.parse(prefs));
    if (last) { const l = JSON.parse(last); if (l.queue?.verses?.length) set({ queue: l.queue, index: Math.min(l.index, l.queue.verses.length - 1) }); }
  } catch { /* a damaged save should never stop the app opening */ }
}
