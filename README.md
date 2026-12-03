# 🧬 Mutagenic Survivors

An educational **microbial survivors roguelite**. Pilot a single cell through a rising tide of viruses, bacteria, toxic spores and a macrophage boss — survive, level up, evolve your organelles, and trigger screen-clearing **Apex Mutations**. Or start as a lone human cell and **mitotically divide into a fighting colony** in the new **Cellular Swarm** mode. Every weapon, organelle and enemy is rooted in real cell biology, with the science explained in an in-game codex.

The game ships as an **installable app** — a **Windows `.exe`** (Electron) and an **Android `.apk`** (Capacitor), both built by CI. Under the hood the engine is a single Canvas2D `index.html` with zero runtime dependencies; every organism, pickup and weapon effect is painted in code at load time, and the installers bundle it into a native shell.

---

## 1.6.0 — Evolving soundtrack, weapon sounds and effects

### Music
- **The soundtrack evolves with your organism.** All 12 tracks now grow through five stages, named for the organism's progress: Protocell, Motile Cell, Armed Specialist, Complex Organism and Apex Lifeform. The stage follows your level (3 / 8 / 14 / 22), your apex mutations and, in Cellular Swarm, the size of your colony. Each stage adds instruments (pad and bass, then FM arpeggio and drums, then lead and backbeat, then counter-melody bells, then the full arrangement) and opens the mix brighter. Stage changes land on a bar line with a riser and crash.
- Breakdowns every fourth phrase, a sidechain duck on the kick, a danger pulse when the screen fills up, a heartbeat at low HP, and muffled music on choice and pause screens. Boss fights play at full apex intensity.
- A new audio engine underneath: shared reverb and echo, stereo panning by screen position, a mix compressor, and a voice limiter so big fights never turn to noise. Audio is suspended while the game is in the background.

### Sound
- **Each weapon has its own sound that grows with its level**, from cilia whooshes and acid splats to flagellar cracks, trichocyst snaps, phage launches and evo-dart stings. Continuous auras (Cytoplasmic Field and the Vortex Cilia apex) hum instead of blipping.
- New sounds for hits and crits, shatter, necrosis, hemorrhage, charm, clones, spore detonations, field zaps, dodges, shield breaks, every power-up, chests, level-ups, the evolve choice, apex offers and evolutions, stage changes and the boss. Pickups, kills and level-ups are tuned to the chord that is playing.

### Effects
- **Projectiles glow brighter and trail more as their weapon levels.** Shots throw impact sparks, and volleys show a muzzle flash. Evo-darts change colour as the venom evolves (green, then yellow, then magenta).
- Cilia Whips are drawn as a fan of real cilia that gets denser with level. Flagella strokes throw a pressure wave. The Cytoplasmic Field arcs lightning to cells inside it and carries orbiting charge. Mucilage drips, acid pools fizz, the Caustic Flood foams, and spores burst in goo.
- Kills splash and shard by size. Picking a weapon or trait sends a DNA helix up your cell in its colour. Apex evolutions get a shockwave, and each evolution stage gets an announcement and a growing aura. Your organelles (passives) orbit your cell and gain trails as they level. Vortex Cilia is now a visible spinning saw.
- New particle kinds (sparks, shards, goo, bubbles, flares and helix motes) are drawn additively from cached glow sprites, so effects stay within the 600-particle budget at 58–60 fps in full-arsenal and swarm fights.

Validation: 22 automated regression checks. 7 new ones cover every sound effect against a strict Web Audio stand-in, every track at every stage, the stage progression, stage announcements and the new particles. Every track and effect was also rendered offline and checked for clipping, and muted headless play-throughs ran with no errors.

## 1.5.0 — Specimen art overhaul and dish-wall fixes

### Fixes
- **Chests no longer spawn outside the barrier.** Objective zones (and the reward chest dropped at their centre) could be placed past the dish wall when an objective started near the rim. Every placement now fits wholly inside the glass with clearance: pickups and chests, scattering drops, objective zones, boost pads, terrain hazards and the extinction-event boss. Enemies knocked or charmed past the wall are pulled back in.
- The artwork counter in the version tag no longer misreports missing files.

### Graphics overhaul
- **One consistent darkfield-microscopy style.** Every organism is redrawn to look like what it is: a T4-style bacteriophage, spiky influenza virions, flagellated bacilli and E. coli with fimbriae, warty fungal spores, Chlorella with its cup chloroplast, crescent Toxoplasma, a lobed amoeba, a blebbing cancer cell and a macrophage with supple filopodia. Translucent bodies, rim-lit membranes and real organelles throughout.
- **All 9 playable cell lines** are anatomically drawn and animated: Paramecium (metachronal cilia, oral groove, contractile vacuoles), Euglena, Bdellovibrio, phagocyte, budding yeast, Volvox, tardigrade, Physarum and radiolarian. Swarm followers and Mitosis clones use the player's own species.
- **Seamless animation loops** for every creature (beating flagella, rolling spores, crawling pseudopods, pulsing vacuoles). They are pre-rendered once, so each frame costs one image draw, with no live blur or gradients. That is lighter on phones than 1.4.
- **New pickups and weapon effects** in the same style: biomatter and glucose tiers, a teal-and-gold chest with a beacon, coin, power-ups, membrane-envelope Cytoplasmic Field, biofilm Mucilage Aura, organic acid pools, the Caustic Flood wash and Spore Burst mines.
- The player is drawn slightly larger than its hitbox so it reads first, with a lighter shield ring. The agar background is calmer.

Validation: 15 automated regression checks (4 new ones cover the dish wall), plus headless captures of every creature, all nine cell lines, Cellular Swarm and full-arsenal combat at 60 fps. The Windows and Android packages for 1.5.0 come from CI once this is merged to `main`.

## Local playability and polish update

### Laboratory visual overhaul

The title screen is now a laboratory observation station with an animated, annotated specimen, microscope ticks, and a responsive instrument layout. Gameplay uses a seeded, cached culture-medium texture, translucent player membranes with organelles, and new cached illustrations for viruses, bacteria, spores, amoeboids, and macrophages. Character selection includes specimen portraits. Panels, cards, and the HUD share a muted glass-and-specimen-label palette; dangerous effects and pickup colors remain distinct. The illustration is stylized rather than to biological scale. The menu illustration honors reduced-motion preferences and draws at 20 fps; decorative generation does not consume gameplay randomness.

- Redesigned title layout with a three-step field guide and clearer primary action.
- Contextual combat guidance: opening instructions, XP progress, wave countdown, and a low-health warning.
- Pause → Comfort offers independent camera shake, particles, damage numbers, and guidance settings. Reduced-motion preferences disable camera shake by default.
- Switching away pauses active combat and clears movement input. Save-code fields and menu Tab navigation no longer trigger gameplay shortcuts.
- Movement smoothing now scales with frame time. Decorative particles are capped at 600, and HUD updates run at 10 Hz while canvas rendering remains full speed.
- Recycled objects are cleared before reuse, preventing stale projectile and particle flags.
- Simulation stops when objective or damage updates leave the running state.
- Cellular Swarm snapshots now retain followers, mutagen progress, and applied mutations, with mutations restored before player stats are calculated.
- Custom choice cards and pause tabs support keyboard activation and visible focus.

Run `npm test` with Node 22+ for the dependency-free regression suite. For a browser preview, serve this folder with `python -m http.server 8765 --bind 127.0.0.1` and visit `http://127.0.0.1:8765`.

Validation (1.4): 11 automated regression checks plus browser smoke checks for menu selection, live combat, pause, comfort controls, and continue-run. Windows/Android packaging and full-length balance playtests have not been performed for this update. Existing snapshots created before this update cannot recover colony data that was never saved. Run snapshots still rebuild transient enemies, pickups, and objectives when resumed.

## ▶ Install & play

Grab the latest build from the **[v1.6.0 Release](../../releases/tag/v1.6.0)**:

| Platform | Download |
|---|---|
| **Windows** (installer) | `MutagenicSurvivors-Setup-1.6.0.exe` |
| **Windows** (portable, no install) | `MutagenicSurvivors-Portable-1.6.0.exe` |
| **Android** | `MutagenicSurvivors-1.6.0.apk` — sideload; enable "Install unknown apps" |

Progress saves locally. Use **💾 Save · Backup & Transfer** in the menu to move a save code between devices.

## 🎮 Controls

| | |
|---|---|
| Move | `W A S D` / Arrows / hold mouse / touch joystick |
| Weapons | fire automatically |
| Pause (full stats & arsenal) | `Esc` |
| Quick stats peek | `Tab` |
| Reroll level-up | `R` · Minimap: `M` · **Cycle music track: `N`** |
| Controller | left stick / D-pad move · `A` select · `B` back · `X` reroll · `LB` stats · `Start` pause |

---

## ✨ Features

**Roguelite core**
- **9 playable cell lines**, each with a signature weapon, stat profile and unique trait (glass-cannon predator, indestructible tardigrade, slime-trail Physarum, reflecting Radiolarian, colonial Volvox…). Unlocked by hitting milestones.
- **Three modes:** 20-minute Timed (build to the boss), endless Survival, and the mitosis-driven **Cellular Swarm** (below).
- A time-ramped **director** drives 9 themed enemy waves, recurring **Amoeboid** mini-bosses, and the three-phase **Macrophage Sentinel** boss.

**☣️ Cellular Swarm mode — become the colony**
- Start the run as **one human cell**. Hunt down glowing **Glucose** nodes (literal C₆H₁₂O₆ — the substrate of cellular respiration) to fill the **Mitosis Bar**.
- Bar full → the cell **divides**: the game pauses and you pick a weapon or passive trait for the new daughter cells, then the colony fights on as a swarm — a lead cell plus up to 25 followers holding formation, hunting enemies, and ramming them down.
- Lose the lead cell and the healthiest follower is **promoted** to take over — the run only ends when the very last cell is gone.
- **Free Radicals** (toxic ROS motes — rare, unavoidable, non-magnetizing) sting on contact and fill a second **Mutagen Meter**. Full meter forces a **Mutagenic Event**: choose one of 7 drastic mutations, each a massive buff *and* a severe curse, applied colony-wide — **Malignant Hypertrophy** (+45% damage/size, −30% speed), **Hyper-Metabolism** (mitosis 45% faster, bleed HP unless fed), **Permeable Membrane** (+100% pickup radius, −25% defense), **Oncogenic Frenzy**, **Toxin Venting**, **Calcified Shell**, **Lethal Telomerase**.
- The invasion **escalates in three acts**: **The Breach** (swarming, fragile **Influenza Virions**) → **Bacterial Colonization** (durable **E. coli** that actively devour Glucose off the ground, forcing you to out-forage them) → **Full-Scale War** (armored **Toxoplasma Parasites** and elite **Rogue Cancer Cells** that bud off new Influenza as they advance). The Macrophage is an ally here, not a boss.

**Achievement-gated armory (tier = unlock order)**
- **Everything starts locked** and is earned by playing. An item's tier is its place in the unlock ladder: **D unlocks first** (trivial goals) → **S unlocks last** (the hard ones). The Bio-Codex shows each lock's exact goal, sorted as a progression.
- **10 active weapons** — Cilia Whips, Acidic Vacuoles, Mitosis Clones, Spore Burst, Phage Darts, Flagellar Tail Strike, Trichocyst Volley, Cytoplasmic Field, **Evo Darts** (self-evolving venom darts) and the **Mucilage Aura** (crowd-control slow field).
- **6 organelles** (passives) and a deck of freely-stacking **Adaptations** (regen, armor, crit, speed, **dodge**, **luck**…).
- **Apex Mutations:** take a base weapon to Lv8 with its paired organelle to evolve it (buzz-saw Vortex Cilia, screen-washing Caustic Flood, autonomous Swarm, infectious Fungal Plague, mind-controlling Retrovirus, slipstream Wake).
- **Run Mutations** from objectives — build-defining choices like crit lifesteal, low-HP **execute**, escalating luck, and "deal more damage while standing still."

**Loot & progression**
- **Biomatter XP** in colour-coded richness tiers that merge on the ground to cut clutter; **Luck** biases every roll.
- **Micro-boost pads** you channel mid-fight, **loot chests** (Common→Legendary) with a reward cinematic, and a persistent **Genome Lab** of meta-upgrades.
- **Bio-Codex** (the science behind every entity) and a **Dev Asset Inspector** (live tables for enemies, weapons, organelles, apex, hazards, boosts, mutations, formulas — and the soundtrack).

**Soundtrack and sound**
- **An adaptive score that evolves with you.** 12 procedurally generated tracks (distinct keys, tempos and drum grooves) are synthesized live by a built-in Web Audio engine, and each one grows through **five evolution stages**. As a Protocell you hear a muffled pad, bass and drifting bubbles. Then the arpeggio and drums arrive, then the lead and backbeat, then counter-melody bells, and finally a full, bright Apex Lifeform arrangement. Stage changes land on the bar line with a riser and a cymbal crash.
- The score reacts to the fight: kicks duck the music, a crowded screen adds a pulse, low HP brings in a heartbeat and closes the filter, and choice screens muffle it.
- **Every weapon has its own voice** that fills out as it levels: cilia whoosh, acid sloshes and splats, flagella crack, needles snap, and the Cytoplasmic Field and Vortex Cilia hum continuously. Pickups, kill streaks and level-ups are tuned to the chord that is playing, so a streak climbs the harmony.
- **🎵 Soundtrack jukebox on the title screen** and a **Music tab in the pause menu**: tap to play and **pin** a track for every run, or **Shuffle** for a fresh one each run. Press `N` in-run to cycle. Boss fights hot-swap to **Apex Bloom** and restore your track on victory. Audio goes quiet whenever the game is in the background.

---

## 🖥 Desktop build (`.exe`)

CI (`.github/workflows/build-desktop.yml`) builds it automatically on every push and attaches the `.exe` files to the v1.6.0 Release. To build locally (needs [Node.js](https://nodejs.org) 18+):

```bash
npm install        # Electron + electron-builder
npm start          # run in dev
npm run dist:win   # Windows installer + portable .exe  -> dist/
npm run dist:linux # Linux AppImage   ·   npm run dist:mac (on macOS)
```

## 📱 Android build (`.apk`)

CI (`.github/workflows/build-android.yml`) wraps the game in a Capacitor WebView shell and builds an installable `.apk`, attaching it to the same Release. See **[`mobile/README.md`](mobile/README.md)** for the local build (needs Node 20, JDK 17, Android SDK):

```bash
cd mobile
npm install
npm run stage && npm run icons && npm run add && npm run apk
# -> android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 🗂 Project layout

| Path | Purpose |
|------|---------|
| `index.html` | **The whole game** — markup, styles and engine in one file |
| `assets/` | UI artwork and a few stroke effects loaded at runtime (creatures and items are drawn in code) |
| `main.js` | Electron main process (opens a window, loads `index.html`) |
| `package.json` | App metadata + `electron-builder` packaging config |
| `build/icon.png` | 1024² app icon (reused for Windows `.ico` and Android launcher icons) |
| `mobile/` | Capacitor Android shell (`www/` + generated `android/` are git-ignored, rebuilt from `index.html` + `assets/`) |
| `.github/workflows/build-desktop.yml` | CI → Windows `.exe` |
| `.github/workflows/build-android.yml` | CI → Android `.apk` |

`node_modules/`, `dist/`, and the generated `mobile/android` + `mobile/www/` are git-ignored — CI and local builds regenerate them.

### 🎨 Artwork

All organism, pickup and weapon-effect art is drawn in code by the **SPECIMEN ART** section of `index.html`, in one darkfield-microscopy house style. Each creature is defined once in `SPEC_DEFS` (canvas size, body radius, frame count, fps) with a draw function. That function paints one moment of a seamless loop; `buildAnim()` renders the frames lazily and `prewarmSpecimens()` builds the common ones during idle time. Pickups come from `buildItemArt()` and weapon effects from `buildFxArt()`. A few UI pieces and stroke effects still load PNGs from `assets/` through `ART_MANIFEST` (lens vignette, HUD icons, whip arc, tail sweep, boost pad). The game runs without them.

---

*Educational survivors prototype · Canvas2D · all biology facts are real.*
