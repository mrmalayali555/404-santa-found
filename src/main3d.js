/**
 * main3d.js — Journey Director (Ride -> Park -> Dismount -> Walk to Santa's House),
 * Camera Switcher, Wireframe Blueprint X-Ray, Mini-Map, Audio Sync, and PNG Capture.
 */
(function () {
  const T = window.THREE;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const $ = (id) => document.getElementById(id);

  const stageWrap = document.querySelector(".stage-wrap");
  const ren = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  ren.setSize(window.innerWidth, window.innerHeight);
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = T.PCFSoftShadowMap;
  ren.toneMapping = T.ACESFilmicToneMapping;
  ren.toneMappingExposure = 0.96;
  stageWrap.prepend(ren.domElement);

  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0x172a52, 0.0062);
  const cam = new T.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.3, 1500);

  window.addEventListener("resize", () => {
    cam.aspect = window.innerWidth / window.innerHeight;
    cam.updateProjectionMatrix();
    ren.setSize(window.innerWidth, window.innerHeight);
  });

  // Build modular 3D subsystems
  const world = window.createWorld3D(ren, scene);
  const sleighTeam = window.createSleighAndReindeer3D ? window.createSleighAndReindeer3D(world) : null;
  const sb = window.createSantaAndBullet3D(scene, world);
  const audio = new window.AudioEngine3D();
  audio.initDefault();

  // HUD Elements
  const hudTop = $("hud-top");
  const hudDock = $("hud-dock");
  const mapCard = $("map-card");
  const btnShowUi = $("btn-show-ui");
  const btnHideUi = $("btn-hide-ui");
  const statusDot = $("status-dot");
  const statusText = $("status-text");
  const coordsText = $("coords-text");
  const fpsReadout = $("fps-readout");
  const audioHint = $("audio-hint");
  const santaToast = $("santa-toast");
  const progressFill = $("progress-fill");
  const progressTrack = $("progress-track");
  const stageBtns = Array.from(document.querySelectorAll(".stage-pill"));
  const exprBtns = Array.from(document.querySelectorAll(".expr-btn"));
  const btnCam = $("btn-cam");
  const camLabel = $("cam-label");
  const btnWave = $("btn-wave");
  const btnGifts = $("btn-gifts");
  const btnBlueprint = $("btn-blueprint");
  const btnAudio = $("btn-audio");
  const audioGlyph = $("audio-glyph");
  const btnReplay = $("btn-replay");
  const statusPill = $("status-pill");
  const btnSnap = $("btn-snap");
  const minimapCtx = $("minimap").getContext("2d");

  // Journey phases (seconds) — arrival, kickstand, swing-off, lantern unhook, sleigh/reindeer greeting, & home!
  const RIDE_END = 27.0;
  const BRAKE_DUR = 5.5;
  const PARK_END = 29.8;          // curve smoothly into bay, brake dive, drop both boots onto cobblestones
  const STAND_END = 31.6;         // kill switch, heel sweeps hinged stand down & clunks, lean Bullet gently onto pad
  const DISMOUNT_END = 33.8;      // shift weight, swing far leg high over saddle, plant boots cleanly beside Bullet
  const PICKUP_END = 36.2;        // unhook glowing brass lantern from rear carrier & turn toward sleigh team
  const WALK_TO_SLEIGH_END = 40.6;// walk across cobblestones toward the red-and-gold sleigh & 4 reindeer
  const GREET_SLEIGH_END = 45.4;  // stop beside sleigh, look happily at the reindeer & wave enthusiastically!
  const WALK_HOME_END = 50.4;     // walk back to house steps & climb porch as door opens inward
  const HERO_START = 54.8;        // after waving on porch, stop waving & zoom smoothly into Interactive Hero Santa!
  const STOP_U = 0.965;

  let jt = 0;
  let lastU = 0;
  let t = 0;
  let camMode = 0; // 0: Cinematic, 1: Chase, 2: Side, 3: Hero Santa
  const camModes = ["Cinematic", "Chase", "Side", "Hero"];
  let wireframeOn = false;
  let uiHidden = false;
  let wasCheer = false;
  let hornFired = false;
  let engineStopFired = false;
  let standClunkFired = false;
  let sleighGreetFired = false;
  let prevBikePos = null;
  let smoothSteer = 0;
  let smoothCarolVol = 0;

  if (audioHint) {
    audioHint.addEventListener("click", () => audio.unlockNow());
  }

  // Parking & Walk waypoints in world space (derived from parked Bullet's exact -X courtyard side!)
  world.houseGroup.updateMatrixWorld(true);
  const parkWorldPos = world.houseGroup.localToWorld(V(-4.9, 0.05, 11.4));
  const parkLookDir = world.houseGroup.localToWorld(V(-4.2, 0.05, 6.0)).sub(parkWorldPos).normalize();
  const parkYaw = Math.atan2(parkLookDir.x, parkLookDir.z);
  const bikeLocalToWorld = (lx, ly, lz) => {
    const p = V(lx, ly, lz).applyAxisAngle(V(0, 1, 0), parkYaw);
    return parkWorldPos.clone().add(V(p.x, ly, p.z));
  };

  // Exact standing spot beside Bullet's -X rear carrier hook (1.24m clear of centerline!)
  const dismountStartPos = bikeLocalToWorld(-1.24, 0.095, -0.58);
  const walkClearPos = world.houseGroup.localToWorld(V(-2.2, 0.095, 10.4));
  const sleighVisitPos = world.houseGroup.localToWorld(V(8.6, 0.095, 7.6));
  const sleighGreetTarget = world.houseGroup.localToWorld(V(15.4, 2.0, 5.4));
  const porchApproachPos = world.houseGroup.localToWorld(V(4.2, 0.095, 8.6));
  const carrierHookWorld = bikeLocalToWorld(-0.44, 1.48, -1.04);
  const pickupFacingYaw = Math.atan2(carrierHookWorld.x - dismountStartPos.x, carrierHookWorld.z - dismountStartPos.z);
  const porchBasePos = world.houseGroup.localToWorld(V(0, 0.14, 7.6));
  const porchStepPos = world.houseGroup.localToWorld(V(0, 0.36, 6.2));
  const porchTopPos = world.houseGroup.localToWorld(V(0, 0.685, 4.0));
  const houseFacingPos = world.houseGroup.localToWorld(V(0, 0.685, 14.0));

  // Smooth pull-in curve from highway STOP_U into courtyard bay
  const stopRoadPt = world.road.getPointAt(STOP_U);
  const stopRoadTan = world.road.getTangentAt(STOP_U);
  const stopRoadRight = V(-stopRoadTan.z, 0, stopRoadTan.x);
  const pullStartPos = stopRoadPt.clone().addScaledVector(stopRoadRight, -1.5).setY(0.05);
  const pullInCurve = new T.CubicBezierCurve3(
    pullStartPos,
    pullStartPos.clone().addScaledVector(stopRoadTan, 3.8).setY(0.05),
    parkWorldPos.clone().addScaledVector(parkLookDir, -3.6).setY(0.05),
    parkWorldPos.clone()
  );

  // Shortest-angle lerp helper so yaw never spins the long way around!
  const lerpAngle = (a, b, k) => {
    let d = ((b - a + PI * 3) % (PI * 2)) - PI;
    return a + d * k;
  };
  const sstep = (a, b, x) => {
    const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };

  function roadU(timeSec) {
    const rideT = Math.min(timeSec, RIDE_END);
    const v = STOP_U / (RIDE_END - BRAKE_DUR / 2);
    if (rideT < RIDE_END - BRAKE_DUR) return v * rideT;
    const q = Math.min(rideT - (RIDE_END - BRAKE_DUR), BRAKE_DUR);
    return Math.min(STOP_U, v * (RIDE_END - BRAKE_DUR + q - (q * q) / (2 * BRAKE_DUR)));
  }

  const uToJt = (targetU) => (targetU / STOP_U) * (RIDE_END - BRAKE_DUR / 2);

  function seekToNormalized(norm) {
    engineStopFired = false;
    standClunkFired = false;
    sleighGreetFired = false;
    prevBikePos = null;
    smoothSteer = 0;
    if (norm <= 0.01) {
      jt = 0;
      lastU = 0;
      hornFired = false;
    } else if (norm < 0.72) {
      const presetU = norm < 0.12 ? 0.085 : norm < 0.28 ? 0.175 : norm < 0.45 ? 0.385 : (norm / 0.72) * 0.9;
      jt = uToJt(presetU);
      lastU = roadU(jt);
    } else if (norm < 0.84) {
      jt = RIDE_END - 0.1;
      lastU = roadU(jt);
    } else if (norm < 0.91) {
      jt = WALK_TO_SLEIGH_END + 0.15;
      lastU = STOP_U;
    } else if (norm < 0.98) {
      jt = WALK_HOME_END + 0.3;
      lastU = STOP_U;
    } else {
      jt = HERO_START + 0.2;
      lastU = STOP_U;
    }
    lastShot = -1;
  }

  // Controls & Shortcuts
  exprBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      exprBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      sb.setExpression(btn.dataset.expr);
      if (btn.dataset.expr === "laugh") audio.playHoHo();
    });
  });

  stageBtns.forEach((btn) => {
    btn.addEventListener("click", () => seekToNormalized(parseFloat(btn.dataset.seek)));
  });

  progressTrack.addEventListener("click", (e) => {
    const rect = progressTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seekToNormalized(ratio);
  });

  function cycleCamera() {
    camMode = (camMode + 1) % camModes.length;
    camLabel.textContent = `Cam: ${camModes[camMode]}`;
  }
  btnCam.addEventListener("click", cycleCamera);

  function doWave() {
    sb.triggerWave();
    audio.playHoHo();
  }
  btnWave.addEventListener("click", doWave);

  function doCelebrate() {
    if (jt >= DISMOUNT_END) {
      [-13, 13].forEach((sx) =>
        world.launchCelebrationBurst(world.houseGroup.localToWorld(V(sx, 2.5, -3)))
      );
    } else {
      world.launchCelebrationBurst(sb.bike.position.clone().add(V((Math.random() - 0.5) * 10, 2, -6)));
    }
    sb.triggerWave();
  }
  btnGifts.addEventListener("click", doCelebrate);

  function toggleWireframe() {
    wireframeOn = !wireframeOn;
    btnBlueprint.classList.toggle("active", wireframeOn);
    [sb.santa, sb.bike].forEach((grp) => {
      grp.traverse((obj) => {
        if (obj.isMesh && !obj.userData.santaPart && obj.material && !Array.isArray(obj.material)) {
          obj.material.wireframe = wireframeOn;
        }
      });
    });
  }
  btnBlueprint.addEventListener("click", toggleWireframe);

  function toggleSound() {
    const on = audio.toggle();
    btnAudio.classList.toggle("active", on);
    audioGlyph.textContent = on ? "🔊" : "🔇";
  }
  btnAudio.addEventListener("click", toggleSound);

  function doReplay() {
    seekToNormalized(0);
    lastShot = -1;
  }
  btnReplay.addEventListener("click", doReplay);
  statusPill.addEventListener("click", doReplay);

  function toggleUi() {
    uiHidden = !uiHidden;
    hudTop.classList.toggle("hidden-ui", uiHidden);
    hudDock.classList.toggle("hidden-ui", uiHidden);
    mapCard.classList.toggle("hidden-ui", uiHidden);
    btnShowUi.classList.toggle("hidden", !uiHidden);
  }
  btnHideUi.addEventListener("click", toggleUi);
  btnShowUi.addEventListener("click", toggleUi);

  function capturePng() {
    ren.render(scene, cam);
    const a = document.createElement("a");
    a.download = "404-santa-found-3d.png";
    a.href = ren.domElement.toDataURL("image/png");
    a.click();
  }
  btnSnap.addEventListener("click", capturePng);

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "h") toggleUi();
    else if (k === "c") cycleCamera();
    else if (k === "w") doWave();
    else if (k === "g") doCelebrate();
    else if (k === "b") toggleWireframe();
    else if (k === "m") toggleSound();
    else if (k === "r") doReplay();
    else if (k === "p") capturePng();
    else if (k === "0") exprBtns[0].click();
    else if (k === "1") exprBtns[1].click();
    else if (k === "2") exprBtns[2].click();
    else if (k === "3") exprBtns[3].click();
    else if (k === "5") exprBtns[4].click();
  });

  // Camera Director
  const camP = V(0, 5, 100);
  const camT = V(0, 2, 85);
  let lastShot = -1;

  function chooseShot(u, bikePos, f, r, phaseName) {
    const rel = (x, y, z) => bikePos.clone().addScaledVector(r, x).addScaledVector(f, z).setY(y);
    const santaPos = sb.santa.position;

    if (camMode === 1) {
      // Chase
      if (phaseName === "ride" || phaseName === "park") return [1, rel(0, 4.2, -9.5), rel(0, 2.2, 5)];
      const back = world.houseGroup.localToWorld(V(0, 4.0, 14.5));
      return [20, back, santaPos.clone().add(V(0, 2.0, 0))];
    }
    if (camMode === 2) {
      // Side
      return [2, rel(-8.5, 2.8, 1.5), santaPos.clone().add(V(0, 2.0, 0))];
    }
    if (camMode === 3) {
      // Hero Close-Up on Santa's Face & Dressing
      const hPos = sb.head.getWorldPosition(V(0, 0, 0));
      const hDir = sb.head.getWorldDirection(V(0, 0, 0));
      return [3, hPos.clone().addScaledVector(hDir, 4.2).add(V(0, 0.25, 0)), hPos.add(V(0, -0.35, 0))];
    }

    // Cinematic Story Director — wide-enough low hero angles so full Santa + chrome kickstand + leg swing + lantern grab all read cleanly!
    if (phaseName === "park") {
      return [15, world.houseGroup.localToWorld(V(1.6, 2.2, 16.8)), world.houseGroup.localToWorld(V(-4.6, 1.15, 10.6))];
    }
    if (phaseName === "stand") {
      // Pulled-back low angle showing full Santa (hat clear of HUD!) + gleaming chrome kickstand swing & footpad contact!
      return [19, world.houseGroup.localToWorld(V(-0.6, 1.65, 17.6)), world.houseGroup.localToWorld(V(-4.7, 1.55, 11.2))];
    }
    if (phaseName === "dismount") {
      return [16, world.houseGroup.localToWorld(V(-0.4, 2.75, 18.2)), world.houseGroup.localToWorld(V(-4.5, 1.6, 11.4))];
    }
    if (phaseName === "pickup") {
      // Wide open courtyard view clearly showing hat below HUD + right arm grabbing upright brass lantern!
      return [21, world.houseGroup.localToWorld(V(1.6, 2.4, 9.6)), world.houseGroup.localToWorld(V(-4.2, 1.6, 11.8))];
    }
    if (phaseName === "to_sleigh") {
      return [22, world.houseGroup.localToWorld(V(2.0, 3.6, 22.8)), world.houseGroup.localToWorld(V(7.6, 2.0, 6.8))];
    }
    if (phaseName === "greet_sleigh") {
      // Heartwarming shot framing Santa (left, face & high wave clearly visible!) + red-and-gold sleigh + all 4 reindeer looking back!
      return [23, world.houseGroup.localToWorld(V(13.6, 3.1, 21.0)), world.houseGroup.localToWorld(V(13.2, 2.1, 6.0))];
    }
    if (phaseName === "walk") {
      return [17, world.houseGroup.localToWorld(V(1.6, 4.6, 26.5)), world.houseGroup.localToWorld(V(3.2, 3.6, 4.0))];
    }
    if (phaseName === "home") {
      // Grand wide celebration shot: full cabin roof, chimney smoke, open foyer, Santa, elves, Bullet, sleigh & 4 reindeer!
      return [18, world.houseGroup.localToWorld(V(2.2, 5.4, 35.6)), world.houseGroup.localToWorld(V(3.8, 4.9, 2.5))];
    }
    if (phaseName === "hero") {
      // Intimate Interactive Talking-Tom Hero Portrait (hat pom-pom to riding boots 100% visible & clickable!)
      return [24, world.houseGroup.localToWorld(V(0.65, 2.55, 9.7)), world.houseGroup.localToWorld(V(0.0, 2.35, 3.85))];
    }

    // Highway Ride Shots
    if (u < 0.068) {
      const hPos = sb.head.getWorldPosition(V(0, 0, 0));
      const hDir = sb.head.getWorldDirection(V(0, 0, 0));
      return [12, hPos.clone().addScaledVector(hDir, 3.9).add(V(0, 0.25, 0)), hPos.add(V(0, -0.5, 0))];
    }
    if (u < 0.09) return [0, rel(3, 13 - u * 80, 23), rel(0, 3, -8)];
    if (u < 0.14) return [1, rel(-7, 2.6, 1.5), rel(0, 2, 0)];
    if (u < 0.22) return [2, world.road.getPointAt(0.17).addScaledVector(world.toRoad, 3).setY(3.6), world.yard.position.clone().lerp(bikePos, 0.35).setY(1.5)];
    if (u < 0.29) return [3, rel(3.5, 2.4, 7), rel(0, 2.2, 0)];
    if (u < 0.345) {
      const c = world.chalet.localToWorld(V(-1, 3.6, 13 - (u - 0.29) * 22));
      return [4, c, world.chalet.localToWorld(V(0, 2.5, 0))];
    }
    if (u < 0.425) {
      const midTarget = bikePos.clone().lerp(world.troupeAt(), 0.46).setY(2.3);
      return [13, world.at(Math.min(1, u + 0.032), -6.2, 3.8), midTarget];
    }
    if (u < 0.475) return [14, rel(2.4, 3.4, 5.2), rel(-0.1, 2.75, 0)];
    if (u < 0.57) return [5, rel(-1.8, 4, -8), rel(0, 2, 6)];
    if (u < 0.72) return [6, rel(-9, 7, -6), rel(3, 3, 8)];
    if (u < 0.85) return [7, rel(-1.8, 3.4, 6.5), rel(0, 2.6, 0)];
    return [8, rel(0, 5, -11), rel(0, 3, 12)];
  }

  function updateHud(u, speedKmh, phaseName) {
    const activeStage =
      phaseName === "hero"
        ? 7
        : phaseName === "home"
        ? 6
        : phaseName === "to_sleigh" || phaseName === "greet_sleigh" || phaseName === "walk"
        ? 5
        : phaseName === "pickup" || phaseName === "dismount" || phaseName === "stand" || phaseName === "park"
        ? 4
        : u > 0.32
        ? 3
        : u > 0.14
        ? 2
        : u > 0.04
        ? 1
        : 0;

    stageBtns.forEach((b, i) => b.classList.toggle("on", i <= activeStage));
    let progressPct = 0;
    if (phaseName === "hero") progressPct = 100;
    else if (phaseName === "home") progressPct = 94 + Math.min(6, ((jt - WALK_HOME_END) / (HERO_START - WALK_HOME_END)) * 6);
    else if (phaseName === "to_sleigh" || phaseName === "greet_sleigh" || phaseName === "walk") {
      progressPct = 82 + Math.min(12, ((jt - PICKUP_END) / (WALK_HOME_END - PICKUP_END)) * 12);
    } else if (phaseName !== "ride") {
      progressPct = 68 + Math.min(14, ((jt - RIDE_END) / (PICKUP_END - RIDE_END)) * 14);
    } else if (u < 0.085) progressPct = (u / 0.085) * 16;
    else if (u < 0.175) progressPct = 16 + ((u - 0.085) / 0.09) * 16;
    else if (u < 0.385) progressPct = 32 + ((u - 0.175) / 0.21) * 18;
    else progressPct = 50 + Math.min(18, ((u - 0.385) / (STOP_U - 0.385)) * 18);
    progressFill.style.width = `${progressPct}%`;

    const isFound = phaseName === "pickup" || phaseName === "to_sleigh" || phaseName === "greet_sleigh" || phaseName === "walk" || phaseName === "home" || phaseName === "hero";
    statusDot.classList.toggle("scanning", !isFound);
    if (phaseName === "hero") {
      statusText.textContent = "INTERACTIVE SANTA — TAP TO PLAY!";
      coordsText.textContent = "90.0000° N • HERO MODE";
    } else if (phaseName === "home") {
      statusText.textContent = "404: SANTA FOUND — HOME!";
      coordsText.textContent = "90.0000° N • ARRIVED";
    } else if (phaseName === "walk") {
      statusText.textContent = "404 RESOLVED: WALKING HOME";
      coordsText.textContent = "NORTH POLE COURTYARD";
    } else if (phaseName === "greet_sleigh") {
      statusText.textContent = "GREETING SLEIGH & REINDEER!";
      coordsText.textContent = "NORTH POLE • HO HO HO";
    } else if (phaseName === "to_sleigh") {
      statusText.textContent = "HEADING TO REINDEER TEAM...";
      coordsText.textContent = "ROYAL BULLET PARKED";
    } else if (phaseName === "pickup") {
      statusText.textContent = "COLLECTING BRASS LANTERN...";
      coordsText.textContent = "ROYAL BULLET PARKED";
    } else if (phaseName === "dismount") {
      statusText.textContent = "STEPPING OFF ROYAL BULLET...";
      coordsText.textContent = "STAND LOCKED • 0 km/h";
    } else if (phaseName === "stand") {
      statusText.textContent = "DEPLOYING SIDE KICKSTAND...";
      coordsText.textContent = "ENGINE OFF • 0 km/h";
    } else if (phaseName === "park") {
      statusText.textContent = "BRAKING & PULLING IN...";
      coordsText.textContent = `${Math.round(speedKmh)} km/h`;
    } else if (u > 0.31 && u < 0.46) {
      statusText.textContent = "CAROL TROUPE DETECTED";
      coordsText.textContent = `${(89.9 + u * 0.1).toFixed(4)}° N • ${Math.round(speedKmh)} km/h`;
    } else {
      statusText.textContent = "ERR 404: TRACKING SANTA";
      coordsText.textContent = `${(89.9 + u * 0.1).toFixed(4)}° N • ${Math.round(speedKmh)} km/h`;
    }

    // Mini-map (refined route line fitting cleanly inside 94x168 canvas!)
    minimapCtx.clearRect(0, 0, 94, 168);
    minimapCtx.strokeStyle = "rgba(232, 197, 123, 0.25)";
    minimapCtx.lineWidth = 4;
    minimapCtx.beginPath();
    world.samples.forEach((p, i) => minimapCtx[i ? "lineTo" : "moveTo"](47 + p.x * 1.55, (p.z + 230) * 0.47 + 8));
    minimapCtx.stroke();
    minimapCtx.strokeStyle = "#e8c57b";
    minimapCtx.lineWidth = 1.8;
    minimapCtx.beginPath();
    world.samples.forEach((p, i) => minimapCtx[i ? "lineTo" : "moveTo"](47 + p.x * 1.55, (p.z + 230) * 0.47 + 8));
    minimapCtx.stroke();
    const mp = world.road.getPointAt(u);
    minimapCtx.fillStyle = isFound ? "#4ade80" : "#ef4444";
    minimapCtx.beginPath();
    minimapCtx.arc(47 + mp.x * 1.55, (mp.z + 230) * 0.47 + 8, 4.2, 0, PI * 2);
    minimapCtx.fill();
  }

  // Interactive Talking-Tom Raycaster, Cursor Gaze Tracking, Sparkle Bursts & Belly Combo Easter Egg
  const raycaster = new T.Raycaster();
  const pointerNDC = new T.Vector2();
  const cursorLook = { x: 0, y: 0 };
  let hoveredPart = null;
  let hoverLabelText = "";
  let toastTimer = 0;
  let hasInteracted = false;
  let bellyHits = 0;
  let lastBellyHit = 0;
  let downX = 0;
  let downY = 0;

  const HOVER_HINTS = {
    hat: "🔔 Tap Hat — Jingle Pom-Pom!",
    nose: "👃 Tap Nose — Boop & Achoo!",
    eyes: "😉 Tap Glasses — Playful Wink!",
    beard: "🎅 Stroke Beard — Warm Chuckle!",
    belly: "🤣 Tap Belly — Tickle Ho Ho Ho!",
    hand: "👋 Tap Hand — Wave Hello!",
    lantern: "🏮 Tap Lantern — Starlight Magic!",
    boots: "🥾 Tap Boots — Boot-Tap Hop!",
  };

  // Juicy 3D sparkle burst spawned right at clicked body part!
  const TOUCH_SPARK_N = 32;
  const touchSparkArr = new Float32Array(TOUCH_SPARK_N * 3);
  const touchSparkVel = new Float32Array(TOUCH_SPARK_N * 3);
  let touchSparkLife = 0;
  const touchSparkGeo = new T.BufferGeometry();
  touchSparkGeo.setAttribute("position", new T.BufferAttribute(touchSparkArr, 3));
  const sparkCanvas = document.createElement("canvas");
  sparkCanvas.width = sparkCanvas.height = 32;
  const sg = sparkCanvas.getContext("2d");
  const sgr = sg.createRadialGradient(16, 16, 0, 16, 16, 16);
  sgr.addColorStop(0, "rgba(255,250,210,1)");
  sgr.addColorStop(0.4, "rgba(245,205,115,0.85)");
  sgr.addColorStop(1, "rgba(245,205,115,0)");
  sg.fillStyle = sgr;
  sg.fillRect(0, 0, 32, 32);
  const touchSparkMat = new T.PointsMaterial({
    size: 0.34,
    map: new T.CanvasTexture(sparkCanvas),
    color: 0xffe8a3,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const touchSparkPts = new T.Points(touchSparkGeo, touchSparkMat);
  touchSparkPts.frustumCulled = false;
  scene.add(touchSparkPts);

  function spawnTouchSparks(worldPt, isFrost = false) {
    touchSparkMat.color.setHex(isFrost ? 0xdff2ff : 0xffe8a3);
    const spPos = touchSparkGeo.attributes.position.array;
    for (let i = 0; i < TOUCH_SPARK_N; i++) {
      const j = i * 3;
      spPos[j] = worldPt.x;
      spPos[j + 1] = worldPt.y;
      spPos[j + 2] = worldPt.z;
      const a = Math.random() * PI * 2;
      const spd = 0.8 + Math.random() * 1.9;
      touchSparkVel[j] = Math.cos(a) * spd;
      touchSparkVel[j + 1] = 0.7 + Math.random() * 1.8;
      touchSparkVel[j + 2] = Math.sin(a) * spd * 0.8;
    }
    touchSparkGeo.attributes.position.needsUpdate = true;
    touchSparkLife = 0.85;
  }

  function showToast(msg, sec = 2.1) {
    if (!santaToast) return;
    santaToast.textContent = msg;
    santaToast.classList.remove("hidden");
    toastTimer = sec;
  }

  function pickSantaPart(clientX, clientY) {
    const rect = ren.domElement.getBoundingClientRect();
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, cam);
    const hits = raycaster.intersectObjects(sb.hitTargets, false);
    if (!hits.length) return null;
    return hits[0];
  }

  ren.domElement.addEventListener("pointermove", (e) => {
    const hit = pickSantaPart(e.clientX, e.clientY);
    cursorLook.x = pointerNDC.x;
    cursorLook.y = pointerNDC.y;
    const part = hit ? hit.object.userData.santaPart : null;
    if (part !== hoveredPart) {
      hoveredPart = part;
      sb.setHoverPart(part);
      ren.domElement.style.cursor = part ? "pointer" : "default";
      hoverLabelText = part ? HOVER_HINTS[part] || "" : "";
    }
  });

  ren.domElement.addEventListener("pointerdown", (e) => {
    downX = e.clientX;
    downY = e.clientY;
  });

  ren.domElement.addEventListener("pointerup", (e) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 10) return;
    const hit = pickSantaPart(e.clientX, e.clientY);
    if (!hit) return;
    const part = hit.object.userData.santaPart;
    const meta = sb.triggerReaction(part);
    if (!meta) return;
    hasInteracted = true;
    spawnTouchSparks(hit.point, part === "nose" || part === "beard");
    audio.unlockNow();
    if (part === "nose") audio.playBoopSneeze();
    else if (part === "hat") audio.playJingle();
    else if (part === "eyes") audio.playTwinkle();
    else if (part === "beard") audio.playChuckle();
    else if (part === "lantern") audio.playLanternChime();
    else if (part === "boots") audio.playBootTap();
    else audio.playHoHo();

    if (part === "belly") {
      if (t - lastBellyHit < 4.0) bellyHits++;
      else bellyHits = 1;
      lastBellyHit = t;
      if (bellyHits >= 3) {
        bellyHits = 0;
        [-13, 13].forEach((sx) => world.launchCelebrationBurst(world.houseGroup.localToWorld(V(sx, 2.5, -3))));
        showToast("🎉 MEGA HO HO HO! Bonus fireworks!", 2.8);
        return;
      }
    }
    showToast(meta.caption, meta.dur + 0.35);
  });

  // Main Animation Loop
  const fillLight = new T.PointLight(0xffd2a0, 0, 10, 2);
  scene.add(fillLight);

  // Cold-air Bullet exhaust vapor puffs & subtle rear-tire wet track stamps along highway
  const EXHAUST_N = 52;
  const exArr = new Float32Array(EXHAUST_N * 3);
  const exVel = [...Array(EXHAUST_N)].map(() => V(0, 0, 0));
  const exLife = new Float32Array(EXHAUST_N);
  for (let i = 0; i < EXHAUST_N; i++) exArr[i * 3 + 1] = -20;
  const exGeo = new T.BufferGeometry();
  exGeo.setAttribute("position", new T.BufferAttribute(exArr, 3));
  const exCan = document.createElement("canvas");
  exCan.width = exCan.height = 32;
  const eg = exCan.getContext("2d");
  const egr = eg.createRadialGradient(16, 16, 1, 16, 16, 16);
  egr.addColorStop(0, "rgba(220,232,248,0.52)");
  egr.addColorStop(1, "rgba(210,225,245,0)");
  eg.fillStyle = egr;
  eg.fillRect(0, 0, 32, 32);
  const exhaustPts = new T.Points(
    exGeo,
    new T.PointsMaterial({ size: 0.72, map: new T.CanvasTexture(exCan), transparent: true, opacity: 0.62, depthWrite: false })
  );
  exhaustPts.frustumCulled = false;
  scene.add(exhaustPts);
  let exEmitAcc = 0;

  const TRACK_N = 84;
  const trackGeo = new T.PlaneGeometry(0.28, 0.92);
  trackGeo.rotateX(-PI / 2);
  const trackMat = new T.MeshBasicMaterial({ color: 0x0b0f18, transparent: true, opacity: 0.36, depthWrite: false });
  const trackMesh = new T.InstancedMesh(trackGeo, trackMat, TRACK_N);
  const trackD = new T.Object3D();
  for (let i = 0; i < TRACK_N; i++) {
    trackD.position.set(0, -10, 0);
    trackD.updateMatrix();
    trackMesh.setMatrixAt(i, trackD.matrix);
  }
  trackMesh.frustumCulled = false;
  scene.add(trackMesh);
  let trackIdx = 0;
  let lastTrackPos = null;

  const clock = new T.Clock();
  let fpsAccum = 0;
  let fpsFrames = 0;

  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.max(0.001, Math.min(clock.getDelta(), 0.05));
    t += dt;
    jt += dt;

    fpsAccum += dt;
    fpsFrames++;
    if (fpsAccum >= 0.5) {
      fpsReadout.textContent = `${Math.round(fpsFrames / fpsAccum)} FPS`;
      fpsAccum = 0;
      fpsFrames = 0;
    }

    if (audioHint) {
      audioHint.classList.toggle("hidden", uiHidden || !audio.isPendingUnlock());
    }

    const u = Math.min(STOP_U, roadU(jt));
    const move = (u - lastU) * world.road.getLength();
    lastU = u;
    const speed = move / dt;

    const pRoad = world.road.getPointAt(u);
    const fRoad = world.road.getTangentAt(u);
    const rRoad = V(-fRoad.z, 0, fRoad.x);
    pRoad.addScaledVector(rRoad, -1.5);
    const roadYaw = Math.atan2(fRoad.x, fRoad.z);

    // Helper to keep Bullet parked solidly on deployed kickstand + locked steering wheel!
    const setParkedBullet = (roll = 0.16, ksDeploy = 1, steer = -0.34) => {
      sb.bike.position.copy(parkWorldPos);
      sb.bike.rotation.set(0, parkYaw, roll);
      sb.bikeBody.position.y = 0;
      sb.bikeBody.rotation.x = 0;
      sb.kickstandPivot.rotation.set(1.85 * (1 - ksDeploy), -0.45 * (1 - ksDeploy), 0);
      sb.steerPivot.rotation.y = steer;
      sb.headlightSpot.intensity = 0.18;
      if (sb.headBeamMat) sb.headBeamMat.uniforms.uIntensity.value = 0.0;
      if (sb.tailPoolMat) sb.tailPoolMat.opacity = 0.04;
      sb.lensGlow.material.emissiveIntensity = 0.18;
      sb.headHalo.material.opacity = 0.1;
      sb.tailLightMat.emissiveIntensity = 0.1;
      sb.tailHalo.material.opacity = 0.06;
      sb.tailHalo.scale.setScalar(0.85);
    };

    // Determine Phase: ride -> park -> stand -> dismount -> pickup -> walk -> home
    let phaseName = "ride";
    let santaPoseMode = "ride";
    let santaPhase = 0;
    let walkSpeed = speed;
    let lookTarget = null;
    let bikeSpeedAudio = speed;
    let displaySpeed = speed;
    let rideTurnVal = 0;
    let isBrakingNow = false;

    if (jt < RIDE_END) {
      // Beat 0: Highway Ride (with front brake dive & bright red brake tail light when slowing!)
      phaseName = "ride";
      engineStopFired = false;
      standClunkFired = false;
      sleighGreetFired = false;
      world.doorPivot.rotation.y = 0;
      world.foyerLight.intensity = 0;
      const turn = world.road.getTangentAt(Math.min(1, u + 0.015)).cross(fRoad).y;
      rideTurnVal = turn;
      const isBraking = jt > RIDE_END - BRAKE_DUR;
      isBrakingNow = isBraking;
      sb.bike.position.copy(pRoad).setY(0.05);
      sb.bike.lookAt(pRoad.x + fRoad.x, 0.05, pRoad.z + fRoad.z);
      sb.bike.rotateZ(Math.max(-0.2, Math.min(0.2, turn * (speed / 8))));
      sb.kickstandPivot.rotation.set(1.85, -0.45, 0);
      const wantSteer = Math.max(-0.22, Math.min(0.22, turn * 2.2));
      smoothSteer += (wantSteer - smoothSteer) * Math.min(1, dt * 7);
      sb.steerPivot.rotation.y = smoothSteer;
      sb.headlightSpot.intensity = 3.2;
      if (sb.headBeamMat) sb.headBeamMat.uniforms.uIntensity.value = 1.0;
      if (sb.tailPoolMat) sb.tailPoolMat.opacity = isBraking ? 0.85 : 0.28;
      sb.lensGlow.material.emissiveIntensity = 0.75;
      sb.headHalo.material.opacity = 0.42;
      sb.tailLightMat.emissiveIntensity = isBraking ? 2.8 : 0.7;
      sb.tailHalo.material.opacity = isBraking ? 0.95 : 0.35;
      sb.tailHalo.scale.setScalar(isBraking ? 1.45 : 0.85);

      const k = Math.min(1, speed / 8);
      sb.wheels.forEach((w) => (w.rotation.x += move / 0.678));
      sb.bikeBody.position.y = Math.sin(t * 19) * 0.012 * k + Math.sin(t * 7) * 0.018 * k;
      sb.bikeBody.rotation.x = isBraking ? 0.032 : 0;

      sb.santa.position.copy(sb.bike.position);
      sb.santa.quaternion.copy(sb.bike.quaternion);
      prevBikePos = sb.bike.position.clone();

      if (jt > RIDE_END - 1.4 && !hornFired) {
        hornFired = true;
        audio.playHorn();
      }
    } else if (jt < PARK_END) {
      // Beat 1: Curve smoothly into courtyard bay, fork dive + rebound, real wheel rotation & drop both boots!
      phaseName = "park";
      santaPoseMode = "stop";
      const pk = (jt - RIDE_END) / (PARK_END - RIDE_END);
      santaPhase = pk;
      // Decelerating ease-out along Bezier curve -> stops dead at pk = 1
      const pathU = 1 - Math.pow(1 - pk, 2.2);
      const parkPos = pullInCurve.getPoint(pathU);
      const parkTan = pullInCurve.getTangent(pathU);
      const curYaw = Math.atan2(parkTan.x, parkTan.z);
      const actualDist = prevBikePos ? parkPos.distanceTo(prevBikePos) : 0;
      prevBikePos = parkPos.clone();

      sb.bike.position.copy(parkPos);
      sb.bike.rotation.set(0, curYaw, 0);
      sb.kickstandPivot.rotation.set(1.85, -0.45, 0);
      // Steer gently into the pull-in turn, then straighten at stop
      const nextTan = pullInCurve.getTangent(Math.min(1, pathU + 0.05));
      const curveTurn = Math.atan2(nextTan.x * parkTan.z - nextTan.z * parkTan.x, nextTan.x * parkTan.x + nextTan.z * parkTan.z);
      const wantSteer = Math.max(-0.28, Math.min(0.28, -curveTurn * 2.5 * (1 - sstep(0.75, 1, pk))));
      smoothSteer += (wantSteer - smoothSteer) * Math.min(1, dt * 8);
      sb.steerPivot.rotation.y = smoothSteer;

      // Realistic front fork brake dive & gentle stop rebound!
      const dive = Math.sin(sstep(0.3, 0.78, pk) * PI) * 0.045 * (1 - sstep(0.84, 1, pk));
      sb.bikeBody.position.y = Math.sin(t * 14) * 0.006 * (1 - pk);
      sb.bikeBody.rotation.x = dive;
      sb.wheels.forEach((w) => (w.rotation.x += actualDist / 0.678));

      const brakingNow = pk < 0.92;
      sb.headlightSpot.intensity = 3.2 - pk * 1.4;
      if (sb.headBeamMat) sb.headBeamMat.uniforms.uIntensity.value = 1.0 - pk * 0.45;
      if (sb.tailPoolMat) sb.tailPoolMat.opacity = brakingNow ? 0.85 : 0.28;
      sb.lensGlow.material.emissiveIntensity = 0.75 - pk * 0.25;
      sb.headHalo.material.opacity = 0.42 - pk * 0.14;
      sb.tailLightMat.emissiveIntensity = brakingNow ? 2.8 : 0.7;
      sb.tailHalo.material.opacity = brakingNow ? 0.95 : 0.35;
      sb.tailHalo.scale.setScalar(brakingNow ? 1.45 : 0.85);

      sb.santa.position.copy(sb.bike.position);
      sb.santa.rotation.set(0, curYaw, 0);
      displaySpeed = actualDist / dt;
      bikeSpeedAudio = displaySpeed;
      walkSpeed = 0;
    } else if (jt < STAND_END) {
      // Beat 2: Engine kill switch -> heel kicks hinged side-stand down -> Bullet leans onto flat pad & bars lock!
      phaseName = "stand";
      santaPoseMode = "kickstand";
      const ks = (jt - PARK_END) / (STAND_END - PARK_END);
      santaPhase = ks;

      if (ks > 0.08 && !engineStopFired) {
        engineStopFired = true;
        audio.playEngineStop();
      }
      if (ks > 0.65 && !standClunkFired) {
        standClunkFired = true;
        audio.playStandClunk();
      }

      const deploy = sstep(0.32, 0.66, ks);
      const bounce = ks > 0.66 && ks < 0.76 ? Math.sin(((ks - 0.66) / 0.1) * PI) * 0.05 : 0;
      const lean = sstep(0.68, 0.98, ks) * 0.16;
      const barLock = lerpAngle(0, -0.34, sstep(0.7, 1.0, ks));
      smoothSteer = barLock;

      const fade = sstep(0.05, 0.65, ks);
      sb.bike.position.copy(parkWorldPos);
      sb.bike.rotation.set(0, parkYaw, lean);
      sb.bikeBody.position.y = 0;
      sb.bikeBody.rotation.x = 0;
      sb.kickstandPivot.rotation.set(1.85 * (1 - deploy) + bounce, -0.45 * (1 - deploy), 0);
      sb.steerPivot.rotation.y = barLock;
      sb.headlightSpot.intensity = 1.8 * (1 - fade * 0.9);
      if (sb.headBeamMat) sb.headBeamMat.uniforms.uIntensity.value = Math.max(0, 0.55 * (1 - fade));
      if (sb.tailPoolMat) sb.tailPoolMat.opacity = 0.22 * (1 - fade);
      sb.lensGlow.material.emissiveIntensity = 0.5 * (1 - fade * 0.64);
      sb.headHalo.material.opacity = 0.28 * (1 - fade * 0.64);
      sb.tailLightMat.emissiveIntensity = 0.7 * (1 - fade * 0.85);
      sb.tailHalo.material.opacity = 0.35 * (1 - fade * 0.82);

      // Keep Santa seated & gently leaning into the parked bike while steadying bars
      sb.santa.position.copy(parkWorldPos);
      sb.santa.rotation.set(0, parkYaw, lean * 0.4);
      displaySpeed = 0;
      bikeSpeedAudio = 0;
      walkSpeed = 0;
    } else if (jt < DISMOUNT_END) {
      // Beat 3: Bike solidly on side stand; Santa shifts weight & swings far (+X) leg high over saddle!
      phaseName = "dismount";
      santaPoseMode = "dismount";
      const dm = (jt - STAND_END) / (DISMOUNT_END - STAND_END);
      santaPhase = dm;
      setParkedBullet(0.16, 1, -0.34);
      smoothSteer = -0.34;
      // Anchor Santa vertical at cobblestone height right beside parked Bullet — ZERO bike clipping!
      sb.santa.position.set(parkWorldPos.x, 0.085, parkWorldPos.z);
      sb.santa.rotation.set(0, parkYaw, 0);
      displaySpeed = 0;
      bikeSpeedAudio = 0;
      walkSpeed = 0;
    } else if (jt < PICKUP_END) {
      // Beat 4: Unhook glowing brass lantern from Bullet's -X rear carrier & turn smoothly toward the sleigh & reindeer!
      phaseName = "pickup";
      santaPoseMode = "pickup";
      const pk2 = (jt - DISMOUNT_END) / (PICKUP_END - DISMOUNT_END);
      santaPhase = pk2;
      setParkedBullet(0.16, 1, -0.34);
      smoothSteer = -0.34;
      sleighGreetFired = false;

      const sleighWalkYaw = Math.atan2(walkClearPos.x - dismountStartPos.x, walkClearPos.z - dismountStartPos.z);
      const turnToSleigh = sstep(0.75, 1.0, pk2);
      sb.santa.position.copy(dismountStartPos);
      sb.santa.rotation.set(0, lerpAngle(pickupFacingYaw, sleighWalkYaw, turnToSleigh), 0);
      displaySpeed = 0;
      bikeSpeedAudio = 0;
      walkSpeed = 0;
    } else if (jt < WALK_TO_SLEIGH_END) {
      // Beat 5: Walk cleanly across cobblestones past steps over to the red-and-gold sleigh & 4 reindeer!
      phaseName = "to_sleigh";
      santaPoseMode = "walk";
      setParkedBullet(0.16, 1, -0.34);
      const wk = (jt - PICKUP_END) / (WALK_TO_SLEIGH_END - PICKUP_END);
      let pos;
      if (wk < 0.28) {
        pos = dismountStartPos.clone().lerp(walkClearPos, wk / 0.28);
      } else {
        pos = walkClearPos.clone().lerp(sleighVisitPos, (wk - 0.28) / 0.72);
      }
      sb.santa.position.copy(pos);
      const segYaw =
        wk < 0.28
          ? Math.atan2(walkClearPos.x - dismountStartPos.x, walkClearPos.z - dismountStartPos.z)
          : Math.atan2(sleighVisitPos.x - walkClearPos.x, sleighVisitPos.z - walkClearPos.z);
      const greetYaw = Math.atan2(sleighGreetTarget.x - sleighVisitPos.x, sleighGreetTarget.z - sleighVisitPos.z);
      const turnEnd = sstep(0.84, 1.0, wk);
      sb.santa.rotation.set(0, lerpAngle(segYaw, greetYaw, turnEnd), 0);
      walkSpeed = wk > 0.94 ? 0 : 2.8;
      displaySpeed = 0;
      bikeSpeedAudio = 0;
      lookTarget = sleighGreetTarget;
      world.doorPivot.rotation.y = 0;
      world.foyerLight.intensity = 0;
    } else if (jt < GREET_SLEIGH_END) {
      // Beat 6: Stop warmly beside the sleigh, look happily at the reindeer, laugh & wave!
      phaseName = "greet_sleigh";
      santaPoseMode = "walk";
      setParkedBullet(0.16, 1, -0.34);
      const gk = (jt - WALK_TO_SLEIGH_END) / (GREET_SLEIGH_END - WALK_TO_SLEIGH_END);
      sb.santa.position.copy(sleighVisitPos);
      // Slight open 3/4 turn toward camera-right so viewer sees Santa's happy laughing face, wave & gaze straight at reindeer!
      const greetYaw = Math.atan2(sleighGreetTarget.x - sleighVisitPos.x, sleighGreetTarget.z - sleighVisitPos.z) - 0.34;
      const turnBackYaw = Math.atan2(porchApproachPos.x - sleighVisitPos.x, porchApproachPos.z - sleighVisitPos.z);
      sb.santa.rotation.set(0, lerpAngle(greetYaw, turnBackYaw, sstep(0.86, 1.0, gk)), 0);
      if (gk > 0.06 && !sleighGreetFired) {
        sleighGreetFired = true;
        audio.playHoHo();
      }
      walkSpeed = 0;
      displaySpeed = 0;
      bikeSpeedAudio = 0;
      lookTarget = sleighGreetTarget;
      world.doorPivot.rotation.y = 0;
      world.foyerLight.intensity = 0;
    } else if (jt < WALK_HOME_END) {
      // Beat 7: Walk warmly back from the reindeer across cobblestones & up porch steps into Santa's House!
      phaseName = "walk";
      santaPoseMode = "walk";
      setParkedBullet(0.16, 1, -0.34);
      const wk = (jt - GREET_SLEIGH_END) / (WALK_HOME_END - GREET_SLEIGH_END);
      let pos;
      if (wk < 0.28) {
        pos = sleighVisitPos.clone().lerp(porchApproachPos, wk / 0.28);
      } else if (wk < 0.58) {
        pos = porchApproachPos.clone().lerp(porchBasePos, (wk - 0.28) / 0.30);
      } else if (wk < 0.79) {
        pos = porchBasePos.clone().lerp(porchStepPos, (wk - 0.58) / 0.21);
      } else {
        pos = porchStepPos.clone().lerp(porchTopPos, (wk - 0.79) / 0.21);
      }
      sb.santa.position.copy(pos);

      const segYaw =
        wk < 0.28
          ? Math.atan2(porchApproachPos.x - sleighVisitPos.x, porchApproachPos.z - sleighVisitPos.z)
          : wk < 0.58
          ? Math.atan2(porchBasePos.x - porchApproachPos.x, porchBasePos.z - porchApproachPos.z)
          : Math.atan2(porchTopPos.x - porchBasePos.x, porchTopPos.z - porchBasePos.z);
      const turnBack = wk > 0.85 ? (wk - 0.85) / 0.15 : 0;
      const homeYaw = Math.atan2(houseFacingPos.x - porchTopPos.x, houseFacingPos.z - porchTopPos.z);
      sb.santa.rotation.set(0, lerpAngle(segYaw, homeYaw, turnBack), 0);
      walkSpeed = wk > 0.92 ? 0 : 2.8;
      displaySpeed = 0;
      bikeSpeedAudio = 0;

      // Open Santa's Front Door smoothly INWARD (+1.45 rad) & light flickering warm hearth foyer!
      const doorOpen = Math.max(0, Math.min(1, (wk - 0.28) / 0.44));
      world.doorPivot.rotation.y = doorOpen * 1.45;
      world.foyerLight.intensity = doorOpen * (1.42 + Math.sin(t * 9.2) * 0.12 + Math.sin(t * 15.7) * 0.06);
    } else if (jt < HERO_START) {
      // Beat 8: Finale celebration on glowing house porch beside parked Bullet & reindeer team!
      phaseName = "home";
      santaPoseMode = "walk";
      setParkedBullet(0.16, 1, -0.34);
      sb.santa.position.copy(porchTopPos);
      const homeYaw = Math.atan2(houseFacingPos.x - porchTopPos.x, houseFacingPos.z - porchTopPos.z);
      sb.santa.rotation.set(0, homeYaw, 0);
      walkSpeed = 0;
      displaySpeed = 0;
      bikeSpeedAudio = 0;
      world.doorPivot.rotation.y = 1.45;
      world.foyerLight.intensity = 1.45 + Math.sin(t * 9.2) * 0.12 + Math.sin(t * 15.7) * 0.06;
    } else {
      // Beat 9: Hero Interactive Showcase — Santa lowers his waving arm & reacts to every click/tap like Talking Tom!
      phaseName = "hero";
      santaPoseMode = "walk";
      setParkedBullet(0.16, 1, -0.34);
      sb.santa.position.copy(porchTopPos);
      const homeYaw = Math.atan2(houseFacingPos.x - porchTopPos.x, houseFacingPos.z - porchTopPos.z);
      sb.santa.rotation.set(0, homeYaw, 0);
      walkSpeed = 0;
      displaySpeed = 0;
      bikeSpeedAudio = 0;
      world.doorPivot.rotation.y = 1.45;
      world.foyerLight.intensity = 1.5 + Math.sin(t * 9.2) * 0.12 + Math.sin(t * 15.7) * 0.06;
    }

    // Carol proximity & cheer trigger
    const carol = phaseName === "ride" && u > 0.31 && u < 0.445;
    const greetSleigh = phaseName === "greet_sleigh";
    const idleRelaxed = phaseName === "hero";
    const arrived = phaseName === "pickup" || phaseName === "to_sleigh" || greetSleigh || phaseName === "walk" || phaseName === "home" || idleRelaxed;
    const cheer = carol || phaseName === "home";
    if (cheer && !wasCheer) audio.playHoHo();
    wasCheer = cheer;

    if (carol) lookTarget = world.troupeAt();
    else if (phaseName === "ride" && u > 0.155 && u < 0.215) lookTarget = world.yard.position;

    // Story-reactive dynamic driving expressions (focus -> wink -> cruise -> smile -> cheer -> laugh -> curves -> cheer -> wink -> brake focus!)
    let autoExprOverride = null;
    if (phaseName === "ride") {
      if (isBrakingNow) autoExprOverride = "focus";
      else if (u < 0.030) autoExprOverride = "focus";
      else if (u < 0.062) autoExprOverride = "wink";
      else if (u < 0.145) autoExprOverride = "cruise";
      else if (u < 0.285) autoExprOverride = "smile";
      else if (u < 0.310) autoExprOverride = "cheer";
      else if (u < 0.445) autoExprOverride = "laugh";
      else if (u < 0.62) autoExprOverride = Math.abs(rideTurnVal) > 0.075 ? "focus" : "cruise";
      else if (u < 0.72) autoExprOverride = "cheer";
      else if (u < 0.775) autoExprOverride = "wink";
      else if (u < 0.84) autoExprOverride = "cheer";
      else autoExprOverride = "smile";
    }

    // Update interactive Santa toast hint during Hero mode
    if (santaToast) {
      if (uiHidden) {
        santaToast.classList.add("hidden");
      } else if (toastTimer > 0) {
        toastTimer -= dt;
        santaToast.classList.remove("hidden");
      } else if (idleRelaxed && hoverLabelText) {
        santaToast.textContent = hoverLabelText;
        santaToast.classList.remove("hidden");
      } else if (idleRelaxed && !hasInteracted) {
        santaToast.textContent = "✨ Tap Santa! Hat • Nose • Glasses • Beard • Belly • Lantern • Hand • Boots";
        santaToast.classList.remove("hidden");
      } else {
        santaToast.classList.add("hidden");
      }
    }

    // Update 3D click sparkle burst particles
    if (touchSparkLife > 0) {
      touchSparkLife -= dt;
      const spPos = touchSparkGeo.attributes.position.array;
      for (let i = 0; i < TOUCH_SPARK_N; i++) {
        const j = i * 3;
        touchSparkVel[j + 1] -= 3.2 * dt;
        spPos[j] += touchSparkVel[j] * dt;
        spPos[j + 1] += touchSparkVel[j + 1] * dt;
        spPos[j + 2] += touchSparkVel[j + 2] * dt;
      }
      touchSparkGeo.attributes.position.needsUpdate = true;
      touchSparkMat.opacity = Math.max(0, touchSparkLife / 0.85);
    } else {
      touchSparkMat.opacity = 0;
    }

    sb.updatePose({
      mode: santaPoseMode,
      phase: santaPhase,
      speed: walkSpeed,
      t,
      dt,
      carol,
      arrived,
      greetSleigh,
      idleRelaxed,
      cursorLook,
      autoExprOverride,
      isBraking: isBrakingNow,
      lookTargetWorld: lookTarget,
      steerAngle: smoothSteer,
    });

    // Distance-based smooth Carol music fade
    const ramp = (a, b) => Math.min(1, Math.max(0, (u - a) / (b - a)));
    const wantCarol =
      phaseName === "ride"
        ? (0.2 * ramp(0.17, 0.23) + 0.35 * ramp(0.25, 0.32) + 0.45 * ramp(0.34, 0.39)) * (1 - ramp(0.46, 0.62))
        : 0;
    smoothCarolVol += (wantCarol - smoothCarolVol) * Math.min(1, dt * 2.5);
    audio.setState({
      engineActive: phaseName === "ride" || phaseName === "park" || (phaseName === "stand" && jt < PARK_END + 0.14),
      bikeSpeed: bikeSpeedAudio,
      carolVol: smoothCarolVol,
      finaleMode: phaseName === "walk" || phaseName === "home" || idleRelaxed,
    });

    // Smooth cinematic camera cuts
    const [shotId, cp, ct] = chooseShot(u, sb.bike.position, fRoad, rRoad, phaseName);
    if (cam.aspect < 1) cp.sub(ct).multiplyScalar(1.45).add(ct);
    const camLerp = 1 - Math.exp(-dt * (shotId !== lastShot ? 2.4 : 5.2));
    const snap = lastShot < 0 || shotId === 12 || shotId === 14 || shotId === 3;
    camP.lerp(cp, snap ? 1 : camLerp);
    camT.lerp(ct, snap ? 1 : camLerp);
    if ((Math.abs(shotId - lastShot) > 0 && camP.distanceTo(cp) < 1.5) || lastShot < 0) lastShot = shotId;

    fillLight.position.copy(camP);
    fillLight.intensity = carol || shotId === 24
      ? 0.48
      : shotId === 12 || shotId === 3 || shotId === 19 || shotId === 16 || shotId === 21 || shotId === 22 || shotId === 23 || arrived
      ? 0.3
      : 0;
    cam.position.copy(camP);
    world.lamps.forEach((q) => {
      const dx = cam.position.x - q.x, dz = cam.position.z - q.z, d = Math.hypot(dx, dz);
      if (d < 1 && cam.position.y < 6.5) {
        const k = 1 / Math.max(d, 0.01);
        cam.position.x = q.x + dx * k;
        cam.position.z = q.z + dz * k;
      }
    });
    cam.lookAt(camT);

    world.updateEffects(
      dt,
      t,
      u,
      sb.bike.position,
      fRoad,
      speed,
      cam.position,
      true,
      arrived,
      carol,
      (popVol) => audio.playFireworkPop(popVol)
    );
    // Exhaust vapor puffs & curved rear-tire track trail along highway
    const engineRunning = phaseName === "ride" || phaseName === "park" || (phaseName === "stand" && jt < PARK_END + 0.14);
    exEmitAcc += dt;
    if (engineRunning && sb.exhaustTip && exEmitAcc > 0.045) {
      exEmitAcc = 0;
      const wp = sb.exhaustTip.getWorldPosition(V(0, 0, 0));
      const idx = Math.floor(Math.random() * EXHAUST_N);
      exArr[idx * 3] = wp.x;
      exArr[idx * 3 + 1] = wp.y;
      exArr[idx * 3 + 2] = wp.z;
      exVel[idx].set(-fRoad.x * (0.4 + speed * 0.25) + (Math.random() - 0.5) * 0.35, 0.55 + Math.random() * 0.35, -fRoad.z * (0.4 + speed * 0.25) + (Math.random() - 0.5) * 0.35);
      exLife[idx] = 0.85;
    }
    for (let i = 0; i < EXHAUST_N; i++) {
      if (exLife[i] > 0) {
        exLife[i] -= dt;
        const j = i * 3;
        exArr[j] += exVel[i].x * dt;
        exArr[j + 1] += exVel[i].y * dt;
        exArr[j + 2] += exVel[i].z * dt;
      } else {
        exArr[i * 3 + 1] = -20;
      }
    }
    exGeo.attributes.position.needsUpdate = true;

    if (phaseName === "ride") {
      const tirePt = sb.bike.position.clone().addScaledVector(fRoad, -1.32);
      if (!lastTrackPos || tirePt.distanceTo(lastTrackPos) > 0.82) {
        lastTrackPos = tirePt.clone();
        trackD.position.set(tirePt.x, 0.052, tirePt.z);
        trackD.rotation.set(0, Math.atan2(fRoad.x, fRoad.z), 0);
        trackD.updateMatrix();
        trackMesh.setMatrixAt(trackIdx++ % TRACK_N, trackD.matrix);
        trackMesh.instanceMatrix.needsUpdate = true;
      }
    }

    if (sleighTeam) sleighTeam.updateSleigh(t, greetSleigh, dt);
    updateHud(u, displaySpeed * 3.6, phaseName);
    ren.render(scene, cam);
  }

  frame();
})();
