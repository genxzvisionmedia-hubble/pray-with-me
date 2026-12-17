// Pray With Me web app. Talks to the live API in server.js.
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = (() => { try { return window.localStorage; } catch (e) { return { getItem() {}, setItem() {}, removeItem() {} }; } })();
let S = { friends: [], frIn: [], frSent: [], friendIds: [], token: L.getItem('pwm_token'), user: null, auth: 0, phone: '', dev: '', err: '', tab: 0, on: false, loc: null, radar: { members: [], spots: [], incoming: [], active: null }, sel: null, pinned: false, sos: '', chat: null, rate: '', contacts: [], mySpots: [], alarms: ['Adhan', 'Alert', 'Alert', 'Adhan', 'Alert'], done: [0, 0, 0, 0, 0], qTr: true, qLang: 'en', surah: 1, verses: null, qNote: '', qVerse: null, pMode: 'tafsir', playing: false, playV: 1, seg: 'ask', asked: null, radios: null, radioLang: 'eng', radioNow: null, adding: false, drag: null, vouchLink: '', surahs: null };
const set = (o) => { Object.assign(S, o); render(); };

async function api(method, url, body) {
  try {
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json', ...(S.token ? { Authorization: 'Bearer ' + S.token } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && S.token) { L.removeItem('pwm_token'); S.token = null; S.user = null; render(); }
    return j;
  } catch (e) { return { error: 'No connection' }; }
}
function where() {
  return new Promise((res) => { if (!navigator.geolocation) return res(null); navigator.geolocation.getCurrentPosition((p) => res({ lat: p.coords.latitude, lng: p.coords.longitude }), () => res(null), { enableHighAccuracy: true, timeout: 8000, maximumAge: 20000 }); });
}

// ---------- data ----------
const FATIHA = [
  ['بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'Bismillāhir-raḥmānir-raḥīm', 'In the name of Allah, the Entirely Merciful, the Especially Merciful.'],
  ['ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ', 'Al-ḥamdu lillāhi rabbil-ʿālamīn', '[All] praise is [due] to Allah, Lord of the worlds -'],
  ['ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 'Ar-raḥmānir-raḥīm', 'The Entirely Merciful, the Especially Merciful,'],
  ['مَٰلِكِ يَوْمِ ٱلدِّينِ', 'Māliki yawmid-dīn', 'Sovereign of the Day of Recompense.'],
  ['إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', 'Iyyāka naʿbudu wa iyyāka nastaʿīn', 'It is You we worship and You we ask for help.'],
  ['ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ', 'Ihdinaṣ-ṣirāṭal-mustaqīm', 'Guide us to the straight path -'],
  ['صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ', 'Ṣirāṭal-ladhīna anʿamta ʿalayhim, ghayril-maghḍūbi ʿalayhim wa laḍ-ḍāllīn', 'The path of those upon whom You have bestowed favor, not of those who have earned [Your] anger or of those who are astray.']
];
const PRAYERS = [['Fajr', 'الفجر', '5:38 am'], ['Dhuhr', 'الظهر', '11:52 am'], ['Asr', 'العصر', '3:14 pm'], ['Maghrib', 'المغرب', '4:52 pm'], ['Isha', 'العشاء', '6:14 pm']];
const ICONS = [
  '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12L18.4 5.6"/>',
  '<path d="M20 14.2A8.5 8.5 0 1 1 9.8 4a6.8 6.8 0 0 0 10.2 10.2z"/>',
  '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>',
  '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"/>'];
const NAMES = ['Radar', 'Prayer', 'Quran', 'Learn', 'Me'];
const svg = (p, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}>${p}</svg>`;

// ---------- auth ----------
function authView() {
  const a = S.auth, e = S.err ? `<p style="color:#F0A397">${esc(S.err)}</p>` : '';
  const wrap = (x) => `<div class="scroll" style="flex:1;padding:70px 24px 24px;display:flex;flex-direction:column;gap:10px">${x}</div>`;
  if (a === 0) return wrap(`<div class="serif gold" style="font-size:48px;line-height:1.05">Pray With Me</div><p class="muted" style="font-size:17px">Find someone nearby to pray with. Nobody sees your exact spot, and nobody connects without saying yes.</p><button class="pri" data-a="auth" data-n="1" style="margin-top:16px">Get started</button>`);
  if (a === 1) return wrap(`<h2 class="h">Safe by design</h2><p class="muted">Dots on the radar are blurred. You approve every request. You can report or block anyone, and the SOS button is always one tap away.</p><button class="chip ${S.agreed ? 'on' : ''}" data-a="agree" style="height:auto;min-height:44px;padding:10px 16px;white-space:normal;text-align:left;border-radius:22px">I will use Pray With Me with respect, and only to pray together.</button><button class="pri" data-a="auth" data-n="2" style="${S.agreed ? '' : 'opacity:.4'}">Continue</button>`);
  if (a === 2) return wrap(`<h2 class="h">Create your account</h2><input id="phone" class="fld" type="tel" inputmode="tel" autocomplete="tel" placeholder="+1 555 123 4567" value="${esc(S.phone)}">${e}<button class="pri" data-a="sendcode">Send code</button>`);
  if (a === 3) return wrap(`<h2 class="h">Enter the code</h2><p class="muted">We sent a 6-digit code to ${esc(S.phone)}.</p>${S.dev ? `<p class="gold">Text messages are not connected yet. Your code is <b>${esc(S.dev)}</b>.</p>` : ''}<input id="code" class="fld" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 digits" style="letter-spacing:.3em;font-size:22px">${e}<button class="pri" data-a="verify">Verify</button>`);
  if (a === 4) return wrap(`<h2 class="h">About you</h2><input id="fname" class="fld" autocomplete="given-name" placeholder="Your first name" value="${esc(S.user && S.user.name)}"><div class="lbl">I am a</div><div class="row">${['brother', 'sister'].map((g) => `<button class="chip ${S.gender === g ? 'on' : ''}" data-a="gender" data-v="${g}">${g === 'brother' ? 'Brother' : 'Sister'}</button>`).join('')}</div><div class="lbl">School of thought</div><div class="row wrap">${['Hanafi', "Shafi'i", 'Maliki', 'Hanbali'].map((s) => `<button class="chip ${S.school === s ? 'on' : ''}" data-a="school" data-v="${s}">${s}</button>`).join('')}</div>${e}<button class="pri" data-a="saveprofile" style="margin-top:10px">Continue</button>`);
  return wrap(`<h2 class="h">Almost there</h2><p class="muted">To keep everyone safe, two members vouch for you before you appear on the radar (your community can turn this on). Share this link with two people you know.</p><div class="row"><input class="fld" readonly value="${esc(location.origin + '/?vouch=' + (S.user && S.user.id))}" aria-label="Vouch link"><button class="chip" data-a="copyvouch">Copy</button></div><button class="pri" data-a="enter" style="margin-top:10px">Open the app</button>`);
}

// ---------- real mosques (OpenStreetMap) ----------
async function loadMosques() {
  const p = S.loc || (await where()); if (!p) return;
  S.mLoading = true;
  try {
    const q = `[out:json][timeout:20];(node(around:5000,${p.lat},${p.lng})["amenity"="place_of_worship"]["religion"="muslim"];way(around:5000,${p.lat},${p.lng})["amenity"="place_of_worship"]["religion"="muslim"];);out center 40;`;
    const j = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q) }).then((r) => r.json());
    const list = j.elements.map((e) => { const la = e.lat || (e.center && e.center.lat), lo = e.lon || (e.center && e.center.lon); const dx = (lo - p.lng) * 111320 * Math.cos(p.lat * Math.PI / 180), dy = (la - p.lat) * 110540; return { id: 'o' + e.id, name: (e.tags && (e.tags.name || e.tags['name:en'])) || 'Mosque', note: 'Mosque (OpenStreetMap)', dx, dy, m: Math.hypot(dx, dy), lat: la, lng: lo }; }).sort((a, b) => a.m - b.m);
    S.mLoading = false; set({ osm: list, mNote: list.length ? '' : 'No mosques found within 3 miles on OpenStreetMap.' });
  } catch (e) { S.mLoading = false; set({ osm: [], mNote: 'Could not load mosques. Check your connection.' }); }
}
// ---------- radar ----------
function r0() { return S.radar; }
function radarView() {
  if (!S.osm && !S.mLoading) loadMosques();
  const allSpots = r0().spots.concat((S.osm || []).filter((m) => m.m < 805));
  const R = 170, SC = R / 805, r = S.radar, sel = S.sel;
  const pos = (m) => { let x = m.dx * SC, y = -m.dy * SC; const d = Math.hypot(x, y); if (d > R - 22) { x *= (R - 22) / d; y *= (R - 22) / d; } return `left:${((R + x) / 340) * 100}%;top:${((R + y) / 340) * 100}%`; };
  const blips = !S.on ? '' : r.members.map((m) => `<button class="blip ${m.friend ? 'fr' : ''} ${sel === 'm' + m.id ? 'on' : ''}" style="${pos(m)}" data-a="sel" data-v="m${m.id}" aria-label="${m.friend ? 'Friend' : 'Member'} nearby, ${m.mi} miles"><i class="r"></i><i class="d"></i></button>`
    + (m.pin ? `<button class="blip ${sel === 'm' + m.id ? 'on' : ''}" style="${pos(m.pin)}" data-a="sel" data-v="m${m.id}" aria-label="Pinned prayer spot"><svg viewBox="0 0 24 24" fill="#0E1F17" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 21s6-5.5 6-11a6 6 0 0 0-12 0c0 5.5 6 11 6 11z"/><circle cx="12" cy="10" r="2" fill="currentColor"/></svg></button>` : '')).join('')
    + allSpots.map((s) => `<button class="blip ${sel === 's' + s.id ? 'on' : ''}" style="${pos(s)}" data-a="sel" data-v="s${s.id}" aria-label="Prayer spot: ${esc(s.name)}"><svg viewBox="0 0 24 24" fill="#0E1F17" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="6.5" y="6.5" width="11" height="11" transform="rotate(45 12 12)"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/></svg></button>`).join('');
  const mem = r.members.find((m) => 'm' + m.id === sel), sp = allSpots.find((s) => 's' + s.id === sel);
  let panel;
  if (!S.on) panel = `<div class="serif" style="font-size:26px">Radar is off</div><p class="muted">Turn it on to see members within half a mile. Nobody sees you while it is off.</p>`;
  else if (r.incoming.length) { const q = r.incoming[0]; panel = `<div class="serif" style="font-size:26px">${esc(q.from.name)} wants to pray</div><p class="muted">${esc(q.from.school)}. Vouched by ${q.from.vouches}.</p><div class="row"><button class="pri" style="flex:1" data-a="accept" data-v="${q.id}">Accept</button><button class="sec" data-a="decline" data-v="${q.id}">Not now</button></div>`; }
  else if (r.active && r.active.mine && r.active.status === 'pending') panel = `<div class="serif" style="font-size:26px">Request sent to ${esc(r.active.other.name)}</div><p class="muted">They can accept or decline. A private chat opens if they accept.</p><button class="sec" data-a="decline" data-v="${r.active.id}" style="height:44px">Cancel request</button>`;
  else if (mem) panel = `<div class="row" style="gap:14px;margin-bottom:12px"><div class="av">${esc(mem.name[0])}</div><div><div class="serif" style="font-size:28px;line-height:1.1">${esc(mem.name)}${mem.friend ? ' <span class="gold" style="font-size:15px">Friend</span>' : ''}</div><div class="muted" style="font-size:14px">${esc(mem.school)}. Vouched by ${mem.vouches}. ${mem.mi} mi away.</div></div></div><div class="row"><button class="pri" style="flex:1" data-a="request" data-v="${mem.id}">Request to pray</button><button class="sec" data-a="sel" data-v="">Not now</button></div>`;
  else if (sp) panel = `<div class="lbl gold">Prayer spot, ${sp.mi} mi</div><div class="serif" style="font-size:26px">${esc(sp.name)}</div><p class="muted">${esc(sp.note)}</p><div class="row"><button class="sec" data-a="sel" data-v="">Close</button></div>`;
  else panel = `<div class="serif" style="font-size:25px;line-height:1.25">${r.members.length ? `${r.members.length} nearby. Pray together?` : 'Nobody nearby yet.'}</div><div class="row muted" style="gap:14px;margin:8px 0 10px;font-size:13px"><span>● Member</span><span>◇ Prayer spot</span></div><div class="row"><button class="chip" data-a="pin" style="height:44px;border-radius:22px">${S.pinned ? 'Remove my pin' : 'Pin where I pray'}</button><span class="muted" style="font-size:13px;flex:1">${S.pinned ? 'Others see a rough area only.' : 'Let others find you.'}</span></div>`;
  const active = r.active && r.active.status === 'accepted' ? `<button class="pri" data-a="openchat" style="margin:0 4px 10px">Open chat with ${esc(r.active.other.name)}</button>` : '';
  return `<div style="flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden">
    <section style="padding:6px 4px 0"><div class="row" style="align-items:baseline;gap:14px"><span class="serif gold" style="font-size:48px;line-height:1.1">Asr</span><span class="serif muted" dir="rtl" style="font-size:28px">العصر</span></div><div>In 12 minutes, at 3:14 pm</div><div class="muted" style="font-size:15px">Maghrib at 4:52 pm</div></section>
    <div class="radar" style="opacity:${S.on ? 1 : .45}"><svg viewBox="0 0 340 340" aria-hidden="true"><circle cx="170" cy="170" r="169" fill="#0E1F17" stroke="#D4A64A" stroke-opacity=".55"/><circle cx="170" cy="170" r="113" fill="none" stroke="#D4A64A" stroke-opacity=".28"/><circle cx="170" cy="170" r="56" fill="none" stroke="#D4A64A" stroke-opacity=".28"/><path d="M170 1V339M1 170H339" stroke="#D4A64A" stroke-opacity=".14"/><rect x="128" y="128" width="84" height="84" fill="none" stroke="#D4A64A" stroke-opacity=".4"/><rect x="128" y="128" width="84" height="84" fill="none" stroke="#D4A64A" stroke-opacity=".4" transform="rotate(45 170 170)"/><text x="176" y="19" font-size="12" fill="#9DB1A4">½ mi</text><text x="176" y="71" font-size="12" fill="#9DB1A4">⅓ mi</text><circle cx="170" cy="170" r="12" fill="none" stroke="#EFE8D5" stroke-opacity=".5"/><circle cx="170" cy="170" r="6" fill="#EFE8D5"/></svg>${S.on ? '<div class="sweep"></div>' : ''}${blips}</div>
    <div style="min-height:150px;padding:0 4px">${active}${panel}${S.err ? `<p style="color:#F0A397">${esc(S.err)}</p>` : ''}</div></div>`;
}

// ---------- chat / rating ----------
function chatView() {
  const c = S.chat; if (!c) return '';
  const m = (c.messages || []).map((x) => x.k === 'sys' ? `<div class="muted" style="align-self:center;font-size:13px;text-align:center">${esc(x.t)}</div>`
    : x.k === 'loc' ? `<div class="loc" style="align-self:${x.mine ? 'flex-end' : 'flex-start'}"><div class="lbl gold">${x.mine ? 'My exact spot' : esc(c.other.name) + "'s exact spot"}</div><a href="https://www.google.com/maps?q=${x.lat},${x.lng}" target="_blank" rel="noopener" style="color:#EFE8D5">Open in maps</a></div>`
    : `<div class="msg ${x.mine ? 'me' : 'them'}">${esc(x.t)}</div>`).join('');
  const spot = c.spot ? `<div class="loc" style="align-self:flex-start"><div class="lbl gold">${esc(c.other.name)}'s exact spot</div><a href="https://www.google.com/maps?q=${c.spot.lat},${c.spot.lng}" target="_blank" rel="noopener" style="color:#EFE8D5">Open in maps</a></div>` : '';
  return `<div style="flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;padding-top:10px">
    <div class="row"><div class="av">${esc(c.other.name[0])}</div><div style="flex:1"><div class="serif" style="font-size:26px;line-height:1.1">${esc(c.other.name)}</div><div class="muted" style="font-size:13px">Praying together. Closes after prayer.</div></div><button class="chip" data-a="addfriend" data-v="${c.other.id}">${S.friendIds.includes(c.other.id) ? 'Friends' : S.frSent.includes(c.other.id) ? 'Requested' : 'Add friend'}</button><button class="chip" data-a="report">Report</button></div>
    <div id="msgs" class="scroll col" style="flex:1;min-height:0;padding:6px 4px">${spot}${m}</div>
    <div class="row scroll" style="overflow-x:auto;flex:none"><button class="chip" data-a="quick" data-v="I am here">I am here</button><button class="chip" data-a="quick" data-v="Running late, 5 minutes">Running late</button><button class="chip" data-a="quick" data-v="Which way are you?">Which way?</button><button class="chip" data-a="shareloc" style="border-color:#8A6F2E;color:#EAC879">Share my exact spot</button></div>
    <div class="row"><input id="msg" class="fld" placeholder="Message" aria-label="Message"><button class="pri" data-a="send" style="padding:0 18px">Send</button></div>
    <button class="sec" data-a="finish" style="height:44px;font-size:15px">We finished praying</button></div>`;
}
const REASONS = ['I felt unsafe', 'They were not who they said', 'They were rude or inappropriate', 'Something else'];
function rateView() {
  const n = esc(S.chat ? S.chat.other.name : ''), s = S.rate;
  if (s === 'ask') return `<div class="col" style="padding:20px 4px"><div class="serif gold" style="font-size:36px">Taqabbal Allah</div><p>How was praying with ${n}? This is private. There are no public scores.</p><button class="pri" data-a="thumbs">Thumbs up</button><button class="sec" data-a="rate" data-v="report">Report a problem</button><button data-a="endrate" style="border:0;background:none;color:#9DB1A4;height:44px;font-size:15px">Skip</button></div>`;
  if (s === 'report') return `<div class="col" style="padding:20px 4px"><div class="serif" style="font-size:32px">What happened?</div>${REASONS.map((r, i) => `<button class="chip ${S.reason === r ? 'on' : ''}" data-a="reason" data-v="${r}" style="height:48px;border-radius:24px;text-align:left">${r}</button>`).join('')}<button class="chip ${S.block ? 'on' : ''}" data-a="block" style="height:48px;border-radius:24px;text-align:left">Also block ${n}</button><div class="row"><button class="pri" style="flex:1" data-a="sendreport">Send report</button><button class="sec" data-a="endrate">Cancel</button></div></div>`;
  return `<div class="col" style="padding:20px 4px"><div class="serif gold" style="font-size:34px">${s === 'sent' ? 'Report sent' : 'Jazak Allahu khayran'}</div><p class="muted">${s === 'sent' ? 'We will review it. Only our team sees it.' : 'Your thumbs up is private.'}</p><button class="pri" data-a="endrate">Back to radar</button></div>`;
}


// ---------- live prayer times and qibla ----------
function qiblaDeg(lat, lng) {
  const r = Math.PI / 180, kl = 39.8262 * r, ka = 21.4225 * r, la = lat * r, d = kl - lng * r;
  return (Math.atan2(Math.sin(d), Math.cos(la) * Math.tan(ka) - Math.sin(la) * Math.cos(d)) / r + 360) % 360;
}
const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
async function loadTimes() {
  S.tLoading = true;
  const p = await where();
  if (!p) { S.tLoading = false; return set({ tNote: 'Turn on location so we can work out your prayer times.' }); }
  try {
    const d = new Date(), url = `https://api.aladhan.com/v1/timings/${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}?latitude=${p.lat}&longitude=${p.lng}&method=2`;
    const j = await fetch(url).then((r) => r.json()), t = j.data.timings;
    fetch(`https://api.aladhan.com/v1/qibla/${p.lat}/${p.lng}`).then((r) => r.json()).then((q) => { if (q && q.data && typeof q.data.direction === 'number') set({ qibla: q.data.direction }); }).catch(() => {});
    fetch(`https://www.ngdc.noaa.gov/geomag-web/calculators/calculateDeclination?lat1=${p.lat}&lon1=${p.lng}&key=zNEw7&resultFormat=json`).then((r) => r.json()).then((q) => { const d = q && q.result && q.result[0] && q.result[0].declination; if (typeof d === 'number') { S.decl = d; set({ decl: d }); } }).catch(() => {});
    const fmt = (x) => { const [h, m] = x.split(' ')[0].split(':').map(Number); return { m: h * 60 + m, s: `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}` }; };
    S.tLoading = false;
    set({ times: ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((k) => fmt(t[k])), qibla: qiblaDeg(p.lat, p.lng), tNote: '' });
  } catch (e) { S.tLoading = false; set({ qibla: qiblaDeg(p.lat, p.lng), tNote: 'Could not load prayer times. Check your connection.' }); }
}
function nextPrayer() {
  if (!S.times) return -1; const n = new Date(), m = n.getHours() * 60 + n.getMinutes();
  const i = S.times.findIndex((x) => x.m > m); return i < 0 ? 0 : i;
}


// ---------- interactive qibla finder ----------
let qfH = null, qfA = null;
function qfUpdate(e) {
  const sv = document.getElementById('qsvg'); if (sv && e.beta != null && e.gamma != null) { const rx = Math.max(-12, Math.min(12, -(e.beta - 30) / 4)), ry = Math.max(-12, Math.min(12, e.gamma / 4)); sv.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg)`; const g = document.getElementById('qglare'); if (g) g.style.transform = `translate(${(ry * -1.2).toFixed(1)}px,${(rx * -1.2).toFixed(1)}px)`; }
  let h = null;
  if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
  else if (e.alpha != null && (e.absolute || e.type === 'deviceorientationabsolute')) h = (360 - e.alpha) % 360;
  if (h == null || S.qibla == null) return;
  h = (h + (S.decl || 0) + (+L.getItem('pwm_off') || 0) + 360) % 360;
  if (qfA == null) qfA = h; else qfA += (((h - qfA) % 360 + 540) % 360 - 180) * 0.2;
  qfH = ((qfA % 360) + 360) % 360; h = qfH; const d = ((S.qibla - h + 540) % 360) - 180, ok = Math.abs(d) < 5;
  const nd = document.getElementById('qneedle'), kb = document.getElementById('qkaaba'), t = document.getElementById('qtxt'), a = kb;
  if (nd) nd.style.transform = `rotate(${qfA}deg)`;
  if (kb) { kb.style.filter = ok ? 'drop-shadow(0 0 8px #EAC879)' : 'none'; }
  if (t) { t.textContent = ok ? 'You are facing the Qibla' : d > 0 ? `Turn right ${Math.round(d)}°` : `Turn left ${Math.round(-d)}°`; t.style.color = ok ? '#EAC879' : '#EFE8D5'; }
}

function qfDial() {
  let tk = '';
  for (let d = 0; d < 360; d += 10) {
    if (false) { const r = 119, x = 150 + r * Math.sin(d * Math.PI / 180), y = 150 - r * Math.cos(d * Math.PI / 180); tk += `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" font-size="9" fill="#EFE8D5" text-anchor="middle" transform="rotate(${d} ${x.toFixed(1)} ${y.toFixed(1)})">${d}</text>`; }
    else tk += `<line x1="150" y1="25" x2="150" y2="31" stroke="#B9A269" stroke-width="1.4" transform="rotate(${d} 150 150)"/>`;
  }
  const card = [['N', 0, 15, '#EAC879'], ['E', 90, 15, '#EFE8D5'], ['S', 180, 15, '#EFE8D5'], ['W', 270, 15, '#EFE8D5'], ['NE', 45, 10, '#9DB1A4'], ['SE', 135, 10, '#9DB1A4'], ['SW', 225, 10, '#9DB1A4'], ['NW', 315, 10, '#9DB1A4']]
    .map((c) => { const r = 84, x = 150 + r * Math.sin(c[1] * Math.PI / 180), y = 150 - r * Math.cos(c[1] * Math.PI / 180); return `<text x="${x.toFixed(1)}" y="${(y + c[2] / 3).toFixed(1)}" font-family="Amiri,serif" font-weight="700" font-size="${c[2] + 3}" fill="${c[3]}" text-anchor="middle">${c[0]}</text>`; }).join('');
  return `<svg id="qsvg" viewBox="0 0 300 300" width="300" height="300" style="display:block;margin:14px auto;transform:perspective(700px);filter:drop-shadow(0 18px 22px rgba(0,0,0,.6))" aria-label="Qibla compass">
  <defs>
   <linearGradient id="gb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6DB93"/><stop offset=".35" stop-color="#C79A3C"/><stop offset=".6" stop-color="#8A6A22"/><stop offset="1" stop-color="#E9C46A"/></linearGradient>
   <radialGradient id="gf" cx=".4" cy=".32" r=".85"><stop offset="0" stop-color="#2B7357"/><stop offset=".6" stop-color="#143A2B"/><stop offset="1" stop-color="#0A1A13"/></radialGradient>
   <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
   <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="3" dy="6" stdDeviation="3.5" flood-color="#000" flood-opacity=".6"/></filter><radialGradient id="gd" cx=".5" cy=".5" r=".5"><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
  </defs>
  <ellipse cx="150" cy="292" rx="110" ry="9" fill="#000" opacity=".5" style="filter:blur(6px)"/><circle cx="150" cy="150" r="149" fill="#3A2C0E"/><circle cx="150" cy="150" r="147" fill="url(#gb)"/><circle cx="150" cy="150" r="140" fill="none" stroke="#FFF1BF" stroke-opacity=".55" stroke-width="1.5"/><circle cx="150" cy="150" r="144" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1"/><circle cx="150" cy="150" r="131" fill="none" stroke="#3A2C0E" stroke-opacity=".7" stroke-width="3"/><circle cx="150" cy="150" r="128" fill="#0B1712" stroke="#6E5420" stroke-width="2"/>
  ${tk}
  <circle cx="150" cy="150" r="108" fill="url(#gf)" stroke="#D4A64A" stroke-width="1.5"/><circle cx="150" cy="150" r="108" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="8" style="filter:blur(4px)" clip-path="circle(108px at 150px 150px)"/>
  <circle cx="150" cy="150" r="58" fill="none" stroke="#D4A64A" stroke-opacity=".3"/>
  <path d="M150 62l9 79 79 9-79 9-9 79-9-79-79-9 79-9z" fill="#D4A64A" fill-opacity=".14"/>
  <g id="qneedle" filter="url(#sh)" style="transform-origin:150px 150px;transform:rotate(${qfA == null ? 0 : qfA}deg)"><path d="M150 46l11 104h-22z" fill="#EAC879" stroke="#8A6A22" stroke-width=".8"/><path d="M150 254l11-104h-22z" fill="#1B1B1B" stroke="#000" stroke-width=".8"/></g>
  <circle cx="150" cy="150" r="9" fill="url(#gb)" stroke="#5A4416"/><circle cx="150" cy="150" r="3" fill="#0B1712"/>
  <g id="qkaaba" filter="url(#sh)" style="transform-origin:150px 150px;transform:rotate(${S.qibla || 0}deg)"><rect x="138" y="2" width="24" height="22" rx="2.5" fill="#101010" stroke="#EAC879" stroke-width="1.4"/><rect x="138" y="8" width="24" height="4" fill="#D4A64A"/><rect x="146" y="14" width="8" height="10" rx="1" fill="#EAC879" opacity=".85"/></g>
  <path d="M143 1h14l-7 9z" fill="#EAC879"/>
  <circle cx="150" cy="150" r="147" fill="url(#gd)"/>
  <g id="qglare" style="transition:transform .15s linear">
   <ellipse cx="150" cy="86" rx="92" ry="52" fill="url(#gg)" opacity=".75"/>
   <path d="M64 196A100 100 0 0 0 236 196" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round" style="filter:blur(2px)"/>
   <ellipse cx="104" cy="70" rx="22" ry="8" fill="#fff" opacity=".6" transform="rotate(-32 104 70)" style="filter:blur(1.5px)"/>
   <circle cx="205" cy="228" r="5" fill="#fff" opacity=".35" style="filter:blur(1.5px)"/>
  </g>
  <circle cx="150" cy="150" r="108" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>
  <circle cx="150" cy="150" r="108" fill="#7FE0B5" opacity=".06"/>
  </svg>`;
}
function qfView() {
  if (!S.qf) return '';
  return `<div class="scrim"><div class="sheet" role="dialog" aria-label="Qibla finder" style="align-items:center;text-align:center"><div class="row" style="justify-content:space-between;width:100%"><div class="serif gold" style="font-size:26px">Qibla finder</div><button class="chip" data-a="qfclose">Close</button></div>
  ${qfDial()}
  <div id="qtxt" class="serif" style="font-size:24px">${qfH == null ? (S.qfErr ? S.qfErr : 'Hold your phone flat and turn slowly') : ''}</div>
  <div class="muted" style="font-size:14px;margin-top:6px">${S.qibla == null ? 'Needs your location.' : `Qibla is ${Math.round(S.qibla)}° from north. Move away from metal and magnets for a steady reading.`}</div><div class="muted" style="font-size:13px;margin-top:8px">${S.decl != null ? `Corrected ${S.decl.toFixed(1)}° from magnetic to true north.` : 'Could not get the true-north correction.'}</div><div class="row" style="justify-content:center;margin-top:8px"><button class="chip" data-a="qoff" data-v="-5">-5°</button><span class="muted" style="font-size:14px">Adjust ${+L.getItem('pwm_off') || 0}°</span><button class="chip" data-a="qoff" data-v="5">+5°</button></div></div></div>`;
}

// ---------- prayer ----------
function prayerView() {
  if (!S.times && !S.tNote && !S.tLoading) loadTimes();
  const np = nextPrayer();
  const nx = { Alert: 'Adhan', Adhan: 'Off', Off: 'Alert' };
  return `<div class="scroll" style="flex:1;padding-top:10px"><div class="muted">${new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div><div class="serif gold" style="font-size:34px;margin:6px 0 2px">${S.done.filter(Boolean).length} of 5 prayed today</div><div class="muted" style="font-size:14px;margin-bottom:8px">Only you see this. ${S.tLoading ? 'Finding your prayer times…' : S.tNote ? esc(S.tNote) : 'Times for your location.'}</div>
  ${PRAYERS.map((p0, i) => { const p = [p0[0], p0[1], S.times ? S.times[i].s : '—']; return `<div class="row line" style="min-height:72px;gap:12px"><span class="pd ${S.done[i] ? 'done' : i === np ? 'now' : ''}"></span><div style="flex:1"><span class="serif" style="font-size:24px;color:${i === np && !S.done[i] ? '#EAC879' : '#EFE8D5'}">${p[0]}</span> <span class="serif muted" dir="rtl" style="font-size:18px">${p[1]}</span><div class="muted" style="font-size:14px">${p[2]}</div></div><button class="chip ${S.alarms[i] === 'Off' ? '' : 'on'}" data-a="alarm" data-v="${i}">${S.alarms[i]}</button>${i === np && !S.done[i] ? `<button class="pri" style="height:44px" data-a="logp" data-v="${i}">Log prayer</button>` : ''}</div>`; }).join('')}
  <div class="row line" style="padding:14px 4px;gap:14px"><svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="20" fill="none" stroke="#D4A64A" stroke-opacity=".55"/><path d="M22 6l5 16H17z" fill="#EAC879" transform="rotate(${S.qibla || 0} 22 22)"/><circle cx="22" cy="22" r="2.5" fill="#EFE8D5"/></svg><div><div class="serif" style="font-size:20px">${S.qibla == null ? 'Qibla' : `Qibla, ${Math.round(S.qibla)}° ${DIRS[Math.round(S.qibla / 45) % 8]}`}</div><div class="muted" style="font-size:14px">${S.qibla == null ? 'Needs your location.' : 'Direction from true north, toward the Kaaba.'}</div></div><button class="pri" data-a="qfopen" style="margin-left:auto;height:44px">Open finder</button></div>
  <div class="lbl" style="margin-top:14px">Mosques near you</div>${(S.osm || []).slice(0, 8).map((m) => `<a class="row line" style="min-height:56px;color:inherit;text-decoration:none" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${m.lat}&mlon=${m.lng}#map=17/${m.lat}/${m.lng}"><div style="flex:1">${esc(m.name)}</div><div class="muted" style="font-size:14px">${(m.m / 1609).toFixed(1)} mi</div></a>`).join('') || `<p class="muted" style="font-size:14px">${S.mLoading ? 'Looking for mosques…' : esc(S.mNote || 'Turn on location to see mosques.')}</p>`}<p class="muted" style="font-size:12px">Mosque data from OpenStreetMap contributors.</p></div>${qfView()}`;
}

// ---------- quran ----------
const SURAHS = `Al-Fatihah:7,Al-Baqarah:286,Ali 'Imran:200,An-Nisa:176,Al-Ma'idah:120,Al-An'am:165,Al-A'raf:206,Al-Anfal:75,At-Tawbah:129,Yunus:109,Hud:123,Yusuf:111,Ar-Ra'd:43,Ibrahim:52,Al-Hijr:99,An-Nahl:128,Al-Isra:111,Al-Kahf:110,Maryam:98,Taha:135,Al-Anbiya:112,Al-Hajj:78,Al-Mu'minun:118,An-Nur:64,Al-Furqan:77,Ash-Shu'ara:227,An-Naml:93,Al-Qasas:88,Al-'Ankabut:69,Ar-Rum:60,Luqman:34,As-Sajdah:30,Al-Ahzab:73,Saba:54,Fatir:45,Ya-Sin:83,As-Saffat:182,Sad:88,Az-Zumar:75,Ghafir:85,Fussilat:54,Ash-Shura:53,Az-Zukhruf:89,Ad-Dukhan:59,Al-Jathiyah:37,Al-Ahqaf:35,Muhammad:38,Al-Fath:29,Al-Hujurat:18,Qaf:45,Adh-Dhariyat:60,At-Tur:49,An-Najm:62,Al-Qamar:55,Ar-Rahman:78,Al-Waqi'ah:96,Al-Hadid:29,Al-Mujadila:22,Al-Hashr:24,Al-Mumtahanah:13,As-Saff:14,Al-Jumu'ah:11,Al-Munafiqun:11,At-Taghabun:18,At-Talaq:12,At-Tahrim:12,Al-Mulk:30,Al-Qalam:52,Al-Haqqah:52,Al-Ma'arij:44,Nuh:28,Al-Jinn:28,Al-Muzzammil:20,Al-Muddaththir:56,Al-Qiyamah:40,Al-Insan:31,Al-Mursalat:50,An-Naba:40,An-Nazi'at:46,'Abasa:42,At-Takwir:29,Al-Infitar:19,Al-Mutaffifin:36,Al-Inshiqaq:25,Al-Buruj:22,At-Tariq:17,Al-A'la:19,Al-Ghashiyah:26,Al-Fajr:30,Al-Balad:20,Ash-Shams:15,Al-Layl:21,Ad-Duha:11,Ash-Sharh:8,At-Tin:8,Al-'Alaq:19,Al-Qadr:5,Al-Bayyinah:8,Az-Zalzalah:8,Al-'Adiyat:11,Al-Qari'ah:11,At-Takathur:8,Al-'Asr:3,Al-Humazah:9,Al-Fil:5,Quraysh:4,Al-Ma'un:7,Al-Kawthar:3,Al-Kafirun:6,An-Nasr:3,Al-Masad:5,Al-Ikhlas:4,Al-Falaq:5,An-Nas:6`.split(',').map((x) => { const i = x.lastIndexOf(':'); return [x.slice(0, i), +x.slice(i + 1)]; });
const SURAH_NAMES = ['Al-Fatiha', 'Al-Baqarah', "Ali 'Imran", 'An-Nisa', "Al-Ma'idah"];
async function loadSurah(n) {
  S.qLoading = true; set({ surah: n, verses: null, qNote: '', playing: false, playV: 1 });
  try {
    const q = 'https://api.quran.com/api/v4';
    const [a, e, t] = await Promise.all([fetch(`${q}/quran/verses/uthmani?chapter_number=${n}`).then((r) => r.json()), fetch(`${q}/quran/translations/20?chapter_number=${n}`).then((r) => r.json()), fetch(`${q}/quran/translations/57?chapter_number=${n}`).then((r) => r.json()).catch(() => ({}))]);
    const strip = (h) => String(h || '').replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '');
    if (!a.verses || !a.verses.length) throw 0;
    S.qLoading = false; set({ verses: a.verses.map((v, i) => [v.text_uthmani, strip(t.translations && t.translations[i] && t.translations[i].text), strip(e.translations && e.translations[i] && e.translations[i].text)]) });
  } catch (x) { S.qLoading = false; set({ verses: n === 1 ? FATIHA : [], qNote: n === 1 ? 'Live Quran text could not load, showing built-in Al-Fatiha.' : 'Could not load this surah. Check your connection.' }); }
}
function quranView() {
  if (!S.verses && !S.qNote && !S.qLoading) loadSurah(S.surah);
  const v = S.verses || [], es = S.qLang === 'es';
  return `<div style="flex:1;min-height:0;display:flex;flex-direction:column;padding-top:8px">
  <div class="row" style="padding:0 4px;gap:8px"><select class="fld" data-ch="surah" aria-label="Choose surah" style="flex:3;height:48px">${SURAHS.map((x, i) => `<option value="${i + 1}" ${S.surah === i + 1 ? 'selected' : ''}>${i + 1}. ${esc(x[0])}</option>`).join('')}</select><select class="fld" data-ch="ayah" aria-label="Jump to verse" style="flex:2;height:48px">${Array.from({ length: SURAHS[S.surah - 1][1] }, (_, i) => `<option value="${i + 1}" ${S.playV === i + 1 ? 'selected' : ''}>Verse ${i + 1}</option>`).join('')}</select></div>
  <div class="row scroll" style="overflow-x:auto;padding:8px 4px;flex:none"><button class="chip ${S.qTr ? 'on' : ''}" data-a="tr">Transliteration</button><button class="chip ${S.qLang === 'en' ? 'on' : ''}" data-a="qlang" data-v="en">English</button><button class="chip ${es ? 'on' : ''}" data-a="qlang" data-v="es">Español</button></div>
  ${es ? '<div style="margin:0 4px 8px;padding:10px 14px;border:1px solid #8A6F2E;border-radius:14px;font-size:14px" class="gold">Spanish translation comes from QuranEnc once its license is confirmed. We never machine-translate the Quran.</div>' : ''}
  ${S.qNote ? `<div class="muted" style="padding:0 4px 6px;font-size:13px">${esc(S.qNote)}</div>` : ''}
  <div class="scroll" style="flex:1;min-height:0">${!S.verses && !S.qNote ? '<p class="muted" style="padding:20px 4px">Loading…</p>' : v.map((x, i) => `<button id="vs${i + 1}" class="vs ${S.playing && S.playV === i + 1 ? 'on' : ''}" data-a="verse" data-v="${i + 1}"><div class="row" style="align-items:flex-start;gap:12px"><span class="muted" style="font-size:12px;width:26px;height:26px;border:1px solid #4B6F5C;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;flex:none">${i + 1}</span><div class="ar" lang="ar" style="flex:1;font-size:30px;line-height:1.9">${esc(x[0])}</div></div>${S.qTr && x[1] ? `<div style="margin:4px 0 0 38px;font-size:15px;font-style:italic;color:#D4A64A">${esc(x[1])}</div>` : ''}${!es && x[2] ? `<div style="margin:6px 0 0 38px;font-size:16px;line-height:1.5">${esc(x[2])}</div>` : ''}</button>`).join('')}</div>
  <div class="row line" style="padding:10px 4px;flex:none"><button class="chip" data-a="prev" aria-label="Previous verse">⏮</button><button class="chip ${S.playing ? 'on' : ''}" data-a="play" style="min-width:64px">${S.playing ? 'Pause' : 'Play'}</button><button class="chip" data-a="next" aria-label="Next verse">⏭</button><div class="muted" style="font-size:14px;flex:1">Verse ${S.playV} of ${v.length || 7}<br>Reciter: Mishary Alafasy</div></div></div>`;
}

const TAF = { en: [169, 168], ar: [16, 15], es: [] };
async function loadTafsir() {
  const pl = S.pLang || 'en', i = S.pSrc || 0, id = TAF[pl][i], key = `${S.surah}:${S.qVerse}`;
  if (!id) return set({ tafText: null, tafNote: 'No published Spanish tafsir is connected yet.' });
  set({ tafText: null, tafNote: 'Loading…' });
  try {
    const j = await fetch(`https://api.quran.com/api/v4/tafsirs/${id}/by_ayah/${key}`).then((r) => r.json());
    const t = String(j.tafsir.text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    set({ tafText: t, tafNote: `${j.tafsir.resource_name || ''} (via Quran.com)` });
  } catch (e) { set({ tafText: null, tafNote: 'Could not load tafsir. Check your connection.' }); }
}
const HAD = [['eng-muslim', 395, 'Sahih Muslim 395'], ['eng-bukhari', 756, 'Sahih al-Bukhari 756']];
async function loadHadith() {
  if (S.hadList) return;
  const out = [];
  for (const h of HAD) {
    try { const j = await fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${h[0]}/${h[1]}.json`).then((r) => r.json()); out.push([h[2], String(j.hadiths[0].text).trim()]); }
    catch (e) { out.push([h[2], 'Could not load this hadith. Check your connection.']); }
  }
  set({ hadList: out });
}
const SRC = { en: ['Ibn Kathir', "Ma'arif al-Qur'an"], ar: ['Al-Muyassar', 'Al-Tabari'], es: ['Mokhtasar (QuranEnc)'] };
function sheetVerse() {
  const n = S.qVerse; if (!n || S.tab !== 2) return '';
  const v = (S.verses || [])[n - 1]; const pl = S.pLang || 'en', src = SRC[pl][S.pSrc || 0] || SRC[pl][0];
  if (S.pMode === 'tafsir' && S.tafFor !== `${pl}${S.pSrc || 0}${S.surah}:${n}`) { S.tafFor = `${pl}${S.pSrc || 0}${S.surah}:${n}`; setTimeout(loadTafsir, 0); }
  if (S.pMode === 'hadith' && !S.hadList) setTimeout(loadHadith, 0);
  const box = 'padding:14px 16px;border:1px solid #234535;border-radius:16px;background:#12261D';
  const body = S.pMode === 'tafsir' ? `<div class="row wrap" style="margin-bottom:12px">${SRC[pl].map((x, i) => `<button class="chip ${i === (S.pSrc || 0) ? 'on' : ''}" data-a="psrc" data-v="${i}">${esc(x)}</button>`).join('')}</div><div style="${box};font-size:15px;line-height:1.6">${S.tafText ? esc(S.tafText) : `<span class="muted">${esc(S.tafNote || 'Loading…')}</span>`}</div>${S.tafText ? `<div class="muted" style="font-size:13px;margin-top:6px">${esc(S.tafNote)}</div>` : ''}`
    : `<div class="col">${(S.hadList || HAD.map((h) => [h[2], 'Loading…'])).map((h) => `<div style="${box}"><div class="gold">${h[0]}</div><div style="margin-top:4px;line-height:1.5">${esc(h[1])}</div></div>`).join('')}${pl === 'es' ? '<div class="muted" style="font-size:13px">Spanish hadith are not connected yet.</div>' : ''}</div>`;
  return `<div class="scrim"><div class="sheet" role="dialog" aria-label="Tafsir and hadith" style="max-height:80%;display:flex;flex-direction:column"><div class="row" style="justify-content:space-between"><div class="serif gold" style="font-size:26px">${S.surah}:${n}</div><button class="chip" data-a="closeverse">Close</button></div><div class="ar" style="font-size:26px;line-height:1.8;margin:6px 0">${esc(v ? v[0] : '')}</div><div class="row" style="margin:8px 0"><button class="chip ${S.pMode === 'tafsir' ? 'on' : ''}" data-a="pmode" data-v="tafsir" style="flex:1">Tafsir</button><button class="chip ${S.pMode === 'hadith' ? 'on' : ''}" data-a="pmode" data-v="hadith" style="flex:1">Hadith</button></div><div class="row" style="margin-bottom:10px">${[['en', 'English'], ['ar', 'العربية'], ['es', 'Español']].map((l) => `<button class="chip ${pl === l[0] ? 'on' : ''}" data-a="plang" data-v="${l[0]}">${l[1]}</button>`).join('')}</div><div class="scroll" style="min-height:0">${body}</div></div></div>`;
}

// ---------- learn ----------
const RADIO = [['eng', 'English'], ['ar', 'العربية'], ['es', 'Español'], ['fr', 'Français'], ['tr', 'Türkçe'], ['ur', 'اردو']];
async function loadRadios(l) {
  S.rLoading = true; set({ radioLang: l, radios: null });
  try { const j = await fetch(`https://mp3quran.net/api/v3/radios?language=${l}`).then((r) => r.json()); S.rLoading = false; set({ radios: (j.radios || []).slice(0, 12) }); } catch (e) { S.rLoading = false; set({ radios: [] }); }
}
let audio = null;
async function askQ(q) {
  set({ asked: { q, busy: true } });
  try {
    const j = await fetch(`https://api.quran.com/api/v4/search?q=${encodeURIComponent(q)}&size=4&language=en&translations=20`).then((r) => r.json());
    const strip = (h) => String(h || '').replace(/<[^>]+>/g, '');
    const hits = ((j.search && j.search.results) || []).map((x) => ({ key: x.verse_key, ar: strip(x.text), en: strip(x.translations && x.translations[0] && x.translations[0].text) })).filter((x) => x.en);
    set({ asked: { q, hits } });
  } catch (e) { set({ asked: { q, err: true } }); }
}
function learnView() {
  const seg = `<div class="row" style="padding:0 4px 10px"><button class="chip ${S.seg === 'ask' ? 'on' : ''}" data-a="seg" data-v="ask" style="flex:1">Ask</button><button class="chip ${S.seg === 'radio' ? 'on' : ''}" data-a="seg" data-v="radio" style="flex:1">Radio</button></div>`;
  if (S.seg === 'radio') {
    if (!S.radios && !S.rLoading) loadRadios(S.radioLang);
    return `<div style="flex:1;min-height:0;display:flex;flex-direction:column;padding-top:8px">${seg}<div class="row wrap" style="padding:0 4px 8px">${RADIO.map((r) => `<button class="chip ${S.radioLang === r[0] ? 'on' : ''}" data-a="rlang" data-v="${r[0]}" style="height:36px">${r[1]}</button>`).join('')}</div><div class="scroll" style="flex:1;padding:0 4px">${S.radios == null ? '<p class="muted">Loading stations…</p>' : S.radios.length === 0 ? '<p class="muted">Could not load stations. Check your connection.</p>' : S.radios.map((r, i) => `<div class="row line" style="min-height:56px"><div style="flex:1">${esc(r.name)}</div><button class="chip ${S.radioNow === i ? 'on' : ''}" data-a="radioplay" data-v="${i}">${S.radioNow === i ? 'Stop' : 'Play'}</button></div>`).join('')}<p class="muted" style="font-size:13px">Streams come from mp3quran.net. Permission to use them is confirmed before launch.</p></div></div>`;
  }
  const a = S.asked;
  const body = !a ? `<div class="serif" style="font-size:30px">Ask about your deen.</div><p class="muted">Every answer shows its source. If there is no source, I say so. Answers follow the school you chose.</p><div class="col" style="align-items:flex-start"><button class="chip" data-a="ask" data-v="patience" style="height:auto;min-height:44px;padding:10px 16px;white-space:normal;text-align:left;border-radius:22px">What does the Quran say about patience?</button><button class="chip" data-a="ask" data-v="shortening prayer when traveling" style="height:auto;min-height:44px;padding:10px 16px;white-space:normal;text-align:left;border-radius:22px">What does the Quran say about shortening prayer when traveling?</button></div>`
    : `<div class="msg me">${esc(a.q)}</div><div style="padding:16px;border:1px solid #234535;border-radius:18px;background:#12261D">${a.busy ? '<p class="muted">Searching the Quran…</p>' : a.err ? '<p>Could not search. Check your connection.</p>' : a.hits && a.hits.length ? `<p>Here are verses of the Quran that match your question. I am showing the text only and not interpreting it.</p>${a.hits.map((h) => `<div style="padding:10px 0;border-top:1px solid #234535"><div class="gold">Quran ${h.key}</div><div class="ar" lang="ar" style="font-size:22px;line-height:1.8">${h.ar}</div><div style="line-height:1.5">${esc(h.en)}</div></div>`).join('')}<p class="muted" style="font-size:13px">Source: Quran.com. For a ruling, ask your imam or a scholar.</p>` : '<p>I do not have a source I can show you for this, so I will not guess.</p><p class="muted">Please ask your imam or a scholar.</p>'}</div><button class="chip" data-a="askreset" style="margin-top:12px">Ask another</button>`;
  return `<div style="flex:1;min-height:0;display:flex;flex-direction:column;padding-top:8px">${seg}<div class="scroll col" style="flex:1;padding:0 4px">${body}</div><div class="row" style="padding:6px 4px"><input id="ask" class="fld" placeholder="Type your question" aria-label="Your question"><button class="pri" data-a="asksend" style="padding:0 18px">Ask</button></div><p class="muted" style="font-size:12px;margin:0 4px 4px">Searches the Quran only for now. Hadith search comes later. It never guesses.</p></div>`;
}

// ---------- me ----------
function meView() {
  const u = S.user || {};
  return `<div class="scroll col" style="flex:1;padding:8px 4px;gap:16px"><div class="row" style="gap:14px"><div class="av" style="width:64px;height:64px;font-size:32px">${esc((u.name || '?')[0])}</div><div><div class="serif" style="font-size:32px;line-height:1.1">${esc(u.name)}</div><div class="muted" style="font-size:14px">${esc(u.school)}</div><div class="gold" style="font-size:14px">Vouched by ${u.vouches || 0}</div></div></div>
  <div><div class="lbl" style="margin-bottom:8px">Who can see me</div><div class="row">${[['everyone', 'Everyone'], ['brothers', 'Brothers'], ['sisters', 'Sisters']].map((x) => `<button class="chip ${u.audience === x[0] ? 'on' : ''}" data-a="aud" data-v="${x[0]}" style="flex:1">${x[1]}</button>`).join('')}</div></div>
  <div><div class="lbl">Friends</div>${S.frIn.map((f) => `<div class="row line" style="padding:10px 0"><div style="flex:1">${esc(f.name)} wants to be friends</div><button class="pri" style="height:40px" data-a="fraccept" data-v="${f.id}">Accept</button><button class="chip" data-a="frdecline" data-v="${f.id}">Decline</button></div>`).join('')}${S.friends.map((f) => `<div class="row line" style="padding:10px 0"><div class="av">${esc((f.name || '?')[0])}</div><div style="flex:1">${esc(f.name)}<div class="muted" style="font-size:13px">${(() => { const n = S.radar.members.find((m) => m.id === f.id); return n ? 'Nearby, ' + n.mi + ' mi' : 'Not nearby'; })()}</div></div>${S.radar.members.some((m) => m.id === f.id) ? `<button class="pri" style="height:40px" data-a="frpray" data-v="${f.id}">Pray together</button>` : ''}<button class="chip" data-a="frremove" data-v="${f.id}">Remove</button></div>`).join('') || '<p class="muted" style="font-size:14px">No friends yet. After you pray with someone, tap Add friend in the chat.</p>'}</div>
  <div><div class="lbl">Trusted contacts</div><p class="muted" style="font-size:14px">They get a text with your location if you use the emergency button.</p>${S.contacts.map((c) => `<div class="row line" style="min-height:56px"><div style="flex:1">${esc(c.name)}<div class="muted" style="font-size:13px">${esc(c.phone)}</div></div><button class="chip" data-a="delcontact" data-v="${c.id}">Remove</button></div>`).join('')}${S.contacts.length ? '' : '<p style="color:#F0A397">No contacts. The emergency button can only call 911.</p>'}<div class="col line" style="padding-top:10px"><input id="cn" class="fld" placeholder="Name"><input id="cp" class="fld" placeholder="Phone number" inputmode="tel"><button class="chip" data-a="addcontact" style="align-self:flex-start">Add a contact</button></div></div>
  <div><div class="lbl">Prayer spots I added</div>${S.mySpots.map((s) => `<div class="line" style="padding:10px 0"><div>${esc(s.name)}</div><div class="muted" style="font-size:14px">${esc(s.note)}${s.approved ? '' : ' (waiting for review)'}</div></div>`).join('')}${S.adding ? `<div class="col line" style="padding-top:10px"><p class="muted" style="font-size:14px">Stand at the spot, then add it. It uses your current location.</p><input id="sn" class="fld" placeholder="Place name"><input id="sd" class="fld" placeholder="Quiet, clean, safe? A short note"><div class="row"><button class="pri" style="flex:1" data-a="savespot">Add to the map</button><button class="sec" data-a="cancelspot">Cancel</button></div></div>` : '<div class="line" style="padding-top:10px"><button class="chip" data-a="addspot">Add a prayer spot</button></div>'}</div>
  <button class="sec" data-a="signout" style="height:44px;font-size:15px">Sign out</button>${S.err ? `<p style="color:#F0A397">${esc(S.err)}</p>` : ''}</div>`;
}

// ---------- shell ----------
function render() {
  const app = $('#app'); if (!app) return;
  const keep = {}; app.querySelectorAll('input[id]').forEach((i) => { keep[i.id] = i.value; });
  draw(app);
  for (const k in keep) { const el = document.getElementById(k); if (el && !el.readOnly && keep[k] && el.value !== keep[k] && !el.defaultValue) el.value = keep[k]; }
}
function draw(app) {
  if (!S.token || !S.user || S.auth > 0 && S.auth < 6 && !S.entered) { app.innerHTML = authView(); return; }
  const focus = document.activeElement && document.activeElement.id, val = focus && document.activeElement.value;
  let view = '';
  if (S.tab === 0) view = S.rate ? rateView() : S.chat && S.chatOpen ? chatView() : radarView();
  else view = [null, prayerView, quranView, learnView, meView][S.tab]();
  const tabW = (Math.min(362, app.clientWidth - 28) - 15) / 5, base = 7.5 + (tabW - 72) / 2;
  const lx = S.drag != null ? S.drag : base + S.tab * tabW;
  const shown = S.drag != null ? Math.max(0, Math.min(4, Math.round((S.drag - base) / tabW))) : S.tab;
  app.innerHTML = `<div class="hdr"><h1 style="flex:1;font-size:26px;line-height:44px;white-space:nowrap">Pray With Me</h1><button class="sos" data-a="sosopen" aria-label="Emergency">SOS</button><button class="sw ${S.on ? 'on' : ''}" role="switch" aria-checked="${S.on}" data-a="radar"><span>${S.on ? 'Radar on' : 'Radar off'}</span><i></i></button></div>
  <main>${view}</main>
  <nav class="tabs ${S.drag != null ? 'drag' : ''}" id="tabs" aria-label="Main"><div class="lens" style="left:${lx}px"></div>${NAMES.map((n, i) => `<button class="tab ${shown === i ? 'on' : ''}" data-a="tab" data-v="${i}" aria-current="${S.tab === i ? 'page' : 'false'}">${svg(ICONS[i], 'aria-hidden="true"')}<span>${n}</span></button>`).join('')}</nav>
  ${sheetVerse()}${S.sos === 'open' ? `<div class="scrim"><div class="sheet" role="dialog" aria-label="Emergency"><div class="serif" style="font-size:32px;color:#F0A397">Emergency</div><p>If you are in danger, call 911 first.</p><a class="dng" href="tel:911">Call 911</a><div style="height:12px"></div><button class="hold" id="hold" aria-label="Hold for two seconds to alert my contacts"><span class="f"></span><span>Hold to alert my contacts</span></button><p class="muted" style="font-size:14px;min-height:20px">${esc(S.holdHint || 'Texts your contacts your location, hides you from the radar and ends any open request.')}</p><button class="sec" data-a="sosclose" style="width:100%">Cancel</button></div></div>` : ''}${S.sos === 'sent' ? `<div class="scrim"><div class="sheet" role="dialog"><div class="serif gold" style="font-size:32px">Alert sent</div><p>${esc(S.sosMsg)} You are hidden from the radar and any open request is ended.</p><a class="dng" href="tel:911">Call 911</a><div style="height:12px"></div><button class="sec" data-a="sosclose" style="width:100%">I am safe</button></div></div>` : ''}`;
  if (focus) { const el = document.getElementById(focus); if (el) { el.value = val; el.focus(); } }
  const m = $('#msgs'); if (m) m.scrollTop = m.scrollHeight;
}

// ---------- actions ----------
const val = (id) => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
async function refreshAll() {
  const [me, rd] = await Promise.all([api('GET', '/api/me'), S.on ? api('GET', '/api/radar') : Promise.resolve(null)]);
  api('GET', '/api/friends').then((f) => { if (f && f.friends) { S.friends = f.friends; S.friendIds = f.friends.map((x) => x.id); S.frIn = f.incoming; S.frSent = f.outgoing; } }).catch(() => {});
  if (me.user) { S.user = me.user; S.contacts = me.contacts || []; S.mySpots = me.spots || []; }
  if (rd && rd.members) { S.radar = rd; if (rd.active && rd.active.status === 'accepted' && !S.chat) { S.chat = { id: rd.active.id, other: rd.active.other, messages: [] }; S.chatOpen = true; } if (!rd.active && S.chat && !S.rate) { S.chat = null; S.chatOpen = false; } }
}
async function pollChat() {
  if (!S.chat) return; const d = await api('GET', '/api/requests/' + S.chat.id);
  if (d.status) { const grew = d.messages.length !== (S.chat.messages || []).length; S.chat = { ...S.chat, other: d.other, messages: d.messages, spot: d.spot }; if (d.status === 'closed' && !S.rate) { S.chat = null; S.chatOpen = false; } if (grew || !d.status) render(); else if (S.tab === 0 && S.chatOpen && !document.activeElement.id) render(); }
}
setInterval(async () => {
  if (!S.token || !S.user) return;
  if (S.on) { if (S.tab === 0 && !S.chatOpen && !S.rate && document.activeElement.tagName !== 'INPUT') { const p = await where(); if (p) { S.loc = p; await api('POST', '/api/presence', p); } await refreshAll(); render(); } else if (S.chatOpen) pollChat(); }
}, 5000);
setInterval(() => { if (S.chatOpen && S.chat) pollChat(); }, 2500);

const A = {
  auth: (v) => set({ auth: +v.n, err: '' }),
  agree: () => set({ agreed: !S.agreed }),
  gender: (v) => set({ gender: v.v }), school: (v) => set({ school: v.v }),
  sendcode: async () => { const phone = val('phone'); S.phone = phone; const r = await api('POST', '/api/auth/start', { phone }); if (r.error) return set({ err: r.error }); set({ auth: 3, dev: r.devCode || '', err: '' }); },
  verify: async () => { const r = await api('POST', '/api/auth/verify', { phone: S.phone, code: val('code') }); if (r.error) return set({ err: r.error }); L.setItem('pwm_token', r.token); S.token = r.token; S.user = r.user; S.gender = r.user.gender; S.school = r.user.school; if (r.isNew || !r.user.name) set({ auth: 4, err: '' }); else { S.entered = true; await refreshAll(); set({ auth: 6 }); } },
  saveprofile: async () => { const name = val('fname'); if (!name || !S.gender) return set({ err: 'Add your name and pick brother or sister' }); const r = await api('POST', '/api/me', { name, gender: S.gender, school: S.school }); set({ user: r.user || S.user, auth: 5, err: '' }); },
  copyvouch: () => { try { navigator.clipboard.writeText(location.origin + '/?vouch=' + S.user.id); } catch (e) {} },
  enter: async () => { S.entered = true; await refreshAll(); set({ auth: 6 }); },
  tab: (v) => set({ tab: +v.v, sel: null, qVerse: null }),
  radar: async () => {
    if (!S.on) { const p = await where(); if (!p) return set({ err: 'Allow location so we can find people near you.' }); S.loc = p; await api('POST', '/api/presence', p); S.on = true; S.err = ''; await refreshAll(); render(); }
    else { await api('POST', '/api/presence', { on: false }); set({ on: false, sel: null, radar: { members: [], spots: [], incoming: [], active: null }, pinned: false }); }
  },
  sel: (v) => set({ sel: v.v || null }),
  pin: async () => { if (!S.on) return set({ err: 'Turn the radar on first.' }); const p = S.pinned ? null : (await where()) || S.loc; await api('POST', '/api/presence', { pin: p }); set({ pinned: !S.pinned, err: '' }); },
  request: async (v) => { const r = await api('POST', '/api/requests', { to: v.v }); if (r.error) return set({ err: r.error }); S.err = ''; S.sel = null; await refreshAll(); render(); },
  accept: async (v) => { await api('POST', `/api/requests/${v.v}/accept`); await refreshAll(); render(); },
  decline: async (v) => { await api('POST', `/api/requests/${v.v}/decline`); S.chat = null; S.chatOpen = false; await refreshAll(); render(); },
  openchat: () => set({ chatOpen: true }),
  quick: async (v) => { await api('POST', `/api/requests/${S.chat.id}/messages`, { text: v.v }); pollChat(); },
  send: async () => { const t = val('msg'); if (!t) return; document.getElementById('msg').value = ''; await api('POST', `/api/requests/${S.chat.id}/messages`, { text: t }); pollChat(); },
  shareloc: async () => { const r = await api('POST', `/api/requests/${S.chat.id}/messages`, { loc: true }); if (r.error) set({ err: r.error }); pollChat(); },
  finish: () => set({ rate: 'ask', chatOpen: false }),
  report: () => set({ rate: 'report', chatOpen: false }),
  rate: (v) => set({ rate: v.v }), reason: (v) => set({ reason: v.v }), block: () => set({ block: !S.block }),
  thumbs: async () => { await api('POST', `/api/requests/${S.chat.id}/feedback`, { thumbs: true }); set({ rate: 'thanks' }); },
  sendreport: async () => { await api('POST', `/api/requests/${S.chat.id}/feedback`, { thumbs: false, reason: S.reason || '', block: S.block }); set({ rate: 'sent' }); },
  endrate: async () => { set({ rate: '', chat: null, chatOpen: false, reason: '', block: false, sel: null }); await refreshAll(); render(); },
  sosopen: () => set({ sos: 'open', holdHint: '' }), sosclose: () => set({ sos: '' }),
  alarm: (v) => { const nx = { Alert: 'Adhan', Adhan: 'Off', Off: 'Alert' }, a = S.alarms.slice(); a[+v.v] = nx[a[+v.v]]; set({ alarms: a }); },
  qfopen: async () => {
    if (S.qibla == null) await loadTimes();
    S.qfErr = ''; qfH = null; qfA = null;
    try { if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') S.qfErr = 'Compass access was denied. Allow motion and orientation in Settings.'; } } catch (e) { S.qfErr = 'Could not start the compass.'; }
    window.addEventListener('deviceorientationabsolute', qfUpdate, true); window.addEventListener('deviceorientation', qfUpdate, true);
    set({ qf: true });
  },
  qoff: (v) => { L.setItem('pwm_off', String((+L.getItem('pwm_off') || 0) + +v.v)); set({}); },
  qfclose: () => { window.removeEventListener('deviceorientationabsolute', qfUpdate, true); window.removeEventListener('deviceorientation', qfUpdate, true); qfH = null; qfA = null; set({ qf: false }); },
  logp: (v) => { const d = S.done.slice(); d[+v] = 1; set({ done: d }); },
  tr: () => set({ qTr: !S.qTr }), qlang: (v) => set({ qLang: v.v }),
  surah: (v) => loadSurah(+v.v),
  verse: (v) => set({ qVerse: +v.v, pMode: 'tafsir', pLang: S.qLang === 'es' ? 'es' : 'en', pSrc: 0 }), closeverse: () => set({ qVerse: null }),
  pmode: (v) => set({ pMode: v.v }), plang: (v) => set({ pLang: v.v, pSrc: 0 }), psrc: (v) => set({ pSrc: +v.v }),
  play: () => { if (S.playing) { if (audio) audio.pause(); return set({ playing: false }); } playVerse(S.playV); },
  next: () => playVerse(Math.min((S.verses || []).length || 7, S.playV + 1), S.playing), prev: () => playVerse(Math.max(1, S.playV - 1), S.playing),
  seg: (v) => set({ seg: v.v }), rlang: (v) => loadRadios(v.v),
  radioplay: (v) => { const i = +v.v; if (audio) audio.pause(); if (S.radioNow === i) return set({ radioNow: null }); audio = new Audio(S.radios[i].url); audio.play().catch(() => set({ err: 'This station would not play.', radioNow: null })); set({ radioNow: i }); },
  ask: (v) => askQ(v.v),
  asksend: () => { const q = val('ask'); if (q) askQ(q); }, askreset: () => set({ asked: null }),
  aud: async (v) => { const r = await api('POST', '/api/me', { audience: v.v }); set({ user: r.user || S.user }); },
  addcontact: async () => { const r = await api('POST', '/api/contacts', { name: val('cn'), phone: val('cp') }); if (r.error) return set({ err: r.error }); set({ contacts: r.contacts, err: '' }); },
  delcontact: async (v) => { const r = await api('DELETE', '/api/contacts/' + v.v); set({ contacts: r.contacts || [] }); },
  addspot: () => set({ adding: true }), cancelspot: () => set({ adding: false }),
  savespot: async () => { const p = await where(); if (!p) return set({ err: 'Allow location to add this spot.' }); const r = await api('POST', '/api/spots', { name: val('sn'), note: val('sd'), ...p }); if (r.error) return set({ err: r.error }); S.adding = false; S.err = ''; await refreshAll(); render(); },
  addfriend: async (v) => { if (S.friendIds.includes(v.v) || S.frSent.includes(v.v)) return; const r = await api('POST', '/api/friends', { to: v.v }); if (r.status === 'friends') S.friendIds = S.friendIds.concat(v.v); else if (r.status === 'sent') S.frSent = S.frSent.concat(v.v); await refreshAll(); render(); },
  frpray: async (v) => { await A.request(v); set({ tab: 0 }); },
  fraccept: async (v) => { await api('POST', `/api/friends/${v.v}/accept`); await refreshAll(); setTimeout(render, 300); },
  frdecline: async (v) => { await api('POST', `/api/friends/${v.v}/decline`); await refreshAll(); setTimeout(render, 300); },
  frremove: async (v) => { await api('DELETE', `/api/friends/${v.v}`); await refreshAll(); setTimeout(render, 300); },
  signout: () => { L.removeItem('pwm_token'); S = { ...S, token: null, user: null, auth: 0, on: false, entered: false, chat: null }; render(); }
};
function playVerse(n, keep = true) {
  const sur = String(S.surah).padStart(3, '0'), vv = String(n).padStart(3, '0');
  if (audio) audio.pause();
  audio = new Audio(`https://verses.quran.com/Alafasy/mp3/${sur}${vv}.mp3`);
  audio.onended = () => { if (S.playing && S.verses && n < S.verses.length) playVerse(n + 1); else set({ playing: false }); };
  audio.play().then(() => set({ playing: true, playV: n })).catch(() => set({ playing: false, playV: n, qNote: 'Recitation audio could not play right now.' }));
}

document.addEventListener('click', (e) => { const t = e.target.closest('[data-a]'); if (!t) return; const f = A[t.dataset.a]; if (f) { if (t.dataset.a === 'tab' && S._moved) { S._moved = false; return; } f(t.dataset); } });
// emergency: hold for two seconds
let holdT = null;
document.addEventListener('pointerdown', (e) => {
  const h = e.target.closest('#hold'); if (!h || holdT) return; h.classList.add('go');
  holdT = setTimeout(async () => { holdT = null; const p = (await where()) || S.loc || {}; const r = await api('POST', '/api/sos', p); S.on = false; S.radar = { members: [], spots: [], incoming: [], active: null }; S.chat = null; S.chatOpen = false; set({ sos: 'sent', sosMsg: r.contacts ? `${r.notified} of ${r.contacts} contacts were texted your location.` : 'You have no trusted contacts yet, add some in Me.' }); }, 2000);
});
const endHold = () => { if (holdT) { clearTimeout(holdT); holdT = null; const h = $('#hold'); if (h) h.classList.remove('go'); set({ holdHint: 'Keep holding for two seconds. This stops you sending it by accident.' }); } };
document.addEventListener('pointerup', endHold); document.addEventListener('pointercancel', endHold);
// slide the glass bubble across the tabs
let dg = null;
document.addEventListener('pointerdown', (e) => { const n = e.target.closest('#tabs'); if (n) dg = { r: n.getBoundingClientRect(), x0: e.clientX, moved: false }; });
document.addEventListener('pointermove', (e) => { if (!dg) return; if (!dg.moved && Math.abs(e.clientX - dg.x0) < 6) return; dg.moved = true; const w = (dg.r.width - 15) / 5, base = 7.5 + (w - 72) / 2; set({ drag: Math.max(base, Math.min(base + 4 * w, e.clientX - dg.r.left - 36)) }); });
document.addEventListener('pointerup', () => { if (dg && dg.moved) { const w = (dg.r.width - 15) / 5, base = 7.5 + (w - 72) / 2, i = Math.max(0, Math.min(4, Math.round(((S.drag == null ? base : S.drag) - base) / w))); S._moved = true; set({ drag: null, tab: i, sel: null }); } dg = null; });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'msg') A.send(); });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
const vq = new URLSearchParams(location.search).get('vouch');
(async () => {
  if (S.token) { await refreshAll(); if (S.user) { S.entered = true; S.auth = 6; } }
  if (!S.user) {
    // Test mode: while no text service is set up, skip sign-in with a private test account made for this phone.
    try {
      let id = L.getItem('pwm_dev'); if (!id) { id = String(Math.floor(1e9 + Math.random() * 9e9)); L.setItem('pwm_dev', id); }
      const phone = '+1999' + id.slice(0, 7), st = await api('POST', '/api/auth/start', { phone });
      if (st && st.devCode) {
        const v = await api('POST', '/api/auth/verify', { phone, code: st.devCode });
        if (v && v.token) {
          L.setItem('pwm_token', v.token); S.token = v.token; S.user = v.user;
          if (!v.user.name) { const m = await api('POST', '/api/me', { name: 'Test', gender: 'brother' }); if (m.user) S.user = m.user; }
          S.gender = S.user.gender; S.school = S.user.school; S.entered = true; await refreshAll(); S.auth = 6;
        }
      }
    } catch (e) {}
  }
  if (vq && S.user) { const r = await api('POST', '/api/vouch', { for: vq }); S.err = r.error ? '' : ''; history.replaceState(null, '', '/'); }
  render();
})();

document.addEventListener('change', (e) => { const t = e.target; if (!t.dataset || !t.dataset.ch) return; if (t.dataset.ch === 'surah') loadSurah(+t.value); else { set({ playV: +t.value }); setTimeout(() => { const el = document.getElementById('vs' + t.value); if (el) el.scrollIntoView({ block: 'start' }); }, 50); } });
