# Pray With Me

Prayer radar app for Muslims. iPhone and Android from one codebase (React Native with Expo).
Design preview: https://claude.ai/artifact/QY2NvjwCjoqU7jfdm8iFK2  Plan: https://claude.ai/artifact/C4VtiYwzST9eQs5jJxoRoc

## Status
First scaffold. Written without being able to install or run it, so it is **untested**.
Run: `npm install && npx expo install --fix && npx expo start`.

## Done (sample data)
Sign-up screens (phone, code, about you), tab bar, radar with sweep, member and spot markers, request flow, private chat, thumbs up or report, SOS sheet with hold-to-alert, prayer list with alarm modes, Al-Fatiha reader, Me tab (contacts, who can see me, add a spot). Learn is a placeholder. `server/` holds a database schema and API skeleton (not run).

## Next
1. Liquid-glass draggable tab lens (see preview), fonts (Amiri, Albert Sans via expo-font).
2. Pin where I pray on the radar, photo for new spots, the advisor and radio in Learn.
3. Backend: fill in `server/index.js` (SMS sign-up, vouching, blurred radar presence, requests, reports, SOS) and connect the app to it.
4. Content: Quran.com API (credit, no modification, cache max 1 week), QuranEnc and HadeethEnc for Spanish once licenses are confirmed, mp3quran.net radio after link and permission check.
5. Real prayer times and qibla, mat photo check-in (photo never leaves the phone), adhan audio with a licensed recording.
