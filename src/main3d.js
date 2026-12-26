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

  // Journey phases (seconds)
  const RIDE_END = 27.0;
  const BRAKE_DUR = 5.5;
  const PARK_END = 29.5;
  const DISMOUNT_END = 31.8;
  const WALK_END = 37.5;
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
  let smoothCarolVol = 0;

  if (audioHint) {
    audioHint.addEventListener("click", () => audio.unlockNow());
  }

  // Parking & Walk waypoints in world space (converted from Santa's House courtyard)
  world.houseGroup.updateMatrixWorld(true);
  const parkWorldPos = world.houseGroup.localToWorld(V(-4.9, 0, 11.4));
  const parkLookDir = world.houseGroup.localToWorld(V(-4.2, 0, 6.0)).sub(parkWorldPos).normalize();
  const parkYaw = Math.atan2(parkLookDir.x, parkLookDir.z);

  // Step off onto clear courtyard side (+X toward steps) so Santa NEVER walks through the Bullet or bollards!
  const dismountStartPos = parkWorldPos.clone().add(V(1.25, 0, -0.3));
  const porchBasePos = world.houseGroup.localToWorld(V(0, 0.14, 7.6));
  const porchStepPos = world.houseGroup.localToWorld(V(0, 0.36, 6.2));
  const porchTopPos = world.houseGroup.localToWorld(V(0, 0.685, 4.0));
  const houseFacingPos = world.houseGroup.localToWorld(V(0, 0.685, 14.0));

  function roadU(timeSec) {
    const rideT = Math.min(timeSec, RIDE_END);
    const v = STOP_U / (RIDE_END - BRAKE_DUR / 2);
    if (rideT < RIDE_END - BRAKE_DUR) return v * rideT;
    const q = Math.min(rideT - (RIDE_END - BRAKE_DUR), BRAKE_DUR);
    return Math.min(STOP_U, v * (RIDE_END - BRAKE_DUR + q - (q * q) / (2 * BRAKE_DUR)));
  }

  const uToJt = (targetU) => (targetU / STOP_U) * (RIDE_END - BRAKE_DUR / 2);

  function seekToNormalized(norm) {
    if (norm <= 0.01) {
      jt = 0;
      lastU = 0;
      hornFired = false;
    } else if (norm < 0.78) {
      const presetU = norm < 0.12 ? 0.085 : norm < 0.28 ? 0.175 : norm < 0.45 ? 0.385 : (norm / 0.78) * 0.9;
      jt = uToJt(presetU);
      lastU = roadU(jt);
    } else if (norm < 0.92) {
      jt = RIDE_END - 0.5;
      lastU = roadU(jt);
    } else {
      jt = WALK_END - 2.2;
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
        if (obj.isMesh && obj.material && !Array.isArray(obj.material)) {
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

    // Cinematic Story Director
    if (phaseName === "park") {
      return [15, world.houseGroup.localToWorld(V(3.0, 3.4, 19.5)), parkWorldPos.clone().add(V(0, 1.5, 0))];
    }
    if (phaseName === "dismount") {
      return [16, world.houseGroup.localToWorld(V(2.2, 3.0, 17.2)), santaPos.clone().add(V(-0.7, 1.85, 0))];
    }
    if (phaseName === "walk") {
      return [17, world.houseGroup.localToWorld(V(-4.4, 4.5, 25.0)), world.houseGroup.localToWorld(V(-0.3, 3.6, 4.0))];
    }
    if (phaseName === "home") {
      // Grand wide celebration shot: full cabin roof, chimney smoke, open foyer, Santa, elves, Bullet, aurora & sky fireworks!
      return [18, world.houseGroup.localToWorld(V(-3.6, 5.0, 30.8)), world.houseGroup.localToWorld(V(-0.3, 5.2, 2.0))];
    }

    // Highway Ride Shots
    if (u < 0.045) {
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
      phaseName === "home"
        ? 5
        : phaseName === "walk" || phaseName === "dismount" || phaseName === "park"
        ? 4
        : u > 0.32
        ? 3
        : u > 0.14
        ? 2
        : u > 0.04
        ? 1
        : 0;

    stageBtns.forEach((b, i) => b.classList.toggle("on", i <= activeStage));
    const progressPct = phaseName === "home" ? 100 : Math.min(100, (jt / WALK_END) * 100);
    progressFill.style.width = `${progressPct}%`;

    const isFound = phaseName === "walk" || phaseName === "home";
    statusDot.classList.toggle("scanning", !isFound);
    if (phaseName === "home") {
      statusText.textContent = "404: SANTA FOUND — HOME!";
      coordsText.textContent = "90.0000° N • ARRIVED";
    } else if (phaseName === "walk" || phaseName === "dismount") {
      statusText.textContent = "404 RESOLVED: WALKING HOME";
      coordsText.textContent = "NORTH POLE COURTYARD";
    } else if (phaseName === "park") {
      statusText.textContent = "PARKING ROYAL BULLET...";
      coordsText.textContent = `${Math.round(speedKmh)} km/h`;
    } else if (u > 0.31 && u < 0.46) {
      statusText.textContent = "CAROL TROUPE DETECTED";
      coordsText.textContent = `${(89.9 + u * 0.1).toFixed(4)}° N • ${Math.round(speedKmh)} km/h`;
    } else {
      statusText.textContent = "ERR 404: TRACKING SANTA";
      coordsText.textContent = `${(89.9 + u * 0.1).toFixed(4)}° N • ${Math.round(speedKmh)} km/h`;
    }

    // Mini-map
    minimapCtx.clearRect(0, 0, 94, 184);
    minimapCtx.strokeStyle = "#ffd98a";
    minimapCtx.lineWidth = 2;
    minimapCtx.beginPath();
    world.samples.forEach((p, i) => minimapCtx[i ? "lineTo" : "moveTo"](47 + p.x * 1.6, (p.z + 230) * 0.52 + 6));
    minimapCtx.stroke();
    const mp = world.road.getPointAt(u);
    minimapCtx.fillStyle = isFound ? "#34d399" : "#ff4054";
    minimapCtx.beginPath();
    minimapCtx.arc(47 + mp.x * 1.6, (mp.z + 230) * 0.52 + 6, 5, 0, PI * 2);
    minimapCtx.fill();
  }

  // Main Animation Loop
  const fillLight = new T.PointLight(0xffd2a0, 0, 10, 2);
  scene.add(fillLight);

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

    // Determine Phase: ride -> park -> dismount -> walk -> home
    let phaseName = "ride";
    let santaPoseMode = "ride";
    let santaPhase = 0;
    let walkSpeed = speed;
    let lookTarget = null;

    if (jt < RIDE_END) {
      // Phase 1: Riding Highway
      phaseName = "ride";
      world.doorPivot.rotation.y = 0;
      world.foyerLight.intensity = 0;
      const turn = world.road.getTangentAt(Math.min(1, u + 0.015)).cross(fRoad).y;
      sb.bike.position.copy(pRoad).setY(0.05);
      sb.bike.lookAt(pRoad.x + fRoad.x, 0.05, pRoad.z + fRoad.z);
      sb.bike.rotateZ(Math.max(-0.2, Math.min(0.2, turn * (speed / 8))));
      sb.kickstand.visible = false;
      sb.headlightSpot.intensity = 3.2;
      sb.lensGlow.material.emissiveIntensity = 0.75;
      sb.headHalo.material.opacity = 0.42;

      const k = Math.min(1, speed / 8);
      sb.wheels.forEach((w) => (w.rotation.x += move / 0.75));
      sb.bikeBody.position.y = Math.sin(t * 19) * 0.012 * k + Math.sin(t * 7) * 0.018 * k;
      sb.bikeBody.rotation.x = jt > RIDE_END - BRAKE_DUR ? 0.025 : 0;

      sb.santa.position.copy(sb.bike.position);
      sb.santa.quaternion.copy(sb.bike.quaternion);

      if (jt > RIDE_END - 1.4 && !hornFired) {
        hornFired = true;
        audio.playHorn();
      }
    } else if (jt < PARK_END) {
      // Phase 2: Pull smoothly onto courtyard parking bay & put kickstand down!
      phaseName = "park";
      const pk = (jt - RIDE_END) / (PARK_END - RIDE_END);
      const easePk = 1 - Math.pow(1 - pk, 2);
      const parkPos = pRoad.clone().lerp(parkWorldPos, easePk);
      const curYaw = roadYaw + (parkYaw - roadYaw) * easePk;
      sb.bike.position.copy(parkPos).setY(0.05);
      sb.bike.rotation.set(0, curYaw, pk > 0.65 ? ((pk - 0.65) / 0.35) * 0.11 : 0);
      sb.kickstand.visible = pk > 0.6;
      sb.headlightSpot.intensity = 3.2 * (1 - pk * 0.78);
      sb.lensGlow.material.emissiveIntensity = 0.75 * (1 - pk * 0.6);
      sb.headHalo.material.opacity = 0.42 * (1 - pk * 0.65);

      sb.wheels.forEach((w) => (w.rotation.x += (1 - pk) * dt * 3));
      sb.santa.position.copy(sb.bike.position);
      sb.santa.rotation.set(0, curYaw, 0);
      walkSpeed = (1 - pk) * 3;
    } else if (jt < DISMOUNT_END) {
      // Phase 3: Bike parked on kickstand; Santa dismounts smoothly onto courtyard stones!
      phaseName = "dismount";
      santaPoseMode = "dismount";
      santaPhase = (jt - PARK_END) / (DISMOUNT_END - PARK_END);
      sb.bike.position.copy(parkWorldPos).setY(0.05);
      sb.bike.rotation.set(0, parkYaw, 0.11);
      sb.kickstand.visible = true;
      sb.headlightSpot.intensity = 0.4;
      sb.lensGlow.material.emissiveIntensity = 0.28;
      sb.headHalo.material.opacity = 0.16;

      const stepLeft = Math.sin(santaPhase * PI * 0.5);
      sb.santa.position.copy(parkWorldPos).lerp(dismountStartPos, stepLeft);
      sb.santa.rotation.set(0, parkYaw, 0);
      walkSpeed = 0;
    } else if (jt < WALK_END) {
      // Phase 4: Santa walks across snowy courtyard & up steps into Santa's House!
      phaseName = "walk";
      santaPoseMode = "walk";
      sb.bike.position.copy(parkWorldPos).setY(0.05);
      sb.bike.rotation.set(0, parkYaw, 0.11);
      sb.kickstand.visible = true;
      sb.headlightSpot.intensity = 0.4;
      sb.lensGlow.material.emissiveIntensity = 0.28;
      sb.headHalo.material.opacity = 0.16;
      const wk = (jt - DISMOUNT_END) / (WALK_END - DISMOUNT_END);
      let pos;
      if (wk < 0.56) {
        pos = dismountStartPos.clone().lerp(porchBasePos, wk / 0.56);
      } else if (wk < 0.78) {
        pos = porchBasePos.clone().lerp(porchStepPos, (wk - 0.56) / 0.22);
      } else {
        pos = porchStepPos.clone().lerp(porchTopPos, (wk - 0.78) / 0.22);
      }
      sb.santa.position.copy(pos);

      const targetHeading = Math.atan2(porchTopPos.x - dismountStartPos.x, porchTopPos.z - dismountStartPos.z);
      const turnBack = wk > 0.85 ? (wk - 0.85) / 0.15 : 0;
      const homeYaw = Math.atan2(houseFacingPos.x - porchTopPos.x, houseFacingPos.z - porchTopPos.z);
      sb.santa.rotation.set(0, targetHeading + (homeYaw - targetHeading) * turnBack, 0);
      walkSpeed = wk > 0.92 ? 0 : 2.6;

      // Open Santa's Front Door smoothly INWARD (+1.45 rad) & light warm hearth foyer!
      const doorOpen = Math.max(0, Math.min(1, (wk - 0.25) / 0.45));
      world.doorPivot.rotation.y = doorOpen * 1.45;
      world.foyerLight.intensity = doorOpen * 1.35;
    } else {
      // Finale: Santa celebrates on his glowing house porch beside parked Bullet!
      phaseName = "home";
      santaPoseMode = "walk";
      sb.bike.position.copy(parkWorldPos).setY(0.05);
      sb.bike.rotation.set(0, parkYaw, 0.11);
      sb.kickstand.visible = true;
      sb.headlightSpot.intensity = 0.4;
      sb.lensGlow.material.emissiveIntensity = 0.28;
      sb.headHalo.material.opacity = 0.16;
      sb.santa.position.copy(porchTopPos);
      const homeYaw = Math.atan2(houseFacingPos.x - porchTopPos.x, houseFacingPos.z - porchTopPos.z);
      sb.santa.rotation.set(0, homeYaw, 0);
      walkSpeed = 0;
      world.doorPivot.rotation.y = 1.45;
      world.foyerLight.intensity = 1.35;
    }

    // Carol proximity & cheer trigger
    const carol = phaseName === "ride" && u > 0.31 && u < 0.445;
    const arrived = phaseName === "dismount" || phaseName === "walk" || phaseName === "home";
    const cheer = carol || arrived;
    if (cheer && !wasCheer) audio.playHoHo();
    wasCheer = cheer;

    if (carol) lookTarget = world.troupeAt();

    sb.updatePose({
      mode: santaPoseMode,
      phase: santaPhase,
      speed: walkSpeed,
      t,
      dt,
      carol,
      arrived,
      lookTargetWorld: lookTarget,
    });

    // Distance-based smooth Carol music fade (low at distance, loud near Carol Chalet & Kerala troupe, fades as Santa rides away)
    const ramp = (a, b) => Math.min(1, Math.max(0, (u - a) / (b - a)));
    const wantCarol =
      phaseName === "ride"
        ? (0.2 * ramp(0.17, 0.23) + 0.35 * ramp(0.25, 0.32) + 0.45 * ramp(0.34, 0.39)) * (1 - ramp(0.46, 0.62))
        : 0;
    smoothCarolVol += (wantCarol - smoothCarolVol) * Math.min(1, dt * 2.5);
    audio.setState({
      engineActive: phaseName === "ride" || (phaseName === "park" && jt < PARK_END - 0.6),
      bikeSpeed: speed,
      carolVol: smoothCarolVol,
      finaleMode: arrived,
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
    fillLight.intensity = shotId === 12 || shotId === 3 || arrived || carol ? 0.28 : 0;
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
    updateHud(u, speed * 3.6, phaseName);
    ren.render(scene, cam);
  }

  frame();
})();
