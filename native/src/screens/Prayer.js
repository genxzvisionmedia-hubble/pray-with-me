import React, { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { C, F } from '../theme';
import { Chip } from '../ui';
import { prayers } from '../data';
const next = { Alert: 'Adhan', Adhan: 'Off', Off: 'Alert' };
export default function Prayer() {
  const [alarms, setAlarms] = useState(['Adhan', 'Alert', 'Alert', 'Adhan', 'Alert']);
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Text style={{ color: C.muted }}>Wednesday, December 16, Los Angeles</Text>
      <Text style={{ color: C.goldLight, fontSize: 34, fontFamily: F.serif, marginVertical: 6 }}>6 days in a row</Text>
      {prayers.map((p, i) => (
        <View key={p.n} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderTopWidth: 1, borderColor: '#1B3326' }}>
          <View style={{ flex: 1 }}><Text style={{ color: C.ivory, fontSize: 24, fontFamily: F.serif }}>{p.n}  <Text style={{ color: C.muted, fontSize: 18 }}>{p.ar}</Text></Text><Text style={{ color: C.muted }}>{p.t}</Text></View>
          <Chip onPress={() => setAlarms(alarms.map((a, j) => (j === i ? next[a] : a)))}>{alarms[i]}</Chip>
        </View>
      ))}
      <Text style={{ color: C.muted, marginTop: 16 }}>TODO: mat photo check-in (expo-camera), qibla (expo-sensors), real times (Aladhan API).</Text>
    </ScrollView>
  );
}
