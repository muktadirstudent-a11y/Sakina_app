import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { CRISIS, HADITH, STORIES, arabic, expand, meaning, note, rangeLabel, type Range, type Theme } from './content';
import type { Support } from './match';
import { NARRATION } from './narration';
import { open, pause } from './audio';
import { C } from './theme';
import { Arabic, Button, Chip, IconButton, T, ui } from './ui';

export function SupportCard({ kind }: { kind: Exclude<Support, null> }) {
  const crisis = kind === 'crisis';
  const call = (u: string) => () => { Linking.openURL(u).catch(() => {}); };
  return (
    <View style={[ui.card, { borderWidth: 1, borderColor: C.alert }]}>
      <T k="title" s={22}>{crisis ? 'Please talk to someone now' : 'You deserve to be safe'}</T>
      <T s={16}>
        {crisis
          ? 'What you wrote sounds really heavy, and you do not have to hold it alone. If you might act on it, call 000 or go somewhere you can be with another person.'
          : 'If someone is hurting you, it is not your fault, and being patient does not mean staying in danger. If you are in danger now, call 000.'}
      </T>
      {crisis ? (
        <>
          <Button label="Call Lifeline 13 11 14" onPress={call('tel:131114')} />
          <Button quiet label="Text Lifeline 0477 13 11 14" onPress={call('sms:0477131114')} />
        </>
      ) : <Button label="Call 1800RESPECT (1800 737 732)" onPress={call('tel:1800737732')} />}
      <Button quiet label="Outside Australia: find a helpline" onPress={call('https://findahelpline.com')} />
    </View>
  );
}

function Passage({ range, title }: { range: Range; title: string }) {
  const verses = expand([range]);
  const more = verses.length - 1;
  const about = verses.map(note).find(Boolean);
  return (
    <View style={ui.card}>
      <T k="uiBold" s={14} c={C.accent}>{rangeLabel(range)}</T>
      <Arabic size={arabic(verses[0]).length > 220 ? 22 : 26}>{arabic(verses[0])}</Arabic>
      <T k="read" s={18}>{meaning(verses[0])}</T>
      {more > 0 ? <T s={14} c={C.soft}>{`and ${more} more ${more === 1 ? 'verse' : 'verses'}`}</T> : null}
      {about ? <T s={14} c={C.soft}>{about}</T> : null}
      <Button icon="play" label="Listen" onPress={() => open({ title, verses })} />
    </View>
  );
}

function Narrate({ source }: { source: number }) {
  const p = useAudioPlayer(source);
  const st = useAudioPlayerStatus(p);
  return <Button quiet icon={st.playing ? 'pause' : 'play'} label={st.playing ? 'Pause' : 'Listen'}
    onPress={() => { if (st.playing) return p.pause(); pause(); if (st.didJustFinish) p.seekTo(0); p.play(); }} />;
}

export function HadithCard({ id }: { id: string }) {
  const h = HADITH[id];
  const [all, setAll] = useState(false);
  const long = h.text.length > 420;
  return (
    <View style={ui.card}>
      <T k="title" s={20}>{h.title}</T>
      <T k="read" s={18} numberOfLines={long && !all ? 7 : undefined}>{h.text}</T>
      {long ? <Pressable accessibilityRole="button" onPress={() => setAll(!all)} style={{ minHeight: 44, justifyContent: 'center' }}><T k="uiBold" s={15} c={C.accent}>{all ? 'Show less' : 'Read all of it'}</T></Pressable> : null}
      <T s={14} c={C.soft}>{`${h.ref} · ${h.grade}`}</T>
      {NARRATION[id] ? <Narrate source={NARRATION[id]} /> : null}
    </View>
  );
}

export function StoryCard({ id }: { id: string }) {
  const s = STORIES[id];
  const verses = expand(s.ranges);
  return (
    <View style={ui.card}>
      <T k="title" s={20}>{s.title}</T>
      <T s={16} c={C.soft}>{s.about}</T>
      <T s={14} c={C.soft}>{`${s.ranges.map(rangeLabel).join(', ')} · ${verses.length} ${verses.length === 1 ? 'verse' : 'verses'}`}</T>
      <Button quiet icon="play" label="Listen to the story" onPress={() => open({ title: s.title, verses })} />
    </View>
  );
}

export function Guide({ theme, others, support, onPick, onBack, bottom }: { theme: Theme | null; others: Theme[]; support: Support; onPick: (t: Theme) => void; onBack: () => void; bottom: number }) {
  const crisis = support === 'crisis';
  const title = crisis || !theme ? CRISIS.title : theme.title;
  const queueTitle = crisis || !theme ? 'Verses for comfort' : title;
  const passages = crisis || !theme ? CRISIS.passages : theme.passages;
  return (
    <ScrollView key={title} contentContainerStyle={{ padding: 20, paddingTop: 4, paddingBottom: bottom, gap: 16 }}>
      <IconButton name="back" label="Back" onPress={onBack} style={{ marginLeft: -14 }} />
      {support ? <SupportCard kind={support} /> : null}
      <View style={{ gap: 6, paddingBottom: 4 }}>
        <T k="title" s={32} accessibilityRole="header">{title}</T>
        <T s={17} c={C.soft}>{crisis || !theme ? CRISIS.intro : theme.intro}</T>
      </View>
      <Button icon="play" label="Play all of these" onPress={() => open({ title: queueTitle, verses: expand(passages) })} />
      {passages.map((r) => <Passage key={r.join()} range={r} title={queueTitle} />)}
      {!crisis && theme ? (
        <>
          {theme.stories.length ? <T k="title" s={24} style={{ marginTop: 16 }} accessibilityRole="header">Stories from the Quran</T> : null}
          {theme.stories.map((s) => <StoryCard key={s} id={s} />)}
          <T k="title" s={24} style={{ marginTop: 16 }} accessibilityRole="header">From the hadith</T>
          {theme.hadith.map((h) => <HadithCard key={h} id={h} />)}
          {others.length ? (
            <View style={{ gap: 12, marginTop: 16 }}>
              <T k="title" s={24} accessibilityRole="header">Closer to one of these?</T>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {others.map((t) => <Chip key={t.key} label={t.title} onPress={() => onPick(t)} />)}
              </View>
            </View>
          ) : null}
        </>
      ) : null}
    </ScrollView>
  );
}
