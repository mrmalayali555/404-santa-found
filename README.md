# 404: SANTA FOUND — Royal North Pole Express 3D

**Live Demo:** https://404-santa-found.vercel.app

A 100% code-generated **3D WebGL & Web Audio creative-coding experience** built with Three.js (`r128`, MIT), custom GLSL shaders, procedural `CanvasTexture`s, and pure Web Audio synthesis for the **FOSS Club SSET — 404: SANTA FOUND** competition.

Every 3D model, environment texture, snowflake, Aurora night sky shader, Carol Choir Chalet, Kerala Carol Procession, Royal Enfield Bullet (`NP 404`), expressive Santa Claus, sleigh & 4 harnessed reindeer, cabin foyer, celebration firework, UI canvas gauge, and musical note/SFX is generated entirely through code—zero pre-existing images, models, or audio files.

## ✨ Experience & Highlights

1. **404 Highway Tracking → Royal Enfield Bullet Ride**: Opens on a winding 3D snowy mountain highway framed by dual-range alpine peaks, drifting valley mist, volumetric aurora sky + polar clouds, and wind-driven snowfall. Santa rides his chrome-and-crimson Royal Enfield Bullet (`NP 404`) with a GLSL volumetric headlight beam, red brake-light road glow, cold-air exhaust vapor, snow spray, and curved tire tracks—passing snowman-building children, a flickering stone-hearth **Carol Choir Chalet**, and a **Kerala Carol Procession** (coconut palms in planter beds, gently swaying glowing 5-point 3D *Nakshathram* star, rhythmically drumming Chenda drummer, and Pappa with bobbing balloons).
2. **Dynamic Driving Expressions**: Santa's face transitions smoothly with the journey—`focus` at launch, curves, and braking; playful `wink`; relaxed `cruise`; warm `smile` passing children; `cheer` spotting landmarks; and joyful `laugh` past the carol troupe—paired with corner-tracking head gaze and beard wind flutter.
3. **Park, Dismount, Greet the Sleigh & Walk Home**: Reaching the North Pole cobblestone courtyard, Santa brakes, drops his boots, shuts down the engine, deploys the hinged chrome kickstand, swings off, unhooks his brass lantern, and walks over to wave happily at his **gift-loaded red-and-gold sleigh & 4 harnessed reindeer** before entering his cabin as the door swings open to reveal a flickering hearth fireplace foyer.
4. **Interactive Hero Santa (`HERO`)**: After waving on the porch, Santa lowers his arm into a relaxed breathing stance with live cursor eye/head tracking. Click/tap Santa's **Hat, Nose, Glasses, Beard, Belly (3× combo triggers bonus fireworks!), Hand, Lantern, or Boots** for spring-damper reactions, 3D sparkles, and synthesized Web Audio SFX.
5. **100% Pure Web Audio Music & SFX (`src/audio3d.js`)**: Zero external audio files. Generates an original D-Major Christmas bell melody, celesta shimmer, vocal-like choir harmonies, warm bass, brushed percussion, crisp sleigh bells, Bullet engine thump, brass double horn, kickstand clunk, fireworks, and Talking-Tom SFX completely in Web Audio.
6. **Minimal Responsive UI & Smooth Performance**: Clean 3-element cinematic interface (top gold title, bottom-left circular radar mini-map, bottom-right live speed gauge) tailored for mobile portrait, mobile landscape, and desktop, backed by startup WebGL shader warm-up (`renderer.compile`), constant-light shader management, adaptive DPR caching, and a local code-only Service Worker (`sw.js`).

### Keyboard Shortcuts
- `C`: Cycle camera views (`Cinematic`, `Chase`, `Side`, `Hero`)
- `W`: Santa wave + Ho Ho Ho! • `G`: Fireworks burst
- `M`: Toggle procedural Web Audio • `R`: Replay full journey
- `B`: Wireframe X-ray • `P`: Save PNG snapshot
- `0` / `1` / `2` / `3` / `5`: Expressions (`Auto`, `Smile`, `Laugh`, `Wink`, `Cheer`)

## 🚀 Running Locally

Serve the project directory with any static web server:
- `npx serve .` or `python -m http.server`
- Dependency: `three.min.js` (Three.js r128, MIT).
