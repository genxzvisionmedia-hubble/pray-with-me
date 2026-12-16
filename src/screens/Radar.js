import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Animated, Easing, Linking, StyleSheet } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { C, F } from '../theme';
import { Btn } from '../ui';
import { members, spots } from '../data';
import Chat, { Rate } from './Chat';

const SIZE = 320;
const pos = (deg, r) => { const a = (deg * Math.PI) / 180; return { left: SIZE / 2 + r * (SIZE / 2) * Math.sin(a) - 22, top: SIZE / 2 - r * (SIZE / 2) * Math.cos(a) - 22 }; };

export default function Radar() {
  const [on, setOn] = useState(true);
  const [sel, setSel] = useState(null);
  const [sent, setSent] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [sos, setSos] = useState(false);
  const [stage, setStage] = useState('');
  const [report, setReport] = useState(false);
  const reset = () => { setStage(''); setSel(null); setSent(false); setReport(false); };
  const spin = useRef(new Animated.Value(0)).current;
  const hold = useRef(null);
  useEffect(() => { Animated.loop(Animated.timing(spin, { toValue: 1, duration: 5500, easing: Easing.linear, useNativeDriver: true })).start(); }, []);
  const rot = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const mem = members.find((m) => m.id === sel);
  const spot = spots.find((p) => p.id === sel);
  const marker = (x, kind) => (
    <Pressable key={x.id} accessibilityLabel={x.name || 'Your pin'} onPress={() => { setSel(sel === x.id ? null : x.id); setSent(false); }} style={[s.blip, pos(x.deg, x.r)]}>
      <View style={[s.dot, kind === 'm' && { borderRadius: 5 }, kind !== 'm' && { transform: [{ rotate: '45deg' }], borderRadius: 2, backgroundColor: 'transparent', borderWidth: 1.5, borderColor: C.gold }, sel === x.id && { backgroundColor: C.ivory }]} />
    </Pressable>
  );
  const chatMem = members.find((m) => stage === 'chat-' + m.id);
  if (chatMem) return <Chat member={chatMem} onFinish={() => setStage('rate-' + chatMem.id)} onReport={() => { setReport(true); setStage('rate-' + chatMem.id); }} />;
  const rateMem = members.find((m) => stage === 'rate-' + m.id);
  if (rateMem) return <Rate member={rateMem} startReport={report} onDone={reset} />;
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <View style={s.head}>
        <Text style={s.h1}>Pray With Me</Text>
        <Pressable accessibilityLabel="Emergency" onPress={() => setSos(true)} style={s.sos}><Text style={{ color: '#F0A397', fontWeight: '600' }}>SOS</Text></Pressable>
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: on }} onPress={() => { setOn(!on); setSel(null); }}><Text style={{ color: C.ivory }}>{on ? 'Radar on' : 'Radar off'}</Text></Pressable>
      </View>
      <Text style={s.asr}>Asr  <Text style={s.ar}>العصر</Text></Text>
      <Text style={{ color: C.ivory, fontSize: 16 }}>In 12 minutes, at 3:14 pm</Text>
      <View style={{ width: SIZE, height: SIZE, alignSelf: 'center', marginVertical: 18, opacity: on ? 1 : 0.45 }}>
        <Svg width={SIZE} height={SIZE}>
          <Circle cx={160} cy={160} r={159} fill="#0E1F17" stroke={C.gold} strokeOpacity={0.55} />
          <Circle cx={160} cy={160} r={106} fill="none" stroke={C.gold} strokeOpacity={0.28} />
          <Circle cx={160} cy={160} r={53} fill="none" stroke={C.gold} strokeOpacity={0.28} />
          <Circle cx={160} cy={160} r={6} fill={C.ivory} />
        </Svg>
        {on && <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ rotate: rot }] }]}><View style={{ position: 'absolute', left: SIZE / 2 - 1, top: 0, width: 2, height: SIZE / 2, backgroundColor: C.goldLight }} /></Animated.View>}
        {on && members.map((m) => marker(m, 'm'))}
        {on && spots.map((p) => marker(p, 'p'))}
      </View>
      <View style={{ minHeight: 140 }}>
        {!on && <Text style={s.p}>Radar is off. Nobody sees you.</Text>}
        {on && !sel && (<><Text style={s.big}>Three nearby. Pray Asr together?</Text><View style={{ marginTop: 10, alignSelf: 'flex-start' }}><Btn kind="sec" onPress={() => setPinned(!pinned)}>{pinned ? 'Remove my pin' : 'Pin where I pray'}</Btn></View></>)}
        {on && mem && !sent && (<><Text style={s.big}>{mem.name}</Text><Text style={s.p}>{mem.school}. {mem.langs}. Vouched by {mem.v}.</Text><View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}><Btn onPress={() => { const id = sel; setSent(true); setTimeout(() => setStage((st) => st || 'chat-' + id), 2600); }} style={{ flex: 1 }}>Request to pray</Btn><Btn kind="sec" onPress={() => setSel(null)}>Not now</Btn></View></>)}
        {on && mem && sent && (<><Text style={s.big}>Request sent to {mem.name}</Text><Text style={s.p}>A private chat opens if they accept.</Text></>)}
        {on && spot && (<><Text style={s.big}>{spot.name}</Text><Text style={s.p}>{spot.note}</Text></>)}
      </View>
      {sos && (
        <View style={s.scrim}><View style={s.sheet}>
          <Text style={[s.big, { color: '#F0A397' }]}>Emergency</Text>
          <Text style={s.p}>If you are in danger, call 911 first.</Text>
          <Btn kind="dng" onPress={() => Linking.openURL('tel:911')} style={{ marginTop: 12 }}>Call 911</Btn>
          <Pressable onPressIn={() => { hold.current = setTimeout(() => { setSos(false); setOn(false); }, 2000); }} onPressOut={() => clearTimeout(hold.current)} style={[s.holdBtn]}>
            <Text style={{ color: '#FFF3EE', fontWeight: '600', fontSize: 16 }}>Hold to alert my contacts</Text>
          </Pressable>
          <Btn kind="sec" onPress={() => setSos(false)} style={{ marginTop: 12 }}>Cancel</Btn>
        </View></View>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  h1: { color: C.ivory, fontSize: 26, fontWeight: '700', fontFamily: F.serif, flex: 1 },
  sos: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: '#A04A40', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  asr: { color: C.goldLight, fontSize: 44, fontFamily: F.serif, marginTop: 6 }, ar: { color: C.muted, fontSize: 26 },
  blip: { position: 'absolute', width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.gold },
  big: { color: C.ivory, fontSize: 25, fontFamily: F.serif }, p: { color: C.muted, fontSize: 15, marginTop: 4 },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,12,9,.8)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.surface2, padding: 22, borderTopLeftRadius: 26, borderTopRightRadius: 26 },
  holdBtn: { height: 56, borderRadius: 28, borderWidth: 1, borderColor: C.danger, alignItems: 'center', justifyContent: 'center', marginTop: 12 }
});
