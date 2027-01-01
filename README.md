# In This Town

![In This Town](public/og.png)

Write a script that starts with **"In this town…"**, describe the place, and AI builds it out of glossy toy bricks, stages every line, and cuts it together as a vertical short — with one-word captions, speech bubbles, music, sound effects, and the deep deadpan narrator voice from "In this town" shorts.

## How it works

- **AI director** (`api/direct.js`) — Claude reads your script and returns a scene plan: buildings, characters and outfits, and for every line a camera shot, who moves where, facial expressions and chat bubbles. Movements follow the words literally ("Bob never jumped" → Bob shakes his head; dialogue shows as a bubble instead of being acted out).
- **Narrator** (`api/voice.js`) — ElevenLabs' stock **Adam** voice with word timestamps, played back 1.25x faster with the pitch rising along (the sped-up sound those shorts have), and captions highlighted in sync. Without a key, the page uses a free natural voice treated the same way ([Kokoro](https://github.com/hexgrad/kokoro), loaded from jsDelivr and Hugging Face, about 90 MB once, then run in the browser; computers fetch it on first play, phones ask first), and falls back to the best voice on the device.
- **Renderer** (`src/app.html`) — three.js: shiny plastic with sky reflections, a studded baseplate, brick walls and stepped roofs, 6-part blocky avatars with eleven sculpted hairstyles, twelve kinds of creature (monster, werewolf, demon, zombie, skeleton, ghost, robot, alien, vampire, dragon, dinosaur, slime) that share the same moves, walk-in buildings with four walls, furniture and doors that swing open for people, indoor cameras, jointed bodies (knees, elbows, a waist) with feet that plant as they walk, a route planner so people use doors and go around things, and a camera director with snap zooms, a whip-pan on the last shot, and angles that avoid buildings. Music and sound effects are synthesized with Web Audio.
- **My videos** — every build is saved in the browser (up to 30) to replay, remix or delete.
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
