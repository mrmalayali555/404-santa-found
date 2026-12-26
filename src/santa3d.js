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
    makeWheel(1.2);
    makeWheel(-1.15);

    [-0.19, 0.19].forEach((x) => {
      limb(V(x, 0.65, 1.2), V(x, 1.85, 0.82), 0.055, chrome, bikeBody);
      limb(V(x, 0.65, -1.15), V(x, 1.35, -0.8), 0.07, chrome, bikeBody);
      for (let i = 0; i < 6; i++) O(0.1, 0.022, black, x, 0.82 + i * 0.09, -1.11 + i * 0.06, bikeBody).rotation.x = PI / 2 - 0.6;
      limb(V(x, 1.5, 0.8), V(x, 0.6, 0.45), 0.05, black, bikeBody);
      limb(V(x, 0.6, 0.45), V(x, 0.65, -1.15), 0.05, black, bikeBody);
      limb(V(x, 0.6, 0.45), V(x, 1.3, -0.7), 0.045, black, bikeBody);
      limb(V(x * 2.4, 0.6, 0.35), V(x * 1.2, 0.6, 0.35), 0.05, chrome, bikeBody);
    });

    // Side kickstand (drops down when parked!)
    const kickstand = limb(V(-0.24, 0.52, -0.15), V(-0.42, 0.05, -0.25), 0.032, chrome, bikeBody);
    kickstand.visible = false;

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

    // Handlebars, mirrors, tiger-eye pilot lamps, headlight, license plate
    [-1, 1].forEach((s) => {
      limb(V(0, 1.9, 0.8), V(s * 0.38, 2.02, 0.72), 0.035, chrome, bikeBody);
      limb(V(s * 0.38, 2.02, 0.72), V(s * 0.62, 1.98, 0.5), 0.035, chrome, bikeBody);
      limb(V(s * 0.55, 1.99, 0.55), V(s * 0.68, 1.97, 0.45), 0.055, black, bikeBody);
      limb(V(s * 0.45, 2.01, 0.65), V(s * 0.66, 2.35, 0.7), 0.016, chrome, bikeBody);
      S(0.11, chrome, s * 0.66, 2.37, 0.71, bikeBody).scale.z = 0.4;
      // Sleek recessed tiger-eye pilot lamps beside headlight nacelle (authentic Royal Enfield!)
      S(0.048, M(0xffb440, 0.25, 0.1, 0.9), s * 0.145, 1.72, 1.12, bikeBody);
    });
    S(0.26, chrome, 0, 1.68, 1.0, bikeBody);
    O(0.22, 0.032, chrome, 0, 1.68, 1.22, bikeBody);
    const lensGlow = S(0.195, M(0xffe8b0, 0.12, 0.1, 0.75), 0, 1.68, 1.15, bikeBody);
    lensGlow.scale.z = 0.45;
    const headHalo = glow(0xffedb0, 1.35, 0, 1.68, 1.38, bikeBody, 0.42);
    S(0.09, M(0xff2222, 0.4, 0, 1.5), 0, 1.25, -1.8, bikeBody);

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
    glow(0xff2a20, 0.8, 0, 1.25, -1.9, bikeBody, 0.8);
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

    // Rich brushed crimson velvet coat fabric texture with subtle gold brocade trim!
    const velvetTex = tex(256, 256, (g, W, H) => {
      const grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#9e0f1c");
      grad.addColorStop(0.55, "#830b16");
      grad.addColorStop(1, "#5e060e");
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
      // Fine plush cloth nap texture
      for (let i = 0; i < 4200; i++) {
        g.fillStyle = Math.random() < 0.45 ? "#ffffff08" : "#00000018";
        g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }
      // Subtle stitched gold seam lines instead of cartoon bright yellow stars
      g.strokeStyle = "rgba(218, 175, 72, 0.28)";
      g.lineWidth = 1.4;
      g.setLineDash([5, 5]);
      [42, 214].forEach((x) => {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, H);
        g.stroke();
      });
    });
    const suit = new T.MeshStandardMaterial({ map: velvetTex, roughness: 0.86, metalness: 0.03 });

    const hairM = new T.MeshStandardMaterial({ color: 0xeae5db, roughness: 0.9, emissive: 0x050608 });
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
    // Stitched dark leather belt + crisp rectangular ornate gold buckle & prong
    O(0.46, 0.072, black, 0, 1.84, -0.33, torsoGroup).rotation.x = PI / 2;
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
      // Warm cream-white leather gloves with fingers
      const gloveMat = M(0xf6f3ec, 0.55);
      S(0.11, gloveMat, 0, 0.13, 0, g).scale.set(1, 1.15, 0.65);
      const fg = group(0, 0.18, 0, g);
      [-0.066, -0.022, 0.022, 0.066].forEach((x) => limb(V(x, 0, 0), V(x * 1.35, 0.13, 0), 0.024, gloveMat, fg));
      limb(V(-s * 0.07, 0.1, 0), V(-s * 0.17, 0.19, 0.02), 0.028, gloveMat, g);
      return { s, up, lo, joint, g, fg };
    });

    // Ornate Brass Lantern carried in Santa's right hand (s = -1) once he dismounts!
    const lanternGroup = group(0, 0.22, 0.05, arms[0].g);
    lanternGroup.visible = false;
    O(0.08, 0.015, gold, 0, 0.04, 0, lanternGroup);
    C(0.03, 0.14, 0.11, gold, 0, -0.06, 0, lanternGroup, 6);
    C(0.12, 0.1, 0.26, warm, 0, -0.24, 0, lanternGroup, 6);
    C(0.13, 0.14, 0.06, gold, 0, -0.39, 0, lanternGroup, 6);
    glow(0xffcf6b, 1.5, 0, -0.24, 0, lanternGroup, 0.55);
    const lanternLight = new T.PointLight(0xffb85c, 0.95, 10, 2);
    lanternLight.position.set(0, -0.24, 0);
    lanternGroup.add(lanternLight);

    // Expressive Sculpted Head + Rich Beard + Eyes + Eyelids + Smile Mouth + Glasses + Hat
    const head = group(0, 3.02, -0.12, torsoGroup);
    {
      const g = new T.SphereGeometry(0.295, 64, 48), a = g.attributes.position, col = [];
      const base = new T.Color(0xe6a686), rosy = new T.Color(0xd15a56), c = new T.Color();
      for (let i = 0; i < a.count; i++) {
        const x = a.getX(i), y = a.getY(i) * 1.07;
        let z = a.getZ(i);
        const near = (cx, cy, r) => (z > 0 ? Math.exp(-((Math.abs(x) - cx) ** 2 + (y - cy) ** 2) / (r * r)) : 0);
        const ch = near(0.14, -0.055, 0.075);
        z += ch * 0.026 - near(0.1, 0.04, 0.05) * 0.032 + near(0.09, 0.11, 0.06) * 0.02;
        a.setXYZ(i, x, y, z);
        c.copy(base).lerp(rosy, ch * 0.85);
        col.push(c.r, c.g, c.b);
      }
      g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      g.computeVertexNormals();
      mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.64 }), 0, 0, 0, head);
    }

    const lens = new T.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.6, depthWrite: false });
    const eyes = [], lids = [], happyCrescents = [];
    [-1, 1].forEach((q) => {
      const x = q * 0.1;
      const e = group(x, 0.042, 0.22, head);
      eyes.push(e);
      S(0.044, white, 0, 0, 0, e);
      S(0.021, M(0x2d6eb5, 0.15), 0, 0, 0.037, e);
      S(0.01, black, 0, 0, 0.054, e);
      S(0.005, M(0xffffff, 0.1, 0, 1), 0.008, 0.009, 0.062, e);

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

    function updatePose({ mode, phase, speed, t, dt, carol, arrived, lookTargetWorld }) {
      if (waveImpulse > 0) waveImpulse = Math.max(0, waveImpulse - dt);
      const cheer = carol || arrived || waveImpulse > 0 ? 1 : 0;

      // 1. Leg & Body Placement
      if (mode === "ride") {
        bodyPivot.position.set(0, 0, 0);
        bodyPivot.rotation.set(0, 0, 0);
        lanternGroup.visible = false;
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
        // Arms: right hand grips throttle, left hand waves during carols/arrival/wave!
        const w = Math.max(cheer, waveImpulse > 0 ? 1 : 0);
        arms.forEach((a) => {
          const k = a.s > 0 ? w : 0;
          const sh = V(a.s * 0.4, 2.45, -0.22);
          const el = V(a.s * 0.62, 2.05, 0.08).lerp(V(a.s * 0.9, 2.76, -0.1), k);
          const wr = V(a.s * 0.61, 2.0, 0.38).lerp(V(a.s * 1.04 + Math.sin(t * 10) * 0.2, 3.28, 0.06), k);
          a.up(sh, el);
          a.lo(el, wr);
          a.joint.position.copy(el);
          a.g.position.copy(wr);
          a.g.quaternion.setFromUnitVectors(Y, V(0, -0.1, 1).lerp(wr.clone().sub(el), k).normalize());
          a.fg.rotation.x = 1.9 * (1 - k);
        });
      } else if (mode === "dismount") {
        // Swing off saddle down onto snow beside the parked Bullet!
        const k = Math.min(1, Math.max(0, phase));
        const standShift = Math.sin(k * PI * 0.5);
        bodyPivot.position.set(0, -0.62 * standShift, 0);
        lanternGroup.visible = k > 0.55;

        legs.forEach((l) => {
          const hip = V(l.s * 0.22, 1.56, -0.35);
          const seatedKnee = V(l.s * 0.45, 1.3, 0.3);
          const seatedFoot = V(l.s * 0.43, 0.72, 0.36);
          const swingArc = l.s > 0 ? Math.sin(k * PI) * 0.45 : 0;
          const standKnee = V(l.s * 0.22, 1.15, -0.28 + swingArc);
          const standFoot = V(l.s * 0.22, 0.78, -0.28);

          const knee = seatedKnee.clone().lerp(standKnee, standShift);
          const foot = seatedFoot.clone().lerp(standFoot, standShift);
          l.thigh(hip, knee);
          l.shin(knee, foot);
          l.knee.position.copy(knee);
          l.boot.position.copy(foot);
          l.boot.rotation.set(0, 0, 0);
        });

        // Raise right lantern arm & left wave arm smoothly
        arms.forEach((a) => {
          const sh = V(a.s * 0.4, 2.45, -0.22);
          const el = a.s < 0 ? V(-0.62, 2.15, 0.15) : V(0.78, 2.55, 0.05);
          const wr =
            a.s < 0
              ? V(-0.66, 2.02, 0.48)
              : V(0.95 + Math.sin(t * 8) * 0.18, 3.15, 0.08);
          a.up(sh, el);
          a.lo(el, wr);
          a.joint.position.copy(el);
          a.g.position.copy(wr);
          a.g.quaternion.setFromUnitVectors(Y, wr.clone().sub(el).normalize());
          a.fg.rotation.x = a.s < 0 ? 1.5 : 0.15;
        });
      } else {
        // Walking / Standing Hero at Santa's House!
        const walkAmp = speed > 0.2 ? 1 : 0;
        const swing = Math.sin(t * 7.5) * walkAmp;
        const bob = Math.abs(Math.sin(t * 7.5)) * 0.06 * walkAmp;
        bodyPivot.position.set(0, -0.62 + bob, 0);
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
          const sh = V(a.s * 0.4, 2.45, -0.22);
          if (a.s < 0) {
            // Holds glowing brass lantern gently forward
            const el = V(-0.56, 2.08, 0.04 - swing * 0.08);
            const wr = V(-0.62, 1.98, 0.46 - swing * 0.1);
            a.up(sh, el);
            a.lo(el, wr);
            a.joint.position.copy(el);
            a.g.position.copy(wr);
            a.g.quaternion.setFromUnitVectors(Y, V(0, 0.2, 1).normalize());
            a.fg.rotation.x = 1.6;
          } else {
            // Waves cheerfully at porch/home or swings arm while walking
            const el = waveActive ? V(0.76, 2.65, -0.05) : V(0.58, 2.02, -0.15 + swing * 0.15);
            const wr = waveActive
              ? V(0.95 + Math.sin(t * 7.5) * 0.16, 3.22, 0.05)
              : V(0.62, 1.66, -0.02 + swing * 0.28);
            a.up(sh, el);
            a.lo(el, wr);
            a.joint.position.copy(el);
            a.g.position.copy(wr);
            a.g.quaternion.setFromUnitVectors(Y, wr.clone().sub(el).normalize());
            a.fg.rotation.x = waveActive ? 0.15 : 0.6;
          }
        });
      }

      // 2. Head Look & Facial Expressions (smile / laugh / wink / cheer / auto)
      let yaw = Math.sin(t * 0.7) * 0.12;
      if (lookTargetWorld) {
        santa.updateWorldMatrix(true, false);
        const localQ = santa.worldToLocal(lookTargetWorld.clone());
        yaw = Math.max(-1.05, Math.min(1.05, Math.atan2(localQ.x, localQ.z + 0.12)));
      }
      head.rotation.y += (yaw - head.rotation.y) * Math.min(1, dt * 4);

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
      wheels,
      kickstand,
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
