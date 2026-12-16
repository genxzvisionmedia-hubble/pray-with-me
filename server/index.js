// API skeleton for Pray With Me. NOT RUN YET. Needs: DATABASE_URL, an SMS provider (e.g. Twilio Verify), and auth tokens.
import express from 'express';
const app = express();
app.use(express.json());

const HALF_MILE_M = 805;
const dist = (a, b) => { const R = 6371000, r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r; const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
// Blur: snap to a ~150 m grid and add stable jitter so dots show a rough area, never a spot.
const blur = (p, seed) => { const g = 0.00135; const j = ((seed * 9301 + 49297) % 233280) / 233280 - 0.5; return { lat: Math.round(p.lat / g) * g + j * g, lng: Math.round(p.lng / g) * g - j * g }; };

// auth: POST /auth/start {phone} -> send SMS code; POST /auth/verify {phone, code} -> token
app.post('/auth/start', (req, res) => res.status(501).json({ todo: 'send code via SMS provider' }));
app.post('/auth/verify', (req, res) => res.status(501).json({ todo: 'check code, issue token' }));

// radar: only vouched users who switched it on, within half a mile, respecting audience, minus blocks. Always blurred.
app.get('/radar', async (req, res) => {
  // const me = await currentUser(req); const rows = await db.query(...presence joined to users...)
  // return rows.filter(r => dist(me, r) <= HALF_MILE_M).map(r => ({ id: r.id, name: r.first_name, school: r.school, vouches: r.vouches, ...blur(r, r.idnum) }));
  res.json({ todo: 'query presence, filter, blur', blurExample: blur({ lat: 34.05, lng: -118.25 }, 7) });
});

// requests: create, accept (opens chat and reveals exact spot to the other person only), decline
app.post('/requests', (req, res) => res.status(501).json({ todo: 'create request, notify to_user' }));
app.post('/requests/:id/accept', (req, res) => res.status(501).json({ todo: 'set accepted, closes_at = prayer end + 20 min, return exact pin to both' }));
app.post('/requests/:id/messages', (req, res) => res.status(501).json({ todo: 'store message if request accepted and not closed' }));

// after prayer: private thumbs up or report (+ optional block). No public scores.
app.post('/requests/:id/feedback', (req, res) => res.status(501).json({ todo: 'store feedback; reports go to review queue' }));

// emergency: store event, text trusted contacts a live-location link, hide user from radar, end open requests
app.post('/sos', (req, res) => res.status(501).json({ todo: 'notify contacts, delete presence, close requests' }));

app.get('/health', (req, res) => res.json({ ok: true }));
app.listen(process.env.PORT || 3000);
