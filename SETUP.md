# Setup, step by step

## 1. Run the app on your phone (about 15 minutes)
1. On a computer, install Node.js (nodejs.org, the LTS version).
2. Get the code: `git clone https://github.com/genxzvisionmedia-hubble/pray-with-me` and open that folder in a terminal.
3. Run `npm install`, then `npx expo install --fix`, then `npx expo start`.
4. On your phone, install the free **Expo Go** app. Scan the QR code the terminal shows.
5. If something breaks, copy the error and paste it to Claude.

## 2. Backend (later, when the app screens feel right)
1. **Database:** make a free project at supabase.com. Open its SQL editor and paste `server/schema.sql`.
2. **Text codes:** make an account at twilio.com and add Twilio Verify. Keep the keys private.
3. **Host:** put `server/` on render.com (free tier works to start). Add the database address and Twilio keys as environment variables there.
4. Then ask Claude to fill in `server/index.js` and connect the app to it.

## 3. Putting it in the App Store and Google Play (much later)
- Apple Developer account: $99 a year. Google Play: $25 once.
- Build with Expo's EAS service (`npx eas build`).
