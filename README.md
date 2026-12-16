# Pray With Me

Prayer radar web app for Muslims. Open it in Chrome or Safari and add it to the home screen; it runs full screen. Works on iPhone and Android.
Design preview: https://claude.ai/artifact/QY2NvjwCjoqU7jfdm8iFK2  Plan: https://claude.ai/artifact/C4VtiYwzST9eQs5jJxoRoc

## What is live (tested with `npm test` and a two-person browser run)
Sign-up by phone and code, profile, radar (half-mile range, blurred dots, brothers/sisters setting), pin where I pray, requests, private chat with exact-spot sharing only after accept, thumbs up or report and block, SOS (hold 2 seconds, texts trusted contacts, hides you), prayer spots, vouch links, Quran reader (live from Quran.com API with built-in Al-Fatiha fallback, verse audio), radio (mp3quran.net), draggable glass tab bar.

## Not done yet
- Text messages: until `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM` are set, the sign-up code is shown on screen. Set them before real users.
- Storage is a JSON file. Render's free tier wipes it on redeploy. Move to Postgres (`schema.sql`) before real use.
- Vouching is off (`REQUIRE_VOUCH=1` turns on the two-vouch rule). New spots need approval (`AUTO_APPROVE_SPOTS=1` skips it).
- Prayer times and qibla are sample values. Tafsir, hadith, Spanish text and the advisor are placeholders (licenses and a source library needed).
- Quran.com, verse audio and radio links are called from the browser and were not testable from the build workspace. Check them on a phone.
- Alarms and background location are limited in a web app. `native/` holds an untested React Native version for later.

## Run
`npm start` (Node 18+). Deploy: Render, New Web Service, pick this repo (render.yaml is included).
