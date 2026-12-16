import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { C, F } from '../theme';
import { Btn, Chip } from '../ui';
// Sign-up: phone and text code (Apple and Google buttons are placeholders until the backend exists).
export default function Auth({ onDone }) {
  const [step, setStep] = useState(0);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [school, setSchool] = useState(0);
  const [lang, setLang] = useState(0);
  const input = { height: 52, borderRadius: 26, borderWidth: 1, borderColor: '#2E5A47', paddingHorizontal: 18, color: C.ivory, backgroundColor: C.surface2, fontSize: 18, marginVertical: 10 };
  const h = { color: C.ivory, fontSize: 34, fontFamily: F.serif };
  const p = { color: C.muted, fontSize: 16, lineHeight: 23, marginTop: 6 };
  return (
    <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 70, gap: 8 }}>
      {step === 0 && (<>
        <Text style={{ color: C.goldLight, fontSize: 46, fontFamily: F.serif }}>Pray With Me</Text>
        <Text style={p}>Find someone nearby to pray with. Nobody sees your exact spot, and nobody connects without saying yes.</Text>
        <View style={{ marginTop: 20 }}><Btn onPress={() => setStep(1)}>Get started</Btn></View>
      </>)}
      {step === 1 && (<>
        <Text style={h}>Safe by design</Text>
        <Text style={p}>Dots on the radar are blurred. You approve every request. You can report or block anyone, and the SOS button is always one tap away.</Text>
        <Chip on={agreed} onPress={() => setAgreed(!agreed)}>I will use Pray With Me with respect, and only to pray together.</Chip>
        <Btn onPress={() => agreed && setStep(2)} style={{ opacity: agreed ? 1 : 0.4 }}>Continue</Btn>
      </>)}
      {step === 2 && (<>
        <Text style={h}>Create your account</Text>
        <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+1 (555) 123-4567" placeholderTextColor="#7F9588" style={input} />
        <Btn onPress={() => phone.trim() && setStep(3)}>Send code</Btn>
        <Text style={{ color: C.muted, textAlign: 'center', marginVertical: 8 }}>or</Text>
        <Btn kind="sec" onPress={() => setStep(4)}>Continue with Apple (TODO)</Btn>
        <Btn kind="sec" onPress={() => setStep(4)}>Continue with Google (TODO)</Btn>
      </>)}
      {step === 3 && (<>
        <Text style={h}>Enter the code</Text>
        <Text style={p}>We sent a 6-digit code to {phone}.</Text>
        <TextInput value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} placeholder="6 digits" placeholderTextColor="#7F9588" style={[input, { letterSpacing: 6, fontSize: 22 }]} />
        <Btn onPress={() => code.length === 6 && setStep(4)}>Verify</Btn>
      </>)}
      {step === 4 && (<>
        <Text style={h}>About you</Text>
        <TextInput placeholder="Your first name" placeholderTextColor="#7F9588" style={input} />
        <Text style={p}>School of thought</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{["Hanafi", "Shafi'i", 'Maliki', 'Hanbali'].map((t, i) => <Chip key={t} on={school === i} onPress={() => setSchool(i)}>{t}</Chip>)}</View>
        <Text style={p}>Language</Text>
        <View style={{ flexDirection: 'row' }}>{['English', 'العربية', 'Español'].map((t, i) => <Chip key={t} on={lang === i} onPress={() => setLang(i)}>{t}</Chip>)}</View>
        <View style={{ marginTop: 16 }}><Btn onPress={() => setStep(5)}>Continue</Btn></View>
      </>)}
      {step === 5 && (<>
        <Text style={h}>Almost there</Text>
        <Text style={p}>To keep everyone safe, two members, or your local mosque, vouch for you before you appear on the radar. You can look around first.</Text>
        <Btn onPress={onDone}>Look around first</Btn>
      </>)}
    </ScrollView>
  );
}
