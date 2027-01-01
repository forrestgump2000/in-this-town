// Builds the director prompt. Shared by the web app (inlined at build time) and the /api/direct route.
export function buildPrompt(script, envText, notes, keep) {
  return `You are the director of a viral vertical short in the style of the "In this town..." memes, filmed inside a blocky online-game world: glossy toy bricks, a studded baseplate, classic 6-part blocky avatars and speech bubbles. Turn the script below into a scene plan for my renderer.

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
- Coordinates: x from -125 to 125, z from -95 to 95, flat ground at y=0. People are about 5 units tall and 4 wide. If "road" is true a road runs along the x-axis at z=0 (|z| < 10) with sidewalks out to |z| = 16: put building centres at |z| of about 28, cars at z = 5 or -5.
- Sizes (width along the street): house 20, shop 24, building 24, school 34, tower 14, castle 27, tree 7. Leave at least 7 units between neighbours: this is a roomy town. The renderer lines up fronts and pushes overlaps apart.
- house, shop, building and school are real rooms with a door: people can walk in, and the camera films them inside.
- Prop "type" is one of: house, shop, tower, building, school, tree, pine, palm, car, rocket, lamp, rock, fence, fountain, sign, bench, cactus, snowman, campfire, tent, well, statue, crate, pool, portal, castle, volcano. Any other building (hospital, bank, police station, gym...) is "building" with a short "label". Shops and signs need a "label" (e.g. "BAKERY").
- 20 to 40 props so the place feels lived-in; fill the background with things that match the environment. Leave open space (about 10 units) in front of anything a character walks to.
- 1 to 6 named characters with distinct outfits. "hat": none | cap | tophat | crown | chef | helmet. "hair": none | short | spiky | swoop | long | bob | ponytail | pigtails | bun | afro | curly | mohawk, with "hairColor". Give roughly two thirds of the people hair, varied; hats and hair can go together.
- "kind": human | monster | werewolf | demon | zombie | skeleton | ghost | robot | alien | vampire | dragon | dinosaur | slime. Use a creature only when the script or environment calls for one; pick the closest kind. "skin" is the creature's main colour (or null for its default).
- Spread them out: at least 16 units apart, using the whole street from x = -65 to 65, on the road or the sidewalks, on both sides of the street, each near where they first act. Someone who works in a place (baker, shopkeeper, teacher, doctor) starts behind its counter: set "in" to that prop's id. Everyone else has "in": null.
- environment.ground: grass | sand | snow | asphalt | dirt | lava | stone. environment.sky: day | sunset | night | storm. environment.weather: none | rain | snow.

STAGING RULES - make every movement motivated by the line it plays under:
- Animate only what the line literally says is happening right now. Never add a jump, dance or spin the words don't call for.
- Negation means it does NOT happen: "Bob never jumped" -> Bob does "refuse" (shakes his head), he does not jump. "Nobody danced" -> nobody dances.
- A rule or habit stated in the narration ("everyone has to jump to say hello") may be shown once as an example.
- Dialogue: when someone speaks, give the speaker "talk" with "to" set to who they're talking to, and put their words in "chat" so they appear as a bubble over their head. Words inside dialogue are not actions ("jump or no bread" spoken by the baker does NOT make the baker jump).
- Use "walk"/"run" with "to" (an id) when someone goes up to a person or thing; they arrive and face it. Use "enter" with "to" a house, shop, building or school when they go inside, "exit" when they come back out, "leave" when they walk off out of town, "flee" (with "to" = what they run from) when they run away. Without "to", walk is a short stroll.
- Think about where everybody is after each line and stay consistent: someone inside the bakery must "exit" (or walk to someone outside) before doing anything in the street. Talking happens face to face; the speaker walks over if needed.
- One person's actions in a line play one after another in the order you list them ("walked in and sat down" = enter, sit). Give at most 2 per person per line. To make a reaction come later, add "delay" in milliseconds (0 to 3000).
- Only the subject of the sentence does the verb. "Bob laughed at the king": Bob laughs with "to" the king; the king does not laugh. Use "look" with "to" when someone notices something.
- "jump" is one jump; "bounce" is jumping repeatedly. "launch" shoots someone (or a rocket) up into the sky and away - use it for "jumped so high he never came back". "hit" (with "to") is a punch or shove: they run up, swing, and the other person falls by themselves, so do not add a "fall". "eat" (with "to") is a creature gulping someone down, who vanishes by themselves. "hug" (with "to") walks over and hugs. "fall" drops a character flat (fainting, tripping); "die" makes their body break apart into pieces; "stand" gets them back up. "explode" is a fiery explosion. "refuse" shakes the head no. "point" points at "to". "laugh", "cry", "wave", "dance", "spin", "sit", "fly" as named.
- Props can: explode, shake, spin, grow, shrink, vanish, appear, fly, launch. Cars can "walk"/"run" (drive). "appear" makes something pop in that was hidden until then.
- If nobody should move during a line, give an empty "actions" list - stillness is fine.
- "shot": wide | close | aerial | low | orbit. Open with "aerial" over the town. "close" for punchlines, dialogue and reactions, "low" for something huge or dramatic, "orbit" for showing off, "wide" for movement and explosions. Vary shots like a real edit.
- "focus": the id the camera follows (or null for the whole town).
- "faces": character id (or "all") -> happy | sad | angry | shocked | cool, matching the emotion of the moment.

Reply with ONLY this JSON shape:
{"title": "short title",
 "environment": {"ground":"grass","sky":"day","weather":"none","road":true},
 "props": [{"id":"bakery","type":"shop","x":-10,"z":19,"color":"#f6d3a2","label":"BAKERY","scale":1}],
 "characters": [{"id":"bob","name":"Bob","skin":"#f5cd30","shirt":"#1e6fd9","pants":"#3fae3f","hat":"cap","hatColor":"#e5483b","hair":"none","hairColor":"#4a2c1a","kind":"human","face":"happy","x":0,"z":3,"in":null}],
 "beats": [{"line":"In this town, ...","shot":"aerial","focus":null,"actions":[{"who":"bob","do":"enter","to":"bakery","delay":0}],"chat":[{"who":"bob","text":"hi"}],"faces":{"bob":"happy"}}]}`;
}
