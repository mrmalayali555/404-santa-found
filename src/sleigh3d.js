/**
 * sleigh3d.js — Traditional Red-and-Gold Christmas Sleigh + 4 Procedural Reindeer Team.
 * 100% procedural Three.js geometry + CanvasTexture (zero external models/images).
 * Mounted beside the existing North Pole house without obstructing the doorway or props.
 */
(function (global) {
  const T = global.THREE;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);

  function createSleighAndReindeer3D(world) {
    const { mesh, group, tex, glow, S, B, C, O, limb } = world.helpers;
    const envMap = world.envMap;

    let seed = 1225;
    const rnd = (a = 0, b = 1) => a + (b - a) * (((seed = (seed * 16807) % 2147483647) / 2147483647));

    // Helper: smooth tapered organic TubeGeometry along CatmullRomCurve3
    function addTaperTube(parent, pts, rStart, rEnd, mat, segs = 16, radial = 9, midBulge = 0) {
      const curve = new T.CatmullRomCurve3(pts);
      const geo = new T.TubeGeometry(curve, segs, 1, radial, false);
      const pos = geo.attributes.position;
      const ring = radial + 1;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const r = rStart * (1 - u) + rEnd * u + Math.sin(u * PI) * midBulge;
        const ctr = curve.getPointAt(u);
        for (let j = 0; j < ring; j++) {
          const idx = i * ring + j;
          pos.setXYZ(
            idx,
            ctr.x + (pos.getX(idx) - ctr.x) * r,
            ctr.y + (pos.getY(idx) - ctr.y) * r,
            ctr.z + (pos.getZ(idx) - ctr.z) * r
          );
        }
      }
      geo.computeVertexNormals();
      const m = new T.Mesh(geo, mat);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    // Procedural fur canvas texture helper
    function makeFurTex(baseHex, streakHexA, streakHexB, contrast = 1) {
      return tex(256, 256, (g, W, H) => {
        g.fillStyle = baseHex;
        g.fillRect(0, 0, W, H);
        for (let i = 0; i < 3600; i++) {
          const x = Math.random() * W;
          const y = Math.random() * H;
          const len = 8 + Math.random() * 14;
          g.strokeStyle = i % 3 === 0 ? streakHexA : streakHexB;
          g.globalAlpha = (0.14 + Math.random() * 0.22) * contrast;
          g.lineWidth = 1.0 + Math.random() * 1.4;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + (Math.random() - 0.5) * 4, y + len);
          g.stroke();
        }
        g.globalAlpha = 1;
      });
    }

    const furBump = tex(256, 256, (g, W, H) => {
      g.fillStyle = "#808080";
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 4200; i++) {
        const x = Math.random() * W;
        const y = Math.random() * H;
        const v = 55 + Math.floor(Math.random() * 145);
        g.strokeStyle = `rgb(${v},${v},${v})`;
        g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (Math.random() - 0.5) * 3, y + 7 + Math.random() * 10);
        g.stroke();
      }
    });
    furBump.wrapS = furBump.wrapT = T.RepeatWrapping;

    // Shared sleigh materials (matching house & Bullet palette)
    const sleighRedTex = tex(512, 256, (g, W, H) => {
      const grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#a81420");
      grad.addColorStop(0.55, "#870c17");
      grad.addColorStop(1, "#5c070e");
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
      // Subtle glossy wood-lacquer micro sheen
      for (let i = 0; i < 1600; i++) {
        g.fillStyle = i % 2 ? "rgba(255,210,200,0.025)" : "rgba(0,0,0,0.04)";
        g.fillRect(Math.random() * W, Math.random() * H, 18 + Math.random() * 24, 1.5);
      }
    });
    const sleighRed = new T.MeshStandardMaterial({
      map: sleighRedTex,
      roughness: 0.28,
      metalness: 0.22,
      envMap,
      envMapIntensity: 0.85,
    });
    const sleighRedDark = new T.MeshStandardMaterial({
      color: 0x5c0710,
      roughness: 0.36,
      metalness: 0.16,
      envMap,
      envMapIntensity: 0.55,
    });
    const sleighGold = new T.MeshStandardMaterial({
      color: 0xdca843,
      roughness: 0.22,
      metalness: 0.86,
      envMap,
      envMapIntensity: 1.05,
    });
    const sleighBronze = new T.MeshStandardMaterial({
      color: 0xa6782a,
      roughness: 0.34,
      metalness: 0.78,
      envMap,
      envMapIntensity: 0.8,
    });
    const harnessRed = new T.MeshStandardMaterial({
      color: 0x8e111b,
      roughness: 0.52,
      metalness: 0.08,
    });
    const velvetTex = tex(256, 256, (g, W, H) => {
      g.fillStyle = "#6d0b14";
      g.fillRect(0, 0, W, H);
      for (let x = 0; x < W; x += 32) {
        const pg = g.createLinearGradient(x, 0, x + 32, 0);
        pg.addColorStop(0, "rgba(28,0,4,0.65)");
        pg.addColorStop(0.28, "rgba(148,22,34,0.45)");
        pg.addColorStop(0.55, "rgba(165,28,40,0.52)");
        pg.addColorStop(1, "rgba(28,0,4,0.65)");
        g.fillStyle = pg;
        g.fillRect(x, 0, 32, H);
      }
      g.strokeStyle = "rgba(42,4,8,0.4)";
      g.lineWidth = 2;
      for (let y = 0; y < H; y += 64) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(W, y);
        g.stroke();
      }
    });
    velvetTex.wrapS = velvetTex.wrapT = T.RepeatWrapping;
    const velvetBench = new T.MeshStandardMaterial({
      map: velvetTex,
      bumpMap: velvetTex,
      bumpScale: 0.03,
      roughness: 0.82,
      metalness: 0.04,
    });
    const lanternGlass = new T.MeshStandardMaterial({
      color: 0xffd58b,
      emissive: 0xffa63f,
      emissiveIntensity: 0.95,
      roughness: 0.16,
      metalness: 0.08,
    });

    // Root team group beside the right side of Santa's House (zero entrance blockage!)
    const teamGroup = group(12.2, 0, 5.2, world.houseGroup);
    teamGroup.rotation.y = -0.1; // subtle graceful turn toward camera for profile + depth clarity
    teamGroup.updateMatrixWorld(true);

    const sampleLocalGroundY = (lx, lz) => {
      const wp = teamGroup.localToWorld(V(lx, 0, lz));
      return world.sampleHouseGroundY ? world.sampleHouseGroundY(wp.x, wp.z) : 0.06;
    };

    /* ================= 1. TRADITIONAL RED-AND-GOLD SLEIGH ================= */
    const sleigh = group(0, sampleLocalGroundY(0, 0), 0, teamGroup);
    const sleighBodyY = 0.56;

    // Ornamental brass runners (left & right at z = ±0.88) grounded cleanly at y = 0
    [-0.88, 0.88].forEach((rz) => {
      // Main long ground-skimming runner sweeping into front scroll curl and rear kick
      addTaperTube(
        sleigh,
        [
          V(-2.22, 0.58, rz),
          V(-2.12, 0.24, rz),
          V(-1.72, 0.052, rz),
          V(-0.6, 0.048, rz),
          V(0.75, 0.048, rz),
          V(1.62, 0.065, rz),
          V(2.14, 0.34, rz),
          V(2.38, 0.80, rz),
          V(2.16, 1.12, rz),
          V(1.86, 1.00, rz),
          V(1.94, 0.80, rz),
        ],
        0.042,
        0.032,
        sleighGold,
        44,
        10
      );
      // Decorative lower scrolled brace rail connecting under sleigh floor
      addTaperTube(
        sleigh,
        [
          V(-1.82, 0.14, rz),
          V(-1.35, 0.42, rz),
          V(-0.55, 0.52, rz),
          V(0.55, 0.52, rz),
          V(1.38, 0.40, rz),
          V(1.95, 0.24, rz),
        ],
        0.026,
        0.024,
        sleighGold,
        28,
        8
      );
      // S-curved filigree struts tying runner to sleigh chassis
      [
        [V(-1.55, 0.06, rz), V(-1.44, 0.38, rz), V(-1.62, 0.68, rz)],
        [V(-0.78, 0.05, rz), V(-0.68, 0.32, rz), V(-0.72, 0.58, rz)],
        [V(0.28, 0.05, rz), V(0.38, 0.32, rz), V(0.25, 0.58, rz)],
        [V(1.22, 0.06, rz), V(1.34, 0.38, rz), V(1.18, 0.68, rz)],
      ].forEach((pts) => addTaperTube(sleigh, pts, 0.028, 0.024, sleighGold, 12, 8));
      // Decorative brass ball terminal on curled front runner tip
      S(0.058, sleighGold, 1.94, 0.80, rz, sleigh);
    });
    // Crossbars uniting left & right runners rigidly + front whippletree harness bar
    [-1.4, -0.45, 0.65, 1.5].forEach((cx) => {
      limb(V(cx, 0.48, -0.88), V(cx, 0.48, 0.88), 0.028, sleighBronze, sleigh);
    });
    const hitchBar = limb(V(1.94, 0.82, -0.96), V(1.94, 0.82, 0.96), 0.036, sleighGold, sleigh);
    void hitchBar;
    [-0.96, 0.96].forEach((hz) => S(0.062, sleighGold, 1.94, 0.82, hz, sleigh));

    // Sculpted Curved Crimson Side Walls (matching reference silhouette!)
    const sideShape = new T.Shape();
    sideShape.moveTo(-1.82, 0.0);
    sideShape.bezierCurveTo(-1.45, -0.06, 0.85, -0.06, 1.48, 0.08);
    sideShape.bezierCurveTo(1.76, 0.16, 1.92, 0.48, 1.88, 0.94); // curved front dashboard up
    sideShape.bezierCurveTo(1.86, 1.18, 1.66, 1.24, 1.52, 1.06); // front lip curl
    sideShape.bezierCurveTo(1.26, 0.62, 0.62, 0.56, 0.20, 0.62); // low scalloped footwell entry
    sideShape.bezierCurveTo(-0.34, 0.68, -0.78, 1.38, -1.32, 1.58); // soaring side backrest arch
    sideShape.bezierCurveTo(-1.76, 1.72, -2.06, 1.62, -2.14, 1.40); // rear crest scroll
    sideShape.bezierCurveTo(-2.22, 1.18, -2.02, 0.94, -1.86, 0.58); // graceful rear taper
    sideShape.closePath();

    const sideGeo = new T.ExtrudeGeometry(sideShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.025,
      bevelSegments: 4,
      curveSegments: 28,
    });

    // Raised gold snowflake medallion builder for outer sleigh side panels
    function addGoldSnowflake(parent, x, y, z, radius, rotZ = 0) {
      const sf = group(x, y, z, parent);
      sf.rotation.z = rotZ;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2;
        const arm = group(0, 0, 0, sf);
        arm.rotation.z = a;
        B(0.036, radius, 0.024, sleighGold, 0, radius * 0.5, 0, arm);
        [0.48, 0.76].forEach((frac, bi) => {
          const bLen = radius * (bi === 0 ? 0.34 : 0.22);
          [-1, 1].forEach((s) => {
            const barb = B(0.026, bLen, 0.02, sleighGold, s * bLen * 0.35, radius * frac + bLen * 0.22, 0, arm);
            barb.rotation.z = s * -0.78;
          });
        });
        S(0.028, sleighGold, 0, radius, 0.004, arm);
      }
      O(radius * 0.24, 0.016, sleighGold, 0, 0, 0.008, sf);
      S(0.045, sleighGold, 0, 0, 0.01, sf);
      return sf;
    }

    [-0.90, 0.78].forEach((sz, si) => {
      const panel = mesh(sideGeo, sleighRed, 0, sleighBodyY, sz, sleigh);
      void panel;
      const outerZ = si === 0 ? -0.94 : 0.94;
      // Gilded top & bottom contour trim framing crimson side panel
      addTaperTube(
        sleigh,
        [
          V(-2.06, sleighBodyY + 1.44, outerZ),
          V(-1.72, sleighBodyY + 1.66, outerZ),
          V(-1.12, sleighBodyY + 1.44, outerZ),
          V(-0.56, sleighBodyY + 0.90, outerZ),
          V(0.18, sleighBodyY + 0.62, outerZ),
          V(1.04, sleighBodyY + 0.68, outerZ),
          V(1.58, sleighBodyY + 1.12, outerZ),
          V(1.86, sleighBodyY + 0.96, outerZ),
        ],
        0.042,
        0.036,
        sleighGold,
        36,
        9
      );
      addTaperTube(
        sleigh,
        [
          V(-1.82, sleighBodyY + 0.04, outerZ),
          V(-0.6, sleighBodyY - 0.02, outerZ),
          V(0.9, sleighBodyY + 0.0, outerZ),
          V(1.54, sleighBodyY + 0.14, outerZ),
          V(1.86, sleighBodyY + 0.56, outerZ),
          V(1.88, sleighBodyY + 0.94, outerZ),
        ],
        0.036,
        0.032,
        sleighGold,
        28,
        8
      );
      // Gold scrollwork accents & centerpiece 3D gold snowflake!
      const sSign = si === 0 ? -1 : 1;
      addGoldSnowflake(sleigh, -1.16, sleighBodyY + 0.72, outerZ + sSign * 0.014, 0.36, 0.12);
      O(0.08, 0.02, sleighGold, -1.78, sleighBodyY + 1.18, outerZ + sSign * 0.01, sleigh);
      O(0.07, 0.018, sleighGold, 1.38, sleighBodyY + 0.42, outerZ + sSign * 0.01, sleigh);
    });

    // Enclosed Floor, Curved Rear Shell, Front Dashboard & Brass Dash Rail
    B(3.26, 0.14, 1.72, sleighRedDark, -0.18, sleighBodyY + 0.06, 0, sleigh);
    B(0.16, 1.56, 1.74, sleighRed, -1.86, sleighBodyY + 0.84, 0, sleigh).rotation.z = 0.2;
    C(0.14, 0.14, 1.88, sleighGold, -2.04, sleighBodyY + 1.56, 0, sleigh, 14).rotation.x = PI / 2;
    // Curved front footwell dashboard
    B(0.18, 1.05, 1.74, sleighRed, 1.66, sleighBodyY + 0.52, 0, sleigh).rotation.z = -0.34;
    C(0.1, 0.1, 1.9, sleighGold, 1.82, sleighBodyY + 1.0, 0, sleigh, 14).rotation.x = PI / 2;

    // Plush Tufted Burgundy Velvet Bench Seat & Tall Pleated Backrest inside sleigh (peeking warmly over rim!)
    B(1.12, 0.28, 1.62, velvetBench, -0.78, sleighBodyY + 0.72, 0, sleigh);
    B(0.95, 0.54, 1.58, sleighRedDark, -0.82, sleighBodyY + 0.36, 0, sleigh);
    const backCushion = B(0.26, 1.32, 1.62, velvetBench, -1.36, sleighBodyY + 1.30, 0, sleigh);
    backCushion.rotation.z = 0.24;
    // Brass piping roll along seat cushion crest & armrests
    C(0.062, 0.062, 1.68, sleighGold, -1.52, sleighBodyY + 1.92, 0, sleigh, 12).rotation.x = PI / 2;
    [-0.55, 0, 0.55].forEach((tz) => {
      S(0.032, sleighGold, -1.22, sleighBodyY + 1.34, tz, sleigh);
    });

    // Front & Rear Vintage Brass Coach Lanterns (matching reference image!)
    const lanternGlows = [];
    function addCoachLantern(lx, ly, lz, withLight) {
      const lg = group(lx, ly, lz, sleigh);
      C(0.04, 0.05, 0.24, sleighGold, 0, -0.14, 0, lg, 8);
      C(0.16, 0.12, 0.08, sleighGold, 0, -0.02, 0, lg, 6);
      C(0.15, 0.11, 0.30, lanternGlass, 0, 0.16, 0, lg, 6);
      // Four slender corner mullions around warm glass
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * PI * 2 + PI / 4;
        limb(
          V(Math.cos(a) * 0.115, 0.01, Math.sin(a) * 0.115),
          V(Math.cos(a) * 0.155, 0.31, Math.sin(a) * 0.155),
          0.014,
          sleighGold,
          lg
        );
      }
      C(0.025, 0.21, 0.16, sleighGold, 0, 0.39, 0, lg, 6);
      S(0.042, sleighGold, 0, 0.49, 0, lg);
      const gl = glow(0xffbe5c, 2.0, 0, 0.16, 0, lg, 0.7);
      lanternGlows.push(gl);
      if (withLight) {
        const pl = new T.PointLight(0xffb45c, 1.05, 13, 2);
        pl.position.set(0, 0.22, 0.35);
        lg.add(pl);
      }
    }
    addCoachLantern(-1.72, sleighBodyY + 1.88, 0.88, true);
    addCoachLantern(1.42, sleighBodyY + 1.24, 0.88, false);

    // Matching North Pole sparkling snow material for sleigh dustings & courtyard snowdrifts
    const sleighSnow = world.helpers.snow;
    const addSnowCap = (parent, x, y, z, sx, sy, sz, rotY = 0, rotZ = 0) => {
      const m = S(1, sleighSnow, x, y, z, parent);
      m.scale.set(sx, sy, sz);
      m.rotation.set(0, rotY, rotZ);
      m.castShadow = false;
      m.receiveShadow = true;
      return m;
    };

    // Festive Wrapped Gift Boxes piled cleanly inside the sleigh cargo bay & bench!
    function addGiftBox(x, yBottom, z, w, h, d, wrapHex, ribHex, rotY = 0, addSnow = true) {
      const gg = group(x, yBottom, z, sleigh);
      gg.rotation.y = rotY;
      const wrapMat = new T.MeshStandardMaterial({
        color: wrapHex,
        roughness: 0.42,
        metalness: 0.08,
        envMap,
        envMapIntensity: 0.35,
      });
      const ribMat = new T.MeshStandardMaterial({
        color: ribHex,
        roughness: 0.28,
        metalness: 0.56,
        envMap,
        envMapIntensity: 0.85,
      });
      B(w, h, d, wrapMat, 0, h * 0.5, 0, gg);
      // Slight overhanging wrapped lid edge for authentic gift box silhouette
      B(w + 0.03, Math.min(0.08, h * 0.18), d + 0.03, wrapMat, 0, h - Math.min(0.04, h * 0.09), 0, gg);
      // Crossed satin ribbons
      B(w * 0.15, h + 0.025, d + 0.045, ribMat, 0, h * 0.5, 0, gg);
      B(w + 0.045, h + 0.025, d * 0.15, ribMat, 0, h * 0.5, 0, gg);
      // Sculpted double-loop bow + center knot
      [-1, 1].forEach((s) => {
        const lp = O(Math.min(w, d) * 0.16, 0.018, ribMat, s * Math.min(w, d) * 0.14, h + 0.055, 0, gg);
        lp.rotation.set(0.25, s * 0.35, s * -0.55);
      });
      S(0.032, ribMat, 0, h + 0.04, 0, gg);
      if (addSnow) {
        addSnowCap(gg, w * 0.16, h + 0.016, d * 0.12, w * 0.28, 0.032, d * 0.24, 0.4);
      }
      return gg;
    }

    const cargoFloorY = sleighBodyY + 0.13;
    const benchTopY = sleighBodyY + 0.86;
    // Lower layer resting solidly on sleigh floor (inside walls z ∈ [-0.73, +0.73])
    addGiftBox(0.76, cargoFloorY, -0.24, 0.66, 0.68, 0.62, 0x136a40, 0xe5b954, 0.08, false);
    addGiftBox(0.84, cargoFloorY, 0.34, 0.56, 0.60, 0.54, 0xb51826, 0xe5b954, -0.14, false);
    addGiftBox(0.14, cargoFloorY, 0.26, 0.64, 0.58, 0.58, 0x1c4a82, 0xeef2f7, 0.12, false);
    addGiftBox(0.12, cargoFloorY, -0.34, 0.58, 0.66, 0.56, 0xc9962e, 0xa81320, -0.06, false);
    // Overflowing upper stacked gifts peeking prominently above curved crimson side rim!
    addGiftBox(0.48, cargoFloorY + 0.66, -0.26, 0.48, 0.46, 0.46, 0xc21b2a, 0xf5ecd8, 0.22, true);
    addGiftBox(0.80, cargoFloorY + 0.60, 0.30, 0.42, 0.40, 0.42, 0x0f766e, 0xe8bc57, -0.26, true);
    addGiftBox(-0.66, benchTopY, 0.26, 0.48, 0.44, 0.48, 0xf0e6d2, 0xb31422, 0.18, true);
    addGiftBox(-0.62, benchTopY, -0.30, 0.42, 0.38, 0.42, 0x9e121e, 0xe8bc57, -0.2, true);

    // Fresh North Pole Snow resting on sleigh rails, crest, coach lanterns & brass runners
    addSnowCap(sleigh, -2.02, sleighBodyY + 1.66, 0, 0.17, 0.068, 0.88, 0, 0.12);
    addSnowCap(sleigh, 1.80, sleighBodyY + 1.07, 0, 0.15, 0.056, 0.86, 0, -0.18);
    // Snow caps crowning both glowing coach lantern hoods
    addSnowCap(sleigh, -1.72, sleighBodyY + 2.34, 0.88, 0.14, 0.052, 0.14);
    addSnowCap(sleigh, 1.42, sleighBodyY + 1.70, 0.88, 0.14, 0.052, 0.14);
    // Subtle powdery snow drifts nestled along outer curved brass runners
    [-0.88, 0.88].forEach((rz) => {
      addSnowCap(sleigh, -0.95, 0.085, rz, 0.42, 0.042, 0.085);
      addSnowCap(sleigh, 0.55, 0.085, rz, 0.48, 0.04, 0.085);
      addSnowCap(sleigh, 2.15, 1.15, rz, 0.11, 0.042, 0.085);
    });

    // Gentle local snowfall flurry shimmering naturally around the sleigh & reindeer
    const flurryN = 75;
    const flurryArr = new Float32Array(flurryN * 3);
    for (let i = 0; i < flurryN; i++) {
      flurryArr[i * 3] = rnd(-4.2, 10.6);
      flurryArr[i * 3 + 1] = rnd(0.25, 6.2);
      flurryArr[i * 3 + 2] = rnd(-2.6, 2.6);
    }
    const flurryGeo = new T.BufferGeometry();
    flurryGeo.setAttribute("position", new T.BufferAttribute(flurryArr, 3));
    const flakeTex = tex(32, 32, (g) => {
      const q = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      q.addColorStop(0, "rgba(255,255,255,1)");
      q.addColorStop(0.45, "rgba(235,245,255,0.75)");
      q.addColorStop(1, "rgba(235,245,255,0)");
      g.fillStyle = q;
      g.fillRect(0, 0, 32, 32);
    });
    const flurryPts = new T.Points(
      flurryGeo,
      new T.PointsMaterial({
        size: 0.28,
        map: flakeTex,
        color: 0xf4f8ff,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    teamGroup.add(flurryPts);

    /* ================= 2. FOUR REALISTIC PROCEDURAL REINDEER ================= */
    const antlerTex = tex(128, 256, (g, W, H) => {
      const grad = g.createLinearGradient(0, H, 0, 0);
      grad.addColorStop(0, "#8c6d4d");
      grad.addColorStop(0.35, "#c5ab87");
      grad.addColorStop(1, "#f0e6d2");
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 600; i++) {
        g.fillStyle = i % 2 ? "rgba(70,48,30,0.14)" : "rgba(255,250,235,0.18)";
        g.fillRect(Math.random() * W, Math.random() * H, 1.5, 12);
      }
    });
    const antlerMat = new T.MeshStandardMaterial({
      map: antlerTex,
      roughness: 0.74,
      metalness: 0.02,
    });
    const hoofMat = new T.MeshStandardMaterial({ color: 0x1e1815, roughness: 0.56, metalness: 0.05 });
    const noseMat = new T.MeshStandardMaterial({ color: 0x221714, roughness: 0.32, metalness: 0.08 });
    const eyeMat = new T.MeshStandardMaterial({ color: 0x0d0a09, roughness: 0.06, metalness: 0.28 });
    const creamTex = makeFurTex("#e4d8c3", "#f4ede0", "#c4b092", 1.0);
    creamTex.wrapS = creamTex.wrapT = T.RepeatWrapping;
    const furCreamMat = new T.MeshStandardMaterial({
      map: creamTex,
      bumpMap: furBump,
      bumpScale: 0.026,
      roughness: 0.9,
    });

    function buildReindeer(idx, xPos, zPos, yawOffset, coatBase, coatDark, scaleVar) {
      const rootY = sampleLocalGroundY(xPos, zPos);
      const deer = group(xPos, rootY, zPos, teamGroup);
      deer.rotation.y = yawOffset;
      deer.scale.setScalar(scaleVar);

      const furTex = makeFurTex(coatBase, "#bc8b60", coatDark, 1.05);
      furTex.wrapS = furTex.wrapT = T.RepeatWrapping;
      const furMat = new T.MeshStandardMaterial({
        map: furTex,
        bumpMap: furBump,
        bumpScale: 0.028,
        roughness: 0.88,
      });
      const furLowerMat = new T.MeshStandardMaterial({
        color: coatDark,
        bumpMap: furBump,
        bumpScale: 0.022,
        roughness: 0.9,
      });

      // Sculpted organic barrel torso (chest, ribcage, slight flank tuck, rounded haunch/rump)
      const torsoGroup = group(0, 1.44, 0, deer);
      const bodyGeo = new T.SphereGeometry(0.46, 30, 22);
      const bp = bodyGeo.attributes.position;
      for (let i = 0; i < bp.count; i++) {
        let x = bp.getX(i) * 1.95; // length ~1.80m
        let y = bp.getY(i) * 0.96;
        let z = bp.getZ(i) * 0.72;
        // Muscular raised withers hump over front shoulders + rounded rump
        if (x > 0.15) y += Math.exp(-((x - 0.36) ** 2) / 0.18) * 0.11;
        if (x > 0.45) y -= (x - 0.45) * 0.06;
        // Slight underside tuck toward belly/flank behind deep brisket
        if (y < 0) {
          const tuck = Math.exp(-((x + 0.18) ** 2) / 0.25);
          y += tuck * 0.075;
        }
        // Subtle wider rounded haunches
        if (x < -0.25) z *= 1.06;
        bp.setXYZ(i, x, y, z);
      }
      bodyGeo.computeVertexNormals();
      mesh(bodyGeo, furMat, 0, 0, 0, torsoGroup);

      // Fluffy winter cream chest ruff / brisket mane + belly patch + pale rump patch
      const brisket = S(0.30, furCreamMat, 0.56, -0.02, 0, torsoGroup);
      brisket.scale.set(0.92, 1.18, 0.9);
      const bellyPatch = S(0.28, furCreamMat, -0.02, -0.25, 0, torsoGroup);
      bellyPatch.scale.set(2.05, 0.48, 0.72);
      const rumpPatch = S(0.22, furCreamMat, -0.78, -0.04, 0, torsoGroup);
      rumpPatch.scale.set(0.55, 1.05, 0.92);

      // Short fluffy tail (white underside + brown tip)
      const tailPivot = group(-0.88, 0.12, 0, torsoGroup);
      const tail = S(0.085, furCreamMat, -0.06, -0.06, 0, tailPivot);
      tail.scale.set(1.25, 0.65, 0.68);
      tailPivot.rotation.z = 0.48;

      // Grounded articulated 4 ungulate legs (shoulder/thigh -> knee/hock -> cannon -> fetlock -> cloven hoof!)
      const buildFrontLeg = (sideSign, stepX) => {
        const z = sideSign * 0.21;
        const hip = V(0.46 + stepX * 0.15, 1.38, z);
        const elbow = V(0.36 + stepX * 0.45, 0.98, z);
        const knee = V(0.42 + stepX * 0.75, 0.58, z);
        const fetlock = V(0.39 + stepX, 0.14, z);
        const hoof = V(0.44 + stepX, 0.045, z);
        addTaperTube(deer, [hip, elbow], 0.145, 0.088, furMat, 10, 10, 0.02);
        addTaperTube(deer, [elbow, knee], 0.078, 0.056, furMat, 8, 9);
        addTaperTube(deer, [knee, fetlock], 0.052, 0.036, furLowerMat, 8, 8);
        addTaperTube(deer, [fetlock, hoof], 0.036, 0.044, furLowerMat, 6, 8);
        S(0.048, furLowerMat, knee.x, knee.y, knee.z, deer);
        // Sculpted cloven dark hoof flat on ground (y = 0)
        C(0.042, 0.056, 0.09, hoofMat, hoof.x, 0.045, z, deer, 10).scale.set(1.25, 1, 0.95);
      };
      const buildHindLeg = (sideSign, stepX) => {
        const z = sideSign * 0.22;
        const hip = V(-0.52 + stepX * 0.15, 1.40, z);
        const stifle = V(-0.34 + stepX * 0.35, 1.00, z);
        const hock = V(-0.74 + stepX * 0.65, 0.68, z);
        const fetlock = V(-0.68 + stepX, 0.14, z);
        const hoof = V(-0.63 + stepX, 0.045, z);
        addTaperTube(deer, [hip, stifle], 0.17, 0.115, furMat, 10, 10, 0.025);
        addTaperTube(deer, [stifle, hock], 0.098, 0.062, furMat, 8, 9);
        addTaperTube(deer, [hock, fetlock], 0.056, 0.038, furLowerMat, 8, 8);
        addTaperTube(deer, [fetlock, hoof], 0.036, 0.045, furLowerMat, 6, 8);
        S(0.052, furLowerMat, hock.x, hock.y, hock.z, deer);
        C(0.043, 0.057, 0.09, hoofMat, hoof.x, 0.045, z, deer, 10).scale.set(1.25, 1, 0.95);
      };

      const stanceOff = idx % 2 === 0 ? 0.045 : -0.04;
      buildFrontLeg(1, stanceOff);
      buildFrontLeg(-1, -stanceOff * 0.8);
      buildHindLeg(1, -stanceOff * 0.7);
      buildHindLeg(-1, stanceOff * 0.9);

      // Articulated Neck & Sculpted Reindeer Head (with cream throat mane!)
      const neckPivot = group(0.56, 1.56, 0, deer);
      addTaperTube(
        neckPivot,
        [V(-0.08, -0.08, 0), V(0.14, 0.18, 0), V(0.32, 0.48, 0), V(0.42, 0.66, 0)],
        0.24,
        0.135,
        furMat,
        14,
        12,
        0.02
      );
      // Soft cream winter neck ruff running down underside of neck
      addTaperTube(
        neckPivot,
        [V(0.02, -0.18, 0), V(0.20, 0.08, 0), V(0.34, 0.34, 0), V(0.40, 0.50, 0)],
        0.19,
        0.095,
        furCreamMat,
        12,
        10,
        0.03
      );

      // Head pivot at top of neck
      const headPivot = group(0.42, 0.66, 0, neckPivot);
      // Cranium & cheeks
      S(0.165, furMat, 0.02, 0.03, 0, headPivot).scale.set(1.28, 0.96, 0.84);
      // Sculpted tapering muzzle / snout
      addTaperTube(
        headPivot,
        [V(0.06, 0.01, 0), V(0.24, -0.045, 0), V(0.40, -0.08, 0)],
        0.118,
        0.068,
        furMat,
        10,
        10
      );
      // Dark bridge shading & pale cream muzzle chin/lip
      S(0.064, furCreamMat, 0.37, -0.11, 0, headPivot).scale.set(1.18, 0.72, 0.88);
      // Glossy dark deer nose leather
      S(0.048, noseMat, 0.43, -0.072, 0, headPivot).scale.set(0.86, 0.78, 1.05);

      // Dark expressive glossy eyes + faint pale orbital ring + bright catchlight
      [-1, 1].forEach((side) => {
        S(0.036, furCreamMat, 0.14, 0.055, side * 0.112, headPivot).scale.set(1.1, 0.85, 0.5);
        S(0.027, eyeMat, 0.148, 0.056, side * 0.124, headPivot);
        S(0.008, new T.MeshBasicMaterial({ color: 0xffffff }), 0.16, 0.067, side * 0.142, headPivot);
      });

      // Independent Articulated Cupped Ears (dark brown outer back, warm cream inner hollow!)
      const ears = [-1, 1].map((side) => {
        const ep = group(-0.04, 0.11, side * 0.11, headPivot);
        ep.rotation.set(side * -0.52, side * -0.35, 0.38);
        S(0.082, furMat, -0.02, 0.09, 0, ep).scale.set(0.48, 1.38, 0.82);
        S(0.056, furCreamMat, 0.005, 0.085, side * 0.012, ep).scale.set(0.32, 1.12, 0.65);
        return ep;
      });

      // Majestic Branching Multi-Tine Caribou/Reindeer Antlers (unique subtle variation per deer!)
      const aSpread = 0.94 + idx * 0.04;
      [-1, 1].forEach((side) => {
        const ant = group(-0.02, 0.15, side * 0.065, headPivot);
        const s = side;
        // Burr ring at base
        S(0.034, antlerMat, 0, 0, 0, ant);
        // Sweeping main beam (rises back, flares out, curves gracefully forward & skyward!)
        addTaperTube(
          ant,
          [
            V(0, 0, 0),
            V(-0.10, 0.24, s * 0.16 * aSpread),
            V(-0.16, 0.56, s * 0.36 * aSpread),
            V(0.02, 0.84, s * 0.38 * aSpread),
            V(0.24, 1.00, s * 0.26 * aSpread),
          ],
          0.036,
          0.014,
          antlerMat,
          16,
          7
        );
        // Classic forward brow tine
        addTaperTube(
          ant,
          [
            V(-0.04, 0.12, s * 0.08 * aSpread),
            V(0.14, 0.18, s * 0.12 * aSpread),
            V(0.28, 0.26, s * 0.07 * aSpread),
          ],
          0.024,
          0.009,
          antlerMat,
          8,
          6
        );
        // Mid bez tine curving forward
        addTaperTube(
          ant,
          [
            V(-0.12, 0.38, s * 0.24 * aSpread),
            V(0.04, 0.50, s * 0.26 * aSpread),
            V(0.16, 0.66, s * 0.22 * aSpread),
          ],
          0.021,
          0.009,
          antlerMat,
          8,
          6
        );
        // Upper crown tines fanning skyward
        [
          [V(-0.12, 0.64, s * 0.38 * aSpread), V(-0.18, 0.88, s * 0.44 * aSpread), V(-0.14, 1.04, s * 0.46 * aSpread)],
          [V(-0.02, 0.78, s * 0.39 * aSpread), V(-0.02, 1.02, s * 0.42 * aSpread), V(0.04, 1.12, s * 0.39 * aSpread)],
          [V(0.12, 0.90, s * 0.33 * aSpread), V(0.16, 1.08, s * 0.30 * aSpread)],
        ].forEach((pts) => addTaperTube(ant, pts, 0.019, 0.008, antlerMat, 7, 6));
      });

      // Red-and-Gold Harness Collar, Saddle Girth Strap, Rosettes, & Hanging Brass Bells!
      const collar = group(0.56, 1.54, 0, deer);
      collar.rotation.set(0, PI / 2, 0.42); // Y=+PI/2 faces +X, Z=+0.42 tilts top back onto withers & bottom forward on brisket!
      O(0.325, 0.052, harnessRed, 0, 0, 0, collar).scale.set(1.06, 1.18, 1);
      O(0.325, 0.019, sleighGold, 0, 0, 0.04, collar).scale.set(1.06, 1.18, 1);
      O(0.325, 0.019, sleighGold, 0, 0, -0.04, collar).scale.set(1.06, 1.18, 1);
      // 4 gleaming brass jingle bells hanging along chest collar
      [
        [0, -0.41, 0.01],
        [-0.22, -0.33, 0.02],
        [0.22, -0.33, 0.02],
        [0.33, -0.14, 0.02],
      ].forEach(([bx, by, bz]) => {
        S(0.07, sleighGold, bx, by, bz, collar);
        O(0.07, 0.01, sleighBronze, bx, by, bz, collar).rotation.x = PI / 2;
      });
      // Brass side rings for trace reins
      const leftRingLocal = V(0.46, 1.48, -0.36);
      const rightRingLocal = V(0.46, 1.48, 0.36);
      [leftRingLocal, rightRingLocal].forEach((rp) => {
        O(0.048, 0.011, sleighGold, rp.x, rp.y, rp.z, deer).rotation.y = PI / 2;
      });

      // Saddle girth strap around mid-barrel + gold crest buckle + flank rosettes
      const girth = group(0.14, 1.44, 0, deer);
      girth.rotation.y = PI / 2;
      O(0.415, 0.036, harnessRed, 0, 0, 0, girth).scale.set(0.84, 1.12, 1);
      O(0.415, 0.012, sleighGold, 0, 0, 0.03, girth).scale.set(0.84, 1.12, 1);
      O(0.415, 0.012, sleighGold, 0, 0, -0.03, girth).scale.set(0.84, 1.12, 1);
      S(0.044, sleighGold, 0, 0.46, 0, girth);
      [-1, 1].forEach((s) => {
        S(0.06, sleighGold, s * 0.355, 0.02, 0, girth).scale.set(0.4, 1, 1);
        S(0.032, harnessRed, s * 0.365, 0.02, 0, girth).scale.set(0.4, 1, 1);
      });
      // Connecting back/side trace strap from collar ring to girth rosette
      [-1, 1].forEach((s) => {
        addTaperTube(
          deer,
          [
            V(0.46, 1.48, s * 0.36),
            V(0.14, 1.46, s * 0.375),
            V(-0.24, 1.38, s * 0.355),
            V(-0.58, 1.32, s * 0.29),
          ],
          0.022,
          0.018,
          harnessRed,
          12,
          6
        );
      });
      // Crimson-and-gold cheek noseband halter looping on headPivot
      O(0.102, 0.015, harnessRed, 0.29, -0.058, 0, headPivot).rotation.y = PI / 2;
      O(0.104, 0.008, sleighGold, 0.29, -0.058, 0, headPivot).rotation.y = PI / 2;

      return {
        deer,
        torsoGroup,
        neckPivot,
        headPivot,
        ears,
        tailPivot,
        phase: idx * 1.63 + rnd(0, 0.8),
        attachWorld: (lx, ly, lz) => {
          deer.updateMatrixWorld(true);
          const p = V(lx, ly, lz).applyMatrix4(deer.matrix);
          return p;
        },
      };
    }

    // Arrange 4 reindeer in a crisp staggered echelon right in front of the sleigh
    // (every reindeer's head, antlers, harnesses, bells & 4 legs remain unmistakably visible!)
    const deerSpecs = [
      [3.32, 0.72, -0.06, "#8a5934", "#482c1a", 0.99],
      [4.80, 0.22, -0.04, "#81512f", "#422817", 1.02],
      [6.28, -0.26, -0.02, "#92613b", "#4c301c", 0.98],
      [7.76, -0.74, 0.02, "#865532", "#442918", 1.03],
    ];
    const reindeer = deerSpecs.map(([x, z, yaw, c1, c2, sc], i) => buildReindeer(i, x, z, yaw, c1, c2, sc));

    // Soft warm lantern spill illuminating the reindeer team's fur, antlers, harnesses & brass bells
    const teamWarmLight = new T.PointLight(0xffcf88, 1.45, 18, 2);
    teamWarmLight.position.set(5.2, 3.6, 3.2);
    teamGroup.add(teamWarmLight);

    // Continuous Red-and-Gold Trace Harnesses & Reins connecting Sleigh front crossbar to ALL 4 reindeer!
    teamGroup.updateMatrixWorld(true);
    const sleighGroundY = sleigh.position.y;
    const hitchL = V(1.94, sleighGroundY + 0.82, -0.82);
    const hitchR = V(1.94, sleighGroundY + 0.82, 0.82);

    reindeer.forEach((rd, idx) => {
      const collarR = rd.attachWorld(0.46, 1.48, 0.36);
      const collarL = rd.attachWorld(0.46, 1.48, -0.36);
      const flankR = rd.attachWorld(-0.56, 1.32, 0.29);
      const cheekR = rd.attachWorld(1.27, 2.16, 0.11);

      if (idx === 0) {
        // Primary gleaming crimson-and-gold outer trace straps straight from sleigh bar!
        [
          [hitchR, collarR],
          [hitchL, collarL],
        ].forEach(([a, b]) => {
          const mid = a.clone().lerp(b, 0.52);
          mid.y -= 0.18;
          addTaperTube(teamGroup, [a, mid, b], 0.032, 0.027, harnessRed, 14, 7);
          addTaperTube(teamGroup, [a.clone().add(V(0, 0.028, 0)), mid.clone().add(V(0, 0.028, 0)), b.clone().add(V(0, 0.028, 0))], 0.011, 0.011, sleighGold, 12, 5);
        });
      } else {
        // Continuous linked traces chaining each deer cleanly forward to the next!
        const prev = reindeer[idx - 1];
        const prevBackR = prev.attachWorld(0.46, 1.48, 0.36);
        const prevBackL = prev.attachWorld(0.46, 1.48, -0.36);
        [
          [prevBackR, flankR, collarR],
          [prevBackL, rd.attachWorld(-0.56, 1.32, -0.29), collarL],
        ].forEach(([a, m, b]) => {
          const dip = a.clone().lerp(m, 0.5);
          dip.y -= 0.10;
          addTaperTube(teamGroup, [a, dip, m, b], 0.028, 0.024, harnessRed, 14, 6);
          addTaperTube(teamGroup, [a.clone().add(V(0, 0.024, 0)), dip.clone().add(V(0, 0.024, 0)), b.clone().add(V(0, 0.024, 0))], 0.01, 0.01, sleighGold, 12, 5);
        });
      }

      // Sweeping graceful upper driver rein curving from sleigh front rail toward lead & wheel deer muzzle rings
      if (idx === 0 || idx === 3) {
        const reinStart = V(1.68, sleighGroundY + 1.54, idx === 0 ? 0.80 : -0.80);
        const reinMid = reinStart.clone().lerp(cheekR, 0.48);
        reinMid.y -= 0.42;
        addTaperTube(teamGroup, [reinStart, reinMid, cheekR], 0.014, 0.011, sleighGold, 14, 5);
      }
    });

    // Subtle Living Idle Animations + happy response when Santa walks over & waves!
    let greetMix = 0;
    function updateSleigh(t, greeting = false, dt = 0.016) {
      greetMix += ((greeting ? 1 : 0) - greetMix) * Math.min(1, dt * 3.5);
      reindeer.forEach((rd, idx) => {
        const ph = rd.phase;
        // 1. Soft breathing cycle (ribcage expansion, slightly livelier when greeting Santa)
        const breath = Math.sin(t * (1.45 + greetMix * 0.55) + ph);
        rd.torsoGroup.scale.set(1, 1 + breath * 0.022, 1 + breath * 0.032);
        rd.torsoGroup.position.y = 1.44 + breath * 0.012 + Math.abs(Math.sin(t * 4.0 + ph)) * 0.015 * greetMix;

        // 2. Subtle curious head nod & happy turn warmly toward Santa during greeting
        rd.neckPivot.rotation.z = Math.sin(t * 0.62 + ph) * 0.045 + Math.sin(t * 3.6 + ph) * 0.04 * greetMix;
        rd.headPivot.rotation.y = Math.sin(t * 0.48 + ph * 1.3) * (0.14 * (1 - greetMix * 0.5)) - 0.52 * greetMix;
        rd.headPivot.rotation.z = Math.sin(t * 0.72 + ph) * 0.04 + Math.sin(t * 3.8 + ph) * 0.075 * greetMix;

        // 3. Natural independent ear twitches (perked eagerly when Santa waves!)
        const twitchL = Math.pow(Math.max(0, Math.sin(t * (1.1 + greetMix * 1.4) + ph * 2.1)), greetMix > 0.3 ? 5 : 12) * 0.24;
        const twitchR = Math.pow(Math.max(0, Math.sin(t * (0.9 + greetMix * 1.4) + ph * 3.4 + 1.7)), greetMix > 0.3 ? 5 : 14) * 0.24;
        rd.ears[0].rotation.z = 0.38 - greetMix * 0.1 + Math.sin(t * 1.3 + ph) * 0.05 + twitchL;
        rd.ears[1].rotation.z = 0.38 - greetMix * 0.1 - Math.sin(t * 1.15 + ph) * 0.05 - twitchR;

        // 4. Tiny occasional tail wag (happier quicker wag when greeted!)
        rd.tailPivot.rotation.y = Math.sin(t * (2.8 + greetMix * 3.8) + idx * 1.9) * (0.14 + greetMix * 0.14);
      });

      // Soft cozy coach-lantern candle shimmer
      lanternGlows.forEach((g, i) => {
        g.material.opacity = 0.64 + greetMix * 0.12 + Math.sin(t * 5.2 + i * 2.4) * 0.07;
      });

      // Gentle falling snow flurry drifting continuously over the sleigh & reindeer
      const fa = flurryGeo.attributes.position.array;
      for (let i = 0; i < flurryN; i++) {
        const j = i * 3;
        fa[j + 1] -= dt * (0.55 + (i % 5) * 0.08);
        fa[j] += Math.sin(t * 0.9 + i) * dt * 0.18;
        if (fa[j + 1] < 0.15) {
          fa[j + 1] = 5.8 + (i % 3) * 0.3;
        }
      }
      flurryGeo.attributes.position.needsUpdate = true;
    }

    return { teamGroup, sleigh, reindeer, updateSleigh };
  }

  global.createSleighAndReindeer3D = createSleighAndReindeer3D;
})(window);
