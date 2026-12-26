/**
 * world3d.js — Realistic 3D Winter World, Alpine Mountains, Winding Highway,
 * Detailed Choir Chalet, Kerala Carol Procession, and Architectural Santa's House
 * (with true doorway cutout, cozy fireplace interior, bracketed porch lanterns, & spaced fireworks).
 */
(function (global) {
  const T = global.THREE;
  const PI = Math.PI;
  const V = (x, y, z) => new T.Vector3(x, y, z);

  function createWorld3D(ren, scene) {
    let seed = 11;
    const rnd = (a = 0, b = 1) => a + (b - a) * (((seed = (seed * 16807) % 2147483647) / 2147483647));

    const mats = {};
    const M = (c, r = 0.85, me = 0, e = 0) => {
      const k = `${c}_${r}_${me}_${e}`;
      if (!mats[k]) {
        mats[k] = new T.MeshStandardMaterial({
          color: c,
          roughness: r,
          metalness: me,
          emissive: e ? c : 0,
          emissiveIntensity: e,
        });
      }
      return mats[k];
    };

    const mesh = (g, m, x = 0, y = 0, z = 0, p = scene) => {
      const o = new T.Mesh(g, m);
      o.position.set(x, y, z);
      o.castShadow = o.receiveShadow = true;
      p.add(o);
      return o;
    };
    const S = (r, m, x, y, z, p) => mesh(new T.SphereGeometry(r, 18, 14), m, x, y, z, p);
    const B = (w, h, d, m, x, y, z, p) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z, p);
    const C = (a, b, h, m, x, y, z, p, n = 16) => mesh(new T.CylinderGeometry(a, b, h, n), m, x, y, z, p);
    const O = (r, t, m, x, y, z, p, arc = PI * 2) => mesh(new T.TorusGeometry(r, t, 12, 36, arc), m, x, y, z, p);
    const group = (x = 0, y = 0, z = 0, p = scene) => {
      const g = new T.Group();
      g.position.set(x, y, z);
      p.add(g);
      return g;
    };
    const limb = (a, b, r, m, p, r2 = r) => {
      const d = b.clone().sub(a);
      const len = Math.max(0.001, d.length());
      const o = C(r2, r, len, m, 0, 0, 0, p, 12);
      o.position.copy(a).addScaledVector(d, 0.5);
      o.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().divideScalar(len));
      S(r, m, a.x, a.y, a.z, p);
      S(r2, m, b.x, b.y, b.z, p);
      return o;
    };
    const tex = (w, h, draw) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      draw(c.getContext("2d"), w, h);
      return new T.CanvasTexture(c);
    };

    const glowT = tex(64, 64, (g) => {
      const q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      q.addColorStop(0, "#fff");
      q.addColorStop(0.28, "#fff6");
      q.addColorStop(1, "#fff0");
      g.fillStyle = q;
      g.fillRect(0, 0, 64, 64);
    });
    const glow = (c, s, x, y, z, p = scene, o = 0.55) => {
      const k = new T.Sprite(
        new T.SpriteMaterial({
          map: glowT,
          color: c,
          opacity: o,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        })
      );
      k.scale.set(s, s, 1);
      k.position.set(x, y, z);
      p.add(k);
      return k;
    };

    const sign = (text, w, h, x, y, z, p, bg = "#4a1210") =>
      mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshStandardMaterial({
          roughness: 0.7,
          map: tex(512, Math.max(64, Math.round((512 * h) / w)), (g, W, H) => {
            g.fillStyle = bg;
            g.fillRect(0, 0, W, H);
            g.strokeStyle = "#d9a441";
            g.lineWidth = 8;
            g.strokeRect(5, 5, W - 10, H - 10);
            g.fillStyle = "#fae1a8";
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.font = `bold ${Math.min(H * 0.52, (W * 1.4) / text.length)}px Georgia`;
            g.fillText(text, W / 2, H / 2);
          }),
        }),
        x,
        y,
        z,
        p
      );

    // Rich Procedural Textures (Timber, Stone, Slate Roof, Snow, Bark)
    const logTex = tex(256, 256, (g, W, H) => {
      g.fillStyle = "#6e3f22";
      g.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 32) {
        const grad = g.createLinearGradient(0, y, 0, y + 32);
        grad.addColorStop(0, "#3a1e0e");
        grad.addColorStop(0.25, "#7b4929");
        grad.addColorStop(0.65, "#65381d");
        grad.addColorStop(1, "#2f170a");
        g.fillStyle = grad;
        g.fillRect(0, y, W, 32);
        g.strokeStyle = "#24110644";
        g.lineWidth = 1.5;
        for (let k = 0; k < 4; k++) {
          g.beginPath();
          g.moveTo(0, y + 6 + k * 6);
          g.bezierCurveTo(W * 0.3, y + 4 + k * 6, W * 0.7, y + 9 + k * 6, W, y + 6 + k * 6);
          g.stroke();
        }
      }
    });
    logTex.wrapS = logTex.wrapT = T.RepeatWrapping;

    const stoneTex = tex(256, 256, (g, W, H) => {
      g.fillStyle = "#3c434f";
      g.fillRect(0, 0, W, H);
      for (let row = 0; row < 8; row++) {
        const y = row * 32;
        const off = (row % 2) * 24;
        for (let col = -1; col < 6; col++) {
          const x = col * 48 + off;
          const v = 82 + Math.floor(rnd(-18, 22));
          const warmShift = Math.floor(rnd(-5, 8));
          g.fillStyle = `rgb(${v + warmShift},${v + 4},${v + 12})`;
          g.fillRect(x + 2, y + 2, 44, 28);
          g.fillStyle = "rgba(255,255,255,0.06)";
          g.fillRect(x + 2, y + 2, 44, 4);
          g.strokeStyle = "#242933";
          g.lineWidth = 2;
          g.strokeRect(x + 2, y + 2, 44, 28);
        }
      }
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)";
        g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }
    });
    stoneTex.wrapS = stoneTex.wrapT = T.RepeatWrapping;

    const stoneBump = tex(256, 256, (g, W, H) => {
      g.fillStyle = "#202020";
      g.fillRect(0, 0, W, H);
      for (let row = 0; row < 8; row++) {
        const y = row * 32;
        const off = (row % 2) * 24;
        for (let col = -1; col < 6; col++) {
          const x = col * 48 + off;
          const v = 185 + Math.floor(rnd(-25, 25));
          g.fillStyle = `rgb(${v},${v},${v})`;
          g.fillRect(x + 3, y + 3, 42, 26);
        }
      }
    });
    stoneBump.wrapS = stoneBump.wrapT = T.RepeatWrapping;

    const logBump = tex(256, 256, (g, W, H) => {
      for (let y = 0; y < H; y += 32) {
        const grad = g.createLinearGradient(0, y, 0, y + 32);
        grad.addColorStop(0, "#101010");
        grad.addColorStop(0.25, "#d8d8d8");
        grad.addColorStop(0.75, "#bcbcbc");
        grad.addColorStop(1, "#101010");
        g.fillStyle = grad;
        g.fillRect(0, y, W, 32);
      }
    });
    logBump.wrapS = logBump.wrapT = T.RepeatWrapping;

    const barkTex = tex(128, 256, (g, W, H) => {
      g.fillStyle = "#4e3925";
      g.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 16) {
        g.fillStyle = y % 32 ? "#3e2c1b" : "#5e462f";
        g.fillRect(0, y, W, 12);
        g.fillStyle = "#271b0f";
        g.fillRect(0, y + 12, W, 4);
      }
      for (let i = 0; i < 600; i++) {
        g.fillStyle = "rgba(0,0,0,0.16)";
        g.fillRect(Math.random() * W, Math.random() * H, 2, 8);
      }
    });
    barkTex.wrapS = barkTex.wrapT = T.RepeatWrapping;

    // Sparkling wind-swept winter snow bump & crystal roughness maps
    const snowBump = tex(256, 256, (g, W, H) => {
      g.fillStyle = "#888";
      g.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 6) {
        const v = 128 + Math.round(Math.sin(y * 0.14) * 34);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(0, y, W, 6);
      }
      for (let i = 0; i < 2400; i++) {
        const v = 110 + Math.floor(Math.random() * 110);
        g.fillStyle = `rgba(${v},${v},${v},0.35)`;
        g.fillRect(Math.random() * W, Math.random() * H, 3, 2);
      }
    });
    snowBump.wrapS = snowBump.wrapT = T.RepeatWrapping;
    snowBump.repeat.set(22, 22);

    const snowRough = tex(256, 256, (g, W, H) => {
      g.fillStyle = "#ebebeb";
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 1600; i++) {
        g.fillStyle = Math.random() < 0.18 ? "#383838" : "#cfcfcf";
        g.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5);
      }
    });
    snowRough.wrapS = snowRough.wrapT = T.RepeatWrapping;
    snowRough.repeat.set(26, 26);

    const woodMat = new T.MeshStandardMaterial({ map: logTex, bumpMap: logBump, bumpScale: 0.06, roughness: 0.86, metalness: 0.02 });
    const stoneMat = new T.MeshStandardMaterial({ map: stoneTex, bumpMap: stoneBump, bumpScale: 0.075, roughness: 0.9, metalness: 0.04 });
    const barkMat = new T.MeshStandardMaterial({ map: barkTex, bumpMap: barkTex, bumpScale: 0.06, roughness: 0.92 });
    const snow = new T.MeshStandardMaterial({
      color: 0xe2ecfb,
      bumpMap: snowBump,
      bumpScale: 0.055,
      roughnessMap: snowRough,
      roughness: 0.88,
      metalness: 0.02,
    });
    const wood = M(0x5e361e, 0.88);
    const dark = M(0x23160f, 0.88);
    const red = M(0x9e121e, 0.82);
    const white = M(0xeeece7, 0.92);
    const skin = M(0xe5a584, 0.68);
    const black = M(0x11151d, 0.45, 0.35);
    const chrome = M(0xd8dde6, 0.2, 0.78);
    const gold = M(0xd9a441, 0.28, 0.82);
    const warm = M(0xffba66, 0.5, 0, 0.9);
    const green = M(0x1c5439, 0.84);
    const glassMat = new T.MeshStandardMaterial({ color: 0xffd28a, roughness: 0.15, metalness: 0.1, emissive: 0xffa042, emissiveIntensity: 0.55 });

    // Environment reflection map for metallic chrome, gold & tank gloss
    let envMap = null;
    {
      const es = new T.Scene();
      es.add(
        new T.Mesh(
          new T.SphereGeometry(10, 32, 16),
          new T.MeshBasicMaterial({
            side: T.BackSide,
            map: tex(32, 256, (g) => {
              const q = g.createLinearGradient(0, 0, 0, 256);
              ["#0a1438", "#3d63a8", "#ffd9a0", "#c8d8f5", "#56658a"].forEach((c, i) =>
                q.addColorStop([0, 0.4, 0.5, 0.6, 1][i], c)
              );
              g.fillStyle = q;
              g.fillRect(0, 0, 32, 256);
            }),
          })
        )
      );
      envMap = new T.PMREMGenerator(ren).fromScene(es).texture;
      [chrome, gold, black].forEach((m) => (m.envMap = envMap));
    }

    // 1. GLSL Night Sky Dome (richer volumetric aurora curtains & varied star intensities)
    const skyU = { t: { value: 0 } };
    const sky = mesh(
      new T.SphereGeometry(700, 48, 32),
      new T.ShaderMaterial({
        uniforms: skyU,
        side: T.BackSide,
        depthWrite: false,
        vertexShader:
          "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `uniform float t;varying vec3 d;
        float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
        float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
        void main(){vec3 v=normalize(d);float a=atan(v.x,-v.z),y=v.y;
        // Deep arctic zenith gradient with subtle horizon mist glow
        vec3 c=mix(vec3(.075,.135,.255),vec3(.004,.010,.042),smoothstep(-.02,.62,y));
        c+=vec3(.06,.11,.19)*exp(-abs(y-.02)*9.5);
        // Subtle Milky Way dust band across high polar sky
        float mw=smoothstep(.42,.0,abs(y-.46-.22*sin(a*1.1)))*(n(vec2(a*8.,y*12.))*.65+n(vec2(a*22.,y*26.))*.35);
        c+=vec3(.04,.065,.12)*mw*.55;
        // Multi-scale crisp twinkling stars with color temperature variance
        vec2 s1=vec2(a,y)*280., s2=vec2(a,y)*140.;
        float h1=h(floor(s1)), h2=h(floor(s2));
        float st1=step(.989,h1)*smoothstep(.42,.06,length(fract(s1)-.5))*(.45+.55*sin(t*2.4+h1*80.));
        float st2=step(.995,h2)*smoothstep(.38,.04,length(fract(s2)-.5))*(.6+.4*sin(t*1.6+h2*50.));
        vec3 sc1=mix(vec3(.78,.88,1.),vec3(1.,.90,.72),fract(h1*17.));
        c+=(sc1*st1*.9 + vec3(.95,.97,1.)*st2*1.2)*smoothstep(.03,.16,y);
        // Volumetric layered Borealis curtains (smoother emerald -> teal -> violet ribbons)
        for(int i=0;i<3;i++){float k=float(i),base=.15+k*.075+.065*sin(a*2.1+t*.08+k*1.9)+.05*n(normalize(v.xz)*3.2+k*7.+t*.05);
        float q=y-base,band=smoothstep(-.03,.022,q)*exp(-max(q,0.)*6.2),ray=.42+.58*n(normalize(v.xz)*42.+n(normalize(v.xz)*5.5+t*.07)*4.2+t*.13);
        vec3 ac=mix(vec3(.04,.90,.56),vec3(.12,.68,.88),smoothstep(0.,.11,q));
        ac=mix(ac,vec3(.48,.18,.88),smoothstep(.09,.24,q));
        c+=ac*band*ray*.56;}
        // Subtle high-altitude drifting winter clouds catching moonlight & aurora glow
        float cl=n(vec2(a*5.5+t*.012,y*9.5-t*.004))*.62+n(vec2(a*12.-t*.018,y*20.))*.38;
        float clMask=smoothstep(.48,.78,cl)*smoothstep(.03,.16,y)*smoothstep(.72,.28,y);
        c=mix(c,c+vec3(.08,.12,.19),clMask*.42);
        // Textured Moon with maria craters + subtle atmospheric ice halo
        vec3 m=normalize(vec3(.45,.36,-.82));float r=acos(clamp(dot(v,m),-1.,1.))/.044;
        float craters=n(v.xy*85.)*n(v.yz*48.)*n(v.zx*60.);
        vec3 moon=vec3(.95,.96,.92)*(.76+.28*craters);
        c=mix(c,moon,smoothstep(1.,.92,r));
        c+=vec3(.22,.34,.56)*exp(-r*.72)*.48+vec3(.38,.48,.68)*exp(-pow(r-2.6,2.)*.45)*.08;
        gl_FragColor=vec4(c,1.);}`,
      })
    );
    sky.castShadow = sky.receiveShadow = false;

    const isMobilePerf = typeof window !== "undefined" && (window.innerWidth < 860 || (window.devicePixelRatio || 1) > 2);
    // 2. Balanced Night Lighting (prevents snow/face wash-out!)
    scene.add(new T.HemisphereLight(0x6c8fd4, 0x1e263b, 0.56));
    const sun = new T.DirectionalLight(0x9bb8f5, 0.62);
    sun.castShadow = true;
    const shSize = isMobilePerf ? 1024 : 1536;
    sun.shadow.mapSize.set(shSize, shSize);
    Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 160 });
    sun.shadow.bias = -0.0005;
    scene.add(sun, sun.target);

    // 3. Winding Catmull-Rom Highway + Organic Slush-Blended Snowbanks
    const road = new T.CatmullRomCurve3(
      [[0, 90], [-8, 55], [6, 20], [14, -18], [-4, -55], [-16, -92], [0, -130], [12, -165], [0, -200], [0, -225]].map(
        (a) => V(a[0], 0, a[1])
      )
    );
    const side = (u) => {
      const t = road.getTangentAt(u);
      return V(-t.z, 0, t.x).normalize();
    };
    const at = (u, o, y = 0) => road.getPointAt(u).addScaledVector(side(u), o).setY(y);
    const samples = [...Array(260)].map((_, i) => road.getPointAt(i / 259));
    const roadDist = (x, z) => {
      let minD = 1e9;
      for (const p of samples) {
        const d = Math.hypot(p.x - x, p.z - z);
        if (d < minD) minD = d;
      }
      return minD;
    };
    function nearest(p) {
      let b = 0, m = 1e9;
      samples.forEach((q, i) => {
        const d = q.distanceToSquared(p);
        if (d < m) {
          m = d;
          b = i;
        }
      });
      return b / 259;
    }

    function ribbon(a, b, y, m, lift = 0) {
      const P = [], U = [], I = [], N = 400;
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        [a, b].forEach((o, j) => {
          const p = at(u, o, y + (j ? lift : 0));
          P.push(p.x, p.y, p.z);
          U.push(j, u * 45);
        });
        if (i < N) {
          const k = i * 2;
          I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
      g.setIndex(I);
      g.computeVertexNormals();
      return mesh(g, m);
    }

    // Weathered wet winter asphalt (512x1024) + glossy wet tire rut roughnessMap + mineral aggregate bumpMap!
    const asphalt = tex(512, 1024, (g, W, H) => {
      g.fillStyle = "#1a202b";
      g.fillRect(0, 0, W, H);
      // Darker slick wheel ruts reflecting streetlamps & headlights
      g.fillStyle = "#0e131e";
      g.fillRect(92, 0, 108, H);
      g.fillRect(312, 0, 108, H);
      // Fine mineral aggregate stone noise
      for (let i = 0; i < 14000; i++) {
        g.fillStyle = Math.random() < 0.48 ? "rgba(255,255,255,0.065)" : "rgba(0,0,0,0.22)";
        g.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 1.5, 2 + Math.random() * 2);
      }
      // Subtle weathered tar cracks
      g.strokeStyle = "rgba(6, 9, 15, 0.55)";
      g.lineWidth = 2;
      for (let k = 0; k < 5; k++) {
        let cx = 60 + rnd(0, 390), cy = rnd(0, H);
        g.beginPath();
        g.moveTo(cx, cy);
        for (let s = 0; s < 6; s++) {
          cx += rnd(-18, 18);
          cy += rnd(18, 42);
          g.lineTo(cx, cy);
        }
        g.stroke();
      }
      // Organic icy slush drifting in along both shoulders
      const slL = g.createLinearGradient(0, 0, 62, 0);
      slL.addColorStop(0, "rgba(220,232,250,0.92)");
      slL.addColorStop(0.55, "rgba(180,196,218,0.42)");
      slL.addColorStop(1, "rgba(180,196,218,0)");
      g.fillStyle = slL;
      g.fillRect(0, 0, 62, H);
      const slR = g.createLinearGradient(W, 0, W - 62, 0);
      slR.addColorStop(0, "rgba(220,232,250,0.92)");
      slR.addColorStop(0.55, "rgba(180,196,218,0.42)");
      slR.addColorStop(1, "rgba(180,196,218,0)");
      g.fillStyle = slR;
      g.fillRect(W - 62, 0, 62, H);

      // Worn white shoulder stripes & faded amber dashed centerline
      g.fillStyle = "rgba(208, 216, 228, 0.72)";
      g.fillRect(42, 0, 9, H);
      g.fillRect(W - 51, 0, 9, H);
      g.fillStyle = "rgba(226, 186, 86, 0.85)";
      g.fillRect(250, 0, 12, H * 0.5);
      // Slight tire scuffing over painted centerline
      for (let i = 0; i < 400; i++) {
        g.fillStyle = "rgba(20, 26, 38, 0.25)";
        g.fillRect(248 + Math.random() * 16, Math.random() * H * 0.5, 4, 5);
      }
    });
    const asphaltRough = tex(256, 512, (g, W, H) => {
      g.fillStyle = "#c8c8c8"; // dry coarse tarmac
      g.fillRect(0, 0, W, H);
      // Glossy damp tire ruts & puddle streaks catch headlights & amber lamps!
      const grL = g.createLinearGradient(46, 0, 102, 0);
      grL.addColorStop(0, "#b8b8b8");
      grL.addColorStop(0.5, "#2a2a2a");
      grL.addColorStop(1, "#b8b8b8");
      g.fillStyle = grL;
      g.fillRect(44, 0, 60, H);
      const grR = g.createLinearGradient(154, 0, 210, 0);
      grR.addColorStop(0, "#b8b8b8");
      grR.addColorStop(0.5, "#2a2a2a");
      grR.addColorStop(1, "#b8b8b8");
      g.fillStyle = grR;
      g.fillRect(152, 0, 60, H);
      for (let i = 0; i < 16; i++) {
        const px = rnd(36, 220), py = rnd(0, H);
        const pg = g.createRadialGradient(px, py, 2, px, py, rnd(14, 34));
        pg.addColorStop(0, "rgba(24,24,24,0.85)");
        pg.addColorStop(1, "rgba(200,200,200,0)");
        g.fillStyle = pg;
        g.beginPath();
        g.arc(px, py, 36, 0, PI * 2);
        g.fill();
      }
    });
    const asphaltBump = tex(256, 512, (g, W, H) => {
      g.fillStyle = "#808080";
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 12000; i++) {
        const v = 70 + Math.floor(Math.random() * 120);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }
    });
    [asphalt, asphaltRough, asphaltBump].forEach((tx) => {
      tx.wrapS = tx.wrapT = T.RepeatWrapping;
      tx.anisotropy = 8;
    });
    ribbon(
      -4,
      4,
      0.04,
      new T.MeshStandardMaterial({
        map: asphalt,
        roughnessMap: asphaltRough,
        bumpMap: asphaltBump,
        bumpScale: 0.045,
        roughness: 0.72,
        metalness: 0.2,
        envMap,
        envMapIntensity: 0.55,
        side: T.DoubleSide,
      })
    );
    const bank = new T.MeshStandardMaterial({ color: 0xdce8fa, bumpMap: snowBump, bumpScale: 0.04, roughness: 0.9, side: T.DoubleSide });
    ribbon(-7.6, -3.95, 0.08, bank, -0.06);
    ribbon(3.95, 7.6, 0.02, bank, 0.06);

    const ground = new T.PlaneGeometry(600, 600, 180, 180);
    ground.rotateX(-PI / 2);
    const endPt = road.getPointAt(1);
    const sleighPadX = endPt.x + 15.8;
    const sleighPadZ = endPt.z - 18 + 5.2;
    const sampleHouseGroundY = (wx, wz) => {
      const lx = wx - endPt.x;
      const lz = wz - (endPt.z - 18);
      if ((lx / 15.625) ** 2 + ((lz - 11.2) / 9.375) ** 2 <= 1.0) return 0.1;
      const d = roadDist(wx, wz);
      const k = Math.min(1, Math.max(0, (d - 6.8) / 30));
      const hill = Math.sin(wx * 0.085) * Math.cos(wz * 0.065) * 1.15 + Math.sin(wx * 0.24 + wz * 0.19) * 0.22;
      const base = -0.05 + k * hill;
      const ep = Math.hypot((wx - sleighPadX) / 8.2, (wz - sleighPadZ) / 4.2);
      const tPad = Math.max(0, Math.min(1, (1.45 - ep) / 0.65));
      const pad = tPad * tPad * (3 - 2 * tPad);
      return base * (1 - pad) + 0.06 * pad;
    };
    {
      const p = ground.attributes.position, gc = [], cTmp = new T.Color();
      const valleyCol = new T.Color(0xb8cae3), ridgeCol = new T.Color(0xf2f7ff);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i) - 60, d = roadDist(x, z);
        const k = Math.min(1, Math.max(0, (d - 6.8) / 30));
        const hill = Math.sin(x * 0.085) * Math.cos(z * 0.065) * 1.15 + Math.sin(x * 0.24 + z * 0.19) * 0.22;
        const base = -0.05 + k * hill;
        const ep = Math.hypot((x - sleighPadX) / 8.2, (z - sleighPadZ) / 4.2);
        const tPad = Math.max(0, Math.min(1, (1.45 - ep) / 0.65));
        const pad = tPad * tPad * (3 - 2 * tPad);
        const y = base * (1 - pad) + 0.06 * pad;
        p.setY(i, y);
        const shade = Math.min(1, Math.max(0, (y + 0.9) / 2.0));
        cTmp.copy(valleyCol).lerp(ridgeCol, shade);
        gc.push(cTmp.r, cTmp.g, cTmp.b);
      }
      ground.setAttribute("color", new T.Float32BufferAttribute(gc, 3));
      ground.computeVertexNormals();
    }
    const groundSnowMat = snow.clone();
    groundSnowMat.color.set(0xffffff);
    groundSnowMat.vertexColors = true;
    mesh(ground, groundSnowMat, 0, 0, -60);

    // 4. Dual-Range Atmospheric Alpine Mountains (distant snow peaks + outer-clear foothills!)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * PI * 2, h = rnd(66, 122);
      const g = new T.ConeGeometry(rnd(76, 112), h, 48, 20), p = g.attributes.position, col = [];
      for (let j = 0; j < p.count; j++) {
        const x = p.getX(j), y = p.getY(j), z = p.getZ(j), k = y / h + 0.5;
        const ridge = Math.sin(x * 0.14 + z * 0.11 + i) * Math.cos(z * 0.13 - x * 0.09) * (1 - k) * 11;
        const detail = Math.sin(x * 0.45 + y * 0.35) * 2.4 * (1 - k);
        p.setXYZ(j, x + ridge + detail, y + ridge * 0.25, z + ridge - detail * 0.5);
        const snowMix = Math.min(1, Math.max(0, (k + (ridge + detail) * 0.015 - 0.36) * 3.2));
        const rC = 0.12 + snowMix * 0.64;
        const gC = 0.16 + snowMix * 0.66;
        const bC = 0.26 + snowMix * 0.66;
        col.push(rC, gC, bC);
      }
      g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      g.computeVertexNormals();
      const m = mesh(
        g,
        new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0.02, fog: true }),
        Math.sin(a) * 295,
        h / 2 - 8,
        Math.cos(a) * 315 - 65
      );
      m.castShadow = false;
    }
    // Inner mid-ground foothill ridge ring placed cleanly OUTSIDE road & pine forest (layered depth, zero overlap!)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * PI * 2 + 0.19;
      const mx = Math.sin(a) * rnd(210, 232);
      const mz = Math.cos(a) * rnd(222, 246) - 65;
      if (roadDist(mx, mz) < 95 || Math.hypot(mx, mz - (-235)) < 85) continue;
      const h = rnd(30, 52);
      const g = new T.ConeGeometry(rnd(40, 62), h, 36, 14), p = g.attributes.position, col = [];
      for (let j = 0; j < p.count; j++) {
        const x = p.getX(j), y = p.getY(j), z = p.getZ(j), k = y / h + 0.5;
        const ridge = Math.sin(x * 0.22 + z * 0.18 + i * 2) * (1 - k) * 6.5;
        p.setXYZ(j, x + ridge, y + ridge * 0.18, z - ridge * 0.6);
        const sm = Math.min(1, Math.max(0, (k - 0.42 + ridge * 0.02) * 3.0));
        col.push(0.10 + sm * 0.46, 0.14 + sm * 0.50, 0.23 + sm * 0.56);
      }
      g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      g.computeVertexNormals();
      const fm = mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, fog: true }), mx, h / 2 - 6, mz);
      fm.castShadow = false;
    }

    // Low-lying drifting winter valley mist layers (soft feathered horizon depth, zero heavy cost!)
    const mistTex = tex(128, 128, (g) => {
      const mg = g.createRadialGradient(64, 64, 6, 64, 64, 62);
      mg.addColorStop(0, "rgba(185,210,245,0.28)");
      mg.addColorStop(0.55, "rgba(150,180,224,0.10)");
      mg.addColorStop(1, "rgba(140,170,215,0)");
      g.fillStyle = mg;
      g.fillRect(0, 0, 128, 128);
    });
    const mistMat = new T.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.48, depthWrite: false });
    const mistPlanes = [];
    for (let i = 0; i < 14; i++) {
      const mp = new T.Mesh(new T.PlaneGeometry(rnd(34, 58), rnd(18, 32)), mistMat);
      mp.rotation.x = -PI / 2;
      const sideX = (i % 2 ? 1 : -1) * rnd(18, 52);
      const baseZ = -230 + i * 24 + rnd(-8, 8);
      mp.position.set(sideX, rnd(0.85, 2.2), baseZ);
      scene.add(mp);
      mistPlanes.push({ m: mp, x0: sideX, z0: baseZ, sp: rnd(0.18, 0.36), ph: rnd(0, PI * 2) });
    }

    const end = road.getPointAt(1);
    const sites = [[0.16, -17], [0.34, 17], [0.48, -22], [0.64, 16], [0.98, 0], [0.41, 12]].map(([u, o]) => at(u, o));
    sites.push(end.clone().add(V(0, 0, -18)));

    // 5. Realistic Multi-Tiered Pine Forest (matched exact terrain height so zero treetops hover!)
    {
      const spots = [];
      const houseSite = end.clone().add(V(0, 0, -18));
      while (spots.length < 700) {
        const x = rnd(-115, 115), z = rnd(-290, 110), d = roadDist(x, z);
        const clearHouse = Math.hypot(houseSite.x - x, houseSite.z - z) > 30;
        const clearHorizonRidge = !(z < end.z + 8 && Math.hypot(x - end.x, z - (end.z - 28)) < 58);
        if (d > 10 && clearHouse && clearHorizonRidge && sites.every((s) => Math.hypot(s.x - x, s.z - z) > 21)) {
          spots.push([x, z, rnd(0.85, 1.55), d]);
        }
      }
      const D = new T.Object3D();
      const gy = (x, z, d) => {
        const k = Math.min(1, Math.max(0, (d - 6.8) / 30));
        return -0.05 + k * (Math.sin(x * 0.085) * Math.cos(z * 0.065) * 1.15 + Math.sin(x * 0.24 + z * 0.19) * 0.22);
      };
      const pineTints = [0xffffff, 0xc8e4d4, 0xb2d8c5, 0xd8ebe0, 0x9ac7b0].map((hex) => new T.Color(hex));
      const inst = (g, y, m, sy = 1, tint = false) => {
        const im = new T.InstancedMesh(g, m, spots.length);
        spots.forEach(([x, z, k, d], i) => {
          D.position.set(x, gy(x, z, d) + y * k, z);
          D.rotation.y = (i * 1.37) % (PI * 2);
          D.scale.set(k, k * sy, k);
          D.updateMatrix();
          im.setMatrixAt(i, D.matrix);
          if (tint) im.setColorAt(i, pineTints[i % pineTints.length]);
        });
        if (tint && im.instanceColor) im.instanceColor.needsUpdate = true;
        im.castShadow = im.receiveShadow = true;
        scene.add(im);
      };
      const layer = (r, h, y, m, tint = false) => {
        const g = new T.ConeGeometry(r, h, 20, 2), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          if (p.getY(i) < 0) {
            const ang = Math.atan2(p.getZ(i), p.getX(i));
            const f = 0.84 + 0.26 * Math.sin(ang * 7) + 0.12 * Math.cos(ang * 11);
            p.setX(i, p.getX(i) * f);
            p.setZ(i, p.getZ(i) * f);
            // Natural heavy snow-laden outer bough droop
            p.setY(i, p.getY(i) - Math.max(0, f - 0.92) * 0.48);
          }
        }
        g.computeVertexNormals();
        inst(g, y, m, 1, tint);
      };
      inst(new T.CylinderGeometry(0.22, 0.38, 2.2, 10), 0.9, barkMat);
      for (let i = 0; i < 5; i++) {
        const r = 2.4 - i * 0.36;
        layer(r, 2.0, 1.55 + i * 0.95, green, true);
        layer(r * 0.72, 1.05, 1.98 + i * 0.95, snow);
      }
    }

    // 6. Timber Fences (stop cleanly before Santa's courtyard!), Bracketed Streetlamps & Festive Bulbs
    const bulbs = [];
    const bulbC = [0xffc45e, 0xff5a4d, 0x62e0a0, 0x6fb6ff];
    for (let i = 1; i < 53; i++) {
      const u = i / 60;
      [-6.2, 6.2].forEach((o) => {
        const p = at(u, o), q = at(Math.min(1, u + 1 / 60), o);
        C(0.11, 0.13, 1.15, woodMat, p.x, 0.55, p.z, scene, 8);
        [0.5, 0.88].forEach((y) => limb(p.clone().setY(y), q.clone().setY(y), 0.055, woodMat, scene));
        S(0.14, snow, p.x, 1.16, p.z).scale.set(1, 0.45, 1);
        bulbs.push(p.clone().lerp(q, 0.5).setY(0.76));
      });
      // Winter highway delineator reflector posts marking winding shoulder curves
      if (i % 3 === 0) {
        [-4.55, 4.55].forEach((ro) => {
          const rp = at(u, ro);
          const dir = road.getTangentAt(u);
          const post = group(rp.x, 0, rp.z, scene);
          post.rotation.y = Math.atan2(dir.x, dir.z);
          B(0.08, 0.95, 0.05, dark, 0, 0.46, 0, post);
          const refMat = M(ro < 0 ? 0xffaa33 : 0xf43f5e, 0.25, 0.2, 1.25);
          B(0.09, 0.14, 0.06, refMat, 0, 0.78, 0, post);
        });
      }
    }

    const lamps = [];
    for (let i = 0; i < 16; i++) {
      if (i === 2 || i === 5 || i === 6 || i === 15) continue;
      const sideSign = i % 2 ? 1 : -1;
      const p = at((i + 0.5) / 16, sideSign * 5.5), g = group();
      const dirToRoad = road.getPointAt((i + 0.5) / 16).sub(p).setY(0).normalize();
      const lampRot = Math.atan2(dirToRoad.x, dirToRoad.z);
      const lBase = group(p.x, 0, p.z, g);
      lBase.rotation.y = lampRot;

      // Cast-iron lamp base, tapered pole, arm bracket & hexagonal lantern head
      C(0.22, 0.28, 0.55, black, 0, 0.27, 0, lBase, 8);
      C(0.08, 0.13, 4.3, black, 0, 2.4, 0, lBase, 10);
      limb(V(0, 4.4, 0), V(0, 4.75, 0.72), 0.055, black, lBase);
      C(0.28, 0.2, 0.52, glassMat, 0, 4.42, 0.72, lBase, 6);
      C(0.04, 0.42, 0.3, black, 0, 4.8, 0.72, lBase, 6);
      S(0.14, snow, 0, 4.95, 0.72, lBase).scale.set(1.6, 0.45, 1.6);
      glow(0xffa947, 2.8, 0, 4.42, 0.72, lBase, 0.65);

      // Bracketed Christmas wreath mounted on pole
      B(0.06, 0.06, 0.22, black, 0, 3.25, 0.12, lBase);
      O(0.36, 0.09, green, 0, 3.25, 0.24, lBase);
      S(0.09, red, 0, 3.58, 0.27, lBase);
      lamps.push(V(p.x + dirToRoad.x * 0.72, 4.4, p.z + dirToRoad.z * 0.72));
    }
    const pool = [0, 1, 2, 3].map(() => {
      const l = new T.PointLight(0xffa84c, 1.15, 22, 2);
      scene.add(l);
      return l;
    });
    const nearLamps = lamps.map((l) => ({ d: 0, l }));

    // 7. Helper Builders: Cabins, Natural Persons (children, carolers, elves), Snowmen
    const smoke = [];
    function roof(g, w, d, y, rise) {
      const a = Math.atan2(rise, w / 2), l = Math.hypot(rise, w / 2) + 0.7;
      [-1, 1].forEach((s) => {
        [[0.26, dark, 0], [0.32, snow, 0.28]].forEach(([th, m, up]) => {
          const r = B(l, th, d + 1.1, m, (s * w) / 4, y + rise / 2 + up, 0, g);
          r.rotation.z = -s * a;
        });
      });
      [-d / 2, d / 2].forEach((z) => {
        const sh = new T.Shape();
        sh.moveTo(-w / 2, 0);
        sh.lineTo(w / 2, 0);
        sh.lineTo(0, rise);
        mesh(new T.ShapeGeometry(sh), woodMat, 0, y, z, g);
        for (let i = 0; i <= 12; i++) {
          const k = i / 12, x = (k - 0.5) * (w + 0.6);
          bulbs.push(V(x, y + rise * (1 - Math.abs(k - 0.5) * 2), z + Math.sign(z) * 0.55).applyMatrix4(g.matrixWorld));
        }
      });
    }

    function house(pos, w, d, h, open = false) {
      const g = group(pos.x, 0, pos.z);
      const p = road.getPointAt(nearest(pos));
      g.lookAt(p.x, 0, p.z);
      g.updateMatrixWorld();

      B(w, h, 0.35, woodMat, 0, h / 2, -d / 2, g);
      [-1, 1].forEach((s) => B(0.35, h, d, woodMat, (s * w) / 2, h / 2, 0, g));
      B(w, 0.32, d, M(0x52311b), 0, 0.16, 0, g);
      if (!open) {
        B(w, h, 0.35, woodMat, 0, h / 2, d / 2, g);
        [-w * 0.28, w * 0.28].forEach((x) => {
          B(1.4, 1.4, 0.12, glassMat, x, h * 0.5, d / 2 + 0.18, g);
          B(0.09, 1.4, 0.16, dark, x, h * 0.5, d / 2 + 0.2, g);
          B(1.4, 0.09, 0.16, dark, x, h * 0.5, d / 2 + 0.2, g);
          glow(0xff9c38, 2.5, x, h * 0.5, d / 2 + 0.5, g, 0.26);
        });
        B(1, 2, 0.16, M(0x5e1918), 0, 1, d / 2 + 0.18, g);
        O(0.32, 0.09, green, 0, 1.5, d / 2 + 0.3, g);
      }
      roof(g, w, d, h, w * 0.32);
      B(1.1, 3, 1.1, stoneMat, w * 0.28, h + w * 0.2 + 0.4, -1, g);
      B(1.4, 0.3, 1.4, snow, w * 0.28, h + w * 0.2 + 2, -1, g);
      const c = V(w * 0.28, h + w * 0.2 + 2.3, -1).applyMatrix4(g.matrixWorld);
      for (let i = 0; i < 6; i++) {
        const s = glow(0x9fb0d4, 1.1, c.x, c.y, c.z, scene, 0.28);
        smoke.push({ s, c, o: i / 6 });
      }
      return g;
    }

    const people = [];
    function person(p, x, z, coat, s = 1, opts = {}) {
      const g = group(x, 0, z, p);
      g.scale.setScalar(s);
      const c = M(coat, 0.8);
      const scarfC = M(opts.scarf || 0xd9a441, 0.82);
      const hatC = M(opts.hat || coat, 0.78);

      [-0.18, 0.18].forEach((i) => {
        limb(V(i, 0.15, 0), V(i, 0.75, 0), 0.13, M(0x1f283d), g);
        S(0.16, dark, i, 0.13, 0.07, g).scale.set(1, 0.82, 1.4);
      });
      C(0.26, 0.43, 0.94, c, 0, 1.18, 0, g);
      O(0.41, 0.055, white, 0, 0.73, 0, g).rotation.x = PI / 2;
      O(0.24, 0.075, scarfC, 0, 1.66, 0, g).rotation.x = PI / 2;
      B(0.13, 0.45, 0.06, scarfC, 0.12, 1.38, 0.31, g).rotation.z = -0.14;

      const head = group(0, 1.98, 0, g);
      S(0.31, skin, 0, 0, 0, head);
      [-1, 1].forEach((q) => {
        S(0.04, white, q * 0.1, 0.035, 0.282, head);
        S(0.02, M(0x1d3557), q * 0.1, 0.035, 0.31, head);
        S(0.008, M(0xffffff, 0.1, 0, 1), q * 0.1 + 0.006, 0.042, 0.324, head);
        S(0.055, M(0xdf766e, 0.7), q * 0.155, -0.045, 0.25, head).scale.set(1, 0.75, 0.5);
        B(0.09, 0.024, 0.02, opts.whiteBrow ? white : dark, q * 0.1, 0.1, 0.295, head).rotation.z = q * -0.1;
      });
      S(0.046, M(0xd66e64, 0.55), 0, -0.035, 0.318, head);
      // Warm curved smile mouth (not a frozen round O!)
      const mouth = O(0.052, 0.015, M(0x69181e), 0, -0.125, 0.282, head, PI * 0.85);
      mouth.rotation.z = PI + 0.24;

      if (opts.elfHat) {
        C(0.02, 0.3, 0.58, hatC, 0, 0.39, -0.04, head).rotation.x = -0.18;
        O(0.29, 0.058, gold, 0, 0.14, 0, head).rotation.x = PI / 2;
        S(0.085, gold, 0, 0.68, -0.1, head);
      } else {
        S(0.33, hatC, 0, 0.12, -0.03, head).scale.y = 0.75;
        O(0.3, 0.062, white, 0, 0.16, 0, head).rotation.x = PI / 2;
        S(0.1, white, 0, 0.43, 0, head);
      }

      // Articulated shoulder-to-hand arms so carolers & drummers actually hold props naturally!
      const arms = [-1, 1].map((i) => {
        const a = group(i * 0.32, 1.54, 0, g);
        const target = opts.holdBook ? V(i * -0.06, -0.34, 0.38) : V(i * 0.14, -0.58, 0.08);
        limb(V(0, 0, 0), target, 0.105, c, a);
        S(0.115, M(opts.glove || 0xf1efe9), target.x, target.y, target.z, a);
        return a;
      });

      if (opts.holdBook) {
        const bk = group(0, 1.24, 0.44, g);
        bk.rotation.x = -0.48;
        B(0.3, 0.4, 0.035, M(0x7c1d23), -0.15, 0, 0, bk).rotation.y = 0.28;
        B(0.3, 0.4, 0.035, M(0x7c1d23), 0.15, 0, 0, bk).rotation.y = -0.28;
        B(0.27, 0.36, 0.04, M(0xfdf2d6, 0.8), -0.14, 0, 0.014, bk).rotation.y = 0.28;
        B(0.27, 0.36, 0.04, M(0xfdf2d6, 0.8), 0.14, 0, 0.014, bk).rotation.y = -0.28;
      }

      const o = { g, head, mouth, arms, x, z };
      people.push(o);
      return o;
    }

    function snowman(x, z, s = 1, hasHead = true) {
      const g = group(x, 0, z);
      g.scale.setScalar(s);
      S(0.8, snow, 0, 0.65, 0, g);
      S(0.57, snow, 0, 1.65, 0, g);
      if (hasHead) {
        S(0.4, snow, 0, 2.4, 0, g);
        [-0.13, 0.13].forEach((i) => S(0.05, black, i, 2.5, 0.37, g));
        const n = C(0, 0.08, 0.45, M(0xff7a1a), 0, 2.4, 0.55, g);
        n.rotation.x = PI / 2;
        C(0.45, 0.45, 0.07, black, 0, 2.72, 0, g);
        C(0.29, 0.29, 0.45, black, 0, 2.95, 0, g);
        C(0.3, 0.3, 0.1, red, 0, 2.8, 0, g);
      }
      O(0.38, 0.11, red, 0, 2.08, 0, g).rotation.x = PI / 2;
      B(0.18, 0.7, 0.1, red, 0.25, 1.8, 0.48, g);
      [1.8, 1.55, 1.3].forEach((y) => S(0.06, black, 0, y, 0.57, g));
      [-1, 1].forEach((i) => limb(V(i * 0.5, 1.8, 0), V(i * 1.3, 2.2, 0), 0.04, wood, g));
      return g;
    }

    // 8. Children Snowman Yard (with cozy lantern & timber bench)
    const kp = sites[0];
    const toRoad = road.getPointAt(nearest(kp)).sub(kp).normalize();
    const face = Math.atan2(toRoad.x, toRoad.z);
    const yard = group(kp.x + toRoad.x * 7, 0, kp.z + toRoad.z * 7);
    yard.rotation.y = face;
    const sm = (x, z, s, h) => {
      const g = snowman(0, 0, s, h);
      yard.add(g);
      g.position.set(x, 0, z);
      return g;
    };
    sm(-2, 0, 1.1, true);
    sm(2.6, -1, 1, false);
    sm(6, 1, 0.75, true);
    sm(-6, 2, 0.65, true);
    const roller = person(yard, -5, -1, 0x2563c9, 0.85, { scarf: 0xf43f5e });
    const placer = person(yard, 2.6, 0.2, 0xc22b35, 0.95, { scarf: 0xfde047 });
    const deco = person(yard, -2, 1.4, 0x168a62, 0.85, { scarf: 0xffffff });
    placer.g.rotation.y = PI;
    deco.g.rotation.y = PI;
    roller.g.rotation.y = PI / 2;
    const ball = S(0.55, snow, -4, 0.55, -1, yard);
    const newHead = S(0.4, snow, 2.6, 2.4, -0.5, yard);

    // 9. Upgraded Carol Choir Chalet (warm stone hearth + glazed side windows + book-holding choir!)
    const ch = house(sites[1], 14, 8.5, 5.2, true);
    // Cozy warm brick fireplace inside choir chalet back wall!
    B(3.0, 2.6, 1.2, stoneMat, -1.4, 1.3, -3.5, ch);
    B(1.8, 1.4, 0.6, M(0xff9238, 0.4, 0, 1.2), -1.4, 0.9, -2.95, ch);
    glow(0xff8c2b, 3.8, -1.4, 1.0, -2.5, ch, 0.7);
    [-6.6, -3.3, 0, 3.3, 6.6].forEach((x) => B(0.24, 5.2, 0.24, dark, x, 2.6, 4.2, ch));
    [3.5, 5.2].forEach((y) => B(14, 0.24, 0.24, dark, 0, y, 4.2, ch));
    sign("CAROL CHOIR • NORTH POLE", 7.6, 1.0, 0, 5.75, 4.4, ch, "#123d2b");

    const choirColors = [
      { coat: 0x991b1b, scarf: 0xfde047, hat: 0xb91c1c },
      { coat: 0x14532d, scarf: 0xf87171, hat: 0x166534 },
      { coat: 0x1e3a8a, scarf: 0xfef08a, hat: 0x1d4ed8 },
      { coat: 0x991b1b, scarf: 0x34d399, hat: 0xb91c1c },
      { coat: 0x7c2d12, scarf: 0xfde047, hat: 0x9a3412 },
    ];
    const singers = [-4.6, -3.0, -1.4, 0.2, 1.8].map((x, i) =>
      person(ch, x, 1.75 + (i % 2) * 0.6, choirColors[i].coat, 1.15, {
        scarf: choirColors[i].scarf,
        hat: choirColors[i].hat,
        holdBook: true,
      })
    );
    [0, 1, 2].forEach((i) => {
      C(0, 1.5 - i * 0.35, 1.4, green, 4.8, 1.3 + i * 0.8, 0, ch);
      for (let j = 0; j < 7; j++) {
        const a = j * 0.9 + i, r = 1.1 - i * 0.28;
        S(0.11, M(bulbC[j % 4], 0.3, 0, 1.0), 4.8 + Math.cos(a) * r, 0.9 + i * 0.8, Math.sin(a) * r, ch);
      }
    });
    glow(0xffd66b, 2.0, 4.8, 4.2, 0, ch, 0.85);
    [-5.8, 3.0].forEach((x) => {
      C(0.16, 0.2, 0.14, gold, x, 0.07, 2.7, ch);
      C(0.08, 0.08, 0.9, white, x, 0.6, 2.7, ch);
      glow(0xffb040, 1.0, x, 1.15, 2.7, ch, 0.75);
    });
    const hl = new T.PointLight(0xffa04a, 1.8, 22, 2);
    hl.position.set(0, 4, 1.5);
    ch.add(hl);

    const noteT = tex(64, 64, (g) => {
      g.fillStyle = g.strokeStyle = "#ffe08a";
      g.lineWidth = 5;
      g.beginPath();
      g.ellipse(22, 48, 12, 9, -0.4, 0, 7);
      g.fill();
      g.beginPath();
      g.moveTo(33, 46);
      g.lineTo(33, 8);
      g.quadraticCurveTo(52, 16, 48, 32);
      g.stroke();
    });
    const notes = [...Array(10)].map(() => {
      const s = new T.Sprite(new T.SpriteMaterial({ map: noteT, transparent: true, depthWrite: false }));
      ch.add(s);
      return s;
    });

    // 10. Village, Church, Pines & Upgraded Kerala Carol Procession
    house(sites[2], 8, 6, 3.6);
    house(at(0.72, -18), 7, 6, 3.4);
    house(at(0.08, 18), 7, 5, 3.2);
    house(at(0.56, 20), 6, 5, 3);
    const chu = house(sites[3], 8, 9, 4.5);
    B(2.6, 6, 2.6, stoneMat, 0, 8, 3, chu);
    C(0, 2.1, 4, snow, 0, 13, 3, chu, 4);
    B(0.18, 1.4, 0.18, gold, 0, 15.6, 3, chu);
    B(0.8, 0.18, 0.18, gold, 0, 15.8, 3, chu);
    B(0.9, 1.2, 0.1, glassMat, 0, 9, 4.35, chu);

    function bigTree(p) {
      C(0.35, 0.55, 1.6, barkMat, p.x, 0.6, p.z);
      for (let i = 0; i < 5; i++) {
        const r = 3 - i * 0.5;
        C(0, r, 2, green, p.x, 1.6 + i * 1.1, p.z, scene, 18);
        C(0, r * 0.54, 0.9, snow, p.x, 2.3 + i * 1.1, p.z, scene, 18);
        for (let j = 0; j < 12; j++) {
          const a = (j / 12) * PI * 2 + i;
          bulbs.push(V(p.x + Math.cos(a) * r * 0.82, 1 + i * 1.1, p.z + Math.sin(a) * r * 0.82));
        }
      }
      glow(0xffd66b, 3.2, p.x, 7.7, p.z, scene, 0.85);
      S(0.3, warm, p.x, 7.5, p.z);
    }
    bigTree(at(0.42, -11));
    bigTree(at(0.9, -10));

    // Kerala Coconut Palms (curved bark-ring trunks, coconuts & natural pinnate fronds!)
    const leafM = new T.MeshStandardMaterial({ color: 0x1a5e32, roughness: 0.78, side: T.DoubleSide });
    function palm(q, h) {
      const lean = rnd(-1.6, 1.6);
      const c = new T.CatmullRomCurve3([V(0, 0, 0), V(lean * 0.35, h * 0.5, 0), V(lean, h, 0)]);
      const g = group(q.x, 0, q.z);
      mesh(new T.TubeGeometry(c, 16, 0.2, 10), barkMat, 0, 0, 0, g);
      // Landscaped timber planter curb around palm base (looks clean against snow!)
      const curb = O(0.95, 0.12, woodMat, 0, 0.08, 0, g);
      curb.rotation.x = PI / 2;
      S(0.92, M(0x3b2c1d), 0, 0.05, 0, g).scale.set(1, 0.14, 1);
      for (let i = 0; i < 10; i++) {
        const l = new T.PlaneGeometry(4.2, 1.25, 16, 2), a = l.attributes.position;
        for (let j = 0; j < a.count; j++) {
          const x = a.getX(j) + 2.1, w = Math.sin(Math.min(1, x / 4.2 + 0.08) * PI);
          a.setXYZ(j, x, -x * x * 0.17 + (a.getY(j) ? 0 : 0.14), a.getY(j) * w * (j % 2 ? 1 : 0.45));
        }
        l.computeVertexNormals();
        const frond = mesh(l, leafM, lean, h, 0, g);
        frond.rotation.y = (i / 10) * PI * 2;
        frond.rotation.z = -0.15;
      }
      // Coconut cluster under fronds
      [-0.22, 0.18, 0].forEach((cx, ci) => S(0.24, M(0x5d6d28), lean + cx, h - 0.35, ci === 2 ? 0.24 : -0.18, g));
    }
    [[0.375, 13], [0.392, 15], [0.408, 12.5], [0.425, 15.5], [0.44, 13]].forEach(([u, o]) => palm(at(u, o), rnd(6.2, 8.6)));

    const troupeStyles = [
      { coat: 0xd9a21b, scarf: 0x991b1b },
      { coat: 0x1f8a70, scarf: 0xfef08a },
      { coat: 0xc22b35, scarf: 0xfde047 },
      { coat: 0x2563c9, scarf: 0xfde047 },
      { coat: 0xb3121f, scarf: 0xffffff, whiteBrow: true },
      { coat: 0x7b3fb5, scarf: 0xfde047 },
      { coat: 0xe0662a, scarf: 0xfef08a },
    ];
    const troupe = troupeStyles.map((st, i) =>
      person(scene, 0, 0, st.coat, 1.18, { scarf: st.scarf, whiteBrow: st.whiteBrow, holdBook: i === 0 || i === 3 || i === 5 })
    );

    // 3D Faceted Kerala Nakshathram Star Lantern held prominently in troupe[3] (center-front!)
    const starB = troupe[3].g;
    C(0.04, 0.04, 2.8, wood, 0.45, 2.2, 0.28, starB);
    const starGroup = group(0.45, 3.85, 0.28, starB);
    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * PI * 2;
      const cone = C(0, 0.34, 0.95, M(k % 2 ? 0xffc845 : 0xe63946, 0.35, 0, 0.7), Math.sin(ang) * 0.45, Math.cos(ang) * 0.45, 0, starGroup, 4);
      cone.rotation.z = -ang;
    }
    S(0.32, warm, 0, 0, 0, starGroup);
    glow(0xffc83a, 4.5, 0.45, 3.85, 0.35, starB, 0.75);

    // Strapped Chenda/Dhol Drum + Animated Drumsticks on troupe[2]
    const drum = C(0.4, 0.4, 0.8, M(0xa4522a), 0, 1.12, 0.56, troupe[2].g);
    drum.rotation.z = PI / 2;
    [-0.4, 0.4].forEach((x) => (C(0.42, 0.42, 0.06, white, x, 1.12, 0.56, troupe[2].g).rotation.z = PI / 2));
    const drumSticks = [-1, 1].map((s) => {
      limb(V(s * 0.2, 1.65, 0.1), V(s * 0.36, 1.12, 0.56), 0.025, gold, troupe[2].g); // shoulder strap
      const sg = group(s * 0.28, 1.38, 0.42, troupe[2].g);
      limb(V(0, 0, 0), V(s * -0.18, -0.18, 0.18), 0.02, wood, sg); // articulated drumstick!
      return sg;
    });

    // Pappa (Carol Santa) with smooth sculpted layered beard & gently floating balloon cluster!
    const pappa = troupe[4];
    C(0.06, 0.26, 0.48, white, 0, -0.34, 0.24, pappa.head).rotation.x = -0.18;
    [-0.1, 0.1].forEach((mx) => S(0.1, white, mx, -0.12, 0.28, pappa.head).scale.set(1.2, 0.75, 0.75));
    const balloonGroup = group(-0.42, 1.0, 0.12, pappa.g);
    [0xff4d4d, 0x4dd2ff, 0xffd24d, 0x66e08a, 0xd97bff].forEach((c, i) => {
      const b = V(-0.03 + Math.cos(i * 1.3) * 0.42, 1.75 + (i % 3) * 0.35, 0.08 + Math.sin(i * 1.3) * 0.28);
      limb(V(0, 0, 0), b, 0.008, white, balloonGroup);
      S(0.28, M(c, 0.28, 0, 0.4), b.x, b.y, b.z, balloonGroup);
    });

    // Lantern on real wooden pole held by troupe[1] + troupe[6] with warm processional light!
    [troupe[1], troupe[6]].forEach((tb) => {
      C(0.035, 0.035, 2.6, wood, -0.45, 2.0, 0.25, tb.g);
      C(0.28, 0.22, 0.48, glassMat, -0.45, 3.2, 0.42, tb.g, 6);
      C(0, 0.36, 0.22, dark, -0.45, 3.55, 0.42, tb.g, 6);
      glow(0xffb640, 2.2, -0.45, 3.2, 0.42, tb.g, 0.7);
    });
    const troupeAt = () => at(0.402, 8);
    const troupeLight = new T.PointLight(0xffb866, 2.8, 28, 2);
    troupeLight.position.copy(at(0.398, 2)).setY(4.5);
    scene.add(troupeLight);

    // 11. GRAND ARCHITECTURAL SANTA'S HOUSE WITH TRUE OPEN INTERIOR FOYER ROOM!
    const houseGroup = group(end.x, 0, end.z - 18);
    houseGroup.updateMatrixWorld();

    // Snow-cleared fine-cobblestone courtyard apron with tactile bump & frost-glaze roughness!
    const cobbleTex = stoneTex.clone();
    cobbleTex.repeat.set(6.5, 6.5);
    cobbleTex.needsUpdate = true;
    const cobbleBump = stoneBump.clone();
    cobbleBump.repeat.set(6.5, 6.5);
    cobbleBump.needsUpdate = true;
    const cobbleMat = new T.MeshStandardMaterial({
      map: cobbleTex,
      bumpMap: cobbleBump,
      bumpScale: 0.07,
      roughness: 0.74,
      metalness: 0.08,
      envMap,
      envMapIntensity: 0.45,
    });
    const apron = C(12.5, 13.0, 0.1, cobbleMat, 0, 0.05, 11.2, houseGroup, 36);
    apron.scale.set(1.25, 1, 0.75);
    [-6.8, 5.2].forEach((bx) => {
      C(0.16, 0.2, 0.95, dark, bx, 0.48, 11.8, houseGroup, 8);
      C(0.14, 0.14, 0.24, glassMat, bx, 1.05, 11.8, houseGroup, 6);
      glow(0xffb85c, 1.4, bx, 1.05, 11.8, houseGroup, 0.55);
    });

    // Raised Stone Porch Foundation & Wide Timber Steps (clearly wide enough for elves & Santa!)
    B(20, 0.68, 10.5, stoneMat, 0, 0.34, -1.5, houseGroup);
    B(13.5, 0.45, 4.4, woodMat, 0, 0.46, 3.8, houseGroup);
    B(7.2, 0.24, 1.4, woodMat, 0, 0.24, 6.2, houseGroup);
    B(6.6, 0.24, 1.1, woodMat, 0, 0.12, 7.2, houseGroup);

    // Main House Walls WITH TRUE CUTOUT DOORWAY (Left Wall + Right Wall + Upper Transom + Cozy Interior Room!)
    const wallH = 7.4;
    // Left wall section (-9.4 .. -1.5) & Right wall section (+1.5 .. +9.4)
    B(7.9, wallH, 0.5, woodMat, -5.45, 4.3, 2.0, houseGroup);
    B(7.9, wallH, 0.5, woodMat, 5.45, 4.3, 2.0, houseGroup);
    // Header above doorway (y: 4.95 .. 8.0)
    B(3.0, 3.05, 0.5, woodMat, 0, 6.48, 2.0, houseGroup);
    // Back & Side exterior walls enclosing the house
    B(19.0, wallH, 0.5, woodMat, 0, 4.3, -5.8, houseGroup);
    [-9.25, 9.25].forEach((sx) => B(0.5, wallH, 7.8, woodMat, sx, 4.3, -1.9, houseGroup));
    // Stone corner quoins
    [-9.3, 9.3].forEach((cx) => B(0.85, wallH, 0.85, stoneMat, cx, 4.3, 2.05, houseGroup));

    // Doorframe molding around cutout
    B(0.24, 4.4, 0.65, dark, -1.55, 2.85, 2.02, houseGroup);
    B(0.24, 4.4, 0.65, dark, 1.55, 2.85, 2.02, houseGroup);
    B(3.34, 0.26, 0.65, dark, 0, 5.05, 2.02, houseGroup);

    // ACTUAL 3D COZY LIVING ROOM FOYER INSIDE THE DOORWAY! (Stone Fireplace, Fire Embers, Carpet, Interior Tree!)
    B(17.5, 0.2, 7.2, M(0x4b2b18, 0.8), 0, 0.72, -1.8, houseGroup); // warm hardwood interior floor
    B(3.2, 0.05, 4.0, M(0x8e1922, 0.9), 0, 0.84, -0.4, houseGroup); // festive red entry rug
    // Stone hearth fireplace on interior back wall directly visible through open door!
    B(3.2, 3.2, 1.1, stoneMat, 0, 2.3, -5.0, houseGroup);
    B(1.6, 1.2, 0.6, M(0xff8c2b, 0.4, 0, 1.1), 0, 1.4, -4.4, houseGroup);
    glow(0xff8828, 3.6, 0, 1.4, -3.9, houseGroup, 0.75);
    // Miniature glowing Christmas tree inside left foyer
    [0, 1, 2].forEach((ti) => C(0, 0.8 - ti * 0.2, 1.0, green, -1.1, 1.3 + ti * 0.65, -3.2, houseGroup));
    glow(0xffd66b, 1.5, -1.1, 3.1, -3.2, houseGroup, 0.65);

    const foyerLight = new T.PointLight(0xff9f42, 0, 14, 2);
    foyerLight.position.set(0, 3.2, 0.5);
    houseGroup.add(foyerLight);

    // Detailed Multi-Panel Front Door (swings inward +1.42 or outward cleanly BEFORE Santa steps up!)
    const doorPivot = group(-1.45, 0.68, 2.02, houseGroup);
    B(2.9, 4.25, 0.18, M(0x4e1e14, 0.65), 1.45, 2.12, 0, doorPivot);
    // Raised bevel panels & brass hardware
    B(1.0, 1.3, 0.22, M(0x69291c, 0.6), 0.78, 1.15, 0, doorPivot);
    B(1.0, 1.3, 0.22, M(0x69291c, 0.6), 2.12, 1.15, 0, doorPivot);
    B(1.8, 1.05, 0.2, glassMat, 1.45, 3.2, 0, doorPivot);
    O(0.46, 0.1, green, 1.45, 2.35, 0.14, doorPivot);
    S(0.11, red, 1.45, 2.75, 0.18, doorPivot);
    S(0.1, gold, 2.58, 2.05, 0.16, doorPivot);

    // Roof, Porch Gable Canopy, Stone-Base Porch Pillars (at +/-4.1, flush to eaves!) & Bracketed Lanterns!
    roof(houseGroup, 20.2, 9.2, 8.0, 5.4);
    roof(houseGroup, 9.4, 4.6, 5.3, 2.75);
    [-4.1, 4.1].forEach((px) => {
      B(0.9, 0.55, 0.9, stoneMat, px, 0.95, 5.2, houseGroup);
      for (let i = 0; i < 9; i++) {
        C(0.24, 0.24, 0.48, i % 2 ? red : white, px, 1.46 + i * 0.48, 5.2, houseGroup);
      }
      // Wooden capital joining pillar cleanly to porch roof rake!
      B(0.72, 0.24, 0.72, dark, px, 5.65, 5.2, houseGroup);
      // Porch lantern hanging via iron bracket anchored into pillar top
      const signSide = px < 0 ? 1 : -1;
      limb(V(px, 5.25, 5.2), V(px + signSide * 0.62, 5.25, 5.2), 0.048, black, houseGroup);
      limb(V(px, 4.9, 5.2), V(px + signSide * 0.38, 5.25, 5.2), 0.032, black, houseGroup);
      limb(V(px + signSide * 0.56, 5.25, 5.2), V(px + signSide * 0.56, 4.86, 5.2), 0.03, black, houseGroup);
      C(0.22, 0.16, 0.42, glassMat, px + signSide * 0.56, 4.64, 5.2, houseGroup, 6);
      C(0.03, 0.28, 0.16, black, px + signSide * 0.56, 4.88, 5.2, houseGroup, 6);
      glow(0xffa947, 2.0, px + signSide * 0.56, 4.64, 5.2, houseGroup, 0.55);
    });

    // Multi-pane cozy curtain-draped glowing windows at +/-6.8 (rich interior depth!)
    const winTex = tex(256, 256, (g, W, H) => {
      const grad = g.createRadialGradient(W / 2, H * 0.62, 18, W / 2, H * 0.55, 165);
      grad.addColorStop(0, "#fff2c6");
      grad.addColorStop(0.55, "#ffb454");
      grad.addColorStop(1, "#a84e1c");
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);
      // Warm deep crimson fabric side drapes
      g.fillStyle = "#5c1118";
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(74, 0);
      g.quadraticCurveTo(46, H * 0.52, 64, H);
      g.lineTo(0, H);
      g.fill();
      g.beginPath();
      g.moveTo(W, 0);
      g.lineTo(W - 74, 0);
      g.quadraticCurveTo(W - 46, H * 0.52, W - 64, H);
      g.lineTo(W, H);
      g.fill();
      // Subtle pane sheen
      g.strokeStyle = "rgba(255,255,255,0.22)";
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(85, 22);
      g.lineTo(132, 68);
      g.stroke();
    });
    const cozyWinMat = new T.MeshStandardMaterial({ map: winTex, emissive: 0xff9b3d, emissiveMap: winTex, emissiveIntensity: 0.52, roughness: 0.25 });
    [-6.8, 6.8].forEach((wx) => {
      B(2.8, 2.7, 0.18, cozyWinMat, wx, 4.1, 2.26, houseGroup);
      B(0.16, 2.86, 0.26, dark, wx - 1.46, 4.1, 2.28, houseGroup);
      B(0.16, 2.86, 0.26, dark, wx + 1.46, 4.1, 2.28, houseGroup);
      B(3.08, 0.18, 0.26, dark, wx, 5.48, 2.28, houseGroup);
      B(0.15, 2.7, 0.24, dark, wx, 4.1, 2.28, houseGroup);
      B(2.8, 0.15, 0.24, dark, wx, 4.1, 2.28, houseGroup);
      B(3.0, 0.36, 0.48, woodMat, wx, 2.6, 2.42, houseGroup);
      S(0.5, snow, wx, 2.86, 2.44, houseGroup).scale.set(2.7, 0.32, 0.65);
      glow(0xffa947, 3.0, wx, 4.1, 2.6, houseGroup, 0.26);
    });

    // Stone Chimney + Rising Smoke
    B(1.6, 4.6, 1.6, stoneMat, 5.8, 10.8, -2.2, houseGroup);
    B(2.0, 0.38, 2.0, snow, 5.8, 13.2, -2.2, houseGroup);
    const homeChimney = V(5.8, 13.6, -2.2).applyMatrix4(houseGroup.matrixWorld);
    for (let i = 0; i < 7; i++) {
      const s = glow(0x9fb0d4, 1.3, homeChimney.x, homeChimney.y, homeChimney.z, scene, 0.3);
      smoke.push({ s, c: homeChimney, o: i / 7 });
    }

    // House Signboards (clear of roof eaves & visible in wide shot!)
    sign("SANTA'S HOME • 404 FOUND", 8.8, 1.25, 0, 6.8, 4.3, houseGroup);
    sign("NORTH POLE", 4.0, 0.72, 0, 7.9, 4.3, houseGroup, "#123d2b");
    const homeLight = new T.PointLight(0xffb45c, 1.3, 30, 2);
    homeLight.position.set(0, 6.0, 8.5);
    houseGroup.add(homeLight);

    // Welcoming Elves standing cleanly ON the porch platform (y = 0.68, well away from parked Bullet!)
    const elves = [
      person(houseGroup, -3.1, 4.2, 0x168a62, 0.88, { elfHat: true, scarf: 0xef4444, glove: 0xd9a441 }),
      person(houseGroup, 3.1, 4.2, 0x168a62, 0.88, { elfHat: true, scarf: 0xef4444, glove: 0xd9a441 }),
    ];
    elves[0].g.position.y = 0.68;
    elves[1].g.position.y = 0.68;
    elves[0].g.rotation.y = 0.32;
    elves[1].g.rotation.y = -0.32;

    // Wrapped Presents with Ribbons & Bows resting cleanly on Porch (y = 0.68)
    [
      [2.1, 0.68, 4.7, 0.85, 0.78, 0.85, 0xa81320],
      [2.95, 0.68, 5.0, 0.7, 0.62, 0.7, 0x0284c7],
      [2.45, 1.46, 4.8, 0.58, 0.54, 0.58, 0x10b981],
    ].forEach(([gx, gy, gz, gw, gh, gd, gc]) => {
      B(gw, gh, gd, M(gc, 0.55), gx, gy + gh * 0.5, gz, houseGroup);
      B(gw * 0.16, gh + 0.02, gd + 0.02, gold, gx, gy + gh * 0.5, gz, houseGroup);
      B(gw + 0.02, gh + 0.02, gd * 0.16, gold, gx, gy + gh * 0.5, gz, houseGroup);
      [-1, 1].forEach((q) => (O(0.09, 0.025, gold, gx + q * 0.08, gy + gh + 0.05, gz, houseGroup).rotation.z = q * 0.45));
    });

    // Instanced Garland Bulbs
    {
      const bg = new T.SphereGeometry(0.1, 6, 5);
      bulbC.forEach((c, k) => {
        const l = bulbs.filter((_, i) => i % 4 === k);
        const im = new T.InstancedMesh(bg, new T.MeshBasicMaterial({ color: c }), l.length);
        const D = new T.Object3D();
        l.forEach((p, i) => {
          D.position.copy(p);
          D.updateMatrix();
          im.setMatrixAt(i, D.matrix);
        });
        scene.add(im);
      });
    }

    // 12. Snowfall + Wheel Spray + Paced Fireworks
    function points(n, size, box) {
      const a = new Float32Array(n * 3);
      for (let i = 0; i < n * 3; i++) a[i] = (Math.random() - 0.5) * box;
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(a, 3));
      const p = new T.Points(g, new T.PointsMaterial({ size, map: glowT, transparent: true, depthWrite: false, opacity: 0.85 }));
      p.frustumCulled = false;
      scene.add(p);
      return p;
    }
    const flakeCounts = isMobilePerf ? [750, 280, 48] : [1350, 460, 75];
    const flakes = [points(flakeCounts[0], 0.22, 90), points(flakeCounts[1], 0.44, 70), points(flakeCounts[2], 0.72, 40)];
    const spray = points(200, 0.28, 0);
    const sprayLife = new Float32Array(200);
    const sprayVel = [...Array(200)].map(() => V(0, 0, 0));

    const FN = 2400;
    const fp = new Float32Array(FN * 3), fc = new Float32Array(FN * 3), fv = new Float32Array(FN * 3), fl = new Float32Array(FN);
    const col = [];
    const fw = new T.BufferGeometry();
    fw.setAttribute("position", new T.BufferAttribute(fp, 3));
    fw.setAttribute("color", new T.BufferAttribute(fc, 3));
    const fpts = new T.Points(
      fw,
      new T.PointsMaterial({ size: 1.25, map: glowT, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })
    );
    fpts.frustumCulled = false;
    scene.add(fpts);

    let fi = 0, rocketWait = 2.8;
    const rockets = [];
    const hues = [0xff3b4e, 0xffd257, 0x4dff9a, 0x4db8ff, 0xd97bff, 0xffffff].map((h) => new T.Color(h));
    const flash = new T.PointLight(0xffffff, 0, 110, 2);
    scene.add(flash);

    function spark(x, y, z, vx, vy, vz, c, life) {
      const i = fi++ % FN;
      fp.set([x, y, z], i * 3);
      fv.set([vx, vy, vz], i * 3);
      fl[i] = life;
      col[i] = c;
    }

    // Subtle ground sparklers ONLY far behind carol fence (never in courtyard snow!)
    const pots = [at(0.39, 6.6), at(0.415, 6.6)];
    pots.forEach((q) => C(0.08, 0.15, 0.22, dark, q.x, 0.11, q.z));

    function launchCelebrationBurst(centerPos) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const p = centerPos ? centerPos.clone() : V(end.x + side * rnd(10, 16), 3, end.z - 21);
      rockets.push({ p, life: 0.92 + rnd(0, 0.24), c: hues[Math.floor(rnd(0, hues.length))] });
    }

    function updateEffects(dt, t, u, bikePos, bikeFwd, speed, camPos, active, done, carol, onPop) {
      if (active && (rocketWait -= dt) < 0) {
        const side = Math.random() < 0.5 ? -1 : 1;
        const site = done
          ? V(end.x + side * rnd(9.5, 16.5), 2.5, end.z - 21 + rnd(-2, 2))
          : carol
          ? at(Math.max(0, u - 0.08), rnd(-16, 16))
          : at(Math.min(1, u + 0.12), (rnd() < 0.5 ? -1 : 1) * (15 + rnd(0, 12)));
        rockets.push({ p: site.add(V(rnd(-2, 2), 1, rnd(-2, 2))), life: done ? 0.92 + rnd(0, 0.24) : 0.72 + rnd(0, 0.25), c: hues[Math.floor(rnd(0, 6))] });
        rocketWait = done ? rnd(3.0, 4.4) : carol ? rnd(2.8, 3.8) : rnd(4.5, 6.2);
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const k = rockets[i];
        k.life -= dt;
        k.p.y += 18.5 * dt;
        spark(k.p.x, k.p.y, k.p.z, 0, -1, 0, hues[1], 0.35);
        if (k.life < 0) {
          for (let j = 0; j < 155; j++) {
            const a = Math.random() * PI * 2, z = Math.random() * 2 - 1, h = Math.sqrt(1 - z * z), v = 6.5 + Math.random() * 3.0;
            spark(k.p.x, k.p.y, k.p.z, Math.cos(a) * h * v, z * v, Math.sin(a) * h * v, j % 8 ? k.c : hues[5], 1.1 + Math.random() * 0.85);
          }
          flash.position.copy(k.p);
          flash.color.copy(k.c);
          flash.intensity = 2.2;
          if (onPop) onPop(done ? 0.42 : 0.26);
          rockets.splice(i, 1);
        }
      }

      if (active) {
        pots.forEach((q) => {
          if (Math.hypot(q.x - camPos.x, q.z - camPos.z) < 42) {
            if (Math.random() < 0.45) {
              spark(q.x, 0.3, q.z, rnd(-0.4, 0.4), 2.2 + rnd(0, 2.0), rnd(-0.4, 0.4), hues[1], 0.32 + rnd(0, 0.35));
            }
          }
        });
      }

      flash.intensity *= Math.exp(-dt * 4);
      const drag = Math.exp(-dt * 1.1);
      let anySpark = false;
      for (let i = 0; i < FN; i++) {
        const j = i * 3, c = col[i];
        if (!c || fl[i] <= 0) {
          if (fc[j] || fc[j + 1] || fc[j + 2]) {
            fc[j] = fc[j + 1] = fc[j + 2] = 0;
            anySpark = true;
          }
          continue;
        }
        anySpark = true;
        fl[i] -= dt;
        const a = Math.max(0, Math.min(1, fl[i]));
        fv[j] *= drag;
        fv[j + 1] = fv[j + 1] * drag - 3.5 * dt;
        fv[j + 2] *= drag;
        fp[j] += fv[j] * dt;
        fp[j + 1] += fv[j + 1] * dt;
        fp[j + 2] += fv[j + 2] * dt;
        fc[j] = c.r * a;
        fc[j + 1] = c.g * a;
        fc[j + 2] = c.b * a;
      }
      if (anySpark) {
        fw.attributes.position.needsUpdate = fw.attributes.color.needsUpdate = true;
      }

      people.forEach((o, i) => {
        o.head.rotation.z = Math.sin(t * 2 + i) * 0.08;
      });
      singers.forEach((o, i) => {
        o.g.rotation.z = Math.sin(t * 2.4 + i * 0.6) * 0.055;
        o.mouth.scale.set(1, 0.6 + Math.abs(Math.sin(t * 4.5 + i)) * 0.7, 1);
        o.arms.forEach((a, j) => (a.rotation.x = Math.sin(t * 2.4 + i * 0.7 + j * 0.3) * 0.09));
      });
      hl.intensity = 1.8 + Math.sin(t * 7.8) * 0.16 + Math.sin(t * 13.1) * 0.08;
      notes.forEach((n, i) => {
        const q = (t * 0.18 + i / notes.length) % 1;
        n.position.set(-5 + i * 1.05 + Math.sin(t + i), 2.5 + q * 5, 4.7);
        n.material.opacity = Math.sin(q * PI);
        n.scale.setScalar(0.68);
      });
      troupe.forEach((o, i) => {
        const w = 0.385 + i * 0.0058 + Math.sin(t * 0.25) * 0.006;
        const q = at(w, 8), d = side(w);
        o.g.position.set(q.x, 0.12 + Math.abs(Math.sin(t * 4.4 + i * 0.9)) * 0.25, q.z);
        o.g.rotation.set(0, Math.atan2(-d.x, -d.z) + Math.sin(t * 2.2 + i) * 0.35, Math.sin(t * 4.4 + i) * 0.07);
        o.mouth.scale.y = 0.65 + Math.abs(Math.sin(t * 5.2 + i)) * 0.65;
        if (i !== 0 && i !== 3 && i !== 5 && i !== 2 && i !== 6 && i !== 1 && i !== 4) {
          o.arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * (0.4 + Math.sin(t * 4 + i) * 0.25)));
        }
      });
      // Lively Kerala procession animations: rhythmic Chenda drumstick strikes, swaying Nakshathram star & floating balloons!
      drumSticks.forEach((sg, idx) => {
        sg.rotation.x = Math.sin(t * 11.5 + idx * PI) * 0.42;
      });
      starGroup.rotation.y = Math.sin(t * 1.3) * 0.32;
      starGroup.rotation.z = Math.sin(t * 2.1) * 0.12;
      balloonGroup.rotation.z = Math.sin(t * 1.8) * 0.14;
      balloonGroup.rotation.x = Math.cos(t * 1.4) * 0.09;

      elves.forEach((el, idx) => {
        const waveVal = done ? 1.55 + Math.sin(t * 6.5 + idx) * 0.45 : 0.2 + Math.sin(t * 3 + idx) * 0.12;
        el.arms[1].rotation.z = waveVal;
      });

      // Active snowman-building children animations!
      const rx = -5 + Math.sin(t * 0.7) * 1.3;
      roller.g.position.x = rx - 1.1;
      roller.g.rotation.z = Math.sin(t * 1.4) * 0.06;
      roller.arms.forEach((a, j) => (a.rotation.x = -0.75 + Math.sin(t * 2.8 + j * 0.4) * 0.25));
      ball.position.x = rx;
      ball.rotation.z = -rx * 2;
      const lift = Math.sin(t * 1.3) * 0.5 + 0.5;
      newHead.position.set(2.6, 2.4 + lift * 0.5, -0.8);
      placer.arms.forEach((a) => (a.rotation.x = -0.55 - lift * 0.85));
      deco.arms.forEach((a, j) => (a.rotation.x = -0.5 + Math.sin(t * 2.6 + j * PI) * 0.38));

      // Gentle drifting valley mist sheets
      mistPlanes.forEach((mp) => {
        mp.m.position.x = mp.x0 + Math.sin(t * mp.sp + mp.ph) * 6.5;
        mp.m.position.z = mp.z0 + Math.cos(t * mp.sp * 0.7 + mp.ph) * 4.5;
      });

      smoke.forEach(({ s, c, o }) => {
        const q = (t * 0.12 + o) % 1;
        s.position.set(c.x + q * 2, c.y + q * 5, c.z);
        s.scale.setScalar(0.8 + q * 3);
        s.material.opacity = 0.3 * (1 - q);
      });

      const cx = camPos.x, cy = camPos.y, cz = camPos.z;
      const bx = bikePos.x, bz = bikePos.z;
      for (let n = 0; n < 3; n++) {
        const pt = flakes[n], a = pt.geometry.attributes.position.array;
        const b = n === 0 ? 90 : n === 1 ? 70 : 40, h = b * 0.5;
        const fallStep = dt * (1.2 + n * 0.6);
        const windStep = dt * (0.42 + n * 0.22);
        const sinStep = dt * 0.35;
        for (let i = 0; i < a.length; i += 3) {
          let x = a[i] + windStep + Math.sin(t + i) * sinStep;
          let y = a[i + 1] - fallStep;
          let z = a[i + 2];
          const dxB = x - bx, dzB = z - bz;
          if (dxB * dxB + dzB * dzB < 9 && y < 4) {
            x += dt * speed * (x > bx ? 0.6 : -0.6);
          }
          let dx = x - cx;
          if (dx > h || dx < -h) x = cx + (((dx + h) % b) + b) % b - h;
          let dy = y - cy;
          if (dy > h || dy < -h) y = cy + (((dy + h) % b) + b) % b - h;
          let dz = z - cz;
          if (dz > h || dz < -h) z = cz + (((dz + h) % b) + b) % b - h;
          a[i] = x;
          a[i + 1] = y;
          a[i + 2] = z;
        }
        pt.geometry.attributes.position.needsUpdate = true;
      }

      const spAttr = spray.geometry.attributes.position;
      const sa = spAttr.array;
      for (let i = 0; i < 200; i++) {
        const j = i * 3;
        sprayLife[i] -= dt;
        if (sprayLife[i] < 0 && speed > 2 && Math.random() < 0.15) {
          sprayLife[i] = 0.3 + Math.random() * 0.55;
          sa[j] = bx - bikeFwd.x * 1.4;
          sa[j + 1] = 0.2;
          sa[j + 2] = bz - bikeFwd.z * 1.4;
          sprayVel[i].set(-bikeFwd.x * 3 + (Math.random() - 0.5) * 2, Math.random() * 2, -bikeFwd.z * 3 + (Math.random() - 0.5) * 2);
        }
        if (sprayLife[i] > 0) {
          sprayVel[i].y -= 5 * dt;
          sa[j] += sprayVel[i].x * dt;
          sa[j + 1] += sprayVel[i].y * dt;
          sa[j + 2] += sprayVel[i].z * dt;
        } else {
          sa[j + 1] = -5;
        }
      }
      spAttr.needsUpdate = true;

      for (let i = 0; i < nearLamps.length; i++) {
        nearLamps[i].d = nearLamps[i].l.distanceTo(bikePos);
      }
      nearLamps.sort((a, b) => a.d - b.d);
      const cut = nearLamps[Math.min(4, nearLamps.length - 1)].d;
      for (let i = 0; i < pool.length; i++) {
        pool[i].position.copy(nearLamps[i].l);
        pool[i].intensity = 1.15 * Math.min(1, (cut - nearLamps[i].d) / 12);
      }
      sun.position.set(bikePos.x + 30, 45, bikePos.z + 20);
      sun.target.position.copy(bikePos);
      sky.position.copy(camPos);
      skyU.t.value = t;
    }

    return {
      road,
      samples,
      side,
      at,
      end,
      envMap,
      houseGroup,
      doorPivot,
      foyerLight,
      chalet: ch,
      troupeAt,
      yard,
      toRoad,
      lamps,
      sky,
      sampleHouseGroundY,
      launchCelebrationBurst,
      updateEffects,
      helpers: { M, S, B, C, O, limb, group, tex, glow, mesh, white, red, black, dark, snow, wood, chrome, gold, warm, green, skin },
    };
  }

  global.createWorld3D = createWorld3D;
})(window);
