import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { C, F } from '../theme';
import { Btn, Chip } from '../ui';
const pool = ['Yasmin', 'Hamza', 'Zaid'];
const label = { color: C.muted, marginTop: 22, marginBottom: 6, letterSpacing: 1, fontSize: 13 };
export default function Me() {
  const [vis, setVis] = useState(0);
  const [contacts, setContacts] = useState(['Amina', 'Omar']);
  const [mySpots, setMySpots] = useState([]);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [vouch, setVouch] = useState(false);
  const input = { height: 48, borderRadius: 24, borderWidth: 1, borderColor: '#2E5A47', paddingHorizontal: 16, color: C.ivory, backgroundColor: C.surface2, marginBottom: 8 };
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Text style={{ color: C.ivory, fontSize: 32, fontFamily: F.serif }}>Daniel</Text>
      <Text style={{ color: C.muted }}>Hanafi. English.</Text>
      <Text style={{ color: C.goldLight }}>{vouch ? 'Waiting for 2 vouches' : 'Not vouched yet'}</Text>
      <View style={{ marginTop: 10, alignSelf: 'flex-start' }}><Btn kind="sec" onPress={() => setVouch(true)} style={{ height: 44 }}>{vouch ? 'Link ready to share' : 'Ask someone to vouch for me'}</Btn></View>

      <Text style={label}>WHO CAN SEE ME</Text>
      <View style={{ flexDirection: 'row' }}>{['Everyone', 'Brothers', 'Sisters'].map((t, i) => <Chip key={t} on={vis === i} onPress={() => setVis(i)}>{t}</Chip>)}</View>

      <Text style={label}>TRUSTED CONTACTS</Text>
      <Text style={{ color: C.muted, marginBottom: 6 }}>They get your live location if you use the emergency button.</Text>
      {contacts.map((c, i) => (
        <View key={c} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: 1, borderColor: '#1B3326' }}>
          <Text style={{ flex: 1, color: C.ivory, fontSize: 17 }}>{c}</Text>
          <Chip onPress={() => setContacts(contacts.filter((_, j) => j !== i))}>Remove</Chip>
        </View>
      ))}
      {contacts.length === 0 && <Text style={{ color: '#F0A397' }}>No contacts. The emergency button can only call 911.</Text>}
      <View style={{ marginTop: 8, flexDirection: 'row' }}><Chip onPress={() => contacts.length < 5 && setContacts([...contacts, pool[contacts.length % pool.length]])}>Add a contact</Chip></View>

      <Text style={label}>PRAYER SPOTS I ADDED</Text>
      {mySpots.map((p, i) => <View key={i} style={{ paddingVertical: 8, borderTopWidth: 1, borderColor: '#1B3326' }}><Text style={{ color: C.ivory, fontSize: 17 }}>{p.name}</Text><Text style={{ color: C.muted }}>{p.note}</Text></View>)}
      {adding ? (
        <View style={{ marginTop: 8 }}>
          <TextInput value={name} onChangeText={setName} placeholder="Place name" placeholderTextColor="#7F9588" style={input} />
          <TextInput value={note} onChangeText={setNote} placeholder="Quiet, clean, safe? A short note" placeholderTextColor="#7F9588" style={input} />
          <Text style={{ color: C.muted, marginBottom: 8 }}>TODO: photo (expo-image-picker). New spots wait for review.</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn onPress={() => { if (name.trim()) { setMySpots([...mySpots, { name: name.trim(), note: note.trim() || 'Waiting for review' }]); setName(''); setNote(''); setAdding(false); } }} style={{ flex: 1 }}>Add to the map</Btn>
            <Btn kind="sec" onPress={() => setAdding(false)}>Cancel</Btn>
          </View>
        </View>
      ) : <View style={{ marginTop: 8, flexDirection: 'row' }}><Chip onPress={() => setAdding(true)}>Add a prayer spot</Chip></View>}
    </ScrollView>
  );
}
