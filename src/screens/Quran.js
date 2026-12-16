import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { C, F } from '../theme';
import { Chip } from '../ui';
import { fatiha } from '../data';
export default function Quran() {
  const [tr, setTr] = useState(true);
  const [open, setOpen] = useState(null);
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ color: C.goldLight, fontSize: 32, fontFamily: F.serif }}>Al-Fatiha</Text>
        <View style={{ flexDirection: 'row', marginVertical: 10 }}><Chip on={tr} onPress={() => setTr(!tr)}>Transliteration</Chip><Chip on>English</Chip><Chip>Español</Chip></View>
        {fatiha.map((v, i) => (
          <Pressable key={i} onPress={() => setOpen(i)} style={{ paddingVertical: 14, borderTopWidth: 1, borderColor: '#1B3326' }}>
            <Text style={{ color: C.ivory, fontSize: 30, textAlign: 'right', lineHeight: 52, fontFamily: F.serif }}>{v.ar}</Text>
            {tr && <Text style={{ color: C.gold, fontStyle: 'italic', marginTop: 4 }}>{v.tr}</Text>}
            <Text style={{ color: C.ivory, fontSize: 16, marginTop: 6 }}>{v.en}</Text>
          </Pressable>
        ))}
        <Text style={{ color: C.muted, marginTop: 16 }}>TODO: recitation audio, Quran.com API, Spanish (QuranEnc) once licensed.</Text>
      </ScrollView>
      {open !== null && (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.surface2, padding: 22, borderTopLeftRadius: 26, borderTopRightRadius: 26 }}>
          <Text style={{ color: C.goldLight, fontSize: 26, fontFamily: F.serif }}>Al-Fatiha 1:{open + 1}</Text>
          <Text style={{ color: C.muted, marginVertical: 10 }}>Tafsir and hadith for this verse load from the source, unedited and credited. TODO: wire to the API.</Text>
          <Chip onPress={() => setOpen(null)}>Close</Chip>
        </View>
      )}
    </View>
  );
}
