import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Keyboard, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran/400Regular';
import { Newsreader_400Regular } from '@expo-google-fonts/newsreader/400Regular';
import { Newsreader_500Medium } from '@expo-google-fonts/newsreader/500Medium';
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { SURAHS, THEMES, themeByKey, type Surah, type Theme } from './src/content';
import { Guide } from './src/Guide';
import { matchThemes, supportFor, type Support } from './src/match';
import { MiniPlayer, Player, VoiceList } from './src/PlayerScreen';
import { open, start, usePlayer } from './src/audio';
import { C, F } from './src/theme';
import { Button, Chip, Icon, Rosette, T, ui } from './src/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});

type Result = { theme: Theme | null; others: Theme[]; support: Support };
const QUICK = ['anxiety', 'sadness', 'lonely', 'tired', 'gratitude', 'guilt', 'work', 'sleep'];

function Home({ bottom, onResult }: { bottom: number; onResult: (r: Result) => void }) {
  const [text, setText] = useState('');
  const [missed, setMissed] = useState(false);
  const [all, setAll] = useState(false);
  const find = () => {
    Keyboard.dismiss();
    const support = supportFor(text);
    const found = matchThemes(text);
    if (support === 'crisis') return onResult({ theme: null, others: [], support });
    if (support === 'abuse') return onResult({ theme: themeByKey('injustice'), others: [], support });
    if (!found.length) { setMissed(true); return setAll(true); }
    setMissed(false);
    onResult({ theme: found[0], others: found.slice(1), support: null });
  };
  const shown = all ? THEMES : QUICK.map(themeByKey);
  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingTop: 28, paddingBottom: bottom, gap: 18 }}>
      <T k="title" s={38} style={{ lineHeight: 44 }} accessibilityRole="header">What is on your heart?</T>
      <View style={st.field}>
        <TextInput value={text} onChangeText={(v) => { setText(v); setMissed(false); }} multiline maxLength={600} placeholder="I have been feeling..." placeholderTextColor={C.soft}
          accessibilityLabel="Describe how you are feeling or what you are going through" style={st.input} selectionColor={C.accent} keyboardAppearance="dark" />
        <Button label="Find a passage" onPress={find} disabled={!text.trim()} />
      </View>
      <T s={14} c={C.soft}>What you type stays on your phone.</T>
      {missed ? <T s={16} c={C.accent}>I could not match that well enough to guess. Which of these is closest?</T> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
        {shown.map((t) => <Chip key={t.key} label={t.title} onPress={() => onResult({ theme: t, others: [], support: null })} />)}
        {all ? null : <Pressable accessibilityRole="button" onPress={() => setAll(true)} style={[ui.chip, { borderColor: 'transparent' }]}><T k="uiBold" s={15} c={C.accent}>{`See all ${THEMES.length}`}</T></Pressable>}
      </View>
    </ScrollView>
  );
}

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/(.)\1+/g, '$1');

function Quran({ bottom }: { bottom: number }) {
  const [find, setFind] = useState('');
  const p = usePlayer();
  const rows = useMemo(() => {
    const k = plain(find);
    return k ? SURAHS.filter((s) => String(s.n) === find.trim() || plain(s.name).includes(k) || plain(s.en).includes(k)) : SURAHS;
  }, [find]);
  const playing = p.queue && p.queue.verses.length > 1 ? p.queue.verses[p.index].s : 0;
  const row = ({ item: s }: { item: Surah }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={`Play surah ${s.name}, ${s.en}`} style={({ pressed }) => [st.surah, pressed && { backgroundColor: C.panel }]}
      onPress={() => open({ title: s.en, verses: s.ar.map((_, i) => ({ s: s.n, v: i + 1 })) })}>
      <Rosette n={s.n} on={playing === s.n} />
      <View style={{ flex: 1 }}>
        <T k="uiBold" s={17}>{s.name}</T>
        <T s={14} c={C.soft} numberOfLines={1}>{`${s.en} · ${s.ar.length} verses · ${s.place}`}</T>
      </View>
      <Icon name="play" color={C.soft} />
    </Pressable>
  );
  return (
    <FlatList data={rows} keyExtractor={(s) => String(s.n)} renderItem={row} keyboardShouldPersistTaps="handled" initialNumToRender={12}
      contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: bottom }}
      ListHeaderComponent={
        <View style={{ padding: 8, paddingTop: 28, gap: 14 }}>
          <T k="title" s={34} accessibilityRole="header">The Quran</T>
          <View style={[st.field, st.search]}>
            <Icon name="search" color={C.soft} />
            <TextInput value={find} onChangeText={setFind} placeholder="Surah name or number" placeholderTextColor={C.soft} autoCorrect={false} accessibilityLabel="Search surahs" style={[st.input, { minHeight: 48, flex: 1, paddingTop: 0 }]} keyboardAppearance="dark" />
          </View>
        </View>
      }
      ListEmptyComponent={<T s={16} c={C.soft} style={{ padding: 20 }}>No surah matches that. Try its number, from 1 to 114.</T>} />
  );
}

function Voices({ bottom }: { bottom: number }) {
  return (
    <ScrollView contentContainerStyle={{ padding: 12, paddingTop: 28, paddingBottom: bottom }}>
      <View style={{ paddingHorizontal: 8, gap: 8, marginBottom: 12 }}>
        <T k="title" s={34} accessibilityRole="header">Voices</T>
        <T s={16} c={C.soft}>Every one of these is a real person reciting. Press play to hear the opening of Al-Fatiha, and tap a name to choose it.</T>
      </View>
      <VoiceList />
      <View style={{ padding: 8, marginTop: 20, gap: 10 }}>
        <T k="title" s={22} accessibilityRole="header">About the texts</T>
        <T s={15} c={C.soft}>English meaning: Saheeh International, read by Ibrahim Walk. Recitations: everyayah.com. Arabic text: Tanzil. Hadith: Sahih al-Bukhari, Sahih Muslim and Jami at-Tirmidhi, in published English translations. For personal use only.</T>
        <T s={15} c={C.soft}>The links between feelings and passages were put together for reflection. They are not tafsir or a religious ruling. For those, ask someone with knowledge.</T>
      </View>
    </ScrollView>
  );
}

const TABS = [['home', 'For you', 'heart'], ['quran', 'Quran', 'book'], ['voices', 'Voices', 'voice']] as const;

function Main() {
  const inset = useSafeAreaInsets();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('home');
  const [result, setResult] = useState<Result | null>(null);
  const [full, setFull] = useState(false);
  const p = usePlayer();
  // Open the full player whenever something new is chosen.
  const seen = useRef(p.queue);
  useEffect(() => {
    if (p.queue !== seen.current && p.wants) setFull(true);
    seen.current = p.queue;
  }, [p.queue, p.wants]);
  const bottom = 32;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: inset.top }}>
      <View style={{ flex: 1 }}>
        {tab === 'home' ? (
          <>
            <View style={{ flex: 1, display: result ? 'none' : 'flex' }}><Home bottom={bottom} onResult={setResult} /></View>
            {result ? <Guide {...result} bottom={bottom} onBack={() => setResult(null)} onPick={(t) => setResult({ theme: t, others: [], support: null })} /> : null}
          </>
        ) : tab === 'quran' ? <Quran bottom={bottom} /> : <Voices bottom={bottom} />}
      </View>
      <MiniPlayer onOpen={() => setFull(true)} />
      <View style={[st.tabs, { paddingBottom: Math.max(inset.bottom, 8) }]}>
        {TABS.map(([k, label, icon]) => (
          <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} onPress={() => { if (tab === k) setResult(null); setTab(k); }} style={st.tab}>
            <Icon name={icon} color={tab === k ? C.accent : C.soft} />
            <T s={12} c={tab === k ? C.accent : C.soft} maxFontSizeMultiplier={1.2}>{label}</T>
          </Pressable>
        ))}
      </View>
      <Modal visible={full} animationType="slide" onRequestClose={() => setFull(false)}>
        <SafeAreaProvider><Player onClose={() => setFull(false)} /></SafeAreaProvider>
      </Modal>
    </View>
  );
}

export default function App() {
  const [fonts, fontError] = useFonts({ [F.quran]: AmiriQuran_400Regular, [F.read]: Newsreader_400Regular, [F.title]: Newsreader_500Medium, [F.ui]: Figtree_400Regular, [F.uiBold]: Figtree_600SemiBold });
  const [ready, setReady] = useState(false);
  useEffect(() => { start().finally(() => setReady(true)); }, []);
  const go = ready && (fonts || !!fontError);
  useEffect(() => { if (go) SplashScreen.hideAsync().catch(() => {}); }, [go]);
  if (!go) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  return <SafeAreaProvider><StatusBar style="light" /><Main /></SafeAreaProvider>;
}

const st = StyleSheet.create({
  field: { backgroundColor: C.panel, borderRadius: 20, padding: 14, gap: 12 },
  input: { fontFamily: F.ui, fontSize: 18, color: C.text, minHeight: 96, textAlignVertical: 'top', paddingHorizontal: 6, paddingTop: 6, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as object : null) },
  search: { flexDirection: 'row', alignItems: 'center', paddingVertical: 0, borderRadius: 14 },
  surah: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 68, paddingHorizontal: 8, borderRadius: 14 },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', minHeight: 48, justifyContent: 'center', gap: 2 },
});
