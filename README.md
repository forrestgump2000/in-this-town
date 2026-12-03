# In This Town

![In This Town](public/og.png)

Write a script that starts with **"In this town…"**, describe the place, and AI builds it as a blocky game world, stages every line, and films it as a vertical short — with word-by-word captions, bubble chat, and the deep deadpan narrator voice from "In this town" shorts.

## How it works

- **AI director** (`api/direct.js`) — Claude reads your script and returns a scene plan: buildings, characters and outfits, and for every line a camera shot, who moves where, facial expressions and chat bubbles. Movements follow the words literally ("Bob never jumped" → Bob shakes his head; dialogue shows as a bubble instead of being acted out).
- **Narrator** (`api/voice.js`) — ElevenLabs' stock **Adam** voice with word timestamps, so captions highlight in sync. If the voice isn't configured, the page falls back to a device voice.
- **Renderer** (`src/app.html`) — three.js: smooth-plastic parts on a grid baseplate, 6-part blocky avatars with rounded heads and name tags, a game-style HUD (chat log, player list), and a camera director that cuts between aerial, wide, close, low and orbit shots.
- **Quick build** works with no keys at all: it stages the script from keywords.

## Setup

Set these environment variables in Vercel (Project → Settings → Environment Variables):

| Variable | What it's for |
| --- | --- |
| `ANTHROPIC_API_KEY` | AI director (Claude) |
| `ELEVENLABS_API_KEY` | Narrator voice |
| `ELEVENLABS_VOICE_ID` | Optional. Defaults to Adam (`pNInz6obpgDQGcFmaJgB`) |

Both routes have a small per-IP rate limit. For a busy public site, add Vercel Firewall rate limiting too, since every build and every narrated line costs API credit.

## Develop

```bash
npm install
npm run build      # writes public/index.html and dist/artifact.html from src/app.html
vercel dev         # serves the site and the /api routes locally
```

`dist/artifact.html` is the same app packaged as a Claude artifact; there it uses Claude through the artifact runtime instead of `/api/direct`.
