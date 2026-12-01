# #wood solutions — 3D promo video (60 s, vertical 9:16)

A beat-synced 3D promotion video for **#wood solutions — Ideas Beyond Limits**
(websites, mobile apps, e-commerce, billing/CRM/ERP, software, AI automation,
branding, social media creatives, motion graphics videos, digital marketing).

Built with [Remotion](https://www.remotion.dev) + Three.js (React Three Fiber).
Output: 1080×1920, 30 fps, 62 s — ready for YouTube Shorts, Instagram Reels,
Facebook Reels and WhatsApp Status.

## Story (synced to the music, 95 BPM)

| Time | Music | Scene |
|---|---|---|
| 0–5 s | synth drop (energetic opening) | Hook: "Is your business ONLINE yet?" + 3D `#` powers on |
| 5–10 s | | Search on a 3D phone: "Can they FIND YOU?" |
| 10–20 s | | Journey: Idea → Design → Develop → Launch → Grow |
| 20.2 s | **bass chorus hits** | 3D **#wood solutions** logo slam |
| 22.7–35 s | bass every beat | 10 services on a 3D helix, one every 2 beats |
| 35.4 s | synth lead | Rocket launch: "Ideas Beyond Limits" |
| 40.4 s | **full drop** | MORE visibility / customers / efficiency / growth |
| 45.5 s | | Industries city, one per beat |
| 50.5 s | | Why choose #wood solutions |
| 54.3–62 s | song ends | Call to action: WhatsApp 96401 17138 |

All timing lives in `src/timing.ts` (beat grid). Scenes are in `src/scenes/`.

## Music (original, royalty-free)

`public/music/wood-theme.wav` is an original track composed in code for this video
(`scripts/compose-music.py`: 95 BPM, F minor, Fm–Db–Ab–Eb, own melody, drums, sound effects).
Every kick, impact and whoosh sits on the same beat grid as the visuals. No third-party
music is used, so it is safe for YouTube, Instagram, Facebook and paid ads.

```bash
pip install numpy scipy soundfile pedalboard pyloudnorm
python3 scripts/compose-music.py public/music/wood-theme.wav   # deterministic, ~15 s
```

## Re-render

```bash
npm i
# Render (any Chrome/Chromium works; pass its path):
npx remotion render Promo out/wood-solutions-promo.mp4 --gl=angle --crf=17 \
  --audio-codec=aac --audio-bitrate=320k --browser-executable=/path/to/chrome-headless-shell
# Version without music (for adding licensed / royalty-free music in-app):
npx remotion render PromoNoMusic out/wood-solutions-promo-no-music.mp4 --gl=angle --crf=17
```

Preview and edit live: `npx remotion studio`.

Other scripts:
- `node scripts/make-textures.mjs` — re-renders the phone/laptop screen mockups (`public/tex/`).
- `node scripts/make-glyphs.mjs` — rebuilds 3D letter shapes (`src/data/glyphs.json`).
- `scripts/stills.sh "0,300,600" name` — renders preview stills + contact sheet.

## Optional: "Closer" edit

An earlier version used an edit of "Closer" (The Chainsmokers) — a copyrighted song, not
included here. `scripts/make-audio.sh <instrumental>` rebuilds that edit into
`public/audio/closer_cut.wav` if you own a licence; point `<Audio>` in `src/Promo.tsx` at it.
