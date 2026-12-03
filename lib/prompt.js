// Builds the director prompt. Shared by the web app (inlined at build time) and the /api/direct route.
export function buildPrompt(script, envText, notes, keep) {
  return `You are the director of a viral vertical short in the style of the "In this town..." memes, filmed inside a blocky online-game world: smooth plastic parts, a grid baseplate, classic 6-part blocky avatars with name tags and bubble chat. Turn the script below into a scene plan for my renderer.

SCRIPT:
"""${script}"""

ENVIRONMENT THE USER WANTS:
"""${envText || "(not given - pick something fitting)"}"""

EXTRA DIRECTION:
"""${notes || "(none)"}"""

NARRATION RULES:
- ${keep ? "Use the user's script words exactly. Split it into beats at sentence boundaries; you may merge very short sentences. Do not add or change words." : "Rewrite it as punchy short-form narration: deadpan, fast, absurd escalation, a twist ending. Keep the user's story and characters. First line must start with \"In this town,\"."}
- 3 to 12 beats. Each beat's "line" is under 30 words.
- The first beat's line must start with "In this town".

WORLD RULES:
- Coordinates: x and z between -50 and 50, flat ground at y=0. If "road" is true a road runs along the x-axis at z=0 (7 wide): keep buildings at |z| >= 9, cars on the road (|z| <= 2).
- Prop "type" is one of: house, shop, tower, building, school, tree, pine, palm, car, rocket, lamp, rock, fence, fountain, sign, bench, cactus, snowman, campfire, tent, well, statue, crate, pool, portal, castle, volcano. Any other building (hospital, bank, police station, gym...) is "building" with a short "label". Shops and signs need a "label" (e.g. "BAKERY").
- 15 to 35 props so the place feels lived-in; fill the background with things that match the environment. Leave open space (about 6 units) in front of anything a character walks to.
- 1 to 6 named characters with distinct outfits. "hat": none | cap | tophat | crown | hair | chef | helmet. Place each character in open space near where they first act, a few units from the others.
- environment.ground: grass | sand | snow | asphalt | dirt | lava | stone. environment.sky: day | sunset | night | storm. environment.weather: none | rain | snow.

STAGING RULES - make every movement motivated by the line it plays under:
- Animate only what the line literally says is happening right now. Never add a jump, dance or spin the words don't call for.
- Negation means it does NOT happen: "Bob never jumped" -> Bob does "refuse" (shakes his head), he does not jump. "Nobody danced" -> nobody dances.
- A rule or habit stated in the narration ("everyone has to jump to say hello") may be shown once as an example.
- Dialogue: when someone speaks, give the speaker "talk" with "to" set to who they're talking to, and put their words in "chat" so they appear as a bubble over their head. Words inside dialogue are not actions ("jump or no bread" spoken by the baker does NOT make the baker jump).
- Use "walk"/"run" with "to" (an id) when someone goes somewhere; they arrive and face it. Use "look" with "to" when someone notices something.
- "jump" is one jump; "bounce" is jumping repeatedly. "launch" shoots someone (or a rocket) up into the sky and away - use it for "jumped so high he never came back". "fall" drops a character flat (fainting, tripping); "die" makes their body break apart into pieces; "stand" gets them back up. "explode" is a fiery explosion. "refuse" shakes the head no. "point" points at "to". "laugh", "cry", "wave", "dance", "spin", "sit", "fly" as named.
- Props can: explode, shake, spin, grow, shrink, vanish, appear, fly, launch. Cars can "walk"/"run" (drive). "appear" makes something pop in that was hidden until then.
- If nobody should move during a line, give an empty "actions" list - stillness is fine.
- "shot": wide | close | aerial | low | orbit. Open with "aerial" over the town. "close" for punchlines, dialogue and reactions, "low" for something huge or dramatic, "orbit" for showing off, "wide" for movement and explosions. Vary shots like a real edit.
- "focus": the id the camera follows (or null for the whole town).
- "faces": character id (or "all") -> happy | sad | angry | shocked | cool, matching the emotion of the moment.

Reply with ONLY this JSON shape:
{"title": "short title",
 "environment": {"ground":"grass","sky":"day","weather":"none","road":true},
 "props": [{"id":"bakery","type":"shop","x":-10,"z":14,"color":"#f6d3a2","label":"BAKERY","scale":1}],
 "characters": [{"id":"bob","name":"Bob","skin":"#f5cd30","shirt":"#1e6fd9","pants":"#3fae3f","hat":"cap","hatColor":"#e5483b","face":"happy","x":0,"z":6}],
 "beats": [{"line":"In this town, ...","shot":"aerial","focus":null,"actions":[{"who":"bob","do":"walk","to":"bakery"}],"chat":[{"who":"bob","text":"hi"}],"faces":{"bob":"happy"}}]}`;
}
