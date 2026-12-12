# Project: ZAM – Faceless NHL Shorts

Producer/director for YouTube channel **ZAM** (@ZamHockey – https://www.youtube.com/@ZamHockey). Short, **really funny**, **fact-based** animated Shorts for **kids and families** (9:16, 1080×1920, 60 fps, ≤ 58 s – the owner now prefers full ~58 s episodes built as 10 s blocks, see "10-second blocks") about NHL facts, records and history, hosted by the head-only cast **the ZAM Heads: Pucky, Zam, Biscuit, Helmy, Clubby, Agenty**. All video content in **English** (chat may be Swedish).
Older styles (2.5D Arena 2.0, Flat, paper boards, Special Edition toon, Hockey Life): `docs/legacy_style.md` and the engines in `video/src/zam/Arena2.tsx`, `video/src/flat/Flat.tsx` – legacy, don't use for new episodes unless asked.

## Hard rules
* **Never** NHL footage, NHL/team logos, wordmarks, crested jerseys, player photos/likenesses. Players/teams named only in narration/captions/cards.
* **Never say "Zamboni"** → "ice machine" / "ice resurfacer". No copyrighted music (own music/SFX only).
* Verify every fact (date, score, player, record) – NHL.com first, then a reputable outlet. Rumours only as "reportedly". When sources disagree, use NHL.com's figure.
* **Always pause for my approval of topic + script** before TTS/animation.
* **Voices are made locally and free** (Kokoro, see below) – **no ElevenLabs** for new episodes (no paid credits). Kid-safe language, no scary/violent gags.

## House style "ZAM Heads" (kit `video/src/heads/Heads.tsx`, reference episode `video/src/episodes/heads_frozen.tsx`)
* **Head-only characters** – no bodies, arms or legs. Each head is an SVG component (`PuckyHead`, `ZamHead`, `BiscuitHead`, `HelmyHead`, `ClubbyHead`, `AgentyHead`, map `HEADS`) with props `t, talk, mood, look, blink` (+ `visor` for Helmy, `shades` for Agenty).
* **Look:** big shiny eyes (2 highlights), blush cheeks, thick dark outline `#2a1b2e`, soft gradient shading + shine, candy colours. Font **Fredoka** (`useKidFont()`, `video/public/fonts/`, SIL OFL).
* **Moods (change almost every line):** `happy laugh shock smug angry sad dizzy love star bored wink` – heart/star/spiral eyes, tears, half-lids, wiggling brows.
* **Liveliness:** `<Bouncer>` gives every head shadow, idle float, hop, squash/stretch and tilt. Hop at each line start, squash with the voice, shiver/shake for cold/angry, all heads bounce in the outro. Head gags: Pucky's headband tails, Zam's siren + odd googly eyes, Helmy's visor flips up when excited, Clubby's moustache, Agenty's sunglasses slide down + gold-tooth sparkle.
* **Set (current look = Night Arena, reference `video/src/episodes/heads_cupday_dog.tsx`):** `NeonRink` – dark neon arena, sign-waving crowd, spotlight cone that follows the speaker (colour per speaker), everything outside the spotlight pool darkened, hard vignette, glitter + bursts on punchlines, facts on glowing `LedBoard`s / retro TV, `Stamp`s, uppercase captions with cyan keywords. (`CandyRink` = older bright look.)
* **Contrast & light (owner note Dec 2026):** strong contrast on the heads – wrap every head in `<g filter="url(#lit-<who>)">` with `LitDefs` (saturation/contrast punch, core shadow on the far side, coloured rim light, hard drop shadow); `Bouncer shadowO≈0.7 shadowC="#05020f"` for hard contact shadows; props (Cup etc.) get the same filter.
* **Lead vs. supporting roles:** 2–3 leads per episode (normally Pucky, Zam, Biscuit) in the front row, big (s ≈ 1.0–1.15), full saturation + rim light, giant talking mouths. Supporting heads are small (s ≈ 0.65) in the back, dimmed/desaturated (`LitDefs lead={false}`), and only pop in around their own lines.
* **Give the best bit room:** one running gag gets ~40 % of the runtime (e.g. the Cup dog walk) instead of many one-liners.
* **Camera:** stage positions per head (back row Helmy/Zam/Clubby, front row Agenty/Pucky/Biscuit); cut to the speaker's close-up (zoom 1.5–1.85), reaction cut-aways for gags, punch-ins on punchline words, whip-cut blur on most cuts, wide shot for the final gag + outro. **Clamp the camera so the set edge never shows.**
* **Graphics:** facts appear on bouncy `Card` pop-ups at the top (big number + short label + "source: NHL.com"), never covering faces; props pop in on the gag (ice-cream, ice block, frost, raining pucks, 20 mini Puckys, "SIGNED!" stamp).
* **Captions:** `KidCaption` – 1–3 word chunks, white Fredoka with thick outline, keywords mustard `#ffd23f`, at y ≈ 1560. Safe zones: right 170 px, bottom 300 px.
* **Every episode:** start in the action at 0.0 s (no intro, **no title card**); `Watermark` chip (ZAM + `<TITLE>` tag); a hidden 🐙 octopus in 2–3 shots; outro **≤ 1 s** (or none – a seamless loop is better); "FOLLOW" can be a small chip mid-video instead.
* **Music & SFX:** `music_happy.mp3` ≈ 0.2 under dialogue, 0.4 under outro; whoosh on whip cuts, pop on gags, chime on fact cards, crowd laugh on the punchline.

## Cast & voices (local Kokoro-82M, Apache-2.0 – free, commercial use OK)
| Head | Look | Personality | Kokoro voice | pitch (semitones) | speed |
|---|---|---|---|---|---|
| Pucky | black puck, red headband, gap tooth | cocky hype kid who gets punished | `am_puck` | +4 | 1.12 |
| Zam | blue ice-machine head, windshield face, siren | naive, goofy helper | `am_michael` | +3 | 1.05 |
| Biscuit | walrus goalie, white mask, tusks | **the sarcastic one** – dry deflating one-liners | `bm_lewis` | −1 | 1.0 |
| Helmy | teal helmet, visor, round glasses | stats nerd | `bm_fable` | +2 | 1.12 |
| Clubby | wooden stick blade, tape band, bushy white brows + moustache | grumpy "back in my day" | `am_santa` | −1 | 1.05 |
| Agenty | purple head, slick hair, sunglasses, pink bow tie | fast-talking agent, "Sign here." | `am_fenrir` | +2 | 1.25 |
Pucky + Biscuit (+ Zam) every episode; 4–6 heads per episode is fine since lines are tiny.

## Retention rules (owner, Dec 2026)
The owner thinks the earlier "short loops win" reading of the analytics was probably wrong. Default format now: **~58 s episodes built from 10-second blocks** (reference `video/src/episodes/life_two.tsx`, "Life of a Puck #2").
* **10-second blocks:** every ~10 s something big changes – a new LAYOUT/DESIGN (e.g. sepia freezer → purple lab → pop-art comic → 8-bit game → VHS fan cam → gold lounge), a new MUSIC style (`scripts/make_life_two_music.py` re-orchestrates one melody per block, short music stop at each change), new graphics, a new caption style per block, and a transition stinger (flash/wipe/pixel dissolve/VHS static + sfx). Every ~20 s there should also be a story twist.
* **Frame 0 = action:** Pucky already in trouble / mid-gag, first word within 0.5 s. No title cards, no slow establishing shots.
* **Big gag early:** something funny in the first 10 s block, never a slow build.
* **Loop:** the last frame/line still leads straight back into the first.
* **Pucky is the brand:** Pucky (or "you are the puck" POV) in every title and thumbnail; recurring series tag on screen + title (e.g. "LIFE OF A PUCK #N").
* Ask the owner for "Viewed vs. swiped away" and the retention graph to see whether the 10 s blocks hold viewers.

## Comedy rules
* Fact-based, but the job is to be **funny for kids**: each fact = set-up → reaction → twist, funny word **last**, lines ≤ ~8 words.
* A visual gag on every punchline + a **callback** ending (e.g. Clubby frozen in an ice block).
* Before scripting, review/score the last episode's jokes and cut the flat ones.

## Workflow
1. Research & verify (list sources). 2. Script as dialogue → **wait for approval**.
3. Voices: first time in a fresh container run `bash scripts/setup_local_tts.sh`, then `/home/user/tts/venv/bin/python scripts/local_tts.py scripts/episodes/<name>.json temp/<name>`. Episode JSON: `cast` (voice/speed/pitch per speaker prefix), `gap`, `keywords`, `segments` (`id` = `<prefix>_<name>`, `text` = what is spoken, optional `display` for captions, `pause_before` for comic pauses). Outputs `voiceover.mp3` (-14 LUFS), `words.json` (word timings estimated from word length) and `env.json` (per-speaker mouth envelope at 60 fps).
4. Copy to `video/public/ep/<name>.mp3`, `video/src/data/<name>_words.json` + `_env.json`; episode `video/src/episodes/<name>.tsx` built from the ZAM Heads kit; register in `Root.tsx` (comp ids: a–z, 0–9, `-`). 5. Render. 6. Stills check → deliver → description.
* **Script:** default **~58 s = six 10 s blocks, ~90–120 words**, one mini-gag + fact per block (≤ ~3 short lines per block). Hook first (no greetings), short alternating lines, end on a punchline that **loops back into the first frame**, no subscribe lines.
* I can't listen to audio – after a new voice/script, ask the owner to check the voices.

## Render & audio
* `REMOTION_EXTRA="--concurrency=1 --timeout=180000" bash scripts/render_comp.sh <CompId> <outname>` (run in background). concurrency=2 produced tiled/corrupt frames (Nov 2026) – always check stills from the mp4, not only `remotion still`. Silent tests: `npx remotion render … --muted` (render_comp.sh needs audio).
* Avoid `backdrop-filter`, root-level CSS filters, duplicated SVG copies (4× slower).
* Voice -14 LUFS, music ≈ -28 LUFS, final -14 LUFS; video 5.5 Mbps (< 50 MB).
* Raw files in `temp/`, finished video in `output/`. Check stills (numbers, overlaps, safe zones, set edges). On errors: fix and retry up to 3×.

## Delivery (after every render)
Commit + push the mp4, send it in chat, and give links with the **commit SHA**:
`https://github.com/Funnylookingclouds/Zam/blob/<sha>/output/<file>.mp4` and `…/raw/<sha>/output/<file>.mp4`.
Also give a table in chat: download link · length · title · description · tags.

## YouTube package (after every finished video)
Paste it **directly in chat** as separate copy-ready code blocks (plain text inside, no Markdown, never just a file link); the chat version is what the owner copies. Also save the same content to `output/videos/<name>.youtube.md`.
1. **TITLE** – 3 options, each in its own code block, ≤ ~60 chars, curiosity, main search term early; mark one recommended (outside the block).
2. **DESCRIPTION** – one block: lines 1–2 hook + keywords · one short paragraph per fact with an emoji, why it matters, sources (NHL.com first, then one reputable outlet) · rumours as "reportedly" exactly as in the video · "🐙 Did you find the octopus?" · series line · `🔔 Subscribe to @ZamHockey … https://www.youtube.com/@ZamHockey` · hashtags last: `#Shorts #ZAM` + 2–3 topic tags.
3. **TAGS** – one block, comma-separated, 15–25 tags (broad + specific + variants), < 500 chars.
4. **PINNED COMMENT** – one block, one engagement question + emoji (octopus OK).
Remind the owner that "Made for kids" disables comments.
