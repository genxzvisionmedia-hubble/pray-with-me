// End-to-end check of the live API: two users, radar, request, chat, feedback, SOS.
import { spawn } from 'child_process';
const PORT = 3999, base = `http://localhost:${PORT}`;
const p = spawn('node', ['server.js'], { env: { ...process.env, PORT, DATA_DIR: '/tmp/pwm-test-' + Date.now() }, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const call = async (m, u, b, t) => { const r = await fetch(base + u, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); return r.json(); };
const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) process.exitCode = 1; };
async function signup(phone, name, gender) {
  const s = await call('POST', '/api/auth/start', { phone }); const v = await call('POST', '/api/auth/verify', { phone, code: s.devCode });
  await call('POST', '/api/me', { name, gender, school: 'Hanafi' }, v.token); return v.token;
}
const a = await signup('+13105550001', 'Yusuf', 'brother'), b = await signup('+13105550002', 'Bilal', 'brother');
const bad = await call('POST', '/api/auth/verify', { phone: '+13105550003', code: '000000' }); ok(!!bad.error, 'wrong code rejected');
await call('POST', '/api/presence', { lat: 34.0522, lng: -118.2437 }, a);
await call('POST', '/api/presence', { lat: 34.0560, lng: -118.2437, pin: { lat: 34.0561, lng: -118.2440 } }, b);
let r = await call('GET', '/api/radar', null, a);
ok(r.members.length === 1 && r.members[0].name === 'Bilal', 'radar shows the nearby member');
ok(r.members[0].lat === undefined && Math.abs(r.members[0].dy - 423) < 200, 'location is blurred, no exact coordinates sent');
const far = await signup('+13105550009', 'Far', 'brother'); await call('POST', '/api/presence', { lat: 34.2, lng: -118.2 }, far);
r = await call('GET', '/api/radar', null, a); ok(r.members.length === 1, 'someone far away is not shown');
const q = await call('POST', '/api/requests', { to: r.members[0].id }, a);
r = await call('GET', '/api/radar', null, b); ok(r.incoming.length === 1, 'request reaches the other person');
let d = await call('GET', '/api/requests/' + q.id, null, a); ok(!d.spot, 'exact spot hidden before accepting');
await call('POST', `/api/requests/${q.id}/accept`, {}, b);
d = await call('GET', '/api/requests/' + q.id, null, a); ok(d.spot && d.spot.lat === 34.0561, 'exact pin revealed after accepting');
await call('POST', `/api/requests/${q.id}/messages`, { text: 'I am here' }, a); await call('POST', `/api/requests/${q.id}/messages`, { loc: true }, a);
d = await call('GET', '/api/requests/' + q.id, null, b); ok(d.messages.length === 3 && d.messages[2].k === 'loc', 'chat and shared spot arrive');
await call('POST', `/api/requests/${q.id}/feedback`, { thumbs: false, reason: 'rude', block: true }, a);
r = await call('GET', '/api/radar', null, a); ok(r.members.length === 0, 'blocked person disappears from radar');
await call('POST', '/api/contacts', { name: 'Amina', phone: '+13105550100' }, a);
const s = await call('POST', '/api/sos', { lat: 34.05, lng: -118.24 }, a); ok(s.contacts === 1, 'emergency alert processed');
r = await call('GET', '/api/radar', null, a); ok(r.on === false, 'emergency hides you from the radar');
const un = await call('GET', '/api/me'); ok(!!un.error, 'API needs sign-in');
p.kill();
