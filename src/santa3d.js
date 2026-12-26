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

    // Volumetric GLSL Headlight Beam Cone (turns physically with handlebars & fades on engine shutoff!)
    const headBeamGeo = new T.ConeGeometry(3.2, 14.5, 28, 1, true);
    headBeamGeo.translate(0, -7.25, 0);
    headBeamGeo.rotateX(-PI / 2);
    const headBeamMat = new T.ShaderMaterial({
      uniforms: { uIntensity: { value: 1.0 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      vertexShader:
        "varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
      fragmentShader:
        "uniform float uIntensity; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float distFade=pow(clamp(vUv.y,0.0,1.0), 1.6); float edge=pow(abs(dot(vN,vV)), 1.55); float a=distFade*edge*0.18*uIntensity; gl_FragColor=vec4(1.0,0.92,0.72,a); }",
    });
    const headBeam = new T.Mesh(headBeamGeo, headBeamMat);
    headBeam.position.set(0, 1.68, 0.42);
    headBeam.rotation.x = 0.085;
    steerPivot.add(headBeam);

    // Soft red rear brake-light reflection pool on wet road/snow directly behind Bullet!
    const tailPoolTex = tex(64, 64, (g) => {
      const rg = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      rg.addColorStop(0, "rgba(255,48,38,0.68)");
      rg.addColorStop(0.5, "rgba(255,30,22,0.22)");
      rg.addColorStop(1, "rgba(255,20,16,0)");
      g.fillStyle = rg;
      g.fillRect(0, 0, 64, 64);
    });
    const tailPoolMat = new T.MeshBasicMaterial({
      map: tailPoolTex,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      blending: T.AdditiveBlending,
    });
    const tailPool = new T.Mesh(new T.PlaneGeometry(2.6, 3.8), tailPoolMat);
    tailPool.rotation.x = -PI / 2;
    tailPool.position.set(0, 0.08, -2.6);
    bikeBody.add(tailPool);

    // Exhaust vapor nozzle anchor at chrome silencer tip
    const exhaustTip = new T.Object3D();
    exhaustTip.position.set(0.33, 0.55, -1.78);
    bikeBody.add(exhaustTip);

    bike.scale.setScalar(1.15);

    /* ================= 2. UPGRADED EXPRESSIVE 3D SANTA ================= */
    const santa = group();
    santa.scale.setScalar(1.15);

    // Rich plush royal crimson velvet fabric (clean seamless nap, zero dashed UV seams on hat/arms!)
    const velvetTex = tex(512, 512, (g, W, H) => {
      const grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#9e111f");
      grad.addColorStop(0.55, "#830b17");
      grad.addColorStop(1, "#5c060f");
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 6500; i++) {
        g.fillStyle = Math.random() < 0.45 ? "rgba(255,215,210,0.025)" : "rgba(0,0,0,0.045)";
        g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }
      // Ultra-subtle velvet directional sheen waves (NO dashed lines!)
      for (let y = 0; y < H; y += 3) {
        g.fillStyle = `rgba(255, 195, 190, ${0.012 + 0.008 * Math.sin(y * 0.045)})`;
        g.fillRect(0, y, W, 2);
      }
    });
    const velvetBump = tex(256, 256, (g, W, H) => {
      g.fillStyle = "#808080";
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 4200; i++) {
        const v = 114 + Math.floor(Math.random() * 28);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }
    });
    const suit = new T.MeshStandardMaterial({
      map: velvetTex,
      bumpMap: velvetBump,
      bumpScale: 0.006,
      roughness: 0.78,
      metalness: 0.04,
    });

    // Soft ivory shearling fur texture (replaces spiky white triangle chips!)
    const furTex = tex(256, 256, (g, W, H) => {
      g.fillStyle = "#ece5d8";
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 4200; i++) {
        const v = 205 + Math.floor(Math.random() * 44);
        const warmT = Math.floor(Math.random() * 14);
        g.fillStyle = `rgba(${v},${v - Math.floor(warmT * 0.4)},${v - warmT},0.45)`;
        g.beginPath();
        g.arc(Math.random() * W, Math.random() * H, 1.5 + Math.random() * 3.5, 0, PI * 2);
        g.fill();
      }
    });
    const furBump = tex(256, 256, (g, W, H) => {
      g.fillStyle = "#707070";
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 3600; i++) {
        const v = 60 + Math.floor(Math.random() * 175);
        g.fillStyle = `rgba(${v},${v},${v},0.48)`;
        g.beginPath();
        g.arc(Math.random() * W, Math.random() * H, 1.8 + Math.random() * 4, 0, PI * 2);
        g.fill();
      }
    });
    const hairM = new T.MeshStandardMaterial({
      color: 0xefe9de,
      map: furTex,
      bumpMap: furBump,
      bumpScale: 0.032,
      roughness: 0.86,
      metalness: 0.02,
      emissive: 0x050507,
    });
    // Soft plush shearling cluster tuft (rounded overlapping wool curls, NEVER spiky pyramid chips!)
    const tuftG = new T.SphereGeometry(0.028, 7, 6);
    tuftG.scale(1.15, 0.78, 1.0);
    function fluff(p, c, r, n) {
      const count = Math.min(n, 220);
      const im = new T.InstancedMesh(tuftG, hairM, count);
      const D = new T.Object3D();
      const furTints = [0xffffff, 0xf6efe3, 0xe8e1d4, 0xded9cf].map((hx) => new T.Color(hx));
      for (let i = 0; i < count; i++) {
        const d = jit(1).normalize();
        D.position.copy(c).addScaledVector(d, r + rnd(-0.012, 0.012));
        D.quaternion.setFromUnitVectors(V(0, 1, 0), d);
        const sc = rnd(0.85, 1.38);
        D.scale.set(sc, sc * 0.9, sc);
        D.updateMatrix();
        im.setMatrixAt(i, D.matrix);
        im.setColorAt(i, furTints[i % furTints.length]);
      }
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      p.add(im);
    }
    const jit = (k) => V(rnd(-k, k), rnd(-k, k), rnd(-k, k));
    // Soft collar/hem fur ring builder (replaces sharp instanced cone rings!)
    function furBand(p, n, fn) {
      const count = Math.min(n, 280);
      const im = new T.InstancedMesh(tuftG, hairM, count);
      const D = new T.Object3D();
      const furTints = [0xffffff, 0xf5eee2, 0xe6dfd2, 0xd8d3ca].map((hx) => new T.Color(hx));
      for (let i = 0; i < count; i++) {
        const [q, d, l] = fn(i);
        D.position.copy(q);
        D.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
        const sc = Math.max(0.75, Math.min(1.75, l * 22));
        D.scale.set(sc, sc * 0.85, sc);
        D.updateMatrix();
        im.setMatrixAt(i, D.matrix);
        im.setColorAt(i, furTints[i % furTints.length]);
      }
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      p.add(im);
    }
    const strands = furBand;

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

    // Handcrafted full-grain dark-espresso leather boot textures & materials (NO blue plastic egg blobs!)
    const bootLeatherTex = tex(256, 256, (g, W, H) => {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, "#241610");
      gr.addColorStop(0.55, "#311e16");
      gr.addColorStop(1, "#1e120d");
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
      // Warm burnished toe/instep oil sheen patina
      const pat = g.createRadialGradient(W * 0.5, H * 0.58, 8, W * 0.5, H * 0.58, 92);
      pat.addColorStop(0, "rgba(92, 56, 36, 0.34)");
      pat.addColorStop(1, "rgba(38, 22, 16, 0)");
      g.fillStyle = pat;
      g.fillRect(0, 0, W, H);
      // Fine leather pebble grain & subtle flex creases
      for (let i = 0; i < 4200; i++) {
        g.fillStyle = i % 2 ? "rgba(255,215,180,0.032)" : "rgba(0,0,0,0.12)";
        g.fillRect(Math.random() * W, Math.random() * H, 2, 1.5);
      }
      g.strokeStyle = "rgba(18, 9, 6, 0.32)";
      g.lineWidth = 1.6;
      [96, 118, 142].forEach((cy) => {
        g.beginPath();
        g.moveTo(28, cy);
        g.quadraticCurveTo(W * 0.5, cy + 8, W - 28, cy);
        g.stroke();
      });
    });
    const bootLeatherBump = tex(256, 256, (g, W, H) => {
      g.fillStyle = "#808080";
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 4800; i++) {
        const v = 96 + Math.floor(Math.random() * 68);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }
      g.strokeStyle = "#3a3a3a";
      g.lineWidth = 2.5;
      [96, 118, 142].forEach((cy) => {
        g.beginPath();
        g.moveTo(24, cy);
        g.quadraticCurveTo(W * 0.5, cy + 8, W - 24, cy);
        g.stroke();
      });
    });
    const bootLeatherMat = new T.MeshStandardMaterial({
      map: bootLeatherTex,
      bumpMap: bootLeatherBump,
      bumpScale: 0.016,
      roughness: 0.56,
      metalness: 0.06,
      envMap: world.envMap,
      envMapIntensity: 0.25,
    });
    const bootSoleMat = new T.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.92, metalness: 0.02 });
    const bootWeltMat = new T.MeshStandardMaterial({ color: 0x6b4228, roughness: 0.72, metalness: 0.04 });
    const bootBrassMat = new T.MeshStandardMaterial({
      color: 0xcfa048,
      roughness: 0.30,
      metalness: 0.84,
      envMap: world.envMap,
      envMapIntensity: 0.85,
    });
    const bootShadowTex = tex(64, 64, (g) => {
      const sg = g.createRadialGradient(32, 32, 4, 32, 32, 30);
      sg.addColorStop(0, "rgba(0,0,0,0.48)");
      sg.addColorStop(0.65, "rgba(0,0,0,0.20)");
      sg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = sg;
      g.fillRect(0, 0, 64, 64);
    });
    const bootShadowMat = new T.MeshBasicMaterial({
      map: bootShadowTex,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });

    // Sculpted anatomical winter/riding boot upper geometry (structured toe box, instep slope, flat sole bed!)
    function makeBootUpperGeo() {
      const g = new T.BoxGeometry(0.245, 0.165, 0.375, 12, 8, 18);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i); // [-0.0825 .. +0.0825]
        let z = pos.getZ(i); // [-0.1875 .. +0.1875]
        const nz = z / 0.1875; // -1 heel .. +1 toe
        const ny = (y + 0.0825) / 0.165; // 0 bottom .. 1 top

        // Rounded toe box & snug contoured heel width
        const tipTaper = nz > 0.35 ? Math.sqrt(Math.max(0.08, 1 - ((nz - 0.35) / 0.68) ** 2)) : 1;
        const heelTaper = nz < -0.45 ? Math.sqrt(Math.max(0.18, 1 - ((-0.45 - nz) / 0.60) ** 2)) : 1;
        const archPinch = Math.exp(-((nz + 0.08) ** 2) / 0.12) * 0.12;
        x *= tipTaper * heelTaper * (1 - archPinch);
        // Round vertical cross-section across upper crown while keeping sole bed flat!
        if (ny > 0.25) {
          const round = Math.sqrt(Math.max(0.18, 1 - ((ny - 0.25) / 0.85) ** 2));
          x *= 0.86 + 0.14 * round;
        }
        // Taper toe height smoothly forward (low structured toe box, high instep toward ankle!)
        const toeDrop = nz > 0.15 ? ((nz - 0.15) / 0.85) ** 1.35 * 0.068 : 0;
        const instepLift = nz < 0.1 ? Math.max(0, Math.min(1, (-nz + 0.05) / 0.65)) * 0.048 : 0;
        const topY = -0.098 + ny * (0.165 - toeDrop + instepLift);
        // Slight realistic toe spring lift at very front tip
        const toeSpring = nz > 0.62 ? ((nz - 0.62) / 0.38) ** 2 * 0.018 : 0;
        pos.setXYZ(i, x, topY + toeSpring, z + 0.065);
      }
      g.computeVertexNormals();
      return g;
    }
    const bootUpperGeo = makeBootUpperGeo();

    const bodyPivot = group(0, 0, 0, santa); // moves up/down cleanly between seated & standing height!
    const legs = [-1, 1].map((s) => {
      const thigh = makeBone(0.2, 0.16, suit, bodyPivot);
      const shin = makeBone(0.155, 0.112, suit, bodyPivot);
      const knee = S(0.16, suit, 0, 0, 0, bodyPivot);
      const boot = group(0, 0, 0, bodyPivot);

      // Plush shearling fur collar cuff nestled cleanly over the leather boot shaft lip
      O(0.148, 0.058, hairM, 0, 0.21, 0, boot).rotation.x = PI / 2;
      fluff(boot, V(0, 0.21, 0), 0.142, 145);

      // Tall sculpted leather boot shaft + realistic leather ankle crease rings (completely encloses trouser cuff!)
      C(0.152, 0.138, 0.24, bootLeatherMat, 0, 0.11, -0.008, boot, 20);
      [0.085, 0.135].forEach((cy) => {
        const cr = O(0.142, 0.013, bootLeatherMat, 0, cy, -0.004, boot);
        cr.rotation.x = PI / 2 - 0.1;
      });
      // Anatomical sculpted boot upper (vamp, structured toe box & heel counter)
      mesh(bootUpperGeo, bootLeatherMat, 0, 0, 0, boot);
      // Stitched tan leather storm welt running around sole perimeter
      const welt = O(0.124, 0.011, bootWeltMat, 0, -0.104, 0.068, boot);
      welt.rotation.x = PI / 2;
      welt.scale.set(0.99, 1.53, 1);

      // Stacked heel block + elevated midfoot arch + thick rugged lugged forefoot sole (bottom flush at y = -0.155!)
      const heel = B(0.195, 0.058, 0.115, bootSoleMat, 0, -0.126, -0.055, boot);
      heel.castShadow = heel.receiveShadow = true;
      B(0.14, 0.026, 0.09, bootSoleMat, 0, -0.115, 0.035, boot); // sleek arched waist
      B(0.218, 0.042, 0.195, bootSoleMat, 0, -0.126, 0.15, boot); // thick forefoot sole
      // Rugged boot tread grip lugs + slight toe kick cap
      [0.085, 0.145, 0.205].forEach((lz) => B(0.21, 0.014, 0.026, bootSoleMat, 0, -0.148, lz, boot));
      const toeCap = B(0.195, 0.028, 0.04, bootSoleMat, 0, -0.118, 0.242, boot);
      toeCap.rotation.x = -0.35;

      // Wrapped leather instep strap + true HOLLOW 4-bar antique brass frame buckle + tongue prong!
      const strap = O(0.140, 0.019, bootWeltMat, 0, 0.048, 0.022, boot);
      strap.rotation.x = PI / 2 - 0.36;
      strap.scale.set(0.98, 1.06, 1);
      const buckleGrp = group(s * 0.128, 0.032, 0.064, boot);
      buckleGrp.rotation.set(-0.22, s * 1.18, 0);
      [
        [0, 0.036, 0, 0.078, 0.014, 0.014],
        [0, -0.036, 0, 0.078, 0.014, 0.014],
        [-0.034, 0, 0, 0.014, 0.084, 0.014],
        [0.034, 0, 0, 0.014, 0.084, 0.014],
        [0, 0, 0.005, 0.052, 0.01, 0.01], // brass prong pin!
      ].forEach(([bx, by, bz, bw, bh, bd]) => B(bw, bh, bd, bootBrassMat, bx, by, bz, buckleGrp));
      // Strap tail tucked neatly past outer buckle
      B(0.056, 0.042, 0.014, bootWeltMat, 0.056, 0, -0.005, buckleGrp);

      // Grounded soft contact shadow under sole (visible when standing, hidden on Bullet!)
      const contactShadow = mesh(new T.PlaneGeometry(0.36, 0.54), bootShadowMat, 0, -0.153, 0.065, boot);
      contactShadow.rotation.x = -PI / 2;
      contactShadow.castShadow = false;
      contactShadow.receiveShadow = false;

      return { s, thigh, shin, knee, boot, contactShadow };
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
    // White fur central placket (tucked behind lush rounded beard!) + tailored gold piping flanking
    const trimGold = M(0xd6ae54, 0.34, 0.65);
    mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 1.32, 0.165), V(0, 1.72, 0.115), V(0, 2.02, 0.11), V(0, 2.24, 0.12)]), 20, 0.048, 8),
      hairM,
      0,
      0,
      0,
      torsoGroup
    );
    [-0.072, 0.072].forEach((gx) => {
      mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3([V(gx, 1.32, 0.15), V(gx, 1.72, 0.105), V(gx, 2.02, 0.105), V(gx, 2.26, 0.12)]), 18, 0.01, 6),
        trimGold,
        0,
        0,
        0,
        torsoGroup
      );
    });
    // Fluffy Fur Collar & Plush Coat Hem (gold piped rim inside coat hem!)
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
    const hemPiping = O(0.548, 0.011, trimGold, 0, 1.345, -0.35, torsoGroup);
    hemPiping.rotation.x = PI / 2;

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

    // Articulated Arms + Supple Suede Leather Gloves + Glowing Brass Magic Lantern (for dismount/walk!)
    const arms = [-1, 1].map((s) => {
      const up = makeBone(0.185, 0.145, suit, torsoGroup);
      const lo = makeBone(0.145, 0.115, suit, torsoGroup);
      const joint = S(0.148, suit, 0, 0, 0, torsoGroup);
      const g = group(0, 0, 0, torsoGroup);
      S(0.20, suit, s * 0.40, 2.41, -0.23, torsoGroup).scale.set(1.06, 0.96, 1.0);
      S(0.14, hairM, 0, 0, 0, g).scale.y = 0.7;
      fluff(g, V(0, 0, 0), 0.12, 220);
      // Warm supple espresso-suede winter gloves (matte-satin, zero shiny plastic glare!)
      const gloveMat = M(0x4e2f20, 0.74, 0.02);
      S(0.112, gloveMat, 0, 0.13, 0, g).scale.set(1.04, 1.15, 0.68);
      const fg = group(0, 0.18, 0, g);
      [-0.064, -0.022, 0.022, 0.064].forEach((x, fi) => {
        const flen = fi === 0 || fi === 3 ? 0.11 : 0.128;
        limb(V(x, 0, 0.004), V(x * 1.16, flen, 0.014), 0.025, gloveMat, fg, 0.022);
      });
      limb(V(-s * 0.072, 0.098, 0.008), V(-s * 0.155, 0.182, 0.024), 0.028, gloveMat, g, 0.023);
      S(0.018, gold, -s * 0.06, 0.08, 0.072, g); // brass cuff snap
      return { s, up, lo, joint, g, fg };
    });

    // Helper to build identical brass lantern (mounted on Bullet rear rack AND unhooked into Santa's glove!)
    function buildBrassLantern(parent) {
      const lg = group(0, 0, 0, parent);
      O(0.08, 0.015, gold, 0, 0.04, 0, lg);
      C(0.03, 0.14, 0.11, gold, 0, -0.06, 0, lg, 6);
      C(0.12, 0.1, 0.26, warm, 0, -0.24, 0, lg, 6);
      C(0.13, 0.14, 0.06, gold, 0, -0.39, 0, lg, 6);
      glow(0xffcf6b, 1.5, 0, -0.24, 0, lg, 0.55);
      return lg;
    }

    // Physical mounting hook + carrier lantern strapped on Bullet's -X rear rack side!
    limb(V(-0.3, 1.48, -1.04), V(-0.44, 1.48, -1.04), 0.018, chrome, bikeBody);
    limb(V(-0.44, 1.48, -1.04), V(-0.44, 1.42, -1.04), 0.014, chrome, bikeBody);
    const carrierLantern = buildBrassLantern(bikeBody);
    carrierLantern.position.set(-0.44, 1.38, -1.04);
    carrierLantern.visible = true;

    // Ornate Brass Lantern carried in Santa's right hand (s = -1) once he unhooks it!
    // Keep its PointLight on arms[0].g (always visible) with 0 intensity until picked up so WebGL never recompiles mid-scene!
    const lanternGroup = buildBrassLantern(arms[0].g);
    lanternGroup.position.set(0, 0.22, 0.05);
    lanternGroup.visible = false;
    const handLanternLight = new T.PointLight(0xffb85c, 0, 10, 2);
    handLanternLight.position.set(0, -0.02, 0.05);
    arms[0].g.add(handLanternLight);

    // Expressive Sculpted Human Head + Natural Warm Skin + Realistic Teeth + Silky Beard/Hair + Floppy Hat
    const warmSkinMat = M(0xd69272, 0.66, 0.01);
    const head = group(0, 3.02, -0.12, torsoGroup);
    {
      // High-res realistic senior human face map (rich warm winter skin, NOT chalky pale!)
      const faceTex = tex(512, 512, (fg, W, H) => {
        fg.fillStyle = "#d99472";
        fg.fillRect(0, 0, W, H);
        // Warm lifelike tonal planes (brighter golden forehead/cheekbones, deeper sienna brow/jaw shadow)
        const vGrad = fg.createLinearGradient(0, 120, 0, 380);
        vGrad.addColorStop(0, "rgba(228, 168, 134, 0.42)");
        vGrad.addColorStop(0.5, "rgba(214, 140, 108, 0.14)");
        vGrad.addColorStop(1, "rgba(156, 98, 82, 0.42)");
        fg.fillStyle = vGrad;
        fg.fillRect(0, 110, W, 290);
        // Top-of-forehead soft ambient occlusion from hat brim
        const brimAO = fg.createLinearGradient(0, 120, 0, 198);
        brimAO.addColorStop(0, "rgba(104, 48, 36, 0.55)");
        brimAO.addColorStop(1, "rgba(104, 48, 36, 0)");
        fg.fillStyle = brimAO;
        fg.fillRect(140, 120, 232, 78);
        // Natural cold-weather rosy flush on cheeks & nose bridge (organic winter circulation!)
        [
          [214, 260, 48, "rgba(194, 68, 62, 0.46)"],
          [298, 260, 48, "rgba(194, 68, 62, 0.46)"],
          [256, 262, 30, "rgba(186, 62, 58, 0.42)"],
          [256, 224, 32, "rgba(192, 98, 76, 0.28)"],
        ].forEach(([cx, cy, rr, colStr]) => {
          const rg = fg.createRadialGradient(cx, cy, 4, cx, cy, rr);
          rg.addColorStop(0, colStr);
          rg.addColorStop(1, "rgba(217,148,114,0)");
          fg.fillStyle = rg;
          fg.beginPath();
          fg.arc(cx, cy, rr, 0, PI * 2);
          fg.fill();
        });
        // Deep-set eye socket ambient occlusion shading
        [227, 285].forEach((ex) => {
          const sg = fg.createRadialGradient(ex, 232, 6, ex, 232, 34);
          sg.addColorStop(0, "rgba(96, 44, 34, 0.52)");
          sg.addColorStop(1, "rgba(96, 44, 34, 0)");
          fg.fillStyle = sg;
          fg.beginPath();
          fg.arc(ex, 232, 34, 0, PI * 2);
          fg.fill();
        });
        // Forehead creases & warm glabellar character lines
        fg.strokeStyle = "rgba(122, 62, 46, 0.36)";
        fg.lineCap = "round";
        [182, 193, 204].forEach((fy, idx) => {
          fg.lineWidth = 1.5 - idx * 0.2;
          fg.beginPath();
          fg.moveTo(222 + idx * 4, fy);
          fg.quadraticCurveTo(256, fy - 3, 290 - idx * 4, fy);
          fg.stroke();
        });
        // Crow's feet radial smile crinkles at outer eye corners
        [-1, 1].forEach((side) => {
          const ox = 256 + side * 44;
          [-0.36, 0.0, 0.38].forEach((ang) => {
            fg.lineWidth = 1.25;
            fg.beginPath();
            fg.moveTo(ox, 232 + ang * 8);
            fg.lineTo(ox + side * 14, 232 + ang * 22);
            fg.stroke();
          });
        });
        // Nasolabial smile folds hugging mustache curve
        fg.strokeStyle = "rgba(116, 56, 42, 0.44)";
        fg.lineWidth = 2.4;
        [-1, 1].forEach((side) => {
          fg.beginPath();
          fg.moveTo(256 + side * 15, 256);
          fg.quadraticCurveTo(256 + side * 35, 273, 256 + side * 39, 300);
          fg.stroke();
        });
        // Fine senior skin pores & subtle warm lentigines (age freckles)
        for (let i = 0; i < 4200; i++) {
          const px = 166 + Math.random() * 180;
          const py = 158 + Math.random() * 176;
          fg.fillStyle = Math.random() < 0.09 ? "rgba(136, 72, 48, 0.26)" : "rgba(88, 42, 30, 0.07)";
          fg.fillRect(px, py, Math.random() < 0.09 ? 2 : 1.3, 1.3);
        }
      });
      const faceBump = tex(512, 512, (bg, W, H) => {
        bg.fillStyle = "#808080";
        bg.fillRect(0, 0, W, H);
        bg.strokeStyle = "#3c3c3c";
        bg.lineCap = "round";
        [182, 193, 204].forEach((fy) => {
          bg.lineWidth = 2.0;
          bg.beginPath();
          bg.moveTo(222, fy);
          bg.quadraticCurveTo(256, fy - 3, 290, fy);
          bg.stroke();
        });
        [-1, 1].forEach((side) => {
          const ox = 256 + side * 44;
          [-0.36, 0.0, 0.38].forEach((ang) => {
            bg.lineWidth = 1.5;
            bg.beginPath();
            bg.moveTo(ox, 232 + ang * 8);
            bg.lineTo(ox + side * 14, 232 + ang * 22);
            bg.stroke();
          });
          bg.lineWidth = 3.0;
          bg.beginPath();
          bg.moveTo(256 + side * 15, 256);
          bg.quadraticCurveTo(256 + side * 35, 273, 256 + side * 39, 300);
          bg.stroke();
        });
        for (let i = 0; i < 6500; i++) {
          const v = 108 + Math.floor(Math.random() * 40);
          bg.fillStyle = `rgb(${v},${v},${v})`;
          bg.fillRect(Math.random() * W, Math.random() * H, 1.6, 1.6);
        }
      });
      const faceRough = tex(256, 256, (rg, W, H) => {
        rg.fillStyle = "#b8b8b8"; // natural matte skin (0.72)
        rg.fillRect(0, 0, W, H);
        // Subtle dewy warmth on nose tip & upper cheeks (0.42)
        [
          [128, 132, 18],
          [106, 126, 18],
          [150, 126, 18],
          [128, 96, 24],
        ].forEach(([cx, cy, rr]) => {
          const gg = rg.createRadialGradient(cx, cy, 2, cx, cy, rr);
          gg.addColorStop(0, "rgba(112,112,112,0.8)");
          gg.addColorStop(1, "rgba(184,184,184,0)");
          rg.fillStyle = gg;
          rg.beginPath();
          rg.arc(cx, cy, rr, 0, PI * 2);
          rg.fill();
        });
      });
      const skinHumanMat = new T.MeshStandardMaterial({
        map: faceTex,
        bumpMap: faceBump,
        bumpScale: 0.011,
        roughnessMap: faceRough,
        roughness: 0.72,
        metalness: 0.01,
      });
      // Front-centered UV SphereGeometry (-PI/2 aligns canvas u=0.5 squarely onto +Z face!)
      const hg = new T.SphereGeometry(0.295, 72, 56, -PI / 2);
      const ha = hg.attributes.position;
      for (let i = 0; i < ha.count; i++) {
        const x = ha.getX(i), y = ha.getY(i) * 1.07;
        let z = ha.getZ(i);
        const near = (cx, cy, r) => (z > 0 ? Math.exp(-((Math.abs(x) - cx) ** 2 + (y - cy) ** 2) / (r * r)) : 0);
        // Broad benevolent brow ridge, deep eye sockets, warm cheekbones, sculpted chin/jaw
        const cheek = near(0.145, -0.048, 0.078);
        const socket = near(0.10, 0.042, 0.052);
        const brow = near(0.095, 0.115, 0.064);
        const jaw = y < -0.08 && z > -0.05 ? Math.exp(-((Math.abs(x) - 0.12) ** 2 + (y + 0.18) ** 2) / 0.022) : 0;
        z += cheek * 0.028 - socket * 0.036 + brow * 0.026 + jaw * 0.016;
        ha.setXYZ(i, x, y, z);
      }
      hg.computeVertexNormals();
      mesh(hg, skinHumanMat, 0, 0, 0, head);
    }

    // Sculpted anatomical ears matched warmly to skinHumanMat
    [-1, 1].forEach((q) => {
      const ear = group(q * 0.285, 0.01, -0.01, head);
      ear.rotation.y = q * 0.22;
      S(0.054, warmSkinMat, 0, 0, 0, ear).scale.set(0.38, 1.05, 0.68);
      O(0.038, 0.01, M(0xc88062, 0.68), q * 0.008, 0.005, 0.004, ear).rotation.y = PI / 2;
      S(0.024, M(0xa65848, 0.74), q * 0.006, 0.0, 0.006, ear).scale.set(0.5, 0.85, 0.55);
    });

    // High-res 256x256 radial alpine-blue iris texture + glossy wet cornea dome!
    const irisTex = tex(256, 256, (g, W, H) => {
      const cx = W / 2, cy = H / 2;
      const rad = g.createRadialGradient(cx, cy, 12, cx, cy, 118);
      rad.addColorStop(0, "#090f1c");
      rad.addColorStop(0.31, "#090f1c");
      rad.addColorStop(0.37, "#164d8c");
      rad.addColorStop(0.62, "#2f7ac2");
      rad.addColorStop(0.84, "#1c4a7d");
      rad.addColorStop(0.95, "#0d1f3a");
      rad.addColorStop(1, "#091529");
      g.fillStyle = rad;
      g.beginPath();
      g.arc(cx, cy, 120, 0, PI * 2);
      g.fill();
      for (let i = 0; i < 42; i++) {
        const ang = (i / 42) * PI * 2;
        g.strokeStyle = i % 3 ? "rgba(186, 230, 253, 0.28)" : "rgba(15, 38, 72, 0.35)";
        g.lineWidth = i % 2 ? 2.2 : 1.4;
        g.beginPath();
        g.moveTo(cx + Math.cos(ang) * 44, cy + Math.sin(ang) * 44);
        g.lineTo(cx + Math.cos(ang) * 108, cy + Math.sin(ang) * 108);
        g.stroke();
      }
    });
    const irisMat = new T.MeshStandardMaterial({ map: irisTex, roughness: 0.1, metalness: 0.08 });
    const corneaMat = new T.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18,
      roughness: 0.02,
      metalness: 0.25,
      depthWrite: false,
    });
    const lens = new T.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.12, roughness: 0.04, metalness: 0.55, depthWrite: false });
    const eyes = [], lids = [], happyCrescents = [];
    [-1, 1].forEach((q) => {
      const x = q * 0.1;
      const e = group(x, 0.042, 0.222, head);
      eyes.push(e);
      // Warm ivory sclera + corner tear duct caruncle + recessed iris + wet cornea shell
      S(0.044, M(0xf3ede6, 0.18), 0, 0, 0, e);
      S(0.008, M(0xd17972, 0.38), -q * 0.036, -0.006, 0.024, e);
      mesh(new T.CircleGeometry(0.0235, 28), irisMat, 0, 0, 0.0432, e);
      S(0.0465, corneaMat, 0, 0, 0.002, e);
      S(0.0065, M(0xffffff, 0.04, 0, 1.25), 0.009, 0.009, 0.0475, e);
      S(0.0032, M(0xffffff, 0.08, 0, 0.75), -0.007, -0.006, 0.0468, e);

      // Thick soft sculpted upper eyelid + dark lash line + gentle lower tear bag (warm skin matched!)
      const lid = mesh(new T.SphereGeometry(0.0495, 24, 12, 0, PI * 2, 0, PI * 0.38), warmSkinMat, x, 0.042, 0.224, head);
      lid.rotation.x = 0.22;
      lids.push(lid);
      mesh(new T.TorusGeometry(0.044, 0.004, 8, 20, PI * 0.78), M(0x3a2a24, 0.8), x, 0.046, 0.246, head).rotation.set(0.28, 0, PI * 0.11);
      mesh(new T.TorusGeometry(0.044, 0.006, 8, 20, PI * 0.72), M(0xc88266, 0.70), x, 0.034, 0.242, head).rotation.set(-0.4, 0, PI * 1.14);

      // Happy laughing crescent eye arc (appears during Laugh / Wink!)
      const hc = O(0.038, 0.0075, M(0x3a241d, 0.7), x, 0.032, 0.268, head, PI * 0.82);
      hc.rotation.z = PI * 0.09;
      hc.visible = false;
      happyCrescents.push(hc);

      // Classic round gold wire spectacles
      O(0.072, 0.0065, gold, x, 0.025, 0.348, head);
      mesh(new T.CircleGeometry(0.068, 28), lens, x, 0.025, 0.348, head).castShadow = false;
      limb(V(q * 0.168, 0.035, 0.345), V(q * 0.295, 0.045, 0.03), 0.0055, gold, head);
      // Natural flared alar nostril wings blended smoothly to warm winter nose tone
      S(0.027, M(0xcf7c66, 0.60), q * 0.030, -0.048, 0.298, head).scale.set(0.95, 0.82, 1.08);
      S(0.011, M(0x4b1d1a, 0.92), q * 0.022, -0.060, 0.308, head).scale.set(1.1, 0.52, 0.68);
    });
    limb(V(-0.032, 0.045, 0.35), V(0.032, 0.045, 0.35), 0.005, gold, head);
    // Multi-part sculpted human nose (broader bridge blending organically into rosy winter tip!)
    limb(V(0, 0.066, 0.262), V(0, -0.026, 0.312), 0.028, M(0xd68e70, 0.64), head, 0.039);
    S(0.045, M(0xc96e62, 0.50), 0, -0.036, 0.320, head).scale.set(1.14, 0.86, 0.92);

    // ANATOMICAL MOUTH WITH REAL SCULPTED INDIVIDUAL UPPER & LOWER TEETH, GUMS, LIPS & TONGUE!
    const mouth = group(0, -0.124, 0.285, head);
    const toothMat = new T.MeshStandardMaterial({ color: 0xf1ebd9, roughness: 0.22, metalness: 0.02 });
    const gumMat = new T.MeshStandardMaterial({ color: 0x994246, roughness: 0.48, metalness: 0.02 });
    const lipMat = new T.MeshStandardMaterial({ color: 0xa6534b, roughness: 0.48, metalness: 0.01 });
    const lowerJaw = group(0, 0, 0, mouth);
    {
      // Deep shaded recessed oral cavity (replaces flat sticker paper mouth!)
      const cavity = S(0.088, M(0x220608, 0.96), 0, -0.022, -0.026, mouth);
      cavity.scale.set(1.02, 0.68, 0.66);

      // Soft moist upper gum arch (subtle, tucked cleanly under upper lip & mustache!)
      const upperGumCurve = new T.CatmullRomCurve3([
        V(-0.070, 0.016, -0.006),
        V(-0.036, 0.021, 0.020),
        V(0.0, 0.023, 0.026),
        V(0.036, 0.021, 0.020),
        V(0.070, 0.016, -0.006),
      ]);
      mesh(new T.TubeGeometry(upperGumCurve, 20, 0.0095, 8), gumMat, 0, 0, 0, mouth);

      // 10 Individual Sculpted Upper Teeth along curved dental arch (natural ivory enamel!)
      const upperSpec = [
        [-4.5, 0.013, 0.017], [-3.5, 0.013, 0.019], [-2.5, 0.0135, 0.021],
        [-1.5, 0.0125, 0.020], [-0.5, 0.0165, 0.023], [0.5, 0.0165, 0.023],
        [1.5, 0.0125, 0.020], [2.5, 0.0135, 0.021], [3.5, 0.013, 0.019], [4.5, 0.013, 0.017],
      ];
      upperSpec.forEach(([idx, tw, th]) => {
        const ang = (idx / 5.2) * 0.92;
        const tx = Math.sin(ang) * 0.071;
        const tz = Math.cos(ang) * 0.032 - 0.004;
        const ty = 0.005 - (1 - Math.cos(ang)) * 0.008;
        const tooth = new T.Mesh(new T.SphereGeometry(1, 10, 8), toothMat);
        tooth.scale.set(tw * 0.56, th * 0.62, 0.0062);
        tooth.position.set(tx, ty, tz);
        tooth.rotation.y = ang;
        mouth.add(tooth);
      });

      // Lower gum arch + 8 Individual Lower Sculpted Teeth inside lowerJaw (drop open when laughing!)
      const lowerGumCurve = new T.CatmullRomCurve3([
        V(-0.060, -0.044, -0.008),
        V(-0.031, -0.048, 0.017),
        V(0.0, -0.049, 0.022),
        V(0.031, -0.048, 0.017),
        V(0.060, -0.044, -0.008),
      ]);
      mesh(new T.TubeGeometry(lowerGumCurve, 18, 0.0095, 8), gumMat, 0, 0, 0, lowerJaw);
      for (let i = -3.5; i <= 3.5; i += 1) {
        const ang = (i / 4.3) * 0.86;
        const tx = Math.sin(ang) * 0.061;
        const tz = Math.cos(ang) * 0.027 - 0.005;
        const lt = new T.Mesh(new T.SphereGeometry(1, 9, 7), toothMat);
        lt.scale.set(0.0068, 0.0095, 0.0056);
        lt.position.set(tx, -0.036, tz);
        lt.rotation.y = ang;
        lowerJaw.add(lt);
      }

      // Moist curved pink tongue nestled inside lower teeth arch
      const tongue = S(0.036, M(0xb85258, 0.36), 0, -0.044, 0.003, lowerJaw);
      tongue.scale.set(1.12, 0.40, 0.82);

      // Natural soft mature lower lip (moves down naturally with jaw, NOT thick neon ring!)
      const lowerLipCurve = new T.CatmullRomCurve3([
        V(-0.080, -0.005, -0.004),
        V(-0.046, -0.045, 0.026),
        V(0.0, -0.056, 0.032),
        V(0.046, -0.045, 0.026),
        V(0.080, -0.005, -0.004),
      ]);
      mesh(new T.TubeGeometry(lowerLipCurve, 24, 0.0102, 10), lipMat, 0, 0, 0, lowerJaw);
      // Thin natural upper lip margin tucked below mustache
      const upperLipCurve = new T.CatmullRomCurve3([
        V(-0.080, -0.001, 0.001),
        V(-0.036, 0.022, 0.030),
        V(0.0, 0.018, 0.034),
        V(0.036, 0.022, 0.030),
        V(0.080, -0.001, 0.001),
      ]);
      mesh(new T.TubeGeometry(upperLipCurve, 22, 0.0072, 8), lipMat, 0, 0, 0, mouth);
    }

    // No stuck-on pink cheek spheres! Natural winter blush is painted organically inside faceTex.
    const cheeks = [];

    // SILKY FLOWING WAVY HUMAN HAIR LOCK TEXTURES (replaces ALL ping-pong spheres & spiky cones!)
    const hairStrandTex = tex(256, 512, (g, W, H) => {
      g.fillStyle = "#e8e2d7";
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 420; i++) {
        const x = Math.random() * W;
        const bright = Math.random();
        g.strokeStyle =
          bright < 0.16
            ? "rgba(155, 152, 150, 0.65)" // silver depth strand
            : bright < 0.34
            ? "rgba(222, 212, 194, 0.68)" // warm cream aged strand
            : "rgba(255, 253, 249, 0.85)"; // luminous silky white strand
        g.lineWidth = 0.8 + Math.random() * 1.9;
        g.beginPath();
        g.moveTo(x, 0);
        for (let y = 0; y <= H; y += 32) {
          g.lineTo(x + Math.sin(y * 0.025 + i) * 3.5, y);
        }
        g.stroke();
      }
    });
    const hairStrandBump = tex(128, 256, (g, W, H) => {
      g.fillStyle = "#787878";
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 240; i++) {
        const x = Math.random() * W;
        const v = 50 + Math.floor(Math.random() * 185);
        g.strokeStyle = `rgb(${v},${v},${v})`;
        g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, H);
        g.stroke();
      }
    });
    const lockMatLight = new T.MeshStandardMaterial({
      map: hairStrandTex,
      bumpMap: hairStrandBump,
      bumpScale: 0.032,
      roughness: 0.66,
      metalness: 0.05,
      color: 0xf4f0e8,
    });
    const lockMatShade = new T.MeshStandardMaterial({
      map: hairStrandTex,
      bumpMap: hairStrandBump,
      bumpScale: 0.03,
      roughness: 0.78,
      metalness: 0.02,
      color: 0xc9cbd1,
    });

    // Helper: sculpted tapered wavy 3D hair lock along CatmullRomCurve3 (zero seams, zero foam balls!)
    function addHairLock(parent, pts, maxR, mat, segs = 14) {
      const curve = new T.CatmullRomCurve3(pts);
      const geo = new T.TubeGeometry(curve, segs, 1, 7, false);
      const pos = geo.attributes.position;
      const radial = 8;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        // Organic taper: fuller near root/mid, silky tapered wavy tip
        const r = maxR * (0.68 + 0.42 * Math.sin(t * PI * 0.85)) * Math.pow(Math.max(0.08, 1 - t * 0.92), 0.75);
        const center = curve.getPointAt(t);
        for (let j = 0; j < radial; j++) {
          const idx = i * radial + j;
          const vx = pos.getX(idx) - center.x;
          const vy = pos.getY(idx) - center.y;
          const vz = pos.getZ(idx) - center.z;
          // Flatten slightly along Z for ribbon-like silky lock flow instead of sausage tubes!
          pos.setXYZ(idx, center.x + vx * r, center.y + vy * r, center.z + vz * r * 0.65);
        }
      }
      geo.computeVertexNormals();
      const m = new T.Mesh(geo, mat);
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    // Lush Full Rounded Cloud-Beard (sits majestically across upper chest, CLEAR above belt!)
    const beardGroup = group(0, 0, 0, head);
    // Soft deep inner shadow core closing neck gap & giving voluminous full silhouette
    const innerCore = S(0.24, lockMatShade, 0, -0.34, 0.05, beardGroup);
    innerCore.scale.set(1.22, 0.96, 0.80);
    // Layer 1: Inner wide shadow wavy locks
    for (let i = 0; i < 24; i++) {
      const u = (i / 23) * 2 - 1;
      const ang = u * 1.42;
      const rx = Math.sin(ang) * 0.275;
      const rz = Math.cos(ang) * 0.195 + 0.045;
      const sY1 = -0.205 + Math.pow(Math.abs(u), 1.1) * 0.22;
      const len = 0.25 + (1 - u * u) * 0.14 + rnd(-0.025, 0.03);
      const wave = rnd(-0.03, 0.03);
      addHairLock(
        beardGroup,
        [
          V(rx, sY1, rz),
          V(rx * 1.24 + wave, sY1 - len * 0.36, rz + 0.045),
          V(rx * 1.12 - wave, sY1 - len * 0.72, rz + 0.015),
          V(rx * 0.68 + wave * 0.6, sY1 - len, rz - 0.03),
        ],
        0.055,
        lockMatShade,
        12
      );
    }
    // Layer 2: Primary billowy flowing wavy white chest locks (rounded scalloped cloud!)
    for (let i = 0; i < 30; i++) {
      const u = (i / 29) * 2 - 1;
      const ang = u * 1.32;
      const rx = Math.sin(ang) * 0.255;
      const rz = Math.cos(ang) * 0.215 + 0.088;
      const startY = -0.212 + Math.pow(Math.abs(u), 1.1) * 0.215;
      const len = 0.26 + (1 - u * u) * 0.165 + rnd(-0.025, 0.03);
      const wave = (i % 2 ? 1 : -1) * rnd(0.02, 0.044);
      addHairLock(
        beardGroup,
        [
          V(rx, startY, rz),
          V(rx * 1.26 + wave, startY - len * 0.34, rz + 0.072),
          V(rx * 1.06 - wave, startY - len * 0.70, rz + 0.048),
          V(rx * 0.56 + wave * 0.6, startY - len, rz - 0.008),
        ],
        0.048,
        lockMatLight,
        14
      );
    }
    // Layer 3: Full temple side-burns & ear-framing wisps (covers side jaw cleanly on Bullet!)
    [-1, 1].forEach((side) => {
      for (let k = 0; k < 6; k++) {
        const zOff = 0.01 + k * 0.032;
        addHairLock(
          beardGroup,
          [
            V(side * (0.285 - k * 0.012), 0.17 - k * 0.015, zOff),
            V(side * (0.31 - k * 0.01), 0.02 - k * 0.02, zOff + 0.035),
            V(side * (0.285 - k * 0.018), -0.14 - k * 0.025, zOff + 0.06),
            V(side * (0.23 - k * 0.025), -0.28 - k * 0.02, zOff + 0.05),
          ],
          0.036,
          k < 2 ? lockMatShade : lockMatLight,
          12
        );
      }
    });

    // Full Lush Sweeping Handlebar Mustache (curled tips framing warm toothy smile!)
    const stache = group(0, 0.012, 0, head);
    [-1, 1].forEach((q) => {
      for (let k = 0; k < 7; k++) {
        const lift = (k - 3) * 0.0085;
        const spread = 0.036 + k * 0.0075;
        addHairLock(
          stache,
          [
            V(q * 0.006, -0.072 + lift * 0.55, 0.324),
            V(q * 0.078, -0.076 + lift, 0.316),
            V(q * (0.155 + spread * 0.32), -0.098 + lift, 0.278),
            V(q * (0.228 + spread * 0.65), -0.076 + lift * 1.45, 0.214),
          ],
          0.029 - Math.abs(k - 3) * 0.003,
          k < 2 ? lockMatShade : lockMatLight,
          12
        );
      }
    });

    // Expressive Plush Bushy Silver-White Eyebrows (framing top rims of gold glasses!)
    const brows = group(0, 0, 0, head);
    [-1, 1].forEach((q) => {
      for (let k = 0; k < 5; k++) {
        const dy = k * 0.0075;
        addHairLock(
          brows,
          [
            V(q * (0.034 + k * 0.007), 0.104 + dy, 0.296),
            V(q * (0.095 + k * 0.008), 0.128 + dy, 0.292),
            V(q * (0.172 + k * 0.007), 0.102 + dy * 0.4, 0.246),
          ],
          0.022,
          k === 0 ? lockMatShade : lockMatLight,
          8
        );
      }
    });

    // Flowing Wavy Back & Side Head Hair Locks (ZERO ping-pong balls!)
    for (let i = 0; i < 28; i++) {
      const u = (i / 27) * 2 - 1;
      const an = PI + u * 1.44;
      const r0 = 0.268;
      const x0 = Math.sin(an) * r0;
      const z0 = Math.cos(an) * r0;
      const len = 0.28 + (1 - u * u) * 0.12 + rnd(-0.03, 0.04);
      const wave = (i % 2 ? 1 : -1) * 0.024;
      addHairLock(
        head,
        [
          V(x0, 0.16, z0),
          V(x0 * 1.08 + wave, 0.04, z0 * 1.08),
          V(x0 * 1.13 - wave, 0.16 - len * 0.65, z0 * 1.12),
          V(x0 * 0.96, 0.16 - len, z0 * 1.04),
        ],
        0.046,
        i % 3 === 0 ? lockMatShade : lockMatLight,
        12
      );
    }

    // Plush Soft Shearling Hat Brim + Floppy Sideways-Draped Royal Velvet Santa Hat!
    O(0.278, 0.068, hairM, 0, 0.21, -0.01, head).rotation.x = PI / 2 - 0.13;
    furBand(head, 280, () => {
      const an = rnd(0, PI * 2), b = rnd(0, PI * 2);
      const r = V(Math.sin(an), 0, Math.cos(an));
      const d = r.clone().multiplyScalar(Math.cos(b)).setY(Math.sin(b));
      return [r.multiplyScalar(0.278).setY(0.21 + Math.cos(an) * 0.03).addScaledVector(d, 0.052), d, 0.046];
    });
    // Floppy classic Santa cap draping gracefully to the side (+X) & slightly back!
    const hatCurve = new T.CatmullRomCurve3([
      V(0, 0.22, -0.01),
      V(0.05, 0.38, -0.05),
      V(0.20, 0.42, -0.14),
      V(0.35, 0.30, -0.22),
      V(0.41, 0.14, -0.24),
    ]);
    const hatGeo = new T.TubeGeometry(hatCurve, 28, 1, 20, false);
    {
      const hp = hatGeo.attributes.position, radial = 21;
      for (let i = 0; i <= 28; i++) {
        const t = i / 28;
        const r = 0.278 * Math.pow(1 - t * 0.87, 1.04);
        const fold = 1 + 0.038 * Math.sin(t * PI * 3.5);
        const ctr = hatCurve.getPointAt(t);
        for (let j = 0; j < radial; j++) {
          const idx = i * radial + j;
          hp.setXYZ(
            idx,
            ctr.x + (hp.getX(idx) - ctr.x) * r * fold,
            ctr.y + (hp.getY(idx) - ctr.y) * r * fold,
            ctr.z + (hp.getZ(idx) - ctr.z) * r * fold
          );
        }
      }
      hatGeo.computeVertexNormals();
    }
    mesh(hatGeo, suit, 0, 0, 0, head);
    const pom = S(0.092, hairM, 0.42, 0.11, -0.24, head);
    fluff(pom, V(0, 0, 0), 0.078, 175);

    // Lightweight Invisible Raycast Hitboxes for Talking-Tom Interactive Touch Zones
    const hitMat = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    const hitTargets = [];
    const addHit = (geo, part, x, y, z, parent) => {
      const hm = new T.Mesh(geo, hitMat);
      hm.position.set(x, y, z);
      hm.userData.santaPart = part;
      parent.add(hm);
      hitTargets.push(hm);
      return hm;
    };
    addHit(new T.SphereGeometry(0.095, 10, 8), "nose", 0, -0.036, 0.325, head);
    addHit(new T.BoxGeometry(0.34, 0.14, 0.16), "eyes", 0, 0.035, 0.33, head);
    addHit(new T.SphereGeometry(0.28, 12, 10), "beard", 0, -0.24, 0.17, head).scale.set(1.12, 1.0, 0.85);
    addHit(new T.SphereGeometry(0.31, 12, 10), "hat", 0.08, 0.33, -0.05, head);
    addHit(new T.SphereGeometry(0.16, 10, 8), "hat", 0.42, 0.11, -0.24, head);
    addHit(new T.SphereGeometry(0.56, 14, 10), "belly", 0, 1.92, -0.26, torsoGroup).scale.set(1.02, 1.0, 0.92);
    addHit(new T.SphereGeometry(0.28, 10, 8), "lantern", 0, -0.1, 0.04, lanternGroup);
    addHit(new T.SphereGeometry(0.25, 10, 8), "hand", 0, 0.14, 0, arms[1].g);
    legs.forEach((l) => addHit(new T.SphereGeometry(0.25, 10, 8), "boots", 0, 0.04, 0.08, l.boot));

    // Pose updater supporting "ride", "dismount", "walk", relaxed Hero Idle, cursor gaze & Talking-Tom reactions!
    let forcedExpression = "auto";
    let waveImpulse = 0;
    let armWaveBlend = 1;
    let activeReaction = null;
    let reactionTimer = 0;
    let reactionDur = 1;
    let hoveredPart = null;

    // Frame-rate-independent Hooke's Law spring-damper solver for organic tactile squash/stretch!
    const makeSpring = (k, d) => ({ x: 0, v: 0, k, d });
    const stepSpring = (sp, target, dt) => {
      const f = -sp.k * (sp.x - target) - sp.d * sp.v;
      sp.v += f * dt;
      sp.x += sp.v * dt;
      return sp.x;
    };
    const bellySpring = makeSpring(190, 11);
    const hopSpring = makeSpring(220, 13);
    const nodSpring = makeSpring(170, 12);
    const pomSpring = makeSpring(150, 9);
    const lanternLightRef = handLanternLight;

    const REACTION_META = {
      hat: { dur: 1.5, caption: "🔔 Jingle-jingle! Mind the pom-pom!" },
      nose: { dur: 1.75, caption: "👃 Boop! Ha-ha... A-CHOO!" },
      eyes: { dur: 1.6, caption: "😉 Catching snowflakes in my glasses!" },
      beard: { dur: 1.65, caption: "🎅 Soft as fresh North Pole snow!" },
      belly: { dur: 2.0, caption: "🤣 Ho Ho Ho! That tickles!" },
      hand: { dur: 2.2, caption: "👋 Merry Christmas from 404 Found!" },
      lantern: { dur: 1.85, caption: "🏮 North Pole starlight magic!" },
      boots: { dur: 1.55, caption: "🥾 Hey! Those are my Bullet riding boots!" },
    };

    function setExpression(expr) {
      forcedExpression = expr;
    }

    function triggerWave() {
      waveImpulse = 2.6;
    }

    function setHoverPart(part) {
      hoveredPart = part;
    }

    function triggerReaction(part) {
      const meta = REACTION_META[part];
      if (!meta) return null;
      activeReaction = part;
      reactionDur = meta.dur;
      reactionTimer = meta.dur;
      if (part === "belly") bellySpring.v += 11.5;
      else if (part === "boots") hopSpring.v += 4.6;
      else if (part === "hat") {
        pomSpring.v += 14.0;
        nodSpring.v += 4.2;
      } else if (part === "nose") nodSpring.v -= 5.0;
      else if (part === "beard") nodSpring.v += 2.2;
      else if (part === "hand") waveImpulse = 2.2;
      else if (part === "lantern") hopSpring.v += 1.4;
      return meta;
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

    function updatePose({
      mode,
      phase = 0,
      speed,
      t,
      dt,
      carol,
      arrived,
      greetSleigh = false,
      idleRelaxed = false,
      cursorLook = null,
      autoExprOverride = null,
      isBraking = false,
      lookTargetWorld,
      steerAngle = 0,
    }) {
      if (waveImpulse > 0) waveImpulse = Math.max(0, waveImpulse - dt);
      if (reactionTimer > 0) {
        reactionTimer = Math.max(0, reactionTimer - dt);
        if (reactionTimer === 0) activeReaction = null;
      }
      const rProg = activeReaction ? 1 - reactionTimer / reactionDur : 0;
      const bSq = stepSpring(bellySpring, 0, dt);
      const hopY = Math.max(-0.04, stepSpring(hopSpring, 0, dt));
      const nodX = stepSpring(nodSpring, 0, dt);
      const pomX = stepSpring(pomSpring, 0, dt);

      // Tactile belly jiggle & gentle breathing
      const breath = Math.sin(t * 2.1) * 0.018;
      belly.scale.set(1.02 + bSq * 0.055 + breath, 1.12 - bSq * 0.045 + breath * 0.6, 0.96 + bSq * 0.065 + breath);
      // Maintain constant active PointLight shader count; modulate intensity without toggling light visibility!
      if (lanternLightRef) {
        lanternLightRef.intensity = !lanternGroup.visible
          ? 0
          : activeReaction === "lantern"
          ? 0.95 + Math.sin(rProg * PI) * 2.8
          : 0.95;
      }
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
          l.contactShadow.visible = false;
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
        // Walking / Standing / Hero Interactive Santa!
        const walkAmp = speed > 0.2 ? 1 : 0;
        const swing = Math.sin(t * 7.5) * walkAmp;
        const bob = Math.abs(Math.sin(t * 7.5)) * 0.06 * walkAmp;
        const bellyBounce = activeReaction === "belly" ? Math.sin(t * 18) * 0.055 : 0;
        bodyPivot.position.set(0, -0.62 + bob + Math.max(0, hopY * 0.14) + Math.abs(breath) * 0.4, 0);
        bodyPivot.rotation.set(
          activeReaction === "nose" && rProg > 0.34 && rProg < 0.6 ? 0.14 : 0,
          activeReaction === "beard" ? Math.sin(t * 9) * 0.04 : 0,
          bellyBounce
        );
        carrierLantern.visible = false;
        lanternGroup.visible = true;

        legs.forEach((l) => {
          const dir = l.s > 0 ? 1 : -1;
          const step = swing * dir;
          const tapKick = activeReaction === "boots" ? Math.max(0, Math.sin(t * 18 + (dir > 0 ? 0 : PI))) * 0.26 : 0;
          const hip = V(l.s * 0.21, 1.56, -0.35);
          const knee = V(l.s * 0.21, 1.15 + Math.max(0, step) * 0.08 + tapKick * 0.4, -0.28 + step * 0.26 + tapKick * 0.2);
          const foot = V(l.s * 0.21, 0.78 + Math.max(0, step) * 0.12 + tapKick * 0.85, -0.28 + step * 0.42 + tapKick * 0.35);
          l.thigh(hip, knee);
          l.shin(knee, foot);
          l.knee.position.copy(knee);
          l.boot.position.copy(foot);
          l.boot.rotation.set(-step * 0.25 - tapKick * 0.8, l.s * 0.15, 0);
          l.contactShadow.visible = walkAmp === 0 && tapKick < 0.04;
        });

        const wantWave = (walkAmp === 0 && !idleRelaxed) || waveImpulse > 0 || greetSleigh || activeReaction === "hand" ? 1 : 0;
        armWaveBlend += (wantWave - armWaveBlend) * Math.min(1, dt * 4.2);

        arms.forEach((a) => {
          if (a.s < 0) {
            const liftL = activeReaction === "lantern" ? Math.sin(rProg * PI) * 0.46 : 0;
            const el = (greetSleigh ? V(-0.62, 2.08, 0.04) : V(-0.68, 2.08, 0.04 - swing * 0.08)).add(V(-0.08 * liftL, liftL * 0.4, liftL * 0.2));
            const wr = (greetSleigh ? V(-0.68, 1.98, 0.36) : V(-0.78, 2.02, 0.46 - swing * 0.1)).add(V(-0.12 * liftL, liftL, liftL * 0.35));
            poseArm(a, wr, el, 1.6, true);
            lanternGroup.quaternion.copy(a.g.quaternion).invert();
            lanternGroup.rotateX(swing * 0.12 + (greetSleigh || liftL > 0 ? Math.sin(t * 3.8) * 0.07 : 0));
          } else {
            const tickleJit = activeReaction === "belly" ? Math.sin(t * 22) * 0.12 : 0;
            const restEl = V(0.60, 2.02, -0.14 + swing * 0.14).add(V(tickleJit * 0.6, tickleJit * 0.5, 0));
            const restWr = V(0.60, 1.66, 0.04 + swing * 0.26).add(V(-tickleJit * 1.4, tickleJit * 1.2 + (activeReaction === "belly" ? 0.25 : 0), activeReaction === "belly" ? 0.24 : 0));
            const waveEl = greetSleigh ? V(0.84, 2.94, 0.12) : V(0.76, 2.65, -0.05);
            const waveWr = greetSleigh
              ? V(1.06 + Math.sin(t * 8.0) * 0.24, 3.64, 0.24)
              : V(0.95 + Math.sin(t * 7.5) * 0.16, 3.22, 0.05);
            const el = restEl.lerp(waveEl, armWaveBlend);
            const wr = restWr.lerp(waveWr, armWaveBlend);
            poseArm(a, wr, el, 0.6 * (1 - armWaveBlend) + 0.15 * armWaveBlend, false);
          }
        });
      }

      // 2. Head Look, Cursor Gaze Tracking & Facial Expressions (focus / cruise / smile / laugh / wink / cheer / Talking-Tom!)
      let yaw = lookYawOverride !== null ? lookYawOverride : Math.sin(t * 0.7) * 0.12;
      let extraPitch = 0;
      if (lookYawOverride === null && lookTargetWorld) {
        santa.updateWorldMatrix(true, false);
        const localQ = santa.worldToLocal(lookTargetWorld.clone());
        yaw = Math.max(-1.05, Math.min(1.05, Math.atan2(localQ.x, localQ.z + 0.12)));
      } else if (mode === "ride") {
        // Real motorcyclist look-through-the-corner gaze + road vibration + braking pitch!
        yaw = Math.max(-0.44, Math.min(0.44, steerAngle * 1.45)) + Math.sin(t * 0.9) * 0.045;
        extraPitch = (isBraking ? 0.095 : -0.02 * Math.min(1, speed / 8)) + Math.sin(t * 14) * 0.012 * Math.min(1, speed / 8);
      } else if (idleRelaxed && cursorLook && !activeReaction) {
        yaw = Math.max(-0.58, Math.min(0.58, cursorLook.x * 0.48));
        extraPitch = Math.max(-0.24, Math.min(0.28, -cursorLook.y * 0.22));
      }
      // Subtle wind flutter in beard & mustache while riding at speed!
      const windFactor = mode === "ride" ? Math.min(1, speed / 9) : 0;
      beardGroup.rotation.x += (windFactor * (0.065 + Math.sin(t * 18) * 0.018) - beardGroup.rotation.x) * Math.min(1, dt * 8);
      if (activeReaction === "nose") {
        // Classic Boop -> Inhale tilt back -> "ACHOO!" dramatic sneeze forward lunge
        if (rProg < 0.36) extraPitch = -0.34 * (rProg / 0.36);
        else if (rProg < 0.64) extraPitch = 0.44 * Math.sin(((rProg - 0.36) / 0.28) * PI);
      } else if (activeReaction === "boots") {
        extraPitch = 0.28;
      } else if (activeReaction === "hat") {
        extraPitch = -0.14;
      } else if (hoveredPart === "boots" && !activeReaction) {
        extraPitch = 0.14;
      } else if (hoveredPart === "nose" && !activeReaction) {
        extraPitch = 0.06;
      }
      head.rotation.y += (yaw - head.rotation.y) * Math.min(1, dt * 6.0);
      head.rotation.x += (headPitch + extraPitch + nodX * 0.08 - head.rotation.x) * Math.min(1, dt * 7.5);
      void torsoYaw;

      const reactionExpr =
        activeReaction === "belly"
          ? "laugh"
          : activeReaction === "eyes"
          ? "wink"
          : activeReaction === "nose"
          ? rProg < 0.36
            ? "cheer"
            : "laugh"
          : activeReaction === "boots" || activeReaction === "lantern"
          ? "cheer"
          : activeReaction === "beard"
          ? "laugh"
          : activeReaction === "hat"
          ? "cheer"
          : activeReaction === "hand"
          ? "laugh"
          : null;

      const joyPulse = arrived && !idleRelaxed && (t % 8.5) < 1.8;
      const activeExpr = reactionExpr
        ? reactionExpr
        : forcedExpression !== "auto"
        ? forcedExpression
        : waveImpulse > 0 || carol || greetSleigh || joyPulse
        ? "laugh"
        : autoExprOverride
        ? autoExprOverride
        : hoveredPart === "belly"
        ? "wink"
        : "smile";

      const isLaugh = activeExpr === "laugh";
      const isWink = activeExpr === "wink";
      const isCheer = activeExpr === "cheer";
      const isFocus = activeExpr === "focus";
      const isCruise = activeExpr === "cruise";
      const blink = t % 3.6 < 0.12;

      head.rotation.z =
        activeReaction === "beard"
          ? Math.sin(t * 10) * 0.14
          : activeReaction === "hat"
          ? Math.sin(t * 14) * 0.12 * (1 - rProg)
          : isLaugh
          ? Math.sin(t * 9) * 0.06
          : isWink
          ? 0.09
          : isFocus
          ? Math.max(-0.08, Math.min(0.08, steerAngle * 0.3))
          : Math.sin(t * 1.5) * 0.02;

      // Smoothly interpolated mouth & lower jaw articulation (zero robotic snap-cuts between expressions!)
      let targetMX = 1.06, targetMY = 0.64, targetJawY = 0.008;
      if (isCheer) {
        targetMX = 0.88;
        targetMY = 1.02;
        targetJawY = -0.022;
      } else if (isLaugh) {
        const pulse = 0.5 + 0.5 * Math.abs(Math.sin(t * 8));
        targetMX = 1.12;
        targetMY = 0.96 + pulse * 0.14;
        targetJawY = -0.016 - pulse * 0.018;
      } else if (isWink) {
        targetMX = 1.08;
        targetMY = 0.72;
        targetJawY = 0.004;
      } else if (isFocus) {
        targetMX = 0.92;
        targetMY = 0.30;
        targetJawY = 0.022;
      } else if (isCruise) {
        targetMX = 1.02;
        targetMY = 0.44;
        targetJawY = 0.016;
      }
      const exprK = Math.min(1, dt * 8.5);
      mouth.scale.x += (targetMX - mouth.scale.x) * exprK;
      mouth.scale.y += (targetMY - mouth.scale.y) * exprK;
      lowerJaw.position.y += (targetJawY - lowerJaw.position.y) * exprK;

      // Cheeks, brows & mustache lift (smoothly interpolated + subtle knit on focus!)
      const smileVal = isLaugh || isCheer ? 1 : isFocus ? 0.15 : isCruise ? 0.35 : 0.6;
      cheeks.forEach((c) => (c.position.y = -0.072 + smileVal * 0.024));
      stache.position.y += (0.012 + smileVal * 0.01 - stache.position.y) * exprK;
      const targetBrowY = isCheer ? 0.032 : isLaugh ? 0.018 : isFocus ? -0.015 : isCruise ? -0.002 : 0.004;
      brows.position.y += (targetBrowY - brows.position.y) * exprK;
      brows.rotation.x += ((isFocus ? 0.12 : 0) - brows.rotation.x) * exprK;

      // Eyes, blinking & happy crescent squints
      eyes.forEach((e, idx) => {
        const winkThis = isWink && idx === 1;
        const squintHappy = isLaugh || winkThis;
        happyCrescents[idx].visible = squintHappy;
        e.visible = !squintHappy;
        lids[idx].visible = !squintHappy;
        if (!squintHappy) {
          const targetEyeY = blink ? 0.1 : isCheer ? 1.12 : isFocus ? 0.82 : isCruise ? 0.90 : 1.0;
          const targetLidX = blink ? 1.4 : isCheer ? 0.05 : isFocus ? 0.44 : isCruise ? 0.34 : 0.25;
          e.scale.y += (targetEyeY - e.scale.y) * Math.min(1, dt * 14);
          lids[idx].rotation.x += (targetLidX - lids[idx].rotation.x) * Math.min(1, dt * 14);
        }
      });

      // Floppy hat pom-pom gentle bounce + reactive spring jingle wobble!
      pom.position.x = 0.42 + pomX * 0.065 + Math.sin(t * 7.5) * 0.032 * Math.min(1, 0.25 + speed / 8);
      pom.position.y = 0.11 + Math.abs(pomX) * 0.04 + Math.cos(t * 7.5) * 0.018 * Math.min(1, 0.25 + speed / 8);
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
      lanternGroup,
      headlightSpot,
      headBeamMat,
      tailPoolMat,
      exhaustTip,
      lensGlow,
      headHalo,
      santa,
      head,
      hitTargets,
      setExpression,
      triggerWave,
      triggerReaction,
      setHoverPart,
      updatePose,
    };
  }

  global.createSantaAndBullet3D = createSantaAndBullet3D;
})(window);
