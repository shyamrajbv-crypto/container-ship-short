# Production brief: The Metal Box Everyone Laughed At (v4 method)

Channel: `@mwone_ithenth` | Built strictly to `master-animated-shorts/SKILL.md` + `PRODUCTION_TEMPLATE_v4.md` + `LIGHT.md` + `ACTING.md` + `LOOK_MOTION.md`.

---

## 0. Standing instructions (always on, every short)

| # | Instruction | Done? | Where it shows |
|---|---|---|---|
| 1 | Objects as close as possible to the originals | [x] planned / building | `src/sets_harbor.tsx` (T2-SE-A1 160m × 20.7m, spar deck, 33ft boxes, ISO 1161 casting 178×162×118mm) |
| 2 | Inspiration taken from the web (real references) | [x] | Logged in §2 below & `SETS.md` |
| 3 | Built with Python + three.js, time taken (still-review rounds) | [ ] pending GitHub preview | `.github/workflows/render-preview.yml` (8 parallel workers) |
| 4 | Detailed object renders (multi-part, no primitive stand-ins) | [x] planned / building | `src/sets_harbor.tsx` |
| 5 | Sky, trees and relevant objects properly rendered | [x] planned / building | `src/nature.ts` sky/clouds + coastal ridges + animated waves |
| 6 | Additional details in the background | [x] planned / building | Manhattan/NJ skyline silhouettes, harbor gulls, moored ships, crane forests, 58 waiting trucks |
| 7 | Depth of field, always | [x] planned / building | `LightPost` with `ap` and `fd` on every camera key in `src/cues.ts` |
| 8 | Proper textures on every object (with bump) | [x] planned / building | `src/tex3.ts` / `src/tex2.ts` cached bumped materials (cobbles, planks, corrugated steel, riveted hull, burlap, asphalt, concrete, oil pipes) |

Extra instructions from the user for this short (verbatim):
- "lets do some did you know type explaining video than what if with 90~ seconds average"
- "for channel name `@mwone_ithenth`, i want a main character and other character add as the shot wants don't nerf anything or make the maximum quality"
- "plan it well we don't want some slope plan as the file says on it and then push into github for the preview and it should divide into many workers so the output will get fastly and for the narration voice use free like edge tts or give me the narration i will deliver eleven lab voice"

---

## 1. Basics

- **Topic:** Malcom McLean & the standardized shipping container (*SS Ideal X*, April 26, 1956)
- **Story type / length:** Type A — Ridiculed Genius (real hidden mechanism) / ~90 s (~2,700 frames @ 30 fps)
- **Era, place, season:** 1937 Hoboken NJ (cool overcast autumn morning) → 1956 Port Newark NJ (pre-storm April afternoon) → Atlantic Ocean (night squall) → Houston TX (warm dawn) → Modern Megaport (twilight)
- **Voice:** Dual-mode: free `edge-tts` (`en-US-AndrewMultilingualNeural` default) OR user-supplied `voice/elevenlabs.mp3` (auto-detected & transcribed with `faster-whisper`)
- **Project folder:** `projects/container-ship/`
- **Output file:** `renders/TheMetalBox_v1.mp4` (1080×1920, 30 fps, H.264 CRF 17, AAC 256k)

---

## 2. Hero objects: reference research (instructions 1, 2, 4, 8)

| Object | References looked at (site, item) | Real size | Parts to model | Materials and textures (with bump) | Period details | Changed for the story |
|---|---|---|---|---|---|---|
| **SS *Ideal X* (converted T2-SE-A1 tanker)** | Wikipedia *SS Ideal X*; TransportGeography.org April 1956 loading photos; Cults3D T2 spar-deck plans | 160 m LOA × 20.7 m beam × 12 m hull depth (scaled cleanly in world units for vertical framing: 1:1.8 hero stage ratio or true metre scale at wide shots) | Lofted riveted hull with red antifouling waterline, dark hull strakes, raised cross-braced **steel spar deck** on X-truss trestles, exposed cargo oil pipe manifold & wheel valves underneath, midship bridge house with wings/portholes/radar mast, aft deckhouse & raked funnel, painted `IDEAL X` bow & stern nameboards | Riveted steel plate (bump 1.8, rough 0.62, metal 0.45), weathered antifouling red, brushed painted deck grey | 5 rows of 8 aft (40) + 3 rows of 6 forward (18) = **58** aluminum boxes on single-tier spar deck | Deck kept crisp so spar-deck pipes read clearly underneath in drydock & hook shots |
| **33-ft Sea-Land aluminum container (1956)** | TransportGeography.org *Ideal X*; PANYNJ 1956 archive | 10.06 m (33 ft) × 2.44 m × 2.44 m | Corrugated aluminum side ribs, corner posts, 8 steel corner castings, double rear doors with vertical locking bars & cams, roof rails, stencil plates (`58`, `IDEAL-X`, tiny `@mwone_ithenth` easter egg in closer) | Corrugated brushed aluminum (metal 0.78, rough 0.34, bump 1.6), dark cast steel corner blocks (metal 0.65, rough 0.55) | Original 1956 boxes were **33 ft** aluminum truck bodies (without wheel chassis) | Slight high-contrast edge bevel so silhouettes gleam in low sun |
| **ISO 1161 Corner Casting + Twist-Lock Cutaway** | ISO 1161 spec (chs-containergroup.com, hz-containers.com, andrexcontainerparts.be) | **178 × 162 × 118 mm** outer steel block, 13–15 mm walls, 124.5 × 63.5 mm oval aperture; twist-lock head ~105 × 56 × 39 mm | Halved steel cutaway block revealing hollow cavity, 15 mm thick top stop-plate, chamfered oval opening, cylindrical vertical shaft, elliptical/rhombus cam head rotating **90°**, mounting deck base, locking lever handle | Machined/cast dark gunmetal steel (metal 0.85, rough 0.32), glowing amber internal torque indicator arrow | Exact 90° lock geometry against inner ceiling | Rendered **5× hero macro scale** on a clean rig stage during S21 cutaway so viewers clearly read the pin turn |
| **1937 Hoboken wooden derrick & rope cargo net** | Hoboken Historical Museum waterfront archives; Library of Congress FSA/OWI breakbulk photos | Mast 14 m, angled wooden boom 12 m | Tapered timber mast & boom, iron collar bands, goose-neck swivel, wire stays, double pulley blocks, braided hemp hoist rope, diamond-mesh sling net loaded with oak stave barrels, nailed pine crates, stitched burlap sacks | Weathered dark timber (bump 2.2, rough 0.82), braided hemp rope, oak barrel staves with iron hoops, stencil wood crates, coarse burlap | Pre-container manual breakbulk "shape-up" gear | Slightly exaggerated crate/barrel colors for phone legibility |
| **1956 Port Newark jib gantry crane & spreader** | PANYNJ Port Newark 1956 archive; TransportGeography.org | Tower 18 m, jib arm 22 m | Steel lattice A-frame, operator cab with glowing warm window, revolving counterweight house, latticed boom, hoist drums & dual taut cables, steel spreader frame with 4 corner hooks | Painted industrial yellow-ochre/slate steel (rough 0.55, metal 0.48, bump 1.4), dark grease-worn cables | Early gantry crane hoisted all 58 boxes in under **8 hours** | Slight amber cabin light so cab reads in pre-storm shots |
| **1956 Semi-truck cab & chassis (Houston 58-truck fleet)** | Classic 1950s cab-over/conventional pier tractors | ~6.5 m tractor + 10.5 m skeletal chassis | Sloped rounded hood/fenders, chrome radiator grille, dual glowing round headlights, split windshield, cab roof marker lamps, dual rear tires, fifth wheel & flat twist-lock bed | Painted enamel steel (red, cream, teal, ochre variants), rubber tires (rough 0.92), chrome trim (metal 0.95) | Waiting 58-wide at Houston pier on May 1, 1956 | Instanced neatly across Houston pier for the payoff sweep |
| **Modern STS Gantry Crane & Megaport Stack** | Modern container terminal aerial references | Crane ~48 m tall, outreach 45 m | Massive A-frame portal legs on quay rails, machinery house, cantilevered horizontal boom, suspended trolley, flashing red aviation beacons, stacked jewel-toned corrugated 40-ft boxes | International orange painted steel (`#E85D24`, rough 0.5, metal 0.4), glowing floodlights, multi-color corrugated containers | Contrasts 1956 single-tier 58 boxes with 10,000+ box megaships | Arranged in rhythmic glowing avenues for aerial circuit-board read |

---

## 3. Sets: sky, trees, background (instructions 5, 6)

Full set sheets and effect sheets are in [`SETS.md`](SETS.md).

| Set | Shots | Set sheet filled in | Realism effects ticked | Passed check (part 5) |
|---|---|---|---|---|
| **S1: 1937 Hoboken Breakbulk Pier** | S4–S15 | [x] | #2 Particles (fog/dust/rain), #5 Dark creases, #7 Glow, #8 Fog, #10 Damage (broken crate) | [ ] pending preview |
| **S2: 1956 Port Newark & Drydock (*SS Ideal X*)** | S1–S3, S16–S20, S22–S23 | [x] | #1 Motion blur (speed lines), #2 Particles (sparks/rain), #4 Weight (swinging box), #7 Glow, #8 Fog | [ ] pending preview |
| **S3: Atlantic Storm & ISO Twist-Lock Cutaway** | S21 | [x] | #2 Particles (spray/rain), #6 Translucent water/highlights, #7 Glow, #12 Impact jolt, #13 Slow-motion proof | [ ] pending preview |
| **S4: Houston Dawn → Twilight Megaport** | S24–S28 | [x] | #7 Glow, #8 Fog, #15 Cloud shadows (dawn), #16 In-world outlines (subtle container deck grid) | [ ] pending preview |

---

## 4. Shot list with camera and depth of field (instruction 7)

All times derived dynamically from `src/words.json` anchors via `cues.ts` (placeholder ~90.0 s at 212 WPM until final TTS/ElevenLabs take drops in).

| # | Anchor Words | Camera start → end (`p` → `l`, `fov`) | Focus `fd` | Aperture `ap` | POV? | Small space? | Checked |
|---:|---|---|---|---|---|---|---|
| 1 | "In 1956, a trucker bolted fifty-eight metal boxes..." | Pier-low rushing push toward *Ideal X* bow & spar deck (`fov 66`) | hull/boxes | 9 | No | No | [ ] |
| 2 | "...onto an oil tanker, and every sailor laughed him off the pier." | Fast swoop right to crew laughing behind crates (`fov 62`) | Big Lou | 12 | No | No | [ ] |
| 3 | "\"Nice tin cans, pal!\" ... \"You're hauling empty air!\"" | OTS behind McLean onto laughing Big Lou (`fov 54`) | Big Lou | 15 | No | No | [ ] |
| 4 | "You see, for a thousand years, loading a ship meant chaos." | Hoboken pier wide tracking along wharf edge (`fov 66`) | cargo net | 10 | No | No | [ ] |
| 5 | "Barrels, crates, burlap sacks — every single piece hauled by hand..." | Low dolly through barrel → crate → sack cluster (`fov 64`) | crate/worker | 11 | No | No | [ ] |
| 6 | "...swung in rope nets, and stuffed inside the hull." | Low crane up past open hatch & swinging net (`fov 62`) | net rim | 10 | No | No | [ ] |
| 7 | "A ship sat trapped at the dock for seven full days." | Slow orbit around pier bollard, Mwon & `DAY 1 → 7` board (`fov 60`) | board/Mwon | 10 | No | No | [ ] |
| 8 | "Stuff vanished. Crates smashed." | Low macro on shattered crate & pilfering boot (`fov 52`) | crate | 14 | No | No | [ ] |
| 9 | "Just loading the boat cost five dollars and eighty-six cents a ton." | High-angle push onto `$5.86 / TON` ledger & coins (`fov 50`) | ledger ink | 16 | No | No | [ ] |
| 10 | "Back in 1937, a trucker named Malcom McLean sat stewing..." | Side-front push through open truck window onto McLean (`fov 54`) | McLean | 14 | No | No | [ ] |
| 11 | "...watching men hoist bales of cotton one tiny hook at a time." | Rack focus from foreground McLean → distant tiny bale (`fov 52`) | rack 2→18 m | 12 | No | No | [ ] |
| 12 | "He asked the obvious question: why unpack the truck at all?" | Profile push past lamp onto McLean's ledger sketch (`fov 50`) | McLean | 15 | No | No | [ ] |
| 13 | "Just lift the whole box onto the ship." | Pull-back revealing glowing gold ghost trailer over ship (`fov 64`) | box | 10 | No | No | [ ] |
| 14 | "Shipping bosses didn't even blink. Laws blocked truckers..." | Dutch-angle low push across bosses table & `DENIED` stamp (`fov 58`) | stamp/boss | 13 | No | No | [ ] |
| 15 | "Unions hated the idea. They called him \"the box idiot.\"" | Whip pan to Big Lou holding `THE BOX IDIOT` newspaper (`fov 56`) | newspaper | 12 | No | No | [ ] |
| 16 | "So McLean sold his trucking empire, bought a beaten-up WWII oil tanker..." | Shipyard drydock swoop past welding spark shower (`fov 64`) | McLean/hull | 10 | No | No | [ ] |
| 17 | "...and welded a steel deck right over its pipes." | Gliding tracking shot down raised spar deck showing oil pipes (`fov 62`) | spar truss | 9 | No | No | [ ] |
| 18 | "Then, on April twenty-sixth, 1956, rain clouds rolled over Port Newark." | Slow crane up past `APR 26, 1956` plaque toward storm sky (`fov 66`) | ship/plaque | 8 | No | No | [ ] |
| 19 | "Fifty-eight gleaming aluminum boxes swung up into the air." | Low heroic upward push beneath hoisted box #58 (`fov 66`) | box | 10 | No | No | [ ] |
| 20 | "Dock bosses waited for the disaster. \"Wait till the Atlantic hits...\"" | Push-in on Big Lou grinning under pier lamp (`fov 54`) | Lou | 14 | No | No | [ ] |
| 21 | "Instead, steel twist-locks snapped shut in all four corners." | **SLOW-MO PROOF:** Macro dive into ISO 1161 cutaway (`fov 50`) | cam pin | 17 | No | No | [ ] |
| 22 | "No rope nets. No unpacking. No wasted hands." | 3 fast crisp whip cuts across clean deck & quiet pier (`fov 62`) | deck | 11 | No | No | [ ] |
| 23 | "One crane lifted thirty tons in seconds, locked it solid..." | Smooth vertical follow as container seats squarely on stack (`fov 62`) | latch corner | 10 | No | No | [ ] |
| 24 | "Five days later, the ship pulled into Houston." | Wide gliding dawn aerial pulling ahead of *Ideal X* bow (`fov 66`) | ship | 8 | No | No | [ ] |
| 25 | "Fifty-eight trucks backed up, caught the boxes, and drove straight out." | Sweeping low dolly down row of 58 waiting semi-trucks (`fov 64`) | cabs | 9 | No | No | [ ] |
| 26 | "Cost per ton? Sixteen cents. Not five eighty-six. Sixteen cents." | Macro `$0.16 / TON` brass plate & coins + Lou shock face (`fov 52`) | coin/plate | 16 | No | No | [ ] |
| 27 | "One cheap steel box quietly killed a week of misery and rewired..." | Epic rising aerial pull-back through orange gantry megaport (`fov 68`) | port grid | 8 | No | No | [ ] |
| 28 | "Every shirt, phone, and shoe you own still rides inside that \"idiot's\" tin can." | Pull-back onto Mwon smiling atop bollard (`@mwone_ithenth` box tag) (`fov 58`) | Mwon | 12 | No | No | [ ] |

### Light plan (LOCKED LIGHT — `LIGHT.md`)

| Shots | Visible light source | Colour & place | Set-up | Rim | Reflective surface | Checked |
|---|---|---|---|---|---|---|
| S1–S3 | Low golden sun behind ship + pier sodium lamp | `#FFB055` low behind hull; `#FF9838` lamp | Dusk/low sun | 0.8 on sun, 2.6 on lamp | Wet concrete puddles, brushed aluminum boxes | [ ] |
| S4–S15 | Wharf hanging bulbs, banker lamp, truck headlights | `#FFCC88` warm practicals vs `#5A72B8` overcast fog | Lamp-lit / moody day | 2.0 on wharf/headlight behind | Wet cobblestones, puddle strip, brass whistle | [ ] |
| S16–S17 | Welding arc + overhead drydock worklamps | `#9FD4FF` arc / `#FFAE4C` sparks | Night/dusk industrial | 3.0 from welding arc | Brushed steel spar deck, oil pipe paint | [ ] |
| S18–S20 | Storm sky + tall pier floodlight tower | `#C8E0FF` cold floodlights vs `#FF9838` amber pier lamp | Night storm | 2.6 from floodlight | Rain-slick pier asphalt, aluminum ribs | [ ] |
| S21 | Overhead storm floodlight + amber cutaway torque glow | `#FFAD3B` inside casting, `#8CC6FF` outer rim | Night macro | 3.2 cyan rim | Machined steel cam pin & inner cavity | [ ] |
| S22–S23 | Breaking sunset horizon + gantry cab beacon | `#FFA052` low sun behind gantry | Dusk | 1.2 low sun | Container corrugation | [ ] |
| S24–S26 | Terracotta dawn sun | `#FFB476` side-back sun | Day/dawn | 0.5 low dawn | Harbor water, chrome truck grilles | [ ] |
| S27–S28 | Orange STS gantry beacons + pier sodium lamp | `#FF7733` towers, `#FFE0A8` foreground lamp | Twilight/night | 2.8 lamp behind Mwon | Harbor water reflection, steel container flanks | [ ] |

---

## 5. Still-review log (instruction 3)

| Round | Frames | Problems found | Fixes made |
|---|---|---|---|
| p1 (GitHub parallel preview) | 28 shot mids + key transitions | *Pending first GitHub Actions run* | — |

---

## 6. Sound (Python)

- [x] `tools/gen_edge_tts.py`: free Edge TTS American conversational male (`en-US-AndrewMultilingualNeural`) with automatic word timings → `src/words.json`; auto-skips if `voice/elevenlabs.mp3` or `.wav` is provided
- [x] `tools/mix_simple.py`: procedural sparse music-box/pizzicato score + 4 per-set ambience beds + 12 synced SFX (ship horn, whistle, crate thuds, clock ticks, cash sting, stamp thud, welding crackle, thunder, hero twist-lock clunk, air brake hiss, `$0.16` bell ding)
- [x] Target loudness: `-14 LUFS` integrated, true peak `< -1 dBTP` via `ffmpeg loudnorm`
- [ ] Stems & clean voice verified on GitHub Actions artifact

---

## 7. Delivery

- [ ] Multi-worker preview stills artifact reviewed & approved (`render-preview.yml`, 8 parallel workers)
- [ ] Audit workflow clean (`audit.yml`: `cam_check.ts`, `facecheck.mjs`, picture `audit.mjs`)
- [ ] Full 1080×1920 render via 12 parallel GitHub Actions workers (`render-full.yml` → `TheMetalBox_v1.mp4`)
- [ ] Specs probed + loudness measured (`ebur128`) + final sampled contact sheet verified
