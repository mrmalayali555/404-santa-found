/**
 * santa3d.js — High-Craft 3D Royal Enfield Bullet ("NP 404") + Expressive Articulated 3D Santa.
 * Supports:
 * - Gold-embroidered crimson velvet coat & flared coat skirt + dense curly 3D beard
 * - 4 distinct live facial expressions (smile, laugh, wink, cheer) + natural blinking & eye tracking
 * - Articulated legs & arms for 3 seamless phases:
 *   1) Riding the Bullet down the highway
 *   2) Braking, kickstand-parking, & dismounting beside the Bullet
 *   3) Walking with glowing brass lantern onto Santa's House porch!
 */
(function (global) {
  const T = global.THREE;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);

  function createSantaAndBullet3D(scene, world) {
    const { M, S, B, C, O, limb, group, tex, glow, mesh, white, red, black, dark, snow, wood, chrome, gold, warm, green, skin } =
      world.helpers;

    let seed = 404;
    const rnd = (a = 0, b = 1) => a + (b - a) * (((seed = (seed * 16807) % 2147483647) / 2147483647));

    const signTex = (text, w, h, x, y, z, p, bg = "#0e2418") =>
      mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({
          map: tex(256, Math.round((256 * h) / w), (g, W, H) => {
            g.fillStyle = bg;
            g.fillRect(0, 0, W, H);
            g.fillStyle = "#ffe3a0";
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.font = `bold ${Math.min(H * 0.65, (W * 1.5) / text.length)}px Georgia`;
            g.fillText(text, W / 2, H / 2);
          }),
        }),
        x,
        y,
        z,
        p
      );

    /* ================= 1. ROYAL ENFIELD BULLET ("NP 404") ================= */
    const bike = group();
    const bikeBody = group(0, 0, 0, bike);
    const wheels = [];

    function makeWheel(z) {
      const w = group(0, 0.65, z, bike);
      const s = group(0, 0, 0, w);
      const tireTex = tex(128, 64, (g, W, H) => {
        g.fillStyle = "#141518";
        g.fillRect(0, 0, W, H);
        g.strokeStyle = "#08090b";
        g.lineWidth = 4;
        for (let i = -32; i < W + 32; i += 14) {
          g.beginPath();
          g.moveTo(i, 0);
          g.lineTo(i + 18, H / 2);
          g.lineTo(i, H);
          g.stroke();
        }
      });
      tireTex.wrapS = tireTex.wrapT = T.RepeatWrapping;
      tireTex.repeat.set(16, 1);
      const tireMat = new T.MeshStandardMaterial({ map: tireTex, roughness: 0.78, metalness: 0.06 });
      O(0.54, 0.138, tireMat, 0, 0, 0, s).rotation.y = PI / 2;
      O(0.42, 0.036, chrome, 0, 0, 0, s).rotation.y = PI / 2;
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * PI * 2;
        limb(V(i % 2 ? 0.07 : -0.07, 0, 0), V(0, Math.sin(a) * 0.42, Math.cos(a) * 0.42), 0.007, chrome, s);
      }
      C(0.1, 0.1, 0.24, chrome, 0, 0, 0, s).rotation.z = PI / 2;
      wheels.push(s);
      const f = O(0.74, 0.075, black, 0, 0, 0, w, PI * 0.78);
      f.rotation.set(0, -PI / 2, PI * 0.1);
      f.scale.z = 2.6;
    }
    // Steering head pivot (turns forks, front wheel, fender, headlight, bars & mirrors together!)
    const steerPivot = group(0, 0, 0.82, bikeBody);

    function makeWheel(z, parent = bike) {
      const w = group(0, 0.65, z, parent);
      const s = group(0, 0, 0, w);
      const tireTex = tex(128, 64, (g, W, H) => {
        g.fillStyle = "#141518";
        g.fillRect(0, 0, W, H);
        g.strokeStyle = "#08090b";
        g.lineWidth = 4;
        for (let i = -32; i < W + 32; i += 14) {
          g.beginPath();
          g.moveTo(i, 0);
          g.lineTo(i + 18, H / 2);
          g.lineTo(i, H);
          g.stroke();
        }
      });
      tireTex.wrapS = tireTex.wrapT = T.RepeatWrapping;
      tireTex.repeat.set(16, 1);
      const tireMat = new T.MeshStandardMaterial({ map: tireTex, roughness: 0.78, metalness: 0.06 });
      O(0.54, 0.138, tireMat, 0, 0, 0, s).rotation.y = PI / 2;
      O(0.42, 0.036, chrome, 0, 0, 0, s).rotation.y = PI / 2;
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * PI * 2;
        limb(V(i % 2 ? 0.07 : -0.07, 0, 0), V(0, Math.sin(a) * 0.42, Math.cos(a) * 0.42), 0.007, chrome, s);
      }
      C(0.1, 0.1, 0.24, chrome, 0, 0, 0, s).rotation.z = PI / 2;
      wheels.push(s);
      const f = O(0.74, 0.075, black, 0, 0, 0, w, PI * 0.78);
      f.rotation.set(0, -PI / 2, PI * 0.1);
      f.scale.z = 2.6;
    }
    makeWheel(1.2 - 0.82, steerPivot);
    makeWheel(-1.15, bikeBody);

    [-0.19, 0.19].forEach((x) => {
      limb(V(x, 0.65, 1.2 - 0.82), V(x, 1.85, 0), 0.055, chrome, steerPivot);
      limb(V(x, 0.65, -1.15), V(x, 1.35, -0.8), 0.07, chrome, bikeBody);
      for (let i = 0; i < 6; i++) O(0.1, 0.022, black, x, 0.82 + i * 0.09, -1.11 + i * 0.06, bikeBody).rotation.x = PI / 2 - 0.6;
      limb(V(x, 1.5, 0.8), V(x, 0.6, 0.45), 0.05, black, bikeBody);
      limb(V(x, 0.6, 0.45), V(x, 0.65, -1.15), 0.05, black, bikeBody);
      limb(V(x, 0.6, 0.45), V(x, 1.3, -0.7), 0.045, black, bikeBody);
      limb(V(x * 2.4, 0.6, 0.35), V(x * 1.2, 0.6, 0.35), 0.05, chrome, bikeBody);
    });

    // Articulated Hinged Side Kickstand (high-contrast chrome leg, ALWAYS visible, clears boot shin cleanly!)
    B(0.08, 0.09, 0.14, black, -0.24, 0.46, -0.04, bikeBody);
    C(0.044, 0.044, 0.07, chrome, -0.25, 0.45, -0.04, bikeBody).rotation.z = PI / 2;
    const kickstandPivot = group(-0.24, 0.46, -0.04, bikeBody);
    kickstandPivot.rotation.order = "YXZ";
    const ksTip = V(-0.28, -0.335, 0.22);
    limb(V(0, 0, 0), ksTip, 0.032, chrome, kickstandPivot, 0.025);
    // Boot heel tang so Santa's boot physically sweeps the stand forward-and-down
    limb(V(-0.20, -0.24, 0.15), V(-0.32, -0.23, 0.12), 0.018, gold, kickstandPivot);
    // Return spring detail
    limb(V(-0.04, -0.02, -0.03), V(-0.12, -0.15, 0.06), 0.011, chrome, kickstandPivot);
    // Flat footpad parallel to cobblestones when Bullet leans at roll = +0.16 rad
    const footPad = B(0.13, 0.024, 0.15, dark, ksTip.x, ksTip.y, ksTip.z, kickstandPivot);
    footPad.rotation.z = -0.16;
    // Start stowed neatly back along lower frame rail
    kickstandPivot.rotation.set(1.85, -0.45, 0);

    // Crimson-gold fuel tank with "404" emblem
    const tankMat = M(0x7c111b, 0.16, 0.65);
    tankMat.envMap = world.envMap;
    tankMat.envMapIntensity = 1;
    const tank = S(0.4, tankMat, 0, 1.45, 0.33, bikeBody);
    tank.scale.set(0.85, 0.75, 1.5);
    O(0.3, 0.014, gold, 0, 1.47, 0.33, bikeBody).rotation.y = PI / 2;
    [-1, 1].forEach((s) => {
      const d = signTex("404", 0.4, 0.2, s * 0.345, 1.45, 0.38, bikeBody, "#7c111b");
      d.rotation.y = (s * PI) / 2;
      S(0.24, black, s * 0.24, 1.05, -0.45, bikeBody).scale.set(0.5, 0.9, 1.3);
    });
    S(0.06, chrome, 0, 1.76, 0.42, bikeBody);
    B(0.44, 0.14, 0.85, M(0x3a2014, 0.5), 0, 1.4, -0.4, bikeBody);
    B(0.4, 0.1, 0.5, dark, 0, 1.38, -1, bikeBody);
    B(0.3, 0.42, 0.55, M(0x555a63, 0.35, 0.8), 0, 0.72, 0.15, bikeBody);
    S(0.27, chrome, 0.12, 0.68, 0, bikeBody).scale.x = 0.7;
    for (let i = 0; i < 7; i++) C(0.25, 0.25, 0.035, chrome, 0, 0.98 + i * 0.055, 0.3, bikeBody);
    limb(V(0.22, 0.9, 0.45), V(0.3, 0.45, 0.6), 0.065, chrome, bikeBody);
    limb(V(0.3, 0.45, 0.6), V(0.32, 0.45, -0.3), 0.065, chrome, bikeBody);
    limb(V(0.32, 0.45, -0.3), V(0.33, 0.55, -1.75), 0.09, chrome, bikeBody, 0.14);

    // Handlebars, mirrors, tiger-eye pilot lamps, headlight (all mounted inside steerPivot!), license plate
    [-1, 1].forEach((s) => {
      limb(V(0, 1.9, -0.02), V(s * 0.38, 2.02, -0.1), 0.035, chrome, steerPivot);
      limb(V(s * 0.38, 2.02, -0.1), V(s * 0.62, 1.98, -0.32), 0.035, chrome, steerPivot);
      limb(V(s * 0.55, 1.99, -0.27), V(s * 0.68, 1.97, -0.37), 0.055, black, steerPivot);
      limb(V(s * 0.45, 2.01, -0.17), V(s * 0.66, 2.35, -0.12), 0.016, chrome, steerPivot);
      S(0.11, chrome, s * 0.66, 2.37, -0.11, steerPivot).scale.z = 0.4;
      // Sleek recessed tiger-eye pilot lamps beside headlight nacelle (authentic Royal Enfield!)
      S(0.048, M(0xffb440, 0.25, 0.1, 0.9), s * 0.145, 1.72, 0.3, steerPivot);
    });
    S(0.26, chrome, 0, 1.68, 0.18, steerPivot);
    O(0.22, 0.032, chrome, 0, 1.68, 0.4, steerPivot);
    const lensGlow = S(0.195, M(0xffe8b0, 0.12, 0.1, 0.75), 0, 1.68, 0.33, steerPivot);
    lensGlow.scale.z = 0.45;
    const headHalo = glow(0xffedb0, 1.35, 0, 1.68, 0.56, steerPivot, 0.42);
    const tailLightMat = M(0xff2222, 0.35, 0, 0.7);
    S(0.09, tailLightMat, 0, 1.25, -1.8, bikeBody);

    const plateT = tex(256, 128, (g) => {
      g.fillStyle = "#f4f1e6";
      g.fillRect(0, 0, 256, 128);
      g.strokeStyle = g.fillStyle = "#111";
      g.lineWidth = 8;
      g.strokeRect(6, 6, 244, 116);
      g.textAlign = "center";
      g.font = "bold 62px Arial";
      g.fillText("NP 404", 128, 76);
      g.font = "bold 22px Arial";
      g.fillText("NORTH POLE", 128, 108);
    });
    B(0.62, 0.32, 0.03, chrome, 0, 0.96, -1.93, bikeBody);
    mesh(new T.PlaneGeometry(0.56, 0.28), new T.MeshBasicMaterial({ map: plateT, color: 0xd8d8d8 }), 0, 0.96, -1.947, bikeBody).rotation.y = PI;
    O(0.11, 0.022, chrome, 0, 1.25, -1.84, bikeBody);
    const tailHalo = glow(0xff2a20, 0.85, 0, 1.25, -1.9, bikeBody, 0.35);
    [-1, 1].forEach((s) => {
      limb(V(0, 1.15, -1.75), V(s * 0.34, 1.17, -1.8), 0.022, chrome, bikeBody);
      S(0.075, M(0xff9a20, 0.3, 0, 1), s * 0.37, 1.17, -1.8, bikeBody);
      limb(V(s * 0.3, 1.48, -0.8), V(s * 0.3, 1.48, -1.72), 0.025, chrome, bikeBody);
      limb(V(s * 0.3, 1.48, -1.45), V(s * 0.19, 1.1, -1.02), 0.022, chrome, bikeBody);
    });
    [-0.95, -1.35, -1.72].forEach((z) => limb(V(-0.3, 1.48, z), V(0.3, 1.48, z), 0.022, chrome, bikeBody));

    const headlightSpot = new T.SpotLight(0xfff0c0, 3.2, 48, 0.45, 0.6, 1.5);
    headlightSpot.position.set(0, 1.7, 1.3);
    headlightSpot.target.position.set(0, 0, 12);
    bikeBody.add(headlightSpot, headlightSpot.target);
    bike.scale.setScalar(1.15);

    /* ================= 2. UPGRADED EXPRESSIVE 3D SANTA ================= */
    const santa = group();
    santa.scale.setScalar(1.15);

    // Rich stitched crimson velvet coat fabric (512x512 map + plush bumpMap + sheen roughnessMap!)
    const velvetTex = tex(512, 512, (g, W, H) => {
      const grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#990f1c");
      grad.addColorStop(0.55, "#7e0a15");
      grad.addColorStop(1, "#55050d");
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 11000; i++) {
        g.fillStyle = Math.random() < 0.45 ? "rgba(255,215,215,0.04)" : "rgba(0,0,0,0.095)";
        g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }
      // Subtle tailored gold brocade braided border piping
      [82, 430].forEach((x) => {
        g.strokeStyle = "rgba(218, 178, 82, 0.34)";
        g.lineWidth = 2.5;
        g.setLineDash([7, 6]);
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, H);
        g.stroke();
      });
    });
    const velvetBump = tex(256, 256, (g, W, H) => {
      g.fillStyle = "#808080";
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 7000; i++) {
        const v = 90 + Math.floor(Math.random() * 85);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }
    });
    const suit = new T.MeshStandardMaterial({
      map: velvetTex,
      bumpMap: velvetBump,
      bumpScale: 0.025,
      roughness: 0.82,
      metalness: 0.04,
    });

    const hairM = new T.MeshStandardMaterial({
      color: 0xece6da,
      bumpMap: velvetBump,
      bumpScale: 0.02,
      roughness: 0.88,
      emissive: 0x050507,
    });
    const strandG = new T.ConeGeometry(0.013, 1, 4);
    strandG.translate(0, 0.5, 0);
    function strands(p, n, fn) {
      const im = new T.InstancedMesh(strandG, hairM, n);
      const D = new T.Object3D();
      for (let i = 0; i < n; i++) {
        const [q, d, l] = fn(i);
        D.position.copy(q);
        D.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
        D.scale.set(1, l, 1);
        D.updateMatrix();
        im.setMatrixAt(i, D.matrix);
      }
      p.add(im);
    }
    const jit = (k) => V(rnd(-k, k), rnd(-k, k), rnd(-k, k));
    const fluff = (p, c, r, n) =>
      strands(p, n, () => {
        const d = jit(1).normalize();
        return [c.clone().addScaledVector(d, r), d, 0.055];
      });

    // Articulated Legs & Buckled Riding Boots (works for Riding, Dismounting & Walking!)
    const Y = V(0, 1, 0);
    function makeBone(r1, r2, mat, parent) {
      const o = C(r2, r1, 1, mat, 0, 0, 0, parent, 14);
      return (a, b) => {
        const d = b.clone().sub(a);
        const len = Math.max(0.01, d.length());
        o.position.copy(a).addScaledVector(d, 0.5);
        o.scale.y = len;
        o.quaternion.setFromUnitVectors(Y, d.divideScalar(len));
      };
    }

    const bodyPivot = group(0, 0, 0, santa); // moves up/down cleanly between seated & standing height!
    const legs = [-1, 1].map((s) => {
      const thigh = makeBone(0.2, 0.16, suit, bodyPivot);
      const shin = makeBone(0.16, 0.13, suit, bodyPivot);
      const knee = S(0.16, suit, 0, 0, 0, bodyPivot);
      const boot = group(0, 0, 0, bodyPivot);
      O(0.15, 0.06, white, 0, 0.18, 0, boot).rotation.x = PI / 2;
      fluff(boot, V(0, 0.18, 0), 0.145, 160);
      S(0.165, black, 0, -0.02, 0.08, boot).scale.set(1, 0.82, 1.65);
      // Gold boot ankle buckle!
      B(0.13, 0.09, 0.06, gold, 0, 0.04, 0.24, boot);
      return { s, thigh, shin, knee, boot };
    });

    // Flared Velvet Coat Torso + Coat Skirt + Gold-Trimmed Fur Placket & Ornate Belt
    const torsoGroup = group(0, 0, 0, bodyPivot);
    const belly = S(0.49, suit, 0, 1.95, -0.35, torsoGroup);
    belly.scale.set(1.02, 1.12, 0.96);
    S(0.43, suit, 0, 2.32, -0.27, torsoGroup);
    // Flared lower coat skirt (adds authentic tailored Santa silhouette!)
    C(0.44, 0.56, 0.54, suit, 0, 1.54, -0.35, torsoGroup, 24);
    // Stitched dark leather belt (snug to coat waist—no inner-tube bulge!) + ornate gold buckle & prong
    O(0.455, 0.044, black, 0, 1.84, -0.35, torsoGroup).rotation.x = PI / 2;
    [
      [0, 1.92, 0.19, 0.24, 0.036, 0.04],
      [0, 1.76, 0.19, 0.24, 0.036, 0.04],
      [-0.105, 1.84, 0.19, 0.036, 0.19, 0.04],
      [0.105, 1.84, 0.19, 0.036, 0.19, 0.04],
    ].forEach(([bx, by, bz, bw, bh, bd]) => B(bw, bh, bd, gold, bx, by, bz, torsoGroup));
    B(0.09, 0.028, 0.035, gold, -0.05, 1.84, 0.2, torsoGroup);
    // White fur central placket + gold trim flanking
    mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 1.32, 0.17), V(0, 1.72, 0.12), V(0, 2.02, 0.12), V(0, 2.35, 0.15), V(0, 2.55, 0.1)]), 24, 0.055, 8),
      hairM,
      0,
      0,
      0,
      torsoGroup
    );
    // Fluffy Fur Collar & Plush Coat Hem
    [
      [2.65, -0.2, 0.27, 0.25, 650],
      [1.28, -0.35, 0.55, 0.53, 1200],
    ].forEach(([y, z, rx, rz, n]) => {
      const c = O(rx, 0.052, hairM, 0, y, z, torsoGroup);
      c.rotation.x = PI / 2;
      c.scale.y = rz / rx;
      strands(torsoGroup, n, () => {
        const an = rnd(0, PI * 2), b = rnd(0, PI * 2);
        const r = V(Math.sin(an), 0, Math.cos(an));
        const d = r.clone().multiplyScalar(Math.cos(b)).setY(Math.sin(b));
        return [V(r.x * rx, y, z + r.z * rz).addScaledVector(d, 0.048), d, 0.055];
      });
    });

    // Overflowing Leather-Strapped Toy Sack (behind Santa's back)
    {
      const leather = new T.MeshStandardMaterial({
        roughness: 0.5,
        side: T.DoubleSide,
        map: tex(256, 256, (g, W, H) => {
          g.fillStyle = "#7c2a1b";
          g.fillRect(0, 0, W, H);
          for (let i = 0; i < 4000; i++) {
            g.fillStyle = Math.random() < 0.5 ? "#00000030" : "#ffb48018";
            g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
          }
          g.strokeStyle = "#e8c27a";
          g.lineWidth = 2;
          g.setLineDash([7, 6]);
          [70, 190].forEach((y) => {
            g.beginPath();
            g.moveTo(0, y);
            g.lineTo(W, y);
            g.stroke();
          });
        }),
      });
      // Strap Toy Sack securely onto the Bullet's rear carrier so it never clips Santa or House doorway!
      const sack = group(0, 1.78, -1.26, bikeBody);
      sack.scale.setScalar(0.76);
      const strap = M(0x35180c, 0.45);
      const geo = new T.SphereGeometry(0.5, 42, 28), a = geo.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const x = a.getX(i), y = a.getY(i), z = a.getZ(i);
        const n = 1 + 0.05 * Math.sin(x * 19 + y * 7) * Math.sin(z * 15 - y * 9);
        const low = y < 0 ? 1 + 0.12 * Math.sin(-y * 2 * PI) : 1;
        const neck = y > 0.28 ? 1 - (y - 0.28) * 1.5 : 1;
        a.setXYZ(i, x * n * low * neck * 1.1, Math.max(-0.4, Math.min(0.42, y)) * n, z * n * low * neck * 0.78);
      }
      geo.computeVertexNormals();
      mesh(geo, leather, 0, 0, 0, sack);
      mesh(new T.CylinderGeometry(0.31, 0.25, 0.13, 24, 1, true), leather, 0, 0.46, 0, sack).scale.z = 0.72;
      const rope = O(0.26, 0.024, gold, 0, 0.41, 0, sack);
      rope.rotation.x = PI / 2;
      rope.scale.y = 0.74;
      [-0.27, 0.27].forEach((x) => {
        mesh(
          new T.TubeGeometry(new T.CatmullRomCurve3([...Array(9)].map((_, i) => {
            const q = i / 4 - 1;
            return V(x, 0.42 * Math.sin(q * 1.25), -0.37 * Math.cos(q * 1.35) - 0.02);
          })), 24, 0.028, 8),
          strap,
          0,
          0,
          0,
          sack
        );
        B(0.1, 0.1, 0.03, gold, x, 0.04, -0.405, sack);
      });
      const gift = (x, y, z, w, h, d, c, r, k) => {
        const g = group(x, y, z, sack), m = M(r, 0.3, 0.35);
        g.rotation.set(k * 0.5, k * 2, k);
        B(w, h, d, M(c, 0.45), 0, 0, 0, g);
        B(w * 0.17, h + 0.012, d + 0.012, m, 0, 0, 0, g);
        B(w + 0.012, h + 0.012, d * 0.17, m, 0, 0, 0, g);
        [-1, 1].forEach((q) => (O(0.045, 0.017, m, q * 0.043, h / 2 + 0.035, 0, g).rotation.z = q * 0.5));
      };
      gift(-0.14, 0.55, 0, 0.22, 0.26, 0.2, 0xb3121f, 0xffd257, 0.18);
      gift(0.13, 0.53, 0.03, 0.21, 0.28, 0.18, 0x146b42, 0xd62839, -0.2);
      gift(0, 0.68, -0.04, 0.17, 0.17, 0.17, 0xd9a441, 0x9c1322, 0.08);

      const candy = tex(64, 64, (g) => {
        g.fillStyle = "#fff";
        g.fillRect(0, 0, 64, 64);
        g.strokeStyle = "#c4142a";
        g.lineWidth = 14;
        for (let i = -64; i < 128; i += 32) {
          g.beginPath();
          g.moveTo(i, 0);
          g.lineTo(i + 64, 64);
          g.stroke();
        }
      });
      candy.wrapS = candy.wrapT = T.RepeatWrapping;
      candy.repeat.set(7, 1);
      mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3([V(0.2, 0.4, -0.08), V(0.29, 0.74, -0.1), V(0.35, 0.83, -0.1), V(0.41, 0.73, -0.1)]), 24, 0.028, 8),
        new T.MeshStandardMaterial({ map: candy, roughness: 0.3 }),
        0,
        0,
        0,
        sack
      );
    }

    // Articulated Arms + White/Cream Leather Gloves + Glowing Brass Magic Lantern (for dismount/walk!)
    const arms = [-1, 1].map((s) => {
      const up = makeBone(0.18, 0.14, suit, torsoGroup);
      const lo = makeBone(0.14, 0.11, suit, torsoGroup);
      const joint = S(0.14, suit, 0, 0, 0, torsoGroup);
      const g = group(0, 0, 0, torsoGroup);
      S(0.18, suit, s * 0.4, 2.45, -0.22, torsoGroup);
      S(0.14, hairM, 0, 0, 0, g).scale.y = 0.7;
      fluff(g, V(0, 0, 0), 0.12, 220);
      // Warm dark-chocolate stitched leather riding gloves (classic high-contrast biker Santa!)
      const gloveMat = M(0x4b2a1c, 0.56, 0.06);
      S(0.11, gloveMat, 0, 0.13, 0, g).scale.set(1, 1.15, 0.65);
      const fg = group(0, 0.18, 0, g);
      [-0.066, -0.022, 0.022, 0.066].forEach((x) => limb(V(x, 0, 0), V(x * 1.35, 0.13, 0), 0.024, gloveMat, fg));
      limb(V(-s * 0.07, 0.1, 0), V(-s * 0.17, 0.19, 0.02), 0.028, gloveMat, g);
      S(0.018, gold, -s * 0.06, 0.08, 0.072, g); // brass cuff snap
      return { s, up, lo, joint, g, fg };
    });

    // Helper to build identical brass lantern (mounted on Bullet rear rack AND unhooked into Santa's glove!)
    function buildBrassLantern(parent, withLight) {
      const lg = group(0, 0, 0, parent);
      O(0.08, 0.015, gold, 0, 0.04, 0, lg);
      C(0.03, 0.14, 0.11, gold, 0, -0.06, 0, lg, 6);
      C(0.12, 0.1, 0.26, warm, 0, -0.24, 0, lg, 6);
      C(0.13, 0.14, 0.06, gold, 0, -0.39, 0, lg, 6);
      glow(0xffcf6b, 1.5, 0, -0.24, 0, lg, 0.55);
      if (withLight) {
        const ll = new T.PointLight(0xffb85c, 0.95, 10, 2);
        ll.position.set(0, -0.24, 0);
        lg.add(ll);
      }
      return lg;
    }

    // Physical mounting hook + carrier lantern strapped on Bullet's -X rear rack side!
    limb(V(-0.3, 1.48, -1.04), V(-0.44, 1.48, -1.04), 0.018, chrome, bikeBody);
    limb(V(-0.44, 1.48, -1.04), V(-0.44, 1.42, -1.04), 0.014, chrome, bikeBody);
    const carrierLantern = buildBrassLantern(bikeBody, false);
    carrierLantern.position.set(-0.44, 1.38, -1.04);
    carrierLantern.visible = true;

    // Ornate Brass Lantern carried in Santa's right hand (s = -1) once he unhooks it!
    const lanternGroup = buildBrassLantern(arms[0].g, true);
    lanternGroup.position.set(0, 0.22, 0.05);
    lanternGroup.visible = false;

    // Expressive Sculpted Head + Rich Beard + Eyes + Eyelids + Smile Mouth + Glasses + Hat
    const skinBump = tex(256, 256, (g, W, H) => {
      g.fillStyle = "#808080";
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 4500; i++) {
        const v = 112 + Math.floor(Math.random() * 34);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }
    });
    const head = group(0, 3.02, -0.12, torsoGroup);
    {
      const g = new T.SphereGeometry(0.295, 64, 48), a = g.attributes.position, col = [];
      const base = new T.Color(0xe6a584), rosy = new T.Color(0xcd5854), c = new T.Color();
      for (let i = 0; i < a.count; i++) {
        const x = a.getX(i), y = a.getY(i) * 1.07;
        let z = a.getZ(i);
        const near = (cx, cy, r) => (z > 0 ? Math.exp(-((Math.abs(x) - cx) ** 2 + (y - cy) ** 2) / (r * r)) : 0);
        const ch = near(0.14, -0.055, 0.078);
        z += ch * 0.026 - near(0.1, 0.04, 0.05) * 0.032 + near(0.09, 0.11, 0.06) * 0.02;
        a.setXYZ(i, x, y, z);
        c.copy(base).lerp(rosy, ch * 0.88);
        col.push(c.r, c.g, c.b);
      }
      g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      g.computeVertexNormals();
      mesh(g, new T.MeshStandardMaterial({ vertexColors: true, bumpMap: skinBump, bumpScale: 0.008, roughness: 0.58 }), 0, 0, 0, head);
    }

    // Subtle sculpted ears beneath curls & glasses temples
    [-1, 1].forEach((q) => {
      S(0.055, skin, q * 0.285, 0.015, 0.0, head).scale.set(0.45, 1.0, 0.72);
    });

    // Detailed procedural radial alpine-blue iris texture (lifelike depth & specular warmth!)
    const irisTex = tex(128, 128, (g, W, H) => {
      const cx = W / 2, cy = H / 2;
      const rad = g.createRadialGradient(cx, cy, 6, cx, cy, 58);
      rad.addColorStop(0, "#0b1424");
      rad.addColorStop(0.32, "#0b1424");
      rad.addColorStop(0.38, "#1e5a9e");
      rad.addColorStop(0.72, "#3b82c4");
      rad.addColorStop(0.92, "#153059");
      rad.addColorStop(1, "#0d1b33");
      g.fillStyle = rad;
      g.beginPath();
      g.arc(cx, cy, 60, 0, PI * 2);
      g.fill();
      g.strokeStyle = "rgba(186, 230, 253, 0.35)";
      g.lineWidth = 1.5;
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * PI * 2;
        g.beginPath();
        g.moveTo(cx + Math.cos(ang) * 24, cy + Math.sin(ang) * 24);
        g.lineTo(cx + Math.cos(ang) * 52, cy + Math.sin(ang) * 52);
        g.stroke();
      }
    });
    const irisMat = new T.MeshStandardMaterial({ map: irisTex, roughness: 0.12, metalness: 0.08 });

    const lens = new T.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.6, depthWrite: false });
    const eyes = [], lids = [], happyCrescents = [];
    [-1, 1].forEach((q) => {
      const x = q * 0.1;
      const e = group(x, 0.042, 0.22, head);
      eyes.push(e);
      S(0.044, M(0xf6f3ef, 0.16), 0, 0, 0, e);
      mesh(new T.CircleGeometry(0.024, 24), irisMat, 0, 0, 0.043, e);
      S(0.006, M(0xffffff, 0.05, 0, 1.15), 0.009, 0.009, 0.047, e);
      S(0.003, M(0xffffff, 0.1, 0, 0.7), -0.007, -0.006, 0.046, e);

      const lid = mesh(new T.SphereGeometry(0.049, 20, 10, 0, PI * 2, 0, PI * 0.36), skin, x, 0.042, 0.222, head);
      lid.rotation.x = 0.25;
      lids.push(lid);

      // Happy laughing crescent eye arc (appears during Laugh / Wink!)
      const hc = O(0.038, 0.008, dark, x, 0.03, 0.268, head, PI * 0.82);
      hc.rotation.z = PI * 0.09;
      hc.visible = false;
      happyCrescents.push(hc);

      O(0.072, 0.007, gold, x, 0.025, 0.348, head);
      mesh(new T.CircleGeometry(0.068, 28), lens, x, 0.025, 0.348, head).castShadow = false;
      limb(V(q * 0.168, 0.035, 0.345), V(q * 0.3, 0.045, 0.04), 0.006, gold, head);
      S(0.026, skin, q * 0.032, -0.055, 0.305, head);
    });
    limb(V(-0.032, 0.045, 0.35), V(0.032, 0.045, 0.35), 0.005, gold, head);
    limb(V(0, 0.04, 0.27), V(0, -0.035, 0.318), 0.02, skin, head, 0.032);
    S(0.048, M(0xd96b64, 0.48), 0, -0.045, 0.326, head); // Rosy glossy nose

    // Expressive Mouth with Warm Teeth & Smile Lip
    const mouth = group(0, -0.13, 0.306, head);
    {
      const sh = new T.Shape();
      sh.moveTo(-0.078, 0.01);
      sh.quadraticCurveTo(0, -0.01, 0.078, 0.01);
      sh.quadraticCurveTo(0, -0.105, -0.078, 0.01);
      mesh(new T.ShapeGeometry(sh, 16), new T.MeshBasicMaterial({ color: 0x5c1015 }), 0, 0, 0, mouth);
      B(0.088, 0.018, 0.006, white, 0, -0.008, 0.004, mouth);
      S(0.025, M(0xe0606b, 0.5), 0, -0.042, 0.002, mouth).scale.set(1.3, 0.55, 0.3);
      mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(V(-0.078, 0.01, 0.004), V(0, -0.11, 0.016), V(0.078, 0.01, 0.004)), 20, 0.009, 8), M(0xcc5b56, 0.4), 0, 0, 0, mouth);
    }

    const cheeks = [-1, 1].map((q) => {
      const c = S(0.06, M(0xe57c76, 0.65), q * 0.155, -0.06, 0.235, head);
      c.scale.set(1, 0.8, 0.65);
      return c;
    });

    // Dense Sculpted Curly 3D Beard (solves neck-gap completely!) + Fluffy Fuzz Strands
    const beardGroup = group(0, 0, 0, head);
    S(0.22, hairM, 0, -0.35, 0.07, beardGroup).scale.set(1.15, 1.32, 0.78);
    for (let row = 0; row < 4; row++) {
      const count = 7 - row;
      const y = -0.16 - row * 0.12;
      const halfSpan = 0.22 - row * 0.045;
      for (let i = 0; i < count; i++) {
        const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
        S(0.085 + (1 - Math.abs(u)) * 0.02, hairM, u * halfSpan, y - (1 - u * u) * 0.03, 0.19 - Math.abs(u) * 0.06 + row * 0.005, beardGroup);
      }
    }
    strands(beardGroup, 1400, () => {
      const an = rnd(-1.45, 1.45), k = rnd(), e = Math.abs(an) / 1.45, w = 1 - k * 0.65;
      return [
        V(Math.sin(an) * 0.27 * w, -0.18 + e * 0.17 - k * (0.46 - 0.25 * e), Math.cos(an) * 0.21 * (1 - k * 0.35) + 0.08).add(jit(0.015)),
        V(Math.sin(an) * 0.45, -1, Math.cos(an) * 0.3).add(jit(0.35)),
        rnd(0.06, 0.13),
      ];
    });

    // Plump Handlebar Mustache & Expressive Eyebrows
    const stache = group(0, 0, 0, head);
    [-1, 1].forEach((q) => {
      const p = new T.CatmullRomCurve3([V(q * 0.01, -0.085, 0.31), V(q * 0.09, -0.092, 0.305), V(q * 0.17, -0.11, 0.255), V(q * 0.21, -0.085, 0.21)]);
      mesh(new T.TubeGeometry(p, 16, 0.036, 8), hairM, 0, 0, 0, stache);
      S(0.026, hairM, q * 0.21, -0.085, 0.21, stache);
    });
    strands(stache, 260, (i) => {
      const q = i % 2 ? 1 : -1, k = rnd();
      return [V(q * (0.012 + k * 0.16), -0.095 - k * k * 0.06, 0.315 - k * k * 0.08).add(jit(0.012)), V(q, -0.45 - k, 0.05).add(jit(0.22)), rnd(0.045, 0.08)];
    });

    const brows = group(0, 0, 0, head);
    [-1, 1].forEach((q) => {
      const p = new T.CatmullRomCurve3([V(q * 0.04, 0.125, 0.295), V(q * 0.1, 0.145, 0.285), V(q * 0.165, 0.12, 0.24)]);
      mesh(new T.TubeGeometry(p, 10, 0.022, 6), hairM, 0, 0, 0, brows);
    });
    strands(brows, 140, (i) => {
      const q = i % 2 ? 1 : -1, k = rnd();
      return [V(q * (0.045 + k * 0.13), 0.12 + Math.sin(k * PI) * 0.02, 0.29 - k * k * 0.07).add(jit(0.006)), V(q, 0.15 - k * 0.45, 0.2).add(jit(0.18)), rnd(0.025, 0.05)];
    });

    // Soft Sculpted Back Curls + Plush Brim + Naturally Draped Tail Santa Hat!
    for (let i = 0; i < 9; i++) {
      const an = PI + ((i - 4) / 4.2) * 1.05;
      S(0.088, hairM, Math.sin(an) * 0.25, -0.02 + Math.cos(i * 1.3) * 0.045, Math.cos(an) * 0.24, head);
    }
    O(0.275, 0.066, hairM, 0, 0.21, -0.01, head).rotation.x = PI / 2 - 0.13;
    strands(head, 420, () => {
      const an = rnd(0, PI * 2), b = rnd(0, PI * 2);
      const r = V(Math.sin(an), 0, Math.cos(an));
      const d = r.clone().multiplyScalar(Math.cos(b)).setY(Math.sin(b));
      return [r.multiplyScalar(0.272).setY(0.21 + Math.cos(an) * 0.03).addScaledVector(d, 0.048), d, 0.035];
    });
    const hatPts = [V(0, 0.22, -0.01), V(0.03, 0.42, -0.06), V(0.11, 0.53, -0.22), V(0.19, 0.44, -0.4), V(0.23, 0.3, -0.49)];
    const hatRadii = [0.27, 0.18, 0.115, 0.065, 0.035];
    hatPts.forEach((p, idx) => {
      if (idx < hatPts.length - 1) {
        const next = hatPts[idx + 1];
        limb(p, next, hatRadii[idx], suit, head);
        S(hatRadii[idx + 1] * 0.96, suit, next.x, next.y, next.z, head);
      }
    });
    const pom = S(0.086, hairM, 0.23, 0.28, -0.5, head);
    fluff(pom, V(0, 0, 0), 0.072, 180);

    // Pose updater supporting "ride", "dismount", and "walk" + expressions!
    let forcedExpression = "auto";
    let waveImpulse = 0;

    function setExpression(expr) {
      forcedExpression = expr;
    }

    function triggerWave() {
      waveImpulse = 2.6;
    }

    // Realistic smoothstep helper + 3D leg swing-over curve (high above saddle, clearing tank & rear sack!)
    const sstep = (a, b, x) => {
      const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return k * k * (3 - 2 * k);
    };
    const swingOverCurve = new T.CatmullRomCurve3([
      V(0.52, 0.22, -0.18),   // planted on far (+X) cobblestone side
      V(0.64, 1.02, -0.60),   // lifted clear behind hip
      V(0.0, 1.72, -0.64),    // high cleanly OVER pillion seat (clear of coat skirt, tank & sack!)
      V(-0.78, 1.12, -0.60),  // descending down cleanly on kickstand (-X) side
      V(-1.32, 0.20, -0.52),  // planting flat beside left boot clear of Bullet
    ]);
    // Compute exact handlebar grip position in santa/bike coords after steering angle!
    const gripPos = (s, steerAng) => {
      const gx = s * 0.615, gz = -0.32;
      const c = Math.cos(steerAng), sn = Math.sin(steerAng);
      return V(gx * c + gz * sn, 1.98, 0.82 - gx * sn + gz * c);
    };

    function updatePose({ mode, phase = 0, speed, t, dt, carol, arrived, lookTargetWorld, steerAngle = 0 }) {
      if (waveImpulse > 0) waveImpulse = Math.max(0, waveImpulse - dt);
      const cheer = carol || arrived || waveImpulse > 0 ? 1 : 0;
      const k = Math.max(0, Math.min(1, phase));

      // Place one arm helper cleanly with shoulder offset accounted for in bodyPivot coords
      const poseArm = (a, targetWr, elbowHint, fgRotX, aimForward = false) => {
        const sh = V(a.s * 0.4, 2.45, -0.22);
        a.up(sh, elbowHint);
        a.lo(elbowHint, targetWr);
        a.joint.position.copy(elbowHint);
        a.g.position.copy(targetWr);
        const dir = aimForward ? V(0, 0.08, 1) : targetWr.clone().sub(elbowHint);
        a.g.quaternion.setFromUnitVectors(Y, dir.normalize());
        a.fg.rotation.x = fgRotX;
      };

      const bodyOff = V(0, 0, 0);
      let headPitch = 0;
      let lookYawOverride = null;
      let torsoYaw = 0;

      // 1. Leg, Body, Steering-Grip & Lantern Placement per real-world beat!
      if (mode === "ride") {
        bodyPivot.position.set(0, 0, 0);
        bodyPivot.rotation.set(0, 0, 0);
        lanternGroup.visible = false;
        carrierLantern.visible = true;
        legs.forEach((l) => {
          const hip = V(l.s * 0.21, 1.56, -0.42);
          const knee = V(l.s * 0.49, 1.3, 0.3);
          const foot = V(l.s * 0.45, 0.72, 0.36);
          l.thigh(hip, knee);
          l.shin(knee, foot);
          l.knee.position.copy(knee);
          l.boot.position.copy(foot);
          l.boot.rotation.set(0.15, 0, 0);
        });
        const w = Math.max(cheer, waveImpulse > 0 ? 1 : 0);
        arms.forEach((a) => {
          const kw = a.s > 0 ? w : 0;
          const grip = gripPos(a.s, steerAngle);
          const el = V(a.s * 0.62, 2.05, 0.08).lerp(V(a.s * 0.9, 2.76, -0.1), kw);
          const wr = grip.lerp(V(a.s * 1.04 + Math.sin(t * 10) * 0.2, 3.28, 0.06), kw);
          poseArm(a, wr, el, 1.9 * (1 - kw), kw < 0.2);
        });
      } else if (mode === "stop") {
        // Pulling to final stop: drop kickstand-side (-X) foot FIRST, then far (+X) foot to steady the bike!
        const leftDown = sstep(0.55, 0.92, k);
        const rightDown = sstep(0.72, 1.0, k);
        bodyOff.set(-0.08 * leftDown + 0.04 * rightDown, -0.16 * leftDown - 0.06 * rightDown, 0);
        bodyPivot.position.copy(bodyOff);
        bodyPivot.rotation.set(0, 0, -0.05 * leftDown * (1 - rightDown * 0.6));
        lanternGroup.visible = false;
        carrierLantern.visible = true;

        legs.forEach((l) => {
          const down = l.s < 0 ? leftDown : rightDown;
          const hip = V(l.s * 0.21, 1.56, -0.42);
          const pegKnee = V(l.s * 0.49, 1.3, 0.3);
          const pegFoot = V(l.s * 0.45, 0.72, 0.36);
          const gndKnee = V(l.s * 0.50, 0.96, -0.05);
          const gndFoot = V(l.s * 0.52, 0.22 - bodyOff.y, -0.14);
          const knee = pegKnee.lerp(gndKnee, down);
          const foot = pegFoot.lerp(gndFoot, down);
          l.thigh(hip, knee);
          l.shin(knee, foot);
          l.knee.position.copy(knee);
          l.boot.position.copy(foot);
          l.boot.rotation.set(0.15 * (1 - down), 0, 0);
        });

        // Both hands firmly steady the turning handlebars during braking & final stop!
        arms.forEach((a) => {
          const grip = gripPos(a.s, steerAngle).sub(bodyOff);
          const el = V(a.s * 0.62, 2.04 - bodyOff.y * 0.4, 0.08);
          poseArm(a, grip, el, 1.85, true);
        });
        headPitch = 0.08 * sstep(0.6, 1.0, k);
      } else if (mode === "kickstand") {
        // Kill switch -> look down -> sweep heel back to kick tang -> plant foot & steady bike lean!
        const liftKick = sstep(0.12, 0.34, k) * (1 - sstep(0.68, 0.86, k));
        const sweepDown = sstep(0.32, 0.66, k);
        const leanWithBike = sstep(0.68, 1.0, k);
        bodyOff.set(-0.04 - 0.14 * leanWithBike, -0.22 - 0.03 * leanWithBike, 0);
        bodyPivot.position.copy(bodyOff);
        bodyPivot.rotation.set(0, 0, -0.06 * liftKick);
        lanternGroup.visible = false;
        carrierLantern.visible = true;

        legs.forEach((l) => {
          const hip = V(l.s * 0.21, 1.56, -0.42);
          if (l.s < 0) {
            // Left (-X) boot stays behind kickstand shaft to kick gold heel tang forward-and-down cleanly!
            const standBoot = V(-0.56, 0.20 - bodyOff.y, -0.24);
            const tangPos = V(-0.52, 0.28 - bodyOff.y, -0.02).lerp(V(-0.58, 0.20 - bodyOff.y, 0.08), sweepDown);
            const foot = standBoot.clone().lerp(tangPos, liftKick);
            const knee = V(-0.50, 0.94, -0.10).lerp(V(-0.52, 1.02, 0.06), liftKick);
            l.thigh(hip, knee);
            l.shin(knee, foot);
            l.knee.position.copy(knee);
            l.boot.position.copy(foot);
            l.boot.rotation.set(-0.14 * liftKick, 0, 0);
          } else {
            const foot = V(0.50, 0.20 - bodyOff.y, -0.18);
            const knee = V(0.50, 0.96, -0.08);
            l.thigh(hip, knee);
            l.shin(knee, foot);
            l.knee.position.copy(knee);
            l.boot.position.copy(foot);
            l.boot.rotation.set(0, 0, 0);
          }
        });

        // Both hands hold handlebar grips; -X hand briefly hits kill switch at start!
        arms.forEach((a) => {
          const grip = gripPos(a.s, steerAngle).sub(bodyOff);
          const el = V(a.s * 0.62, 2.02, 0.08);
          poseArm(a, grip, el, 1.85, true);
        });
        // Look down toward kickstand during deployment, then up toward saddle/side
        headPitch = 0.28 * sstep(0.08, 0.35, k) * (1 - sstep(0.76, 1.0, k));
        lookYawOverride = -0.35 * sstep(0.1, 0.38, k) * (1 - sstep(0.78, 1.0, k));
      } else if (mode === "dismount") {
        // Real step-off: shift onto planted -X boot -> swing +X leg high OVER saddle -> plant beside Bullet!
        const shift = sstep(0.0, 0.28, k);
        const swingK = Math.max(0, Math.min(1, (k - 0.26) / 0.48));
        const settle = sstep(0.72, 1.0, k);
        const riseArch = Math.sin(swingK * PI) * 0.08;

        // bodyOff moves smoothly from saddle edge -> clear standing spot (-1.24, -0.62, -0.58)
        bodyOff
          .set(-0.18, -0.25, 0)
          .lerp(V(-0.68, -0.36 + riseArch, -0.12), shift)
          .lerp(V(-1.24, -0.62, -0.58), settle);
        bodyPivot.position.copy(bodyOff);
        // Lean slightly forward over tank during leg swing so coat skirt opens cleanly behind hip!
        bodyPivot.rotation.set(0.22 * Math.sin(swingK * PI), -0.35 * settle, 0);
        lanternGroup.visible = false;
        carrierLantern.visible = true;

        legs.forEach((l) => {
          const hip = V(l.s * 0.21, 1.56, -0.40);
          if (l.s < 0) {
            // Planted anchor boot STAYS LOCKED on the exact cobblestone spot (-0.58, 0.20, -0.24 -> -1.04, 0.20, -0.58)!
            const anchorWorld = V(-0.58, 0.20, -0.24).lerp(V(-1.04, 0.20, -0.58), settle);
            const foot = anchorWorld.sub(bodyOff);
            const knee = foot.clone().lerp(hip, 0.52).add(V(0, 0.04, 0.14));
            l.thigh(hip, knee);
            l.shin(knee, foot);
            l.knee.position.copy(knee);
            l.boot.position.copy(foot);
            l.boot.rotation.set(0, 0, 0);
          } else {
            // Far (+X) boot sweeps smoothly along swingOverCurve HIGH over pillion seat!
            const rawFoot = swingOverCurve.getPoint(swingK);
            if (swingK > 0.99) rawFoot.lerp(V(-1.42, 0.20, -0.58), settle);
            const foot = rawFoot.sub(bodyOff);
            const knee = foot.clone().lerp(hip, 0.52).add(V(0.1 * Math.sin(swingK * PI), 0.16 * Math.sin(swingK * PI), 0.18));
            l.thigh(hip, knee);
            l.shin(knee, foot);
            l.knee.position.copy(knee);
            l.boot.position.copy(foot);
            l.boot.rotation.set(-0.25 * Math.sin(swingK * PI), 0, 0);
          }
        });

        // Right (-X) hand steadies handlebar grip through dismount; far (+X) hand releases & clears seat!
        arms.forEach((a) => {
          if (a.s < 0) {
            const grip = gripPos(-1, steerAngle).sub(bodyOff);
            const restSide = V(-0.56, 1.72, -0.18);
            const wr = grip.lerp(restSide, sstep(0.75, 1.0, k));
            const el = V(-0.58, 2.04, -0.04).lerp(V(-0.60, 2.06, -0.22), sstep(0.75, 1.0, k));
            poseArm(a, wr, el, 1.6 - 0.8 * sstep(0.75, 1.0, k), sstep(0.75, 1.0, k) < 0.3);
          } else {
            const grip = gripPos(1, steerAngle).sub(bodyOff);
            const balanceOut = V(0.72, 1.88, -0.22);
            const release = sstep(0.05, 0.3, k);
            const wr = grip.lerp(balanceOut, release).lerp(V(0.56, 1.68, -0.16), settle);
            const el = V(0.62, 2.06, 0.04).lerp(V(0.66, 2.08, -0.22), release);
            poseArm(a, wr, el, 1.8 * (1 - release) + 0.55 * release, false);
          }
        });
        headPitch = 0.14 * (1 - settle);
      } else if (mode === "pickup") {
        // Standing beside rear carrier: reach across, unhook brass lantern from Bullet, lift & turn to house!
        bodyOff.set(0, -0.62, 0);
        bodyPivot.position.copy(bodyOff);
        bodyPivot.rotation.set(0, 0, 0);

        const reach = sstep(0.0, 0.42, k);
        const lift = sstep(0.42, 0.78, k);
        const grabbed = k >= 0.42;
        carrierLantern.visible = !grabbed;
        lanternGroup.visible = grabbed;

        // Standing firmly planted on cobblestones
        legs.forEach((l) => {
          const hip = V(l.s * 0.21, 1.56, -0.35);
          const knee = V(l.s * 0.21, 1.15, -0.28);
          const foot = V(l.s * 0.21, 0.78, -0.28);
          l.thigh(hip, knee);
          l.shin(knee, foot);
          l.knee.position.copy(knee);
          l.boot.position.copy(foot);
          l.boot.rotation.set(0, 0, 0);
        });

        arms.forEach((a) => {
          if (a.s < 0) {
            // Right (-X) hand reaches straight forward to the exact carrier lantern hook height!
            const startWr = V(-0.66, 1.84, -0.02);
            const hookWr = V(-0.34, 2.04, 0.64);
            const carryWr = V(-0.78, 2.02, 0.44);
            const wr = grabbed ? hookWr.lerp(carryWr, lift) : startWr.lerp(hookWr, reach);
            const el = grabbed
              ? V(-0.56, 2.12, 0.18).lerp(V(-0.68, 2.08, 0.04), lift)
              : V(-0.60, 2.06, -0.04).lerp(V(-0.56, 2.12, 0.18), reach);
            poseArm(a, wr, el, 1.55, grabbed);
            // Keep brass lantern hanging vertically straight DOWN under gravity!
            lanternGroup.quaternion.copy(a.g.quaternion).invert();
          } else {
            poseArm(a, V(0.58, 1.68, -0.1), V(0.56, 2.04, -0.16), 0.55, false);
          }
        });
        headPitch = 0.08 * (1 - lift);
        torsoYaw = 0;
      } else {
        // Walking / Standing Hero at Santa's House!
        const walkAmp = speed > 0.2 ? 1 : 0;
        const swing = Math.sin(t * 7.5) * walkAmp;
        const bob = Math.abs(Math.sin(t * 7.5)) * 0.06 * walkAmp;
        bodyPivot.position.set(0, -0.62 + bob, 0);
        bodyPivot.rotation.set(0, 0, 0);
        carrierLantern.visible = false;
        lanternGroup.visible = true;

        legs.forEach((l) => {
          const dir = l.s > 0 ? 1 : -1;
          const step = swing * dir;
          const hip = V(l.s * 0.21, 1.56, -0.35);
          const knee = V(l.s * 0.21, 1.15 + Math.max(0, step) * 0.08, -0.28 + step * 0.26);
          const foot = V(l.s * 0.21, 0.78 + Math.max(0, step) * 0.12, -0.28 + step * 0.42);
          l.thigh(hip, knee);
          l.shin(knee, foot);
          l.knee.position.copy(knee);
          l.boot.position.copy(foot);
          l.boot.rotation.set(-step * 0.25, 0, 0);
        });

        const waveActive = walkAmp === 0 || waveImpulse > 0 ? 1 : 0;
        arms.forEach((a) => {
          if (a.s < 0) {
            // Held clearly outside Santa's fur coat hem with gravity-vertical sway!
            const el = V(-0.68, 2.08, 0.04 - swing * 0.08);
            const wr = V(-0.78, 2.02, 0.46 - swing * 0.1);
            poseArm(a, wr, el, 1.6, true);
            lanternGroup.quaternion.copy(a.g.quaternion).invert();
            lanternGroup.rotateX(swing * 0.12);
          } else {
            const el = waveActive ? V(0.76, 2.65, -0.05) : V(0.58, 2.02, -0.15 + swing * 0.15);
            const wr = waveActive
              ? V(0.95 + Math.sin(t * 7.5) * 0.16, 3.22, 0.05)
              : V(0.62, 1.66, -0.02 + swing * 0.28);
            poseArm(a, wr, el, waveActive ? 0.15 : 0.6, false);
          }
        });
      }

      // 2. Head Look & Facial Expressions (smile / laugh / wink / cheer / auto)
      let yaw = lookYawOverride !== null ? lookYawOverride : Math.sin(t * 0.7) * 0.12;
      if (lookYawOverride === null && lookTargetWorld) {
        santa.updateWorldMatrix(true, false);
        const localQ = santa.worldToLocal(lookTargetWorld.clone());
        yaw = Math.max(-1.05, Math.min(1.05, Math.atan2(localQ.x, localQ.z + 0.12)));
      }
      head.rotation.y += (yaw - head.rotation.y) * Math.min(1, dt * 4.5);
      head.rotation.x += (headPitch - head.rotation.x) * Math.min(1, dt * 4.5);
      void torsoYaw;

      const joyPulse = arrived && (t % 8.5) < 1.8;
      const activeExpr =
        forcedExpression !== "auto"
          ? forcedExpression
          : waveImpulse > 0 || carol || joyPulse
          ? "laugh"
          : "smile";

      const isLaugh = activeExpr === "laugh";
      const isWink = activeExpr === "wink";
      const isCheer = activeExpr === "cheer";
      const blink = t % 3.6 < 0.12;

      head.rotation.z = isLaugh ? Math.sin(t * 8) * 0.055 : isWink ? 0.08 : Math.sin(t * 1.5) * 0.02;

      // Mouth shape
      if (isCheer) {
        mouth.scale.set(0.62, 1.15, 1);
      } else if (isLaugh) {
        const pulse = 0.5 + 0.5 * Math.abs(Math.sin(t * 8));
        mouth.scale.set(1.18, 0.8 + pulse * 0.55, 1);
      } else if (isWink) {
        mouth.scale.set(1.08, 0.72, 1);
      } else {
        mouth.scale.set(1.02, 0.65, 1);
      }

      // Cheeks, brows & mustache lift
      const smileVal = isLaugh || isCheer ? 1 : 0.6;
      cheeks.forEach((c) => (c.position.y = -0.072 + smileVal * 0.024));
      stache.position.y = smileVal * 0.012;
      brows.position.y = isCheer ? 0.042 : isLaugh ? 0.026 : 0.008;

      // Eyes, blinking & happy crescent squints
      eyes.forEach((e, idx) => {
        const winkThis = isWink && idx === 1;
        const squintHappy = isLaugh || winkThis;
        happyCrescents[idx].visible = squintHappy;
        e.visible = !squintHappy;
        lids[idx].visible = !squintHappy;
        if (!squintHappy) {
          e.scale.y = blink ? 0.1 : isCheer ? 1.12 : 1.0;
          lids[idx].rotation.x = blink ? 1.4 : isCheer ? 0.05 : 0.25;
        }
      });

      // Hat pom-pom gentle bounce
      pom.position.x = 0.23 + Math.sin(t * 7.5) * 0.045 * Math.min(1, 0.25 + speed / 8);
    }

    return {
      bike,
      bikeBody,
      steerPivot,
      wheels,
      kickstandPivot,
      tailLightMat,
      tailHalo,
      carrierLantern,
      headlightSpot,
      lensGlow,
      headHalo,
      santa,
      head,
      setExpression,
      triggerWave,
      updatePose,
    };
  }

  global.createSantaAndBullet3D = createSantaAndBullet3D;
})(window);
