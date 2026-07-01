# Spotify Clone

A front-end Spotify clone built with plain HTML, CSS, and JavaScript — a dark, grid-based UI with Home, Playlist, and Search views, a persistent bottom player, and audio streamed from Supabase Storage.

![screenshot](blabala22_0-1749309704433.png)

## Features

- **Home view** — horizontally scrollable "New Music Friday" and "Made For You" rows
- **Playlist view** — track listing with title, artist, album, and duration
- **Search** — live, client-side filtering across title/artist/album
- **Sidebar library** — clickable playlists (`Liked Songs`, `mAn`, `Feel Good Anthems`, etc.)
- **Bottom player** — play/pause, previous/next, seek bar, volume, and a "Now Playing" panel
- **Audio streaming** — fetches signed URLs from a Supabase Storage bucket, with automatic fallback to a bundled local MP3 if Supabase is unavailable

## Tech stack

- Vanilla JavaScript (no framework/build step) — [app.js](app.js), [index.html](index.html), [styles.css](styles.css)
- [Supabase](https://supabase.com/) JS client for audio storage (signed URLs)
- Firebase scaffolding for future backend work — Firestore rules/indexes, Cloud Functions ([functions/](functions/)), and Data Connect ([dataconnect/](dataconnect/)) — not yet wired into the front end

## Getting started

This is a static site with no build step. Serve the project root with any static file server, for example:

```bash
npx serve .
# or
python -m http.server 8000
```

Then open `index.html` in your browser.

### Configuring audio storage

Track audio is streamed from a Supabase Storage bucket. Update the credentials at the top of [app.js](app.js) with your own project:

```js
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key';
const SUPABASE_BUCKET = 'your-bucket-name';
```

If Supabase isn't configured or a signed URL can't be fetched, playback falls back to the local `song.mp3` file.

## Project structure

```
.
├── index.html              # App shell / markup
├── app.js                  # UI state, rendering, playback logic
├── styles.css               # Styling
├── functions/               # Firebase Cloud Functions (scaffold)
├── dataconnect/              # Firebase Data Connect schema/config (scaffold)
├── spotify2/                 # Secondary Node/Firebase Functions scaffold
├── firestore.rules           # Firestore security rules
└── firestore.indexes.json    # Firestore composite indexes
```

## Notes

- Track metadata is hardcoded in [app.js](app.js); there's no admin/upload UI yet.
- The Firebase pieces (`functions/`, `dataconnect/`, `spotify2/`, Firestore rules) are scaffolding for a future backend and aren't currently called by the front end.
