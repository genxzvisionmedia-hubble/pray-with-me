// Pray With Me: web app + live API. Zero dependencies (Node 18+).
// Storage: a JSON file (DATA_DIR/db.json). Good for a first test group. Move to Postgres/Supabase before real scale
// (see schema.sql). On Render's free tier the disk resets on redeploy, so data is not permanent there.
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUB = path.join(ROOT, 'public');
const DATA = process.env.DATA_DIR || path.join(ROOT, 'data');
const FILE = path.join(DATA, 'db.json');
const HALF_MILE = 805;
const REQUIRE_VOUCH = process.env.REQUIRE_VOUCH === '1';
const TWILIO = process.env.TWILIO_SID && process.env.TWILIO_TOKEN && process.env.TWILIO_FROM;

fs.mkdirSync(DATA, { recursive: true });
let db = { users: {}, sessions: {}, codes: {}, presence: {}, requests: {}, messages: {}, feedback: [], blocks: [], spots: {}, contacts: {}, sos: [], vouches: [], friends: {}, frReq: [] };
try { db = Object.assign(db, JSON.parse(fs.readFileSync(FILE, 'utf8'))); } catch (e) {}
let timer = null;
const save = () => { clearTimeout(timer); timer = setTimeout(() => fs.writeFile(FILE, JSON.stringify(db), () => {}), 300); };
const id = () => crypto.randomBytes(8).toString('hex');

const dist = (a, b) => { const R = 6371000, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dg = (b.lng - a.lng) * r; const x = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
const offset = (from, to) => ({ dx: (to.lng - from.lng) * 111320 * Math.cos(from.lat * Math.PI / 180), dy: (to.lat - from.lat) * 110540 });
const hash = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
// Blur: snap to a ~150 m grid plus stable jitter. Others only ever see this.
const blur = (p, seed) => { const g = 0.00135, h = hash(seed + new Date().toISOString().slice(0, 10)); const j1 = ((h % 1000) / 1000 - 0.5) * g, j2 = (((h >> 10) % 1000) / 1000 - 0.5) * g; return { lat: Math.round(p.lat / g) * g + j1, lng: Math.round(p.lng / g) * g + j2 }; };

async function sms(to, body) {
  if (!TWILIO) { console.log('[sms not connected]', to, body); return false; }
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_SID}/Messages.json`, {
    method: 'POST', headers: { Authorization: 'Basic ' + Buffer.from(process.env.TWILIO_SID + ':' + process.env.TWILIO_TOKEN).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ To: to, From: process.env.TWILIO_FROM, Body: body })
  }).catch(() => null);
  return !!(r && r.ok);
}

const pub = (u) => ({ id: u.id, name: u.name, school: u.school, lang: u.lang, gender: u.gender, audience: u.audience, vouches: vouchCount(u.id), vouched: isVouched(u) });
const vouchCount = (uid) => db.vouches.filter((v) => v.to === uid).length;
const isVouched = (u) => !REQUIRE_VOUCH || vouchCount(u.id) >= 2;
const blocked = (a, b) => db.blocks.some((x) => (x.by === a && x.who === b) || (x.by === b && x.who === a));
const closed = (r) => r.status === 'closed' || (r.closesAt && Date.now() > r.closesAt);

const routes = {};
const route = (m, p, fn) => { routes[m + ' ' + p] = fn; };

route('POST', '/api/auth/start', async (c) => {
  const phone = String(c.body.phone || '').replace(/[^\d+]/g, '');
  if (phone.length < 8) return [400, { error: 'Enter a full phone number' }];
  const code = String(Math.floor(100000 + Math.random() * 900000));
  db.codes[phone] = { code, exp: Date.now() + 10 * 60000, tries: 0 };
  save();
  const sent = await sms(phone, `Pray With Me code: ${code}`);
  // Until a text service is connected, show the code on screen so the app can be tested. Never do this in production.
  return [200, sent ? { sent: true } : { sent: false, devCode: code }];
});
route('POST', '/api/auth/verify', (c) => {
  const phone = String(c.body.phone || '').replace(/[^\d+]/g, '');
  const k = db.codes[phone];
  if (!k || Date.now() > k.exp || ++k.tries > 5 || k.code !== String(c.body.code)) return [400, { error: 'That code did not work' }];
  delete db.codes[phone];
  let u = Object.values(db.users).find((x) => x.phone === phone);
  const isNew = !u;
  if (!u) { u = { id: id(), phone, name: '', school: 'Hanafi', lang: 'en', gender: '', audience: 'everyone', created: Date.now() }; db.users[u.id] = u; }
  const token = crypto.randomBytes(24).toString('hex');
  db.sessions[token] = u.id; save();
  return [200, { token, user: pub(u), isNew }];
});
route('GET', '/api/me', (c) => [200, { user: pub(c.user), contacts: db.contacts[c.user.id] || [], spots: Object.values(db.spots).filter((s) => s.by === c.user.id) }]);
route('POST', '/api/me', (c) => {
  const u = c.user, b = c.body;
  if (typeof b.name === 'string') u.name = b.name.trim().slice(0, 30);
  if (['Hanafi', "Shafi'i", 'Maliki', 'Hanbali'].includes(b.school)) u.school = b.school;
  if (['en', 'ar', 'es'].includes(b.lang)) u.lang = b.lang;
  if (['brother', 'sister'].includes(b.gender)) u.gender = b.gender;
  if (['everyone', 'brothers', 'sisters'].includes(b.audience)) u.audience = b.audience;
  save(); return [200, { user: pub(u) }];
});
route('POST', '/api/vouch', (c) => {
  const to = db.users[c.body.for];
  if (!to || to.id === c.user.id) return [400, { error: 'Cannot vouch for that person' }];
  if (!db.vouches.some((v) => v.from === c.user.id && v.to === to.id)) db.vouches.push({ from: c.user.id, to: to.id });
  save(); return [200, { vouches: vouchCount(to.id) }];
});

route('POST', '/api/presence', (c) => {
  const b = c.body;
  if (b.on === false) { delete db.presence[c.user.id]; save(); return [200, {}]; }
  const p = db.presence[c.user.id] || {};
  if (typeof b.lat === 'number' && typeof b.lng === 'number') { p.lat = b.lat; p.lng = b.lng; }
  if ('pin' in b) p.pin = b.pin && typeof b.pin.lat === 'number' ? { lat: b.pin.lat, lng: b.pin.lng, exp: Date.now() + 3 * 3600000 } : null;
  p.t = Date.now(); db.presence[c.user.id] = p; save(); return [200, {}];
});

route('GET', '/api/radar', (c) => {
  const me = db.presence[c.user.id];
  const out = { on: !!me, members: [], spots: [], incoming: [], active: null };
  if (me && me.lat != null) {
    for (const [uid, p] of Object.entries(db.presence)) {
      const u = db.users[uid];
      if (uid === c.user.id || !u || Date.now() - p.t > 90000 || p.lat == null || !u.name || !isVouched(u) || blocked(uid, c.user.id)) continue;
      if (u.audience === 'brothers' && c.user.gender !== 'brother') continue;
      if (u.audience === 'sisters' && c.user.gender !== 'sister') continue;
      if (c.user.audience === 'brothers' && u.gender !== 'brother') continue;
      if (c.user.audience === 'sisters' && u.gender !== 'sister') continue;
      const b = blur(p, uid);
      if (dist(me, b) > HALF_MILE) continue;
      const m = Object.assign(pub(u), offset(me, b), { mi: (dist(me, b) / 1609).toFixed(1), friend: (db.friends[c.user.id] || []).includes(uid) });
      if (p.pin && p.pin.exp > Date.now()) { const bp = blur(p.pin, uid + 'pin'); m.pin = offset(me, bp); }
      out.members.push(m);
    }
    for (const s of Object.values(db.spots)) {
      if (!s.approved && s.by !== c.user.id) continue;
      if (dist(me, s) <= HALF_MILE) out.spots.push({ id: s.id, name: s.name, note: s.note, kind: s.kind, mi: (dist(me, s) / 1609).toFixed(1), ...offset(me, s) });
    }
  }
  for (const r of Object.values(db.requests)) {
    if (closed(r)) continue;
    if (r.to === c.user.id && r.status === 'pending') out.incoming.push({ id: r.id, from: pub(db.users[r.from]) });
    if ((r.from === c.user.id || r.to === c.user.id) && ['pending', 'accepted'].includes(r.status) && (r.from === c.user.id || r.status === 'accepted'))
      out.active = { id: r.id, status: r.status, other: pub(db.users[r.from === c.user.id ? r.to : r.from]), mine: r.from === c.user.id };
  }
  return [200, out];
});

route('POST', '/api/requests', (c) => {
  const to = db.users[c.body.to];
  if (!to || blocked(to.id, c.user.id)) return [400, { error: 'Not available' }];
  const open = Object.values(db.requests).find((r) => !closed(r) && ['pending', 'accepted'].includes(r.status) && (r.from === c.user.id || r.to === c.user.id));
  if (open) return [400, { error: 'You already have an open request' }];
  const r = { id: id(), from: c.user.id, to: to.id, status: 'pending', created: Date.now() };
  db.requests[r.id] = r; db.messages[r.id] = []; save(); return [200, { id: r.id }];
});
const reqFor = (c) => { const r = db.requests[c.params.id]; return r && (r.from === c.user.id || r.to === c.user.id) ? r : null; };
route('POST', '/api/requests/:id/accept', (c) => {
  const r = reqFor(c); if (!r || r.to !== c.user.id || r.status !== 'pending') return [400, { error: 'No request' }];
  r.status = 'accepted'; r.closesAt = Date.now() + 90 * 60000;
  db.messages[r.id].push({ k: 'sys', t: `${c.user.name} accepted. This chat closes after prayer.`, at: Date.now() }); save(); return [200, {}];
});
route('POST', '/api/requests/:id/decline', (c) => { const r = reqFor(c); if (!r) return [400, {}]; r.status = 'closed'; save(); return [200, {}]; });
route('GET', '/api/requests/:id', (c) => {
  const r = reqFor(c); if (!r) return [404, {}];
  const otherId = r.from === c.user.id ? r.to : r.from, other = db.users[otherId];
  const o = { status: closed(r) ? 'closed' : r.status, other: pub(other), messages: (db.messages[r.id] || []).map((m) => ({ ...m, mine: m.by === c.user.id })) };
  if (r.status === 'accepted') { const p = db.presence[otherId]; if (p) o.spot = { ...(p.pin && p.pin.exp > Date.now() ? p.pin : p) }; } // exact location, only after accepting
  return [200, o];
});
route('POST', '/api/requests/:id/messages', (c) => {
  const r = reqFor(c); if (!r || r.status !== 'accepted' || closed(r)) return [400, { error: 'Chat is closed' }];
  const m = { by: c.user.id, at: Date.now() };
  if (c.body.loc) { const p = db.presence[c.user.id]; if (!p) return [400, { error: 'Turn the radar on first' }]; Object.assign(m, { k: 'loc', t: 'Exact spot', lat: p.lat, lng: p.lng }); }
  else Object.assign(m, { k: 'text', t: String(c.body.text || '').slice(0, 500) });
  if (!m.t) return [400, {}];
  db.messages[r.id].push(m); save(); return [200, {}];
});
route('POST', '/api/requests/:id/feedback', (c) => {
  const r = reqFor(c); if (!r) return [400, {}];
  const who = r.from === c.user.id ? r.to : r.from;
  db.feedback.push({ req: r.id, by: c.user.id, who, thumbs: !!c.body.thumbs, reason: c.body.reason || '', at: Date.now() });
  if (c.body.block) db.blocks.push({ by: c.user.id, who });
  r.status = 'closed'; save(); return [200, {}];
});

route('POST', '/api/sos', async (c) => {
  delete db.presence[c.user.id];
  for (const r of Object.values(db.requests)) if ((r.from === c.user.id || r.to === c.user.id) && !closed(r)) r.status = 'closed';
  const loc = typeof c.body.lat === 'number' ? `https://maps.google.com/?q=${c.body.lat},${c.body.lng}` : 'location unavailable';
  db.sos.push({ by: c.user.id, at: Date.now(), lat: c.body.lat, lng: c.body.lng }); save();
  let sent = 0;
  for (const k of db.contacts[c.user.id] || []) if (await sms(k.phone, `${c.user.name || 'Your contact'} pressed the emergency button in Pray With Me. Location: ${loc}`)) sent++;
  return [200, { notified: sent, contacts: (db.contacts[c.user.id] || []).length }];
});
route('POST', '/api/contacts', (c) => {
  const list = db.contacts[c.user.id] || [];
  const phone = String(c.body.phone || '').replace(/[^\d+]/g, ''), name = String(c.body.name || '').trim().slice(0, 30);
  if (!name || phone.length < 8 || list.length >= 5) return [400, { error: 'Enter a name and full phone number (5 max)' }];
  list.push({ id: id(), name, phone }); db.contacts[c.user.id] = list; save(); return [200, { contacts: list }];
});
route('DELETE', '/api/contacts/:id', (c) => { db.contacts[c.user.id] = (db.contacts[c.user.id] || []).filter((k) => k.id !== c.params.id); save(); return [200, { contacts: db.contacts[c.user.id] }]; });

// ---- friends ----
const friendsOf = (uid) => (db.friends[uid] || []).map((x) => db.users[x]).filter((u) => u && !blocked(uid, u.id)).map((u) => ({ id: u.id, name: u.name, gender: u.gender }));
const addFriend = (a, b) => { for (const [x, y] of [[a, b], [b, a]]) { const l = db.friends[x] || []; if (!l.includes(y)) l.push(y); db.friends[x] = l; } db.frReq = db.frReq.filter((r) => !((r.from === a && r.to === b) || (r.from === b && r.to === a))); };
route('GET', '/api/friends', (c) => [200, {
  friends: friendsOf(c.user.id),
  incoming: db.frReq.filter((r) => r.to === c.user.id && db.users[r.from] && !blocked(c.user.id, r.from)).map((r) => ({ id: r.from, name: db.users[r.from].name })),
  outgoing: db.frReq.filter((r) => r.from === c.user.id).map((r) => r.to),
}]);
route('POST', '/api/friends', (c) => {
  const to = String(c.body.to || ''), me = c.user.id;
  if (!db.users[to] || to === me || blocked(me, to)) return [400, { error: 'Cannot add this person' }];
  if ((db.friends[me] || []).includes(to)) return [200, { status: 'friends' }];
  if (db.frReq.some((r) => r.from === to && r.to === me)) { addFriend(me, to); save(); return [200, { status: 'friends' }]; }
  if (!db.frReq.some((r) => r.from === me && r.to === to)) db.frReq.push({ from: me, to, at: Date.now() });
  save(); return [200, { status: 'sent' }];
});
route('POST', '/api/friends/:id/accept', (c) => { if (!db.frReq.some((r) => r.from === c.params.id && r.to === c.user.id)) return [400, {}]; addFriend(c.user.id, c.params.id); save(); return [200, {}]; });
route('POST', '/api/friends/:id/decline', (c) => { db.frReq = db.frReq.filter((r) => !(r.from === c.params.id && r.to === c.user.id)); save(); return [200, {}]; });
route('DELETE', '/api/friends/:id', (c) => { const me = c.user.id, o = c.params.id; db.friends[me] = (db.friends[me] || []).filter((x) => x !== o); db.friends[o] = (db.friends[o] || []).filter((x) => x !== me); save(); return [200, {}]; });
route('POST', '/api/spots', (c) => {
  const b = c.body; if (!b.name || typeof b.lat !== 'number') return [400, { error: 'Name and location needed' }];
  const s = { id: id(), name: String(b.name).slice(0, 60), note: String(b.note || '').slice(0, 140), kind: 'spot', lat: b.lat, lng: b.lng, by: c.user.id, approved: process.env.AUTO_APPROVE_SPOTS === '1', at: Date.now() };
  db.spots[s.id] = s; save(); return [200, { spot: s }];
});

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/health') { res.end('ok'); return; }
  if (url.pathname.startsWith('/api/')) {
    let raw = ''; for await (const ch of req) { raw += ch; if (raw.length > 1e5) break; }
    let body = {}; try { body = raw ? JSON.parse(raw) : {}; } catch (e) {}
    let handler = null, params = {};
    for (const [k, fn] of Object.entries(routes)) {
      const [m, p] = k.split(' '); if (m !== req.method) continue;
      const a = p.split('/'), b = url.pathname.split('/'); if (a.length !== b.length) continue;
      const pr = {}; if (a.every((s, i) => (s.startsWith(':') ? (pr[s.slice(1)] = b[i], true) : s === b[i]))) { handler = fn; params = pr; break; }
    }
    if (!handler) { res.writeHead(404); res.end('{}'); return; }
    const c = { body, params };
    if (!url.pathname.startsWith('/api/auth/')) {
      const t = (req.headers.authorization || '').replace('Bearer ', ''); c.user = db.users[db.sessions[t]];
      if (!c.user) { res.writeHead(401, { 'Content-Type': 'application/json' }); res.end('{"error":"Sign in again"}'); return; }
    }
    try { const [st, out] = await handler(c); res.writeHead(st, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(out)); }
    catch (e) { console.error(e); res.writeHead(500); res.end('{"error":"Something went wrong"}'); }
    return;
  }
  let f = path.join(PUB, url.pathname === '/' ? 'index.html' : url.pathname);
  if (!f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(PUB, 'index.html');
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'text/plain' }); fs.createReadStream(f).pipe(res);
});
server.listen(process.env.PORT || 3000, () => console.log('Pray With Me running. Text service:', TWILIO ? 'connected' : 'NOT connected (codes show on screen)'));
