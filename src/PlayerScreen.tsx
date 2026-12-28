import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BISMILLAH, arabic, meaning, note, surah } from './content';
import { currentReciter, goTo, pause, setReciter, setRepeat, setSleep, setSpoken, playSample, stopSample, toggle, usePlayer } from './audio';
import { RECITERS } from './reciters';
import { C } from './theme';
import { Arabic, Icon, IconButton, T, ui } from './ui';

export function VoiceList() {
  const p = usePlayer();
  useEffect(() => stopSample, []);
  return (
    <View>
      {RECITERS.map((r) => {
        const on = p.reciter === r.id;
        return (
          <View key={r.id} style={[st.voice, on && { backgroundColor: C.panel }]}>
            <Pressable accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${r.name}. ${r.style}`} onPress={() => setReciter(r.id)} style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <T k="uiBold" s={17} style={{ flexShrink: 1 }}>{r.name}</T>
                {on ? <Icon name="check" size={20} color={C.accent} /> : null}
              </View>
              <T s={15} c={C.accent}>{r.style}</T>
              <T s={15} c={C.soft}>{r.about}</T>
            </Pressable>
            <IconButton name={p.sample === r.id ? 'pause' : 'play'} label={p.sample === r.id ? 'Stop sample' : `Hear ${r.name}`} onPress={() => playSample(r.id)} style={st.sample} />
          </View>
        );
      })}
    </View>
  );
}

function Toggle({ icon, label, on, onPress }: { icon: string; label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [st.toggle, pressed && { opacity: 0.6 }]}>
      <Icon name={icon} color={on ? C.accent : C.soft} />
      <T s={13} c={on ? C.accent : C.soft} maxFontSizeMultiplier={1.2} numberOfLines={1}>{label}</T>
    </Pressable>
  );
}

export function Player({ onClose }: { onClose: () => void }) {
  const p = usePlayer();
  const inset = useSafeAreaInsets();
  const [panel, setPanel] = useState<null | 'voice' | 'sleep'>(null);
  const fade = useRef(new Animated.Value(1)).current;
  const q = p.queue;
  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 450, useNativeDriver: true }).start();
  }, [p.index, q, fade]);
  if (!q) return null;
  const x = q.verses[p.index];
  const ar = arabic(x);
  const size = ar.length < 90 ? 34 : ar.length < 260 ? 28 : 24;
  const mins = p.sleepAt ? Math.max(1, Math.ceil((p.sleepAt - Date.now()) / 60000)) : 0;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: Math.max(inset.top, 12), paddingBottom: Math.max(inset.bottom, 12) }}>
      <View style={st.top}>
        <IconButton name={panel ? 'back' : 'down'} label={panel ? 'Back to the verse' : 'Close player'} onPress={() => (panel ? setPanel(null) : onClose())} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <T k="uiBold" s={16} numberOfLines={1}>{panel === 'voice' ? 'Choose a voice' : panel === 'sleep' ? 'Sleep timer' : `${surah(x.s).name} ${x.s}:${x.v}`}</T>
          {panel ? null : <T s={14} c={C.soft} numberOfLines={1}>{q.title}</T>}
        </View>
        <View style={{ width: 48 }} />
      </View>

      {panel === 'voice' ? <ScrollView contentContainerStyle={{ padding: 12 }}><VoiceList /></ScrollView> : panel === 'sleep' ? (
        <View style={{ padding: 20, gap: 4, flex: 1 }}>
          <T s={16} c={C.soft} style={{ marginBottom: 8 }}>The recitation always stops at the end of the passage. Choose a time to stop it earlier.</T>
          {[null, 10, 20, 30, 45, 60].map((m) => (
            <Pressable key={String(m)} accessibilityRole="button" onPress={() => { setSleep(m); setPanel(null); }} style={({ pressed }) => [st.row, pressed && { backgroundColor: C.panel }]}>
              <T s={18}>{m ? `${m} minutes` : 'No timer'}</T>
              {!m && !p.sleepAt ? <Icon name="check" color={C.accent} /> : null}
            </Pressable>
          ))}
        </View>
      ) : (
        <>
          <ScrollView key={`${q.title}${p.index}`} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}>
            <Animated.View style={{ gap: 22, opacity: fade }}>
              {x.v === 1 && x.s !== 1 && x.s !== 9 ? <View style={{ opacity: 0.75 }}><Arabic size={22} center>{BISMILLAH}</Arabic></View> : null}
              <Arabic size={size} center>{ar}</Arabic>
              <T k="read" s={ar.length < 260 ? 21 : 18} style={{ textAlign: 'center' }}>{meaning(x)}</T>
              {note(x) ? <T s={14} c={C.soft} style={{ textAlign: 'center' }}>{note(x)}</T> : null}
            </Animated.View>
          </ScrollView>
          {p.error ? <T s={15} c={C.alert} style={{ textAlign: 'center', paddingHorizontal: 24, paddingBottom: 8 }}>The recitation would not load. Check your internet, then press play to try again.</T> : null}
          <View style={{ paddingHorizontal: 24, gap: 8 }}>
            <View style={st.track}><View style={[st.fill, { width: `${((p.index + 1) / q.verses.length) * 100}%` }]} /></View>
            <T s={13} c={C.soft} style={{ textAlign: 'center' }}>{`Verse ${p.index + 1} of ${q.verses.length} · ${currentReciter().name}`}</T>
          </View>
          <View style={st.controls}>
            <IconButton name="prev" size={32} label="Previous verse" onPress={() => goTo(p.index - 1)} color={p.index ? C.text : C.line} />
            <Pressable accessibilityRole="button" accessibilityLabel={p.wants ? 'Pause' : 'Play'} onPress={toggle} style={({ pressed }) => [st.play, pressed && { opacity: 0.85 }]}>
              {p.wants && !p.sounding ? <ActivityIndicator color={C.onAccent} /> : <Icon name={p.wants ? 'pause' : 'play'} size={36} color={C.onAccent} />}
            </Pressable>
            <IconButton name="next" size={32} label="Next verse" onPress={() => goTo(p.index + 1)} color={p.index < q.verses.length - 1 ? C.text : C.line} />
          </View>
          <View style={st.toggles}>
            <Toggle icon="meaning" label="Meaning" on={p.spoken} onPress={() => setSpoken(!p.spoken)} />
            <Toggle icon="repeat" label="Repeat" on={p.repeat} onPress={() => setRepeat(!p.repeat)} />
            <Toggle icon="moon" label={mins ? `${mins} min` : 'Sleep'} on={!!mins} onPress={() => setPanel('sleep')} />
            <Toggle icon="voice" label="Voice" on={false} onPress={() => setPanel('voice')} />
          </View>
        </>
      )}
    </View>
  );
}

export function MiniPlayer({ onOpen }: { onOpen: () => void }) {
  const p = usePlayer();
  if (!p.queue) return null;
  const x = p.queue.verses[p.index];
  return (
    <View style={st.mini}>
      <Pressable accessibilityRole="button" accessibilityLabel="Open player" onPress={onOpen} style={{ flex: 1, justifyContent: 'center', minHeight: 48 }}>
        <T k="uiBold" s={15} numberOfLines={1}>{`${surah(x.s).name} ${x.s}:${x.v}`}</T>
        <T s={13} c={C.soft} numberOfLines={1}>{p.queue.title}</T>
      </Pressable>
      {p.wants && !p.sounding
        ? <Pressable accessibilityLabel="Pause" onPress={pause} style={ui.icon}><ActivityIndicator color={C.accent} /></Pressable>
        : <IconButton name={p.wants ? 'pause' : 'play'} label={p.wants ? 'Pause' : 'Play'} onPress={toggle} color={C.accent} size={30} />}
    </View>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, minHeight: 52 },
  track: { height: 3, borderRadius: 2, backgroundColor: C.line, overflow: 'hidden' },
  fill: { height: 3, backgroundColor: C.accent },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 34, paddingVertical: 14 },
  play: { width: 76, height: 76, borderRadius: 38, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  toggles: { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 12 },
  toggle: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 3 },
  row: { minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 12, paddingHorizontal: 12 },
  voice: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 14 },
  sample: { backgroundColor: C.panelHi, borderRadius: 24 },
  mini: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.panelHi, marginHorizontal: 12, marginBottom: 6, borderRadius: 16, paddingLeft: 18, paddingRight: 6, paddingVertical: 4 },
});
