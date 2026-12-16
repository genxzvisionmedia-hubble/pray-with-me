import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { C, F } from '../theme';
import { Chip } from '../ui';
export default function Me() {
  const [vis, setVis] = useState(0);
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ color: C.ivory, fontSize: 32, fontFamily: F.serif }}>Daniel</Text>
      <Text style={{ color: C.muted }}>Hanafi. English. Not vouched yet.</Text>
      <Text style={{ color: C.muted, marginTop: 20, letterSpacing: 1 }}>WHO CAN SEE ME</Text>
      <View style={{ flexDirection: 'row', marginTop: 8 }}>{['Everyone', 'Brothers', 'Sisters'].map((t, i) => <Chip key={t} on={vis === i} onPress={() => setVis(i)}>{t}</Chip>)}</View>
      <Text style={{ color: C.muted, marginTop: 20 }}>TODO: trusted contacts, add a prayer spot, vouching.</Text>
    </View>
  );
}
