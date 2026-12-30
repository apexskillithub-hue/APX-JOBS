# APX WORK'S Admin Mobile

Separate Expo / React Native app for APX WORK'S administrators. It uses the existing APX-JOBS Supabase project and does not modify the public website.

## Current scope
- Supabase email/password sign-in
- Authorization check against `public.app_admins` for every signed-in user
- Dashboard counts for candidates, companies, jobs, applications, course enquiries, and training students
- Read-only lists for jobs, applications, course enquiries, and training students
- Final-Year Projects: student intake, project scope, quotation and advance/balance tracking, mentor assignment, milestones/status, demo and delivery dates, and handover links
- Session persistence with AsyncStorage
- Android APK build profile through EAS

## Configure
1. Install Node.js LTS and the Expo CLI tooling.
2. Copy `.env.example` to `.env`.
3. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the existing APX Supabase project's URL and publishable key. Never put a service-role key in a mobile app.
4. From this directory run `npm install`, then `npx expo start`.
5. Scan the Expo Go QR code on an Android phone to test.

## Android APK
After testing and configuring an Expo/EAS account:
- `npm install -g eas-cli`
- `eas login`
- `eas build -p android --profile preview`

The preview profile creates an installable APK. The production profile can be used for Play Store preparation.

## Security notes
- Mobile client uses only the Supabase publishable/anon key.
- Admin access is checked by the existing `app_admins` table and existing Supabase RLS policies.
- Do not add service-role credentials to Expo environment variables.
- Existing website and production branch are not changed by this work.
