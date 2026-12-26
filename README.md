# 404: SANTA FOUND — Royal North Pole Express 3D

**Live Demo:** https://404-santa-found.vercel.app

An interactive **3D WebGL creative-coding experience** built with Three.js (`r128`), custom GLSL shaders, procedural `CanvasTexture`s, and Web Audio for the **FOSS Club SSET — 404: SANTA FOUND** competition.

Every 3D model, environment texture, snowflake, Aurora night sky shader, Carol Choir Chalet, Kerala Carol Procession, Royal Enfield Bullet (`NP 404`), expressive Santa Claus, cabin foyer, and celebration firework is generated entirely through code—zero pre-existing images or manual drawings.

## ✨ Story & Highlights

1. **404 Highway Tracking → Royal Enfield Bullet Ride**: Opens on a winding 3D snowy mountain highway (`ERR 404: TRACKING SANTA`) framed by dual-range alpine peaks, drifting valley mist, volumetric aurora sky + polar clouds, and wind-driven snowfall. Santa rides his chrome-and-crimson Royal Enfield Bullet (`NP 404`) with a GLSL volumetric headlight beam, red brake-light road glow, cold-air exhaust vapor, snow spray, and curved tire tracks—passing snowman-building children, a flickering stone-hearth **Carol Choir Chalet**, and a **Kerala Carol Procession** (coconut palms in planter beds, gently swaying glowing 5-point 3D *Nakshathram* star, rhythmically drumming Chenda drummer, and Pappa with bobbing balloons).
2. **Dynamic Driving Expressions**: In `Auto` mode, Santa's face shifts naturally with the journey—`focus` at launch, curves, and braking; playful `wink` toward camera; relaxed `cruise`; warm `smile` passing children; `cheer` spotting landmarks; and joyful `laugh` past the carol troupe—paired with corner-tracking head gaze and beard wind flutter.
3. **Park, Dismount, Greet the Sleigh & Walk Home**: Reaching the North Pole cobblestone courtyard, Santa brakes, drops his boots, kills the engine, deploys the hinged chrome kickstand, swings off, unhooks his brass lantern, and walks over to wave happily at his **gift-loaded red-and-gold sleigh & 4 harnessed reindeer** (with idle breathing, head turns, ear twitches, tail wags, snow caps, and gentle local snowfall) before entering his cabin as the door swings open to reveal a flickering hearth fireplace foyer.
4. **Interactive Talking-Tom Hero Santa (`HERO`)**: After waving on the porch, Santa lowers his arm into a relaxed breathing stance with live cursor eye/head tracking as the camera glides into a hat-to-boots Hero portrait. Click/tap **8 body zones** (`Hat`, `Nose`, `Glasses`, `Beard`, `Belly`—3× combo launches bonus fireworks!, `Hand`, `Lantern`, `Boots`) for spring-damper physics reactions, sparkle bursts, toast captions, and pure Web Audio SFX.
5. **Expressive Humanized Santa & Live Controls**:
   - **Crafted Details**: Warm winter skin map (`512×512`) with rosy blush and pores, sculpted teeth/gums/tongue/articulated jaw, layered wavy hair/beard/mustache/brows, smooth crimson velvet suit, floppy sideways hat, and full-grain dark-espresso leather riding boots with stitched storm welts, lugged soles, and hollow brass buckles.
   - **Controls**: Manual expressions (`0`/`1`/`2`/`3`/`5`), **4 Camera Views (`C`)**, **Wave (`W`)**, **Fireworks (`G`)**, **Wireframe (`B`)**, **Audio (`M`)**, **Clickable 8-Stage Bar** (`INIT` → `LOCATE` → `VILLAGE` → `CAROLS` → `PARK` → `SLEIGH` → `HOUSE` → `HERO`), **Replay (`R`)**, **Hide UI (`H`)**, and **PNG Screenshot (`P`)**.

> **Audio Note:** Distance-faded `carol.mp3` plays when passing the carol troupe with automatic pure Web Audio synth fallback (`src/audio3d.js`) for the Bullet engine, horn, kickstand, carol synth, fireworks, Ho-Ho-Ho, and all interactive reaction SFX.

## 🚀 Running Locally

Serve the project directory with any static web server:
- `npx serve .` or `python -m http.server`
- Dependency: `three.min.js` (Three.js r128, MIT).
