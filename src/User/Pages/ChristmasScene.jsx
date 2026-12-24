import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// Optional: a real Santa + sleigh model in /public/models. Leave null to use the built-in 3D sleigh.
const SLEIGH_MODEL_URL = null; // e.g. "/models/santa-sleigh.glb"

const CAM_Z = 30;
const FOV = 40;
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const SLEIGH_Z = -3;
const CYCLE = 34;      // seconds per sleigh cycle
const FLY_SHARE = 0.6; // share of the cycle in which the sleigh is visible

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const lerp = (a, b, t) => a + (b - a) * t;
// Visible half-height in world units at depth z
const visH = (z) => (CAM_Z - z) * TAN;

// ─── Soft round sprite for snow and bokeh ─────────────────────────────────────
const makeGlowTexture = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.3, "rgba(255,255,255,0.7)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

// ─── Materials ────────────────────────────────────────────────────────────────
const makeMaterials = () => ({
  red: new THREE.MeshPhysicalMaterial({ color: 0xb3121f, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.15 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd7a64a, metalness: 1, roughness: 0.25 }),
  leather: new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.65 }),
  fur: new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.9 }),
  skin: new THREE.MeshPhysicalMaterial({ color: 0xf2c3a0, roughness: 0.55, sheen: 0.3 }),
  white: new THREE.MeshPhysicalMaterial({ color: 0xf7f5ef, roughness: 0.9, sheen: 1, sheenRoughness: 0.5 }),
  antler: new THREE.MeshStandardMaterial({ color: 0x6b4a2a, roughness: 0.7 }),
  nose: new THREE.MeshStandardMaterial({ color: 0xd81e2a, roughness: 0.3, emissive: 0x400000 }),
  black: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 }),
  rein: new THREE.LineBasicMaterial({ color: 0x5a3a20 }),
});

// ─── 3D gift box with cross ribbon and bow ────────────────────────────────────
const createGift = (body, ribbon) => {
  const g = new THREE.Group();
  const boxMat = new THREE.MeshPhysicalMaterial({ color: body, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const ribMat = new THREE.MeshStandardMaterial({ color: ribbon, roughness: 0.22, metalness: 0.85 });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), boxMat));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.04, 1.04), ribMat));
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.18, 1.04), ribMat));
  for (const x of [-0.13, 0.13]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 12, 32), ribMat);
    loop.position.set(x, 0.62, 0.1);
    loop.rotation.z = x < 0 ? 0.6 : -0.6;
    g.add(loop);
  }
  return g;
};

// ─── Hanging glossy bauble with gold cap and swinging string ─────────────────
const BAUBLE_COLORS = [0xff5d6e, 0xffd98a, 0x7fe0c0, 0xf4f7fb, 0xb9a2ff];

const createBauble = (color, gold) => {
  const pivot = new THREE.Group();
  const len = rnd(1.4, 2.6);
  const stringGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -len, 0),
  ]);
  pivot.add(new THREE.Line(stringGeo, new THREE.LineBasicMaterial({ color: 0x2d5a46, transparent: true, opacity: 0.6 })));

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.28, 24), gold);
  cap.position.y = -len + 0.02;
  pivot.add(cap);

  const ballMat = new THREE.MeshPhysicalMaterial({
    color, metalness: 0.4, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6,
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.55, 56, 56), ballMat);
  ball.position.y = -len - 0.5;
  pivot.add(ball);
  return pivot;
};

// ─── Reindeer built from primitives (faces +x) ───────────────────────────────
const buildReindeer = (mats) => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.3, 8, 16), mats.fur);
  body.rotation.z = Math.PI / 2;
  g.add(body);

  const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.7, 6, 12), mats.fur);
  neck.position.set(0.95, 0.55, 0);
  neck.rotation.z = -0.9;
  g.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 24), mats.fur);
  head.scale.set(1.35, 0.85, 0.8);
  head.position.set(1.4, 1.05, 0);
  g.add(head);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), mats.nose);
  nose.position.set(1.78, 1.02, 0);
  g.add(nose);

  for (const [x, z] of [[0.6, 0.2], [0.6, -0.2], [-0.6, 0.2], [-0.6, -0.2]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 1.1, 8), mats.fur);
    leg.position.set(x, -0.85, z);
    g.add(leg);
  }

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), mats.white);
  tail.position.set(-0.85, 0.15, 0);
  g.add(tail);

  const branch = (pts) =>
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 16, 0.03, 6),
      mats.antler
    );
  g.add(branch([[1.35, 1.3, 0.12], [1.45, 1.7, 0.18], [1.25, 2.05, 0.22]]));
  g.add(branch([[1.3, 1.3, -0.12], [1.42, 1.62, -0.2], [1.7, 1.85, -0.22]]));
  return g;
};

// ─── Procedural sleigh with Santa and reindeer team ──────────────────────────
const buildSleighRig = (mats) => {
  const root = new THREE.Group();

  // Tub: side profile extruded for real depth
  const outline = new THREE.Shape();
  outline.moveTo(-2.8, 1.6);
  outline.lineTo(3.0, 1.6);
  outline.quadraticCurveTo(3.4, 0.6, 2.2, -0.2);
  outline.lineTo(-2.0, -0.2);
  outline.quadraticCurveTo(-2.9, 0.4, -2.8, 1.6);
  const bodyGeo = new THREE.ExtrudeGeometry(outline, {
    depth: 2.2, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 5, curveSegments: 24,
  });
  bodyGeo.center();
  root.add(new THREE.Mesh(bodyGeo, mats.red));

  // Gold rim on the front and back edges
  for (const z of [1.3, -1.3]) {
    const rim = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.9, 1.6, z), new THREE.Vector3(0, 1.66, z), new THREE.Vector3(3.0, 1.6, z),
    ]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(rim, 40, 0.07, 8), mats.gold));
  }

  // Curved runners with upturned front, plus struts
  for (const z of [-0.9, 0.9]) {
    const runner = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.7, 0.05, z), new THREE.Vector3(-1.6, -1.05, z),
      new THREE.Vector3(1.6, -1.05, z), new THREE.Vector3(3.6, 0.2, z), new THREE.Vector3(4.1, 1.0, z),
    ]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(runner, 60, 0.085, 10), mats.gold));
    for (const x of [-1.4, 1.4]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.8, 0.15), mats.gold);
      strut.position.set(x, -0.6, z);
      root.add(strut);
    }
  }

  // Leather seat
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 2.0), mats.leather);
  seat.position.set(-0.3, 1.3, 0);
  root.add(seat);

  // Presents in the back of the sleigh
  const g1 = createGift(0xc8102e, 0xffd36b);
  g1.scale.setScalar(0.55);
  g1.position.set(-2.0, 1.65, -0.3);
  root.add(g1);
  const g2 = createGift(0x1f6e4c, 0xfff3d1);
  g2.scale.setScalar(0.45);
  g2.position.set(-1.45, 1.6, 0.5);
  root.add(g2);

  // Santa
  const santa = new THREE.Group();
  santa.position.set(0.1, 1.4, 0);
  root.add(santa);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.9, 8, 20), mats.red);
  torso.position.y = 0.95;
  santa.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 32), mats.skin);
  head.position.set(0, 1.9, 0);
  santa.add(head);

  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), mats.white);
  beard.scale.set(1.1, 1.2, 0.75);
  beard.position.set(0.12, 1.68, 0.16);
  santa.add(beard);

  for (const x of [0.22, 0.38]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), mats.black);
    eye.position.set(x, 1.98, 0.3);
    santa.add(eye);
  }

  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.95, 32), mats.red);
  hat.position.set(0.15, 2.35, 0);
  hat.rotation.z = -0.32;
  santa.add(hat);

  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.09, 16, 40), mats.white);
  brim.rotation.x = Math.PI / 2;
  brim.position.set(0.1, 2.1, 0);
  santa.add(brim);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), mats.white);
  pom.position.set(0.33, 2.8, 0);
  santa.add(pom);

  // Waving arm, pivoting at the shoulder
  const shoulder = new THREE.Group();
  shoulder.position.set(0.35, 1.45, 0.35);
  santa.add(shoulder);
  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.55, 6, 12), mats.red);
  arm.position.set(0.25, -0.28, 0);
  shoulder.add(arm);
  const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), mats.white);
  mitten.position.set(0.25, -0.62, 0);
  shoulder.add(mitten);
  shoulder.rotation.z = -0.9;

  // Reindeer team in front, with reins
  const deerSpecs = [
    { x: 4.6, y: 0.9, z: -0.9 },
    { x: 6.0, y: 1.4, z: 0 },
    { x: 7.4, y: 0.9, z: 0.9 },
  ];
  for (const d of deerSpecs) {
    const deer = buildReindeer(mats);
    deer.scale.setScalar(0.75);
    deer.position.set(d.x, d.y, d.z);
    root.add(deer);
    const rein = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(1.0, 1.4, d.z * 0.4),
        new THREE.Vector3(d.x + 0.6, d.y + 0.4, d.z),
      ]),
      mats.rein
    );
    root.add(rein);
  }

  return { root, shoulder };
};

// ─── Component ────────────────────────────────────────────────────────────────
export const ChristmasBackdrop = () => {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.innerWidth < 600;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !mobile, alpha: true, powerPreference: "high-performance" });
    } catch {
      return undefined; // WebGL not available: the CSS wash still shows
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 300);
    camera.position.set(0, 0, CAM_Z);

    const key = new THREE.DirectionalLight(0xfff0d0, 1.8);
    key.position.set(-6, 10, 12);
    const rim = new THREE.DirectionalLight(0xa6f0da, 0.8);
    rim.position.set(10, -4, -8);
    scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.25));

    const glow = makeGlowTexture();
    const mats = makeMaterials();
    const state = { aspect: 1 };

    // ── Snow: depth-sorted flakes, falling and swaying ──
    const SNOW_COUNT = mobile ? 260 : 620;
    const snowPos = new Float32Array(SNOW_COUNT * 3);
    const snowData = Array.from({ length: SNOW_COUNT }, () => ({
      nx: rnd(-1.1, 1.1), ny: rnd(-1.1, 1.1), z: rnd(-14, 9),
      speed: rnd(0.7, 1.8), sway: rnd(0.4, 1.2), freq: rnd(0.4, 1.0), phase: rnd(0, Math.PI * 2),
    }));
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
    const snow = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({ map: glow, color: 0xffffff, size: 0.32, sizeAttenuation: true, transparent: true, opacity: 0.85, depthWrite: false })
    );
    scene.add(snow);

    // ── Bokeh: warm drifting light orbs ──
    const BOKEH_COUNT = mobile ? 12 : 26;
    const bokehPos = new Float32Array(BOKEH_COUNT * 3);
    const bokehCol = new Float32Array(BOKEH_COUNT * 3);
    const palette = [[1, 0.82, 0.45], [1, 0.6, 0.55], [0.6, 1, 0.85], [1, 0.95, 0.8]];
    const bokehData = Array.from({ length: BOKEH_COUNT }, (_, i) => {
      const c = pick(palette);
      bokehCol.set(c, i * 3);
      return { nx: rnd(-1, 1), ny: rnd(-1, 1), z: rnd(-12, -2), drift: rnd(0.5, 1.2), phase: rnd(0, 6.28) };
    });
    const bokehGeo = new THREE.BufferGeometry();
    bokehGeo.setAttribute("position", new THREE.BufferAttribute(bokehPos, 3));
    bokehGeo.setAttribute("color", new THREE.BufferAttribute(bokehCol, 3));
    const bokeh = new THREE.Points(
      bokehGeo,
      new THREE.PointsMaterial({ map: glow, vertexColors: true, size: 2.4, sizeAttenuation: true, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    scene.add(bokeh);

    // ── Gift boxes floating at the page edges ──
    const GIFT_SPECS = [
      { nx: -0.86, ny: -0.55, z: 1.5, s: 1.5, body: 0xc8102e, rib: 0xffd36b, spin: 0.35 },
      { nx: 0.88, ny: -0.42, z: 2.5, s: 1.8, body: 0x1f6e4c, rib: 0xfff3d1, spin: -0.3 },
      { nx: -0.9, ny: 0.25, z: -4, s: 1.0, body: 0xe0a526, rib: 0xb3121f, spin: 0.5 },
      { nx: 0.9, ny: 0.3, z: -6, s: 1.2, body: 0x1f6e4c, rib: 0xffd36b, spin: -0.4 },
      { nx: 0.0, ny: -0.9, z: -2, s: 1.1, body: 0xc8102e, rib: 0xfff3d1, spin: 0.25 },
    ];
    const gifts = GIFT_SPECS.slice(0, mobile ? 3 : GIFT_SPECS.length).map((g, i) => {
      const obj = createGift(g.body, g.rib);
      obj.scale.setScalar(g.s);
      scene.add(obj);
      return { ...g, obj, phase: i * 1.7 };
    });

    // ── Baubles hanging from the top edge ──
    const BAUBLE_COUNT = mobile ? 5 : 9;
    const baubles = Array.from({ length: BAUBLE_COUNT }, (_, i) => {
      const pivot = createBauble(pick(BAUBLE_COLORS), mats.gold);
      scene.add(pivot);
      return {
        pivot,
        nx: -0.92 + (1.84 * (i + 0.5)) / BAUBLE_COUNT + rnd(-0.03, 0.03),
        z: rnd(-2, 3),
        phase: rnd(0, Math.PI * 2),
        speed: rnd(1.2, 1.8),
      };
    });

    // ── Sleigh flying across, with Santa waving ──
    const sleighFlight = new THREE.Group();
    const sleighRig = new THREE.Group();
    sleighRig.scale.setScalar(0.55);
    sleighFlight.add(sleighRig);
    scene.add(sleighFlight);

    let santaArm = null;
    const procedural = buildSleighRig(mats);
    santaArm = procedural.shoulder;
    sleighRig.add(procedural.root);

    let alive = true;
    if (SLEIGH_MODEL_URL) {
      new GLTFLoader().load(
        SLEIGH_MODEL_URL,
        (gltf) => {
          if (!alive) return;
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          model.position.sub(center);
          model.scale.setScalar(7 / size.x);
          sleighRig.clear();
          sleighRig.add(model);
          santaArm = null;
        },
        undefined,
        () => {}
      );
    }

    // ── Layout and frame updates ──
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      state.aspect = camera.aspect;
      if (reduce) {
        animate(0, 0);
        renderer.render(scene, camera);
      }
    };

    const animate = (t, dt) => {
      // Snow
      for (let i = 0; i < SNOW_COUNT; i++) {
        const d = snowData[i];
        d.ny -= d.speed * dt * 0.05;
        if (d.ny < -1.08) {
          d.ny = 1.08;
          d.nx = rnd(-1.1, 1.1);
        }
        const h = visH(d.z);
        const nx = d.nx + Math.sin(t * d.freq + d.phase) * d.sway * 0.03;
        snowPos[i * 3] = nx * h * state.aspect;
        snowPos[i * 3 + 1] = d.ny * h;
        snowPos[i * 3 + 2] = d.z;
      }
      snowGeo.attributes.position.needsUpdate = true;

      // Bokeh
      for (let i = 0; i < BOKEH_COUNT; i++) {
        const d = bokehData[i];
        const h = visH(d.z);
        const nx = d.nx + Math.sin(t * 0.15 * d.drift + d.phase) * 0.08;
        const ny = d.ny + Math.cos(t * 0.12 * d.drift + d.phase) * 0.06;
        bokehPos[i * 3] = nx * h * state.aspect;
        bokehPos[i * 3 + 1] = ny * h;
        bokehPos[i * 3 + 2] = d.z;
      }
      bokehGeo.attributes.position.needsUpdate = true;

      // Gifts: float, bob and turn
      for (const g of gifts) {
        const h = visH(g.z);
        g.obj.position.set(
          g.nx * h * state.aspect,
          (g.ny + Math.sin(t * 0.6 + g.phase) * 0.03) * h,
          g.z
        );
        g.obj.rotation.y += g.spin * dt;
        g.obj.rotation.x = Math.sin(t * 0.5 + g.phase) * 0.18;
      }

      // Baubles: swing from the top edge
      for (const b of baubles) {
        const h = visH(b.z);
        b.pivot.position.set(b.nx * h * state.aspect, 1.02 * h, b.z);
        b.pivot.rotation.z = Math.sin(t * b.speed + b.phase) * 0.16;
      }

      // Sleigh: flies across, then rests off-screen
      const h = visH(SLEIGH_Z);
      const W = h * state.aspect;
      const p = (t % CYCLE) / CYCLE;
      const flying = p < FLY_SHARE;
      sleighFlight.visible = flying;
      if (flying) {
        const q = p / FLY_SHARE;
        sleighFlight.position.set(lerp(-W - 12, W + 12, q), h * 0.38 + Math.sin(t * 2.1) * 0.2, SLEIGH_Z);
        sleighFlight.rotation.z = Math.sin(t * 2.1) * 0.035;
      }
      if (santaArm) santaArm.rotation.z = -0.9 + Math.sin(t * 3.2) * 0.18;
    };

    let raf = 0;
    let running = false;
    let last = performance.now();
    let clock = 0;

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      clock += dt;
      animate(clock, dt);
      renderer.render(scene, camera);
      if (running) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (reduce || running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    onResize();
    if (reduce) {
      animate(0, 0);
      renderer.render(scene, camera);
    } else {
      start();
    }

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      alive = false;
      stop();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        const list = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        list.forEach((m) => m.dispose());
      });
      Object.values(mats).forEach((m) => m.dispose());
      glow.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <>
      <div className="xs-wash" aria-hidden="true" />
      <div ref={hostRef} className="xs-canvas-host" aria-hidden="true" />
    </>
  );
};

// ─── Styles (inject with <style>{christmasStyles}</style>) ────────────────────
export const christmasStyles = `
/* Warm wash: sits behind the whole page */
.xs-wash { position:fixed; inset:-20%; z-index:0; pointer-events:none;
  background:
    radial-gradient(40% 35% at 20% 30%, rgba(255,214,140,.38), transparent 70%),
    radial-gradient(38% 34% at 80% 25%, rgba(140,230,200,.3), transparent 70%),
    radial-gradient(45% 40% at 50% 85%, rgba(255,140,160,.22), transparent 70%),
    linear-gradient(180deg,#fffdf6 0%,#f2fbf8 100%);
  animation:xs-wash 22s ease-in-out infinite alternate; }
@keyframes xs-wash {
  from { transform:translate3d(-3%,0,0) scale(1); }
  to   { transform:translate3d(3%,-2%,0) scale(1.06); }
}

/* 3D scene: floats above the page, never blocks clicks */
.xs-canvas-host { position:fixed; inset:0; z-index:40; pointer-events:none; overflow:hidden; }
.xs-canvas-host canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }

/* Page content sits above the wash */
.hp.xmas-on { position:relative; z-index:1; perspective:1200px; }

/* Sections rise in with 3D as they scroll into view (browsers without scroll timelines show them normally) */
@supports (animation-timeline: view()) {
  .xmas-on .hp-section {
    animation: xs-rise linear both;
    animation-timeline: view();
    animation-range: entry 0% cover 30%;
  }
}
@keyframes xs-rise {
  from { opacity:0; transform:translate3d(0,70px,0) rotateX(14deg); }
  to   { opacity:1; transform:none; }
}

.xmas-on .hp-stage { box-shadow:0 30px 60px -32px rgba(120,40,20,.4); }

/* Shimmering gold headings */
.xs-h { background:linear-gradient(100deg,#0b2a33 0%,#0b2a33 40%,#b8860b 50%,#0b2a33 60%,#0b2a33 100%);
  background-size:250% 100%; -webkit-background-clip:text; background-clip:text; color:transparent;
  animation:xs-shine 6s linear infinite; }
.xs-h--light { background:linear-gradient(100deg,#0b2a33 0%,#0b2a33 40%,#fff6d6 50%,#0b2a33 60%,#0b2a33 100%);
  background-size:250% 100%; -webkit-background-clip:text; background-clip:text; color:transparent; }
@keyframes xs-shine { 0% { background-position:120% 0; } 100% { background-position:-120% 0; } }

/* 3D tilt on product cards */
.xmas-on .hp-tile, .xmas-on .hp-row { transition:transform .45s ease, box-shadow .45s ease; transform-style:preserve-3d; }
.xmas-on .hp-tile:hover { transform:perspective(900px) rotateX(5deg) rotateY(-6deg) translateY(-6px); box-shadow:0 22px 30px -20px rgba(11,42,51,.45); }
.xmas-on .hp-row:hover { transform:perspective(900px) rotateX(3deg) rotateY(-4deg) translateY(-3px); box-shadow:0 16px 24px -18px rgba(11,42,51,.4); }
.xmas-on .hp-arch { box-shadow:0 10px 24px -14px rgba(120,60,20,.35); }
.xmas-on .hp-arch-item:hover .hp-arch { transform:perspective(600px) rotateY(10deg); }

/* Flash band glow, button sweep, countdown tick */
.xmas-on .hp-flash { animation:xs-flash-glow 3.2s ease-in-out infinite; }
@keyframes xs-flash-glow {
  0%, 100% { box-shadow:0 0 0 0 rgba(255,180,31,0); }
  50%      { box-shadow:0 18px 50px -12px rgba(255,180,31,.65); }
}
.xmas-on .hp-btn::after { content:""; position:absolute; top:0; bottom:0; left:-60%; width:40%;
  background:linear-gradient(100deg, transparent, rgba(255,255,255,.45), transparent);
  transform:skewX(-20deg); animation:xs-sweep 3.5s ease-in-out infinite; }
@keyframes xs-sweep { 0%, 60% { left:-60%; } 100% { left:130%; } }
.xmas-on .hp-clock span { animation:xs-tick 1s ease-in-out infinite; }
.xmas-on .hp-clock span:nth-child(2) { animation-delay:.1s; }
.xmas-on .hp-clock span:nth-child(3) { animation-delay:.2s; }
.xmas-on .hp-clock span:nth-child(4) { animation-delay:.3s; }
@keyframes xs-tick { 0%, 100% { transform:translateY(0); } 50% { transform:translateY(-3px); } }

/* Mobile: lighter effects, no heavy 3D tilt */
@media (max-width:600px) {
  .xmas-on .hp-flash { animation:none; }
  .xmas-on .hp-tile:hover { transform:translateY(-3px); }
  .xs-wash { animation-duration:30s; }
}

/* Reduced motion: keep layout, stop movement */
@media (prefers-reduced-motion:reduce) {
  .xs-wash, .xs-h, .xmas-on .hp-btn::after, .xmas-on .hp-flash, .xmas-on .hp-clock span { animation:none !important; }
  .xmas-on .hp-section { animation:none !important; }
}
`;