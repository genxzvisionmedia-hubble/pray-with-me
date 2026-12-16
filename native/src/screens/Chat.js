import React, { useRef, useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable } from 'react-native';
import { C, F } from '../theme';
import { Btn, Chip } from '../ui';

// Private chat that opens after a request is accepted. Closes after prayer.
export default function Chat({ member, onFinish, onReport }) {
  const [msgs, setMsgs] = useState([
    { k: 'sys', t: `${member.name} accepted. This chat closes after Asr.` },
    { k: 'them', t: 'Salaam! Almost there. Here is my spot.' },
    { k: 'loc', t: `${member.name}'s exact spot`, sub: member.spot }
  ]);
  const [text, setText] = useState('');
  const ref = useRef(null);
  const push = (m) => { setMsgs((x) => [...x, m]); setTimeout(() => ref.current && ref.current.scrollToEnd({ animated: true }), 50); };
  const send = () => { if (text.trim()) { push({ k: 'me', t: text.trim() }); setText(''); } };
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: C.ivory, fontSize: 26, fontFamily: F.serif }}>{member.name}</Text>
          <Text style={{ color: C.muted, fontSize: 13 }}>Praying Asr together. Closes after prayer.</Text>
        </View>
        <Chip onPress={onReport}>Report</Chip>
      </View>
      <ScrollView ref={ref} style={{ flex: 1, marginVertical: 10 }} contentContainerStyle={{ gap: 10 }}>
        {msgs.map((m, i) => m.k === 'sys' ? (
          <Text key={i} style={{ color: C.muted, textAlign: 'center', fontSize: 13 }}>{m.t}</Text>
        ) : m.k === 'loc' ? (
          <View key={i} style={{ alignSelf: m.mine ? 'flex-end' : 'flex-start', width: 250, padding: 12, borderRadius: 16, borderWidth: 1, borderColor: '#8A6F2E', backgroundColor: C.surface }}>
            <Text style={{ color: C.gold, fontSize: 12, letterSpacing: 1 }}>{m.t.toUpperCase()}</Text>
            <Text style={{ color: C.ivory, fontSize: 15 }}>{m.sub}</Text>
          </View>
        ) : (
          <View key={i} style={{ alignSelf: m.k === 'me' ? 'flex-end' : 'flex-start', maxWidth: '78%', padding: 12, borderRadius: 18, backgroundColor: m.k === 'me' ? C.green : C.surface }}>
            <Text style={{ color: C.ivory, fontSize: 15 }}>{m.t}</Text>
          </View>
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginBottom: 8 }}>
        <Chip onPress={() => push({ k: 'me', t: 'I am here' })}>I am here</Chip>
        <Chip onPress={() => push({ k: 'me', t: 'Running late, 5 minutes' })}>Running late</Chip>
        <Chip onPress={() => push({ k: 'me', t: 'Which way are you?' })}>Which way?</Chip>
        <Chip onPress={() => push({ k: 'loc', t: 'My exact spot', sub: `Shared with ${member.name} only`, mine: true })}>Share my exact spot</Chip>
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput value={text} onChangeText={setText} onSubmitEditing={send} placeholder="Message" placeholderTextColor="#7F9588"
          style={{ flex: 1, height: 48, borderRadius: 24, borderWidth: 1, borderColor: '#2E5A47', paddingHorizontal: 16, color: C.ivory, backgroundColor: C.surface2 }} />
        <Btn onPress={send} style={{ paddingHorizontal: 18 }}>Send</Btn>
      </View>
      <Btn kind="sec" onPress={onFinish} style={{ marginTop: 10, height: 44 }}>We finished praying</Btn>
    </View>
  );
}

const reasons = ['I felt unsafe', 'They were not who they said', 'They were rude or inappropriate', 'Something else'];

// Private rating after prayer. No public scores.
export function Rate({ member, startReport, onDone }) {
  const [step, setStep] = useState(startReport ? 'report' : 'ask');
  const [reason, setReason] = useState(-1);
  const [block, setBlock] = useState(false);
  return (
    <View style={{ flex: 1, padding: 20, gap: 12 }}>
      {step === 'ask' && (<>
        <Text style={{ color: C.goldLight, fontSize: 34, fontFamily: F.serif }}>Taqabbal Allah</Text>
        <Text style={{ color: C.ivory, fontSize: 16 }}>How was praying with {member.name}? This is private. There are no public scores.</Text>
        <Btn onPress={() => setStep('thanks')}>Thumbs up</Btn>
        <Btn kind="sec" onPress={() => setStep('report')}>Report a problem</Btn>
        <Pressable onPress={onDone}><Text style={{ color: C.muted, textAlign: 'center', padding: 12 }}>Skip</Text></Pressable>
      </>)}
      {step === 'report' && (<>
        <Text style={{ color: C.ivory, fontSize: 30, fontFamily: F.serif }}>What happened?</Text>
        {reasons.map((r, i) => <Chip key={r} on={reason === i} onPress={() => setReason(i)}>{r}</Chip>)}
        <Chip on={block} onPress={() => setBlock(!block)}>{`Also block ${member.name}`}</Chip>
        <Btn onPress={() => setStep('sent')}>Send report</Btn>
        <Btn kind="sec" onPress={onDone}>Cancel</Btn>
      </>)}
      {(step === 'thanks' || step === 'sent') && (<>
        <Text style={{ color: C.goldLight, fontSize: 32, fontFamily: F.serif }}>{step === 'sent' ? 'Report sent' : 'Jazak Allahu khayran'}</Text>
        <Text style={{ color: C.muted, fontSize: 16 }}>{step === 'sent' ? 'We will review it. Only our team sees it.' : 'Your thumbs up is private.'}</Text>
        <Btn onPress={onDone}>Back to radar</Btn>
      </>)}
    </View>
  );
}
