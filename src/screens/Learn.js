import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { C, F } from '../theme';
import { Chip } from '../ui';
export default function Learn() {
  const [seg, setSeg] = useState('ask');
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <View style={{ flexDirection: 'row' }}><Chip on={seg === 'ask'} onPress={() => setSeg('ask')}>Ask</Chip><Chip on={seg === 'radio'} onPress={() => setSeg('radio')}>Radio</Chip></View>
      <Text style={{ color: C.ivory, fontSize: 30, fontFamily: F.serif, marginTop: 16 }}>{seg === 'ask' ? 'Ask about your deen.' : 'Quran radio'}</Text>
      <Text style={{ color: C.muted, marginTop: 8, lineHeight: 22 }}>
        {seg === 'ask'
          ? 'Advisor rules: every answer shows its source, says "I do not know" when it has none, and points serious rulings to a scholar. TODO: backend that answers only from retrieved hadith text.'
          : 'TODO: streams from mp3quran.net by language. Check each link plays, and confirm permission, before launch.'}
      </Text>
    </View>
  );
}
