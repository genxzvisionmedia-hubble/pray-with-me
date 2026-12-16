import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { C } from './theme';
export const Btn = ({ children, onPress, kind = 'pri', style }) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={[s.b, kind === 'pri' && s.pri, kind === 'sec' && s.sec, kind === 'dng' && s.dng, style]}>
    <Text style={[s.t, kind === 'pri' && { color: C.bg }]}>{children}</Text>
  </Pressable>
);
export const Chip = ({ children, on, onPress }) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={[s.chip, on && s.chipOn]}>
    <Text style={[s.ct, on && { color: C.goldLight }]}>{children}</Text>
  </Pressable>
);
const s = StyleSheet.create({
  b: { height: 48, paddingHorizontal: 22, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  pri: { backgroundColor: C.gold }, sec: { borderWidth: 1, borderColor: '#2E5A47' }, dng: { backgroundColor: C.danger },
  t: { color: C.ivory, fontSize: 16, fontWeight: '600' },
  chip: { height: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: '#2E5A47', justifyContent: 'center', marginRight: 8 },
  chipOn: { backgroundColor: C.green, borderColor: C.gold }, ct: { color: C.ivory, fontSize: 14, fontWeight: '500' }
});
