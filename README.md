# Nanhi Seekh · नन्ही सीख


## 📲 Apps: Android, Windows, macOS, Linux
**[Download from Releases → Latest](https://github.com/Nitesh123-Nits/Kidstube/releases/latest)**: `.apk` for Android phones, `-Setup.exe` / `-Portable.exe` for Windows, `.dmg` for Mac (M1–M4 and Intel), `.AppImage` / `.deb` for Linux. Install steps: [apps/README.md](apps/README.md).

A kid-safe **learning-video PWA** for Nursery to Class 5, in English and Hindi only. It has rhymes, ABC and phonics, varnamala, ginti, tables and pahada, shapes and animals, science, moral stories, and good-habit and positive-word songs, plus a vertical **Reels** feed of short learning clips.

## Why it's safe

| Risk on normal YouTube | How Nanhi Seekh handles it |
|---|---|
| Search leads anywhere | **No search at all.** The app can only play IDs listed in `videos.js` or IDs a parent adds behind the PIN. |
| Related videos and end screens | The YouTube frame can't be touched (`pointer-events:none` plus a shield layer). The app covers the pause and end states with its own poster and "Well done!" card. |
| Tapping the logo or title opens YouTube | That isn't possible because no touch ever reaches the iframe. There are no outbound links. |
| Shorts feed with random content | Reels use a separate hand-picked list of short learning clips only. |
| Deleted or blocked videos | Detected automatically (thumbnail check plus player error codes 100/101/150), then hidden and skipped. |
| Endless watching | A daily screen-time limit (Parent Zone) shows a friendly "Time to rest 🌙" lock that only the PIN can open. |
| Tracking | Uses `youtube-nocookie.com` embeds. No accounts and no analytics. Everything stays in `localStorage`. |

YouTube can still show its own short ads on some videos. This app can't control that. Tip: use **Android App Pinning** or **iOS Guided Access** to keep the child inside the app.

## ♾️ Unlimited videos & reels — no setup needed
- **192 hand-picked videos + 24 reels** are built in.
- **Free mode (default, no key):** every section and Reels keep loading as the child scrolls. A hidden, muted YouTube player reads whole lists (up to 200 videos each) from trusted channels and topic playlists. Titles come from noembed.com, so the blocklist and topic filters still apply.
- **Optional API key** (faster, plus YouTube's own *Made for Kids* check on every video). With a **free YouTube Data API v3 key**:
- every section keeps loading new videos as the child scrolls (infinite scroll, hundreds per section)
- Reels never run out (each trusted channel's Shorts shelf)
- videos come only from **17 trusted kids' channels** (ChuChu TV, ChuChu TV Hindi, Super Simple Songs, CoComelon, Pinkfong, Pinkfong Hindi, Jack Hartmann, Kids Learning Tube, Dr. Binocs, Alphablocks, Numberblocks, Scratch Garden, Rock 'N Learn, Jugnu Kids, Infobells Hindi, KidsOne Hindi, MagicBox Hindi) plus hand-picked topic playlists

Every fetched video must pass all of these: comes from a trusted channel or playlist, YouTube marks it **Made for Kids**, it is embeddable/public/not live, its title passes a blocklist (scary, prank, gaming and so on), and for mixed channels its title fits the section's topic. Parents can block any video while it plays (🚫 + PIN) and add more trusted channels.

**Get a key (5 min):** go to console.cloud.google.com, create a project, then **APIs & Services → Library → YouTube Data API v3 → Enable**, then **Credentials → Create credentials → API key**. Restrict it to *Websites* `https://nitesh123-nits.github.io/*` and to *YouTube Data API v3*. Then either paste it in **Parent Zone → Unlimited videos**, or put it in `config.js` so every device gets it.
The free quota is 10,000 units a day. One page of 50 videos costs about 2 units, and results are cached on the device for 12 hours.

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
On GitHub, go to **Settings → Pages → Deploy from branch → `main` / root**. Once Pages finishes building, open the site on the phone and choose **Add to Home screen**.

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
app.js                router, player, infinite scroll, reels, parent zone, screen time
feeds.js              trusted channels/playlists, YouTube API feed engine, safety filters
config.js             optional baked-in API key
sw.js                 offline cache for the app shell, fonts and thumbnails
manifest.webmanifest  install metadata
icons/                app icons
```
