import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { C, F } from './theme';

const PATHS: Record<string, string> = {
  play: 'M8 5.2v13.6L19 12z',
  pause: 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z',
  next: 'M6 5.5v13l9-6.5zM16 5.5h2.4v13H16z',
  prev: 'M18 5.5v13L9 12zM5.6 5.5H8v13H5.6z',
};
const LINES: Record<string, string> = {
  down: 'M5 9l7 7 7-7',
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  search: 'M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L20 20',
  heart: 'M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0112 7.3a4.2 4.2 0 017.5 2.5C19.5 15.4 12 20 12 20z',
  book: 'M12 6.5C10 5 7 4.7 4 5v13c3-.3 6 0 8 1.5 2-1.5 5-1.8 8-1.5V5c-3-.3-6 0-8 1.5zM12 6.5v13',
  voice: 'M5 10v4M9 7v10M13 4v16M17 8v8M21 10.5v3',
  meaning: 'M4 5h16v11H12l-4.5 3.5V16H4zM8 9h8M8 12h5',
  repeat: 'M7 8h10a3 3 0 013 3v1M17 16H7a3 3 0 01-3-3v-1M15 5l3 3-3 3M9 13l-3 3 3 3',
  moon: 'M19.5 14.5A8 8 0 019.5 4.5a8 8 0 1010 10z',
};
export function Icon({ name, size = 24, color = C.text }: { name: string; size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {PATHS[name]
        ? <Path d={PATHS[name]} fill={color} />
        : <Path d={LINES[name]} stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </Svg>
  );
}

// Two overlapping squares: the verse rosette found in Quran margins.
export function Rosette({ n, size = 44, on = false }: { n: number | string; size?: number; on?: boolean }) {
  const col = on ? C.accent : C.soft;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 44 44" style={StyleSheet.absoluteFill}>
        <Path d="M8 8h28v28H8z" stroke={col} strokeWidth={1.2} fill="none" />
        <Path d="M22 2.2L41.8 22 22 41.8 2.2 22z" stroke={col} strokeWidth={1.2} fill="none" />
        <Circle cx={22} cy={22} r={12} fill={C.panel} />
      </Svg>
      <Text style={{ fontFamily: F.uiBold, fontSize: size * 0.29, color: on ? C.accent : C.text }} maxFontSizeMultiplier={1.1}>{n}</Text>
    </View>
  );
}

export const T = ({ k = 'ui', s = 16, c = C.text, style, children, ...rest }: { k?: keyof typeof F; s?: number; c?: string; style?: StyleProp<TextStyle>; children: React.ReactNode } & React.ComponentProps<typeof Text>) => (
  <Text {...rest} style={[{ fontFamily: F[k], fontSize: s, lineHeight: Math.round(s * (k === 'read' || k === 'title' ? 1.4 : 1.42)), color: c }, style]}>{children}</Text>
);

export const Arabic = ({ children, size = 28, center = false }: { children: string; size?: number; center?: boolean }) => (
  <Text accessibilityLanguage="ar" maxFontSizeMultiplier={1.3}
    style={{ fontFamily: F.quran, fontSize: size, lineHeight: Math.round(size * 2.15), color: C.text, textAlign: center ? 'center' : 'right', writingDirection: 'rtl' }}>{children}</Text>
);

export function Button({ label, icon, onPress, quiet = false, disabled = false, style }: { label: string; icon?: string; onPress: () => void; quiet?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const col = quiet ? C.text : C.onAccent;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [ui.btn, { backgroundColor: quiet ? C.panelHi : C.accent, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 }, style]}>
      {icon ? <Icon name={icon} size={20} color={col} /> : null}
      <Text style={{ fontFamily: F.uiBold, fontSize: 16, color: col }}>{label}</Text>
    </Pressable>
  );
}
export const Chip = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [ui.chip, pressed && { backgroundColor: C.panelHi }]}>
    <Text style={{ fontFamily: F.ui, fontSize: 15, color: C.text }}>{label}</Text>
  </Pressable>
);
export const IconButton = ({ name, label, onPress, size = 26, color, style }: { name: string; label: string; onPress: () => void; size?: number; color?: string; style?: StyleProp<ViewStyle> }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} style={({ pressed }) => [ui.icon, pressed && { opacity: 0.6 }, style]}>
    <Icon name={name} size={size} color={color} />
  </Pressable>
);
export const ui = StyleSheet.create({
  btn: { minHeight: 50, borderRadius: 14, paddingHorizontal: 20, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: C.line },
  icon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: C.panel, borderRadius: 18, padding: 20, gap: 12 },
});
