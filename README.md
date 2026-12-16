# Pray With Me

Prayer radar app for Muslims. iPhone and Android from one codebase (React Native with Expo).
Design preview: https://claude.ai/artifact/QY2NvjwCjoqU7jfdm8iFK2  Plan: https://claude.ai/artifact/C4VtiYwzST9eQs5jJxoRoc

## Status
First scaffold. Written without being able to install or run it, so it is **untested**.
Run: `npm install && npx expo install --fix && npx expo start`.

## Done (sample data)
Tab bar, radar with sweep, member and spot markers, request flow, SOS sheet with hold-to-alert, prayer list with alarm modes, Al-Fatiha reader, Learn and Me placeholders.

## Next
1. Liquid-glass draggable tab lens (see preview), fonts (Amiri, Albert Sans via expo-font).
2. Chat, rating, profile, pins, trusted contacts, add-a-spot (all designed in the preview).
3. Backend: phone sign-up with SMS code, vouching, radar presence (blurred), requests, reports and blocks.
4. Content: Quran.com API (credit, no modification, cache max 1 week), QuranEnc and HadeethEnc for Spanish once licenses are confirmed, mp3quran.net radio after link and permission check.
5. Real prayer times and qibla, mat photo check-in (photo never leaves the phone), adhan audio with a licensed recording.
