import React, { useState } from 'react';
import { View, Text, Pressable, SafeAreaView, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { C } from './src/theme';
import Radar from './src/screens/Radar';
import Prayer from './src/screens/Prayer';
import Quran from './src/screens/Quran';
import Learn from './src/screens/Learn';
import Me from './src/screens/Me';
import Auth from './src/screens/Auth';

const tabs = [['Radar', Radar], ['Prayer', Prayer], ['Quran', Quran], ['Learn', Learn], ['Me', Me]];
export default function App() {
  const [i, setI] = useState(0);
  const [signedIn, setSignedIn] = useState(false);
  const Screen = tabs[i][1];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="light" />
      {!signedIn ? <Auth onDone={() => setSignedIn(true)} /> : (<>
      <View style={{ flex: 1 }}><Screen /></View>
      <View style={s.bar}>
        {tabs.map(([n], j) => (
          <Pressable key={n} accessibilityRole="tab" accessibilityState={{ selected: i === j }} onPress={() => setI(j)} style={[s.tab, i === j && s.on]}>
            <Text style={{ color: i === j ? C.goldLight : C.muted, fontWeight: '500' }}>{n}</Text>
          </Pressable>
        ))}
      </View>
      </>)}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  bar: { flexDirection: 'row', margin: 14, height: 64, borderRadius: 32, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface2, padding: 4 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 28 }, on: { backgroundColor: C.green }
});
