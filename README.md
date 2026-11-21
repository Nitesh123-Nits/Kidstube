# Nanhi Seekh · नन्ही सीख

A kid-safe **learning-video PWA** for Nursery to Class 5, in English and Hindi only. It has rhymes, ABC and phonics, varnamala, ginti, tables and pahada, shapes and animals, science, moral stories, and good-habit and positive-word songs, plus a vertical **Reels** feed of short learning clips.

## Why it's safe

| Risk on normal YouTube | How Nanhi Seekh handles it |
|---|---|
| Search leads anywhere | **No YouTube search.** The app can only play IDs listed in `videos.js` or IDs a parent adds behind the PIN. |
| Related videos and end screens | The YouTube frame can't be touched (`pointer-events:none` plus a shield layer). The app covers the pause and end states with its own poster and "Well done!" card. |
| Tapping the logo or title opens YouTube | That isn't possible because no touch ever reaches the iframe. There are no outbound links. |
| Shorts feed with random content | Reels use a separate hand-picked list of short learning clips only. |
| Deleted or blocked videos | Detected automatically (thumbnail check plus player error codes 100/101/150), then hidden and skipped. |
| Endless watching | A daily screen-time limit (Parent Zone) shows a friendly "Time to rest 🌙" lock that only the PIN can open. |
| Tracking | Uses `youtube-nocookie.com` embeds. No accounts and no analytics. Everything stays in `localStorage`. |

YouTube can still show its own short ads on some videos. This app can't control that. Tip: use **Android App Pinning** or **iOS Guided Access** to keep the child inside the app.

## Features
- 121 curated videos in 10 categories, plus 24 reels
- Language filter (All / English / हिंदी) and class filter (Nursery–KG / Class 1–5)
- Big kid-friendly controls: play/pause, previous/next, seek, fullscreen, ❤️ favourites
- **Parent Zone** (4-digit PIN): daily limit, autoplay on/off, add videos by link, hide any video, re-check unavailable ones, export/import a backup, change the PIN
- Installable and works offline for the app shell (videos need internet)

## Deploy on GitHub Pages
```bash
git init && git add . && git commit -m "Nanhi Seekh PWA"
git branch -M main
git remote add origin https://github.com/Nitesh123-Nits/kidstube.git
git push -u origin main
```
On GitHub, go to **Settings → Pages → Deploy from branch → `main` / root**. The app goes live at
`https://nitesh123-nits.github.io/kidstube/`. Open it on the phone and choose **Add to Home screen**.

> It must be served over **https** (GitHub Pages already is) for the service worker and the YouTube player to work. Opening `index.html` as a file won't work.

## Adding videos
- **Quick:** Parent Zone → *Add a video* → paste the link, type a title, and pick a category, language and class.
- **Permanent, for everyone:** add a line to `VIDEOS` (or `REELS`) in `videos.js`:
  ```js
  { id: 'XXXXXXXXXXX', t: 'Title for the child', c: 'rhymes', l: 'en', lv: 'little' },
  ```
  After changing files, bump `VERSION` in `sw.js` so installed apps update.

## Structure
```
index.html            layout (views, locked player, lock screen, tabs)
styles.css            design
videos.js             the whitelist (categories, videos, reels)
app.js                router, player, reels, parent zone, screen time
sw.js                 offline cache for the app shell, fonts and thumbnails
manifest.webmanifest  install metadata
icons/                app icons
```
