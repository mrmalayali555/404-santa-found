/**
 * main3d.js — Async Progressive % Loader, WebGL Shader Warm-Up, Journey Director,
 * Right-Side Mute & Camera Controls, Responsive Hero Touch Prompt, and Pure Web Audio Sync.
 */
(async function () {
  const T = window.THREE;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const $ = (id) => document.getElementById(id);

  // Register local code-only Service Worker cache so repeat visits load instantly
  if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  // Initialize audio engine immediately so any touch during loading unlocks Web Audio cleanly
  const audio = new window.AudioEngine3D();
  audio.initDefault();

  const loaderOverlay = $("loader-overlay");
  const loaderFill = $("loader-fill");
  const loaderPct = $("loader-pct");
  const loaderStage = $("loader-stage");
  const btnStartRide = $("btn-start-ride");
  const setProgress = (pct, label) => {
    if (loaderFill) loaderFill.style.width = `${pct}%`;
    if (loaderPct) loaderPct.textContent = `${pct}%`;
    if (loaderStage && label) loaderStage.textContent = label;
  };
  const yieldFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));

  setProgress(12, "Initializing WebGL engine...");
  await yieldFrame();

  const stageWrap = document.querySelector(".stage-wrap");
  const isSmallScreen = window.innerWidth < 860;
  let savedDpr = 0;
  try {
    savedDpr = parseFloat(localStorage.getItem("santa_404_dpr_v1") || "0") || 0;
  } catch (_) {}
  const maxDpr = isSmallScreen ? 1.35 : 1.5;
  let activeDpr = savedDpr ? Math.min(savedDpr, maxDpr) : Math.min(window.devicePixelRatio || 1, maxDpr);

  const ren = new T.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: false,
    powerPreference: "high-performance",
  });
  ren.setPixelRatio(activeDpr);
  ren.setSize(window.innerWidth, window.innerHeight);
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = T.PCFSoftShadowMap;
  ren.toneMapping = T.ACESFilmicToneMapping;
  ren.toneMappingExposure = 0.96;
  stageWrap.prepend(ren.domElement);

  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0x172a52, 0.0062);
  const cam = new T.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.3, 1500);

  function syncViewport() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    const aspect = w / h;
    cam.aspect = aspect;
    cam.fov = aspect < 0.65 ? 58 : aspect < 1.0 ? 53 : 48;
    cam.updateProjectionMatrix();
    ren.setSize(w, h);
  }
  syncViewport();
  window.addEventListener("resize", syncViewport);

  setProgress(38, "Generating alpine terrain & winter village...");
  await yieldFrame();
  const world = window.createWorld3D(ren, scene);

  setProgress(62, "Sculpting sleigh & reindeer team...");
  await yieldFrame();
  const sleighTeam = window.createSleighAndReindeer3D ? window.createSleighAndReindeer3D(world) : null;

  setProgress(80, "Building Santa & Royal Bullet 404...");
  await yieldFrame();
  const sb = window.createSantaAndBullet3D(scene, world);

  // HUD Elements
  const minimapCanvas = $("minimap");
  const minimapCtx = minimapCanvas ? minimapCanvas.getContext("2d") : null;
  const speedValEl = $("speed-val");
  const speedGauge = $("speed-gauge");
  const speedGaugeCtx = speedGauge ? speedGauge.getContext("2d") : null;
  const btnAudio = $("btn-audio");
  const audioIcon = $("audio-icon");
  const audioLabel = $("audio-label");
  const btnCam = $("btn-cam");
  const camLabel = $("cam-label");
  const touchHintEl = $("santa-touch-hint");

  // Journey phases (seconds)
  const RIDE_END = 27.0;
  const BRAKE_DUR = 5.5;
  const PARK_END = 29.8;
  const STAND_END = 31.6;
  const DISMOUNT_END = 33.8;
  const PICKUP_END = 36.2;
  const WALK_TO_SLEIGH_END = 40.6;
  const GREET_SLEIGH_END = 45.4;
  const WALK_HOME_END = 50.4;
  const HERO_START = 54.8;
  const STOP_U = 0.965;

  let jt = 0;
  let lastU = 0;
  let t = 0;
  let camMode = 0;
  const camModes = ["Cinematic", "Chase", "Side", "Hero"];
  let heroAutoSwitched = false;
  let wireframeOn = false;
  let wasCheer = false;
  let hornFired = false;
  let engineStopFired = false;
  let standClunkFired = false;
  let sleighGreetFired = false;
  let prevBikePos = null;
  let smoothSteer = 0;
  let smoothCarolVol = 0;

  setProgress(93, "Compiling GPU shaders for smooth ride...");
  await yieldFrame();

  // Pre-warm ALL GPU shaders & arrival scene before frame 1
  {
    const prevVis = sb.lanternGroup ? sb.lanternGroup.visible : false;
    if (sb.lanternGroup) sb.lanternGroup.visible = true;
    world.houseGroup.updateMatrixWorld(true);
    cam.position.copy(world.houseGroup.localToWorld(V(2.2, 5.4, 35.6)));
    cam.lookAt(world.houseGroup.localToWorld(V(3.8, 4.9, 2.5)));
    ren.compile(scene, cam);
    ren.render(scene, cam);
    if (sb.lanternGroup) sb.lanternGroup.visible = prevVis;
  }

  // Parking & Walk waypoints
  world.houseGroup.updateMatrixWorld(true);
  const parkWorldPos = world.houseGroup.localToWorld(V(-4.9, 0.05, 11.4));
  const parkLookDir = world.houseGroup.localToWorld(V(-4.2, 0.05, 6.0)).sub(parkWorldPos).normalize();
  const parkYaw = Math.atan2(parkLookDir.x, parkLookDir.z);
  const bikeLocalToWorld = (lx, ly, lz) => {
    const p = V(lx, ly, lz).applyAxisAngle(V(0, 1, 0), parkYaw);
    return parkWorldPos.clone().add(V(p.x, ly, p.z));
  };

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

  const lerpAngle = (a, b, k) => {
    const d = ((b - a + PI * 3) % (PI * 2)) - PI;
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

  let lastShot = -1;
  function seekToNormalized(norm) {
    engineStopFired = false;
    standClunkFired = false;
    sleighGreetFired = false;
    if (norm >= 0.98) {
      heroAutoSwitched = true;
      camMode = 3;
      if (camLabel) camLabel.textContent = "Cam: Hero";
    } else {
      heroAutoSwitched = false;
      if (camMode === 3) {
        camMode = 0;
        if (camLabel) camLabel.textContent = "Cam: Cinematic";
      }
    }
    prevBikePos = null;
    smoothSteer = 0;
    if (norm <= 0.01) {
      jt = 0;
      lastU = 0;
      hornFired = false;
      audio.resetPlayback();
    } else if (norm < 0.72) {
      const presetU = norm < 0.12 ? 0.085 : norm < 0.28 ? 0.175 : norm < 0.45 ? 0.385 : (norm / 0.72) * 0.9;
      jt = uToJt(presetU);
      lastU = roadU(jt);
    } else if (norm < 0.80) {
      jt = RIDE_END + 0.1;
      lastU = STOP_U;
    } else if (norm < 0.86) {
      jt = DISMOUNT_END + 0.05;
      lastU = STOP_U;
    } else if (norm < 0.92) {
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

  let hasSeekParam = false;
  try {
    const sp = new URLSearchParams(window.location.search);
    if (sp.has("seek")) {
      const val = parseFloat(sp.get("seek"));
      if (!Number.isNaN(val)) {
        hasSeekParam = true;
        seekToNormalized(Math.max(0, Math.min(1, val)));
      }
    }
  } catch (_) {}

  // Audio Mute & Camera Switch Controls
  let lastAudioUiKey = "";
  function syncAudioBtn() {
    if (!btnAudio) return;
    const on = audio.enabled;
    const key = String(on);
    if (key === lastAudioUiKey) return;
    lastAudioUiKey = key;
    btnAudio.classList.toggle("active", on);
    btnAudio.classList.toggle("muted", !on);
    btnAudio.classList.remove("pulse-audio");
    btnAudio.setAttribute("aria-pressed", String(!on));
    if (audioIcon) audioIcon.textContent = on ? "🔊" : "🔇";
    if (audioLabel) audioLabel.textContent = on ? "Sound On" : "Muted";
  }

  function toggleSound() {
    // Prevent the same tap/gesture that just unlocked AudioContext from immediately muting on its trailing click
    const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (audio.enabled && (audio.isPendingUnlock() || nowMs - (audio._lastUnlockedAt || 0) < 450)) {
      audio.unlockNow();
      syncAudioBtn();
      return;
    }
    const on = audio.toggle();
    if (on) audio.unlockNow();
    syncAudioBtn();
  }
  audio.onStateChange = syncAudioBtn;
  if (btnAudio) {
    btnAudio.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleSound();
    });
  }
  syncAudioBtn();

  function cycleCamera() {
    camMode = (camMode + 1) % camModes.length;
    if (camLabel) camLabel.textContent = `Cam: ${camModes[camMode]}`;
  }
  if (btnCam) {
    btnCam.addEventListener("click", (e) => {
      e.stopPropagation();
      cycleCamera();
    });
  }

  function doWave() {
    sb.triggerWave();
    audio.playHoHo();
  }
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
  function toggleWireframe() {
    wireframeOn = !wireframeOn;
    [sb.santa, sb.bike].forEach((grp) => {
      grp.traverse((obj) => {
        if (obj.isMesh && !obj.userData.santaPart && obj.material && !Array.isArray(obj.material)) {
          obj.material.wireframe = wireframeOn;
        }
      });
    });
  }
  function capturePng() {
    ren.render(scene, cam);
    const a = document.createElement("a");
    a.download = "404-santa-found-3d.png";
    a.href = ren.domElement.toDataURL("image/png");
    a.click();
  }

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "c") cycleCamera();
    else if (k === "w") doWave();
    else if (k === "g") doCelebrate();
    else if (k === "b") toggleWireframe();
    else if (k === "m") toggleSound();
    else if (k === "r") seekToNormalized(0);
    else if (k === "p") capturePng();
    else if (k === "0") sb.setExpression("auto");
    else if (k === "1") sb.setExpression("smile");
    else if (k === "2") { sb.setExpression("laugh"); audio.playHoHo(); }
    else if (k === "3") sb.setExpression("wink");
    else if (k === "5") sb.setExpression("cheer");
  });

  // Camera Director
  const camP = V(0, 5, 100);
  const camT = V(0, 2, 85);

  function chooseShot(u, bikePos, f, r, phaseName) {
    const rel = (x, y, z) => bikePos.clone().addScaledVector(r, x).addScaledVector(f, z).setY(y);
    const santaPos = sb.santa.position;

    if (camMode === 1) {
      if (phaseName === "ride" || phaseName === "park") return [1, rel(0, 4.2, -9.5), rel(0, 2.2, 5)];
      const back = world.houseGroup.localToWorld(V(0, 4.0, 14.5));
      return [20, back, santaPos.clone().add(V(0, 2.0, 0))];
    }
    if (camMode === 2) {
      return [2, rel(-8.5, 2.8, 1.5), santaPos.clone().add(V(0, 2.0, 0))];
    }
    if (camMode === 3) {
      if (phaseName === "home" || phaseName === "hero") {
        return [24, world.houseGroup.localToWorld(V(0.65, 2.55, 9.7)), world.houseGroup.localToWorld(V(0.0, 2.35, 3.85))];
      }
      const hPos = sb.head.getWorldPosition(V(0, 0, 0));
      const hDir = sb.head.getWorldDirection(V(0, 0, 0));
      return [3, hPos.clone().addScaledVector(hDir, 4.2).add(V(0, 0.25, 0)), hPos.add(V(0, -0.35, 0))];
    }

    if (phaseName === "park") {
      return [15, world.houseGroup.localToWorld(V(1.6, 2.2, 16.8)), world.houseGroup.localToWorld(V(-4.6, 1.15, 10.6))];
    }
    if (phaseName === "stand") {
      return [19, world.houseGroup.localToWorld(V(-0.6, 1.65, 17.6)), world.houseGroup.localToWorld(V(-4.7, 1.55, 11.2))];
    }
    if (phaseName === "dismount") {
      return [16, world.houseGroup.localToWorld(V(-0.4, 2.75, 18.2)), world.houseGroup.localToWorld(V(-4.5, 1.6, 11.4))];
    }
    if (phaseName === "pickup") {
      return [21, world.houseGroup.localToWorld(V(1.6, 2.4, 9.6)), world.houseGroup.localToWorld(V(-4.2, 1.6, 11.8))];
    }
    if (phaseName === "to_sleigh") {
      return [22, world.houseGroup.localToWorld(V(2.0, 3.6, 22.8)), world.houseGroup.localToWorld(V(7.6, 2.0, 6.8))];
    }
    if (phaseName === "greet_sleigh") {
      return [23, world.houseGroup.localToWorld(V(13.6, 3.1, 21.0)), world.houseGroup.localToWorld(V(13.2, 2.1, 6.0))];
    }
    if (phaseName === "walk") {
      return [17, world.houseGroup.localToWorld(V(1.6, 4.6, 26.5)), world.houseGroup.localToWorld(V(3.2, 3.6, 4.0))];
    }
    if (phaseName === "home") {
      return [18, world.houseGroup.localToWorld(V(2.2, 5.4, 35.6)), world.houseGroup.localToWorld(V(3.8, 4.9, 2.5))];
    }
    if (phaseName === "hero") {
      return [24, world.houseGroup.localToWorld(V(0.65, 2.55, 9.7)), world.houseGroup.localToWorld(V(0.0, 2.35, 3.85))];
    }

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

  let lastDisplayedSpeed = -1;
  function updateMinimalHud(u, speedKmh, phaseName) {
    const roundedSpeed = Math.max(0, Math.round(speedKmh));
    if (speedValEl && roundedSpeed !== lastDisplayedSpeed) {
      lastDisplayedSpeed = roundedSpeed;
      speedValEl.textContent = String(roundedSpeed);
    }

    if (speedGaugeCtx) {
      const g = speedGaugeCtx;
      g.clearRect(0, 0, 48, 48);
      const startA = PI * 0.75;
      const endA = PI * 2.25;
      const ratio = Math.min(1, speedKmh / 65);
      const valA = startA + ratio * (endA - startA);

      g.lineWidth = 3.5;
      g.lineCap = "round";
      g.strokeStyle = "rgba(232, 197, 123, 0.28)";
      g.beginPath();
      g.arc(24, 24, 17, startA, endA);
      g.stroke();

      g.strokeStyle = "#f4d78e";
      g.beginPath();
      g.arc(24, 24, 17, startA, Math.max(startA + 0.08, valA));
      g.stroke();

      g.strokeStyle = "#ffe8ad";
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(24, 24);
      g.lineTo(24 + Math.cos(valA) * 12, 24 + Math.sin(valA) * 12);
      g.stroke();

      g.fillStyle = "#e8c57b";
      g.beginPath();
      g.arc(24, 24, 3.2, 0, PI * 2);
      g.fill();
    }

    if (minimapCtx) {
      const m = minimapCtx;
      const W = 216;
      const mapPt = (wx, wz) => [W * 0.5 + wx * 2.65, 24 + ((wz + 228) / 322) * (W - 48)];
      m.clearRect(0, 0, W, W);

      m.strokeStyle = "rgba(148, 175, 220, 0.14)";
      m.lineWidth = 1.6;
      m.beginPath();
      m.moveTo(12, 162);
      m.bezierCurveTo(64, 146, 134, 172, 204, 152);
      m.moveTo(12, 72);
      m.bezierCurveTo(72, 56, 144, 82, 204, 62);
      m.stroke();

      m.lineCap = "round";
      m.lineJoin = "round";
      m.strokeStyle = "rgba(232, 197, 123, 0.25)";
      m.lineWidth = 10;
      m.beginPath();
      world.samples.forEach((p, i) => {
        const [x, y] = mapPt(p.x, p.z);
        m[i ? "lineTo" : "moveTo"](x, y);
      });
      m.stroke();

      m.strokeStyle = "#f2d385";
      m.lineWidth = 3.8;
      m.beginPath();
      world.samples.forEach((p, i) => {
        const [x, y] = mapPt(p.x, p.z);
        m[i ? "lineTo" : "moveTo"](x, y);
      });
      m.stroke();

      const [hx, hy] = mapPt(world.end.x, world.end.z - 14);
      m.fillStyle = "rgba(74, 222, 128, 0.35)";
      m.beginPath();
      m.arc(hx, hy, 8.5, 0, PI * 2);
      m.fill();
      m.fillStyle = "#4ade80";
      m.beginPath();
      m.arc(hx, hy, 4, 0, PI * 2);
      m.fill();

      const isFound = phaseName !== "ride" && phaseName !== "park";
      const sp = isFound ? sb.santa.position : world.road.getPointAt(u);
      const [sx, sy] = mapPt(sp.x, sp.z);
      const tan = world.road.getTangentAt(u);
      const ang = isFound ? -PI * 0.5 : Math.atan2(tan.z, tan.x);

      m.save();
      m.translate(sx, sy);
      m.rotate(ang + PI * 0.5);
      m.fillStyle = isFound ? "#4ade80" : "#ef4444";
      m.strokeStyle = "#ffffff";
      m.lineWidth = 2.2;
      m.beginPath();
      m.moveTo(0, -10.5);
      m.lineTo(8.5, 8.5);
      m.lineTo(0, 4.2);
      m.lineTo(-8.5, 8.5);
      m.closePath();
      m.fill();
      m.stroke();
      m.restore();
    }
  }

  // Talking-Tom 3D Santa Raycaster, Sparkle Feedback & Responsive Hero Touch Prompt
  const raycaster = new T.Raycaster();
  const pointerNDC = new T.Vector2();
  const cursorLook = { x: 0, y: 0 };
  let hoveredPart = null;
  let hoverLabelText = "";
  let toastText = "";
  let toastTimer = 0;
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

  function pickSantaPart(clientX, clientY) {
    const rect = ren.domElement.getBoundingClientRect();
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, cam);
    const hits = raycaster.intersectObjects(sb.hitTargets, false);
    return hits.length ? hits[0] : null;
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
        toastText = "🎉 MEGA HO HO HO! Bonus fireworks!";
        toastTimer = 2.8;
        return;
      }
    }
    toastText = meta.caption;
    toastTimer = meta.dur + 0.4;
  });

  // Main Animation Loop Setup
  const fillLight = new T.PointLight(0xffd2a0, 0, 10, 2);
  scene.add(fillLight);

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

  // Finish loading screen cleanly at 100%; if browser paused autoplay, prompt single click on Start Ride to enable sound from 00:00
  setProgress(100, "Ready! North Pole Express loaded.");
  if (audio.isPendingUnlock() && btnStartRide && loaderOverlay) {
    if (loaderStage) loaderStage.textContent = "Ready — click Start to ride with sound!";
    btnStartRide.classList.remove("hidden");
    await new Promise((resolve) => {
      let done = false;
      const launch = (e) => {
        if (done) return;
        done = true;
        if (e) e.stopPropagation();
        audio.unlockNow();
        syncAudioBtn();
        audio.onStateChange = syncAudioBtn;
        window.removeEventListener("keydown", onKey);
        resolve();
      };
      const onKey = (e) => {
        if (e.key === "Enter" || e.key === " ") launch(e);
      };
      audio.onStateChange = () => {
        syncAudioBtn();
        if (!audio.isPendingUnlock()) launch();
      };
      btnStartRide.addEventListener("click", launch, { once: true });
      loaderOverlay.addEventListener("click", launch, { once: true });
      window.addEventListener("keydown", onKey);
    });
  } else {
    await yieldFrame();
  }
  if (!hasSeekParam) {
    jt = 0;
    lastU = 0;
  }
  if (loaderOverlay) loaderOverlay.classList.add("done");

  const clock = new T.Clock();
  clock.getDelta();
  let perfFrames = 0;
  let perfTime = 0;
  let perfCalibrated = false;
  let lastTouchMsg = "";

  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.max(0.001, Math.min(clock.getDelta(), 0.05));
    t += dt;
    jt += dt;
    syncAudioBtn();

    if (!perfCalibrated && activeDpr > 1.0) {
      perfFrames++;
      perfTime += dt;
      if (perfFrames >= 45) {
        perfCalibrated = true;
        const avgFps = perfFrames / perfTime;
        if (avgFps < 26 && activeDpr > 1.0) {
          activeDpr = 1.0;
          ren.setPixelRatio(activeDpr);
          try {
            localStorage.setItem("santa_404_dpr_v1", "1.0");
          } catch (_) {}
        }
      }
    }

    const u = Math.min(STOP_U, roadU(jt));
    const move = (u - lastU) * world.road.getLength();
    lastU = u;
    const speed = move / dt;

    const pRoad = world.road.getPointAt(u);
    const fRoad = world.road.getTangentAt(u);
    const rRoad = V(-fRoad.z, 0, fRoad.x);
    pRoad.addScaledVector(rRoad, -1.5);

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
      phaseName = "park";
      santaPoseMode = "stop";
      const pk = (jt - RIDE_END) / (PARK_END - RIDE_END);
      santaPhase = pk;
      const pathU = 1 - Math.pow(1 - pk, 2.2);
      const parkPos = pullInCurve.getPoint(pathU);
      const parkTan = pullInCurve.getTangent(pathU);
      const curYaw = Math.atan2(parkTan.x, parkTan.z);
      const actualDist = prevBikePos ? parkPos.distanceTo(prevBikePos) : 0;
      prevBikePos = parkPos.clone();

      sb.bike.position.copy(parkPos);
      sb.bike.rotation.set(0, curYaw, 0);
      sb.kickstandPivot.rotation.set(1.85, -0.45, 0);
      const nextTan = pullInCurve.getTangent(Math.min(1, pathU + 0.05));
      const curveTurn = Math.atan2(nextTan.x * parkTan.z - nextTan.z * parkTan.x, nextTan.x * parkTan.x + nextTan.z * parkTan.z);
      const wantSteer = Math.max(-0.28, Math.min(0.28, -curveTurn * 2.5 * (1 - sstep(0.75, 1, pk))));
      smoothSteer += (wantSteer - smoothSteer) * Math.min(1, dt * 8);
      sb.steerPivot.rotation.y = smoothSteer;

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

      sb.santa.position.copy(parkWorldPos);
      sb.santa.rotation.set(0, parkYaw, lean * 0.4);
      displaySpeed = 0;
      bikeSpeedAudio = 0;
      walkSpeed = 0;
    } else if (jt < DISMOUNT_END) {
      phaseName = "dismount";
      santaPoseMode = "dismount";
      santaPhase = (jt - STAND_END) / (DISMOUNT_END - STAND_END);
      setParkedBullet(0.16, 1, -0.34);
      smoothSteer = -0.34;
      sb.santa.position.set(parkWorldPos.x, 0.085, parkWorldPos.z);
      sb.santa.rotation.set(0, parkYaw, 0);
      displaySpeed = 0;
      bikeSpeedAudio = 0;
      walkSpeed = 0;
    } else if (jt < PICKUP_END) {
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
      phaseName = "to_sleigh";
      santaPoseMode = "walk";
      setParkedBullet(0.16, 1, -0.34);
      const wk = (jt - PICKUP_END) / (WALK_TO_SLEIGH_END - PICKUP_END);
      const pos = wk < 0.28
        ? dismountStartPos.clone().lerp(walkClearPos, wk / 0.28)
        : walkClearPos.clone().lerp(sleighVisitPos, (wk - 0.28) / 0.72);
      sb.santa.position.copy(pos);
      const segYaw = wk < 0.28
        ? Math.atan2(walkClearPos.x - dismountStartPos.x, walkClearPos.z - dismountStartPos.z)
        : Math.atan2(sleighVisitPos.x - walkClearPos.x, sleighVisitPos.z - walkClearPos.z);
      const greetYaw = Math.atan2(sleighGreetTarget.x - sleighVisitPos.x, sleighGreetTarget.z - sleighVisitPos.z);
      sb.santa.rotation.set(0, lerpAngle(segYaw, greetYaw, sstep(0.84, 1.0, wk)), 0);
      walkSpeed = wk > 0.94 ? 0 : 2.8;
      displaySpeed = 0;
      bikeSpeedAudio = 0;
      lookTarget = sleighGreetTarget;
      world.doorPivot.rotation.y = 0;
      world.foyerLight.intensity = 0;
    } else if (jt < GREET_SLEIGH_END) {
      phaseName = "greet_sleigh";
      santaPoseMode = "walk";
      setParkedBullet(0.16, 1, -0.34);
      const gk = (jt - WALK_TO_SLEIGH_END) / (GREET_SLEIGH_END - WALK_TO_SLEIGH_END);
      sb.santa.position.copy(sleighVisitPos);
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
      phaseName = "walk";
      santaPoseMode = "walk";
      setParkedBullet(0.16, 1, -0.34);
      const wk = (jt - GREET_SLEIGH_END) / (WALK_HOME_END - GREET_SLEIGH_END);
      let pos;
      if (wk < 0.28) pos = sleighVisitPos.clone().lerp(porchApproachPos, wk / 0.28);
      else if (wk < 0.58) pos = porchApproachPos.clone().lerp(porchBasePos, (wk - 0.28) / 0.30);
      else if (wk < 0.79) pos = porchBasePos.clone().lerp(porchStepPos, (wk - 0.58) / 0.21);
      else pos = porchStepPos.clone().lerp(porchTopPos, (wk - 0.79) / 0.21);
      sb.santa.position.copy(pos);

      const segYaw = wk < 0.28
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

      const doorOpen = Math.max(0, Math.min(1, (wk - 0.28) / 0.44));
      world.doorPivot.rotation.y = doorOpen * 1.45;
      world.foyerLight.intensity = doorOpen * (1.42 + Math.sin(t * 9.2) * 0.12 + Math.sin(t * 15.7) * 0.06);
    } else if (jt < HERO_START) {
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
      phaseName = "hero";
      santaPoseMode = "walk";
      if (!heroAutoSwitched) {
        heroAutoSwitched = true;
        camMode = 3;
        if (camLabel) camLabel.textContent = "Cam: Hero";
      }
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

    const carol = phaseName === "ride" && u > 0.31 && u < 0.445;
    const greetSleigh = phaseName === "greet_sleigh";
    const idleRelaxed = phaseName === "hero";
    const arrived = phaseName === "pickup" || phaseName === "to_sleigh" || greetSleigh || phaseName === "walk" || phaseName === "home" || idleRelaxed;
    const cheer = carol || phaseName === "home";
    if (cheer && !wasCheer) audio.playHoHo();
    wasCheer = cheer;

    if (carol) lookTarget = world.troupeAt();
    else if (phaseName === "ride" && u > 0.155 && u < 0.215) lookTarget = world.yard.position;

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

    // Update Responsive Hero Touch Prompt so users clearly see Santa reacts to touch/click!
    if (touchHintEl) {
      if (toastTimer > 0) toastTimer -= dt;
      const showTouchPrompt = idleRelaxed || camMode === 3;
      if (!showTouchPrompt) {
        touchHintEl.classList.add("hidden");
      } else {
        let msg = "";
        if (toastTimer > 0 && toastText) {
          msg = toastText;
        } else if (hoverLabelText) {
          msg = hoverLabelText;
        } else {
          msg = window.innerWidth < 768
            ? "✨ Tap Santa! Hat • Nose • Glasses • Beard • Belly • Boots"
            : "✨ Click Santa to play — Hat • Nose • Glasses • Beard • Belly • Lantern • Boots";
        }
        if (msg !== lastTouchMsg) {
          lastTouchMsg = msg;
          touchHintEl.textContent = msg;
        }
        touchHintEl.classList.remove("hidden");
      }
    }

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

    const ramp = (a, b) => Math.min(1, Math.max(0, (u - a) / (b - a)));
    const wantCarol = phaseName === "ride"
      ? (0.2 * ramp(0.17, 0.23) + 0.35 * ramp(0.25, 0.32) + 0.45 * ramp(0.34, 0.39)) * (1 - ramp(0.46, 0.62))
      : 0;
    smoothCarolVol += (wantCarol - smoothCarolVol) * Math.min(1, dt * 2.5);
    audio.setState({
      engineActive: phaseName === "ride" || phaseName === "park" || (phaseName === "stand" && jt < PARK_END + 0.14),
      bikeSpeed: bikeSpeedAudio,
      carolVol: smoothCarolVol,
      sleighMode: phaseName === "to_sleigh" || phaseName === "greet_sleigh",
      finaleMode: phaseName === "walk" || phaseName === "home" || idleRelaxed,
    });

    const [shotId, cp, ct] = chooseShot(u, sb.bike.position, fRoad, rRoad, phaseName);
    if (cam.aspect < 1) {
      cp.sub(ct).multiplyScalar(1.36).add(ct);
    }
    const camLerp = 1 - Math.exp(-dt * (shotId !== lastShot ? 2.4 : 5.2));
    const snap = lastShot < 0 || shotId === 12 || shotId === 14 || shotId === 3 || shotId === 24;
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

    const engineRunning = phaseName === "ride" || phaseName === "park" || (phaseName === "stand" && jt < PARK_END + 0.14);
    exEmitAcc += dt;
    if (engineRunning && sb.exhaustTip && exEmitAcc > 0.045) {
      exEmitAcc = 0;
      const wp = sb.exhaustTip.getWorldPosition(V(0, 0, 0));
      const idx = Math.floor(Math.random() * EXHAUST_N);
      exArr[idx * 3] = wp.x;
      exArr[idx * 3 + 1] = wp.y;
      exArr[idx * 3 + 2] = wp.z;
      exVel[idx].set(
        -fRoad.x * (0.4 + speed * 0.25) + (Math.random() - 0.5) * 0.35,
        0.55 + Math.random() * 0.35,
        -fRoad.z * (0.4 + speed * 0.25) + (Math.random() - 0.5) * 0.35
      );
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
    updateMinimalHud(u, displaySpeed * 3.6, phaseName);
    ren.render(scene, cam);
  }

  frame();
})();
