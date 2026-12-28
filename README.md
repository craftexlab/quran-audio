# Quran Audio

A minimal Quran listening app: all 114 Surahs, 19 reciters, Bangla translation,
Bangla tafsir (4 books), ayah-by-ayah sync with word highlighting, a real-audio
visualizer player, favorites, recently played, dark/light themes, English/বাংলা
interface, and PWA install support.

Built with Next.js (App Router) + TypeScript. Audio streams directly from the
Quran.com / MP3Quran CDNs. Quran text, translation and tafsir come from the
Quran.com API (proxied through `/api/quran` and cached for a day).

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start
```

No environment variables or API keys are needed.

> Note (v1.0.1): no folder name in this project contains square brackets,
> so every folder can be drag-uploaded through the GitHub website.
> Pretty URLs like `/surah/36` and `/reciter/afasy` still work via
> rewrites in `next.config.ts`.

## Deploy to Vercel (recommended: GitHub import)

1. Create a free account at https://vercel.com (sign in with GitHub).
2. Push this folder to a new GitHub repository.
3. In Vercel, click **Add New → Project**, import that repository.
4. Keep every setting as default (Framework: Next.js) and click **Deploy**.
5. After about a minute you get a live link like `quran-audio.vercel.app`.
   Every future `git push` updates the live site automatically.

## Deploy without GitHub (Vercel CLI)

```bash
npm i -g vercel
vercel          # follow the prompts, accept the defaults
vercel --prod   # publish to the production URL
```

## Notes

- The app is an installable PWA: open the live link on a phone and choose
  "Add to Home Screen" / "Install app".
- Playback position, favorites, theme and language are saved in the browser.
  After a reload the track is restored paused — browsers do not allow sound
  to start by itself, so tap play to resume.
- Word-by-word highlighting works for reciters whose recordings include
  timestamp data on Quran.com; others highlight ayah by ayah.
- A few reciters have no ayah-by-ayah audio files; in that mode the app
  clearly labels that it uses Mishari Rashid al-Afasy's ayah audio.
