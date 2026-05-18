/* =====================================================
   MECHERIA SHOPPING — Three.js Hero Scene (mobile-tuned)
   - Adaptive quality based on device
   - Pauses when off-screen / tab hidden
   - Lower DPR + smaller geometries on mobile
   - Touch-driven parallax instead of mousemove
   ===================================================== */

import * as THREE from 'three';

const canvas = document.getElementById('heroCanvas');
if (canvas) initHero();

function initHero() {
  // ---- device profile ----
  const w = window.innerWidth;
  const isMobile = w <= 900;
  const isSmall = w <= 480;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // tier knobs
  const TIER = {
    dprCap: isMobile ? 1.5 : 2,
    antialias: !isMobile,
    objectCount: isSmall ? 6 : (isMobile ? 8 : 12),
    particleCount: isSmall ? 60 : (isMobile ? 110 : 240),
    sphereSegs: isMobile ? 24 : 48,
    torusSegs: isMobile ? 32 : 64,
    torusTubes: isMobile ? 14 : 24,
    useTransmission: !isMobile, // transmission is expensive on mobile
    useSheen: !isMobile,
    useClearcoat: !isMobile,
  };

  // ---- scene & camera ----
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, isMobile ? 10.5 : 9);

  // ---- renderer ----
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: TIER.antialias,
    alpha: true,
    powerPreference: isMobile ? 'low-power' : 'high-performance',
    stencil: false,
    depth: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, TIER.dprCap));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  // ---- lights ----
  scene.add(new THREE.AmbientLight(0xfff5ec, 0.7));

  const key = new THREE.DirectionalLight(0xffd6a5, 1.4);
  key.position.set(5, 6, 5);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xff8a9b, 1.1);
  rim.position.set(-6, 2, -3);
  scene.add(rim);

  if (!isMobile) {
    const fill = new THREE.PointLight(0xffb88c, 1.2, 20);
    fill.position.set(0, 0, 4);
    scene.add(fill);
  }

  const world = new THREE.Group();
  scene.add(world);

  // ---- material factory (cheaper on mobile) ----
  function physMat(opts) {
    const base = {
      color: opts.color,
      roughness: opts.roughness ?? 0.4,
      metalness: opts.metalness ?? 0.05,
    };
    if (TIER.useClearcoat && opts.clearcoat) {
      base.clearcoat = opts.clearcoat;
      base.clearcoatRoughness = opts.clearcoatRoughness ?? 0.3;
    }
    if (TIER.useSheen && opts.sheen) {
      base.sheen = opts.sheen;
      base.sheenColor = new THREE.Color(0xffffff);
    }
    if (TIER.useTransmission && opts.transmission) {
      base.transmission = opts.transmission;
      base.ior = opts.ior ?? 1.4;
    }
    return new THREE.MeshPhysicalMaterial(base);
  }

  // ===== shapes =====
  function makePackage(color, ribbonColor) {
    const group = new THREE.Group();
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      physMat({ color, roughness: 0.35, clearcoat: 0.4, sheen: 0.6 })
    );
    group.add(box);

    const ribMat = physMat({ color: ribbonColor, roughness: 0.3, metalness: 0.1, sheen: 1 });
    group.add(new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.16, 1.04), ribMat));
    group.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.04, 1.04), ribMat));

    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), ribMat);
    knot.position.y = 0.55;
    group.add(knot);

    if (!isSmall) {
      const loopGeo = new THREE.TorusGeometry(0.14, 0.045, 10, 20);
      const loop1 = new THREE.Mesh(loopGeo, ribMat);
      loop1.position.set(-0.13, 0.6, 0);
      loop1.rotation.z = Math.PI / 4;
      group.add(loop1);
      const loop2 = new THREE.Mesh(loopGeo, ribMat);
      loop2.position.set(0.13, 0.6, 0);
      loop2.rotation.z = -Math.PI / 4;
      group.add(loop2);
    }

    return group;
  }

  function makeBag(color) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1.1, 0.45),
      physMat({ color, roughness: 0.6, sheen: 0.8, clearcoat: 0.2 })
    );
    group.add(body);

    const handleMat = physMat({ color: 0xfff5ec, roughness: 0.4, metalness: 0.1 });
    const handleGeo = new THREE.TorusGeometry(0.22, 0.025, 10, 24, Math.PI);
    const h1 = new THREE.Mesh(handleGeo, handleMat);
    h1.position.set(-0.22, 0.55, 0);
    h1.rotation.x = -Math.PI / 2;
    group.add(h1);
    const h2 = new THREE.Mesh(handleGeo, handleMat);
    h2.position.set(0.22, 0.55, 0);
    h2.rotation.x = -Math.PI / 2;
    group.add(h2);

    return group;
  }

  function makeHeart() {
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0);
    heartShape.bezierCurveTo(0, 0.3, -0.5, 0.5, -0.5, 0);
    heartShape.bezierCurveTo(-0.5, -0.4, 0, -0.5, 0, -0.7);
    heartShape.bezierCurveTo(0, -0.5, 0.5, -0.4, 0.5, 0);
    heartShape.bezierCurveTo(0.5, 0.5, 0, 0.3, 0, 0);

    const geo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelSegments: isMobile ? 2 : 4,
      bevelSize: 0.06,
      bevelThickness: 0.06,
      curveSegments: isMobile ? 8 : 12,
    });
    geo.center();
    return new THREE.Mesh(
      geo,
      physMat({ color: 0xff6f91, roughness: 0.25, metalness: 0.1, clearcoat: 0.6, sheen: 1 })
    );
  }

  function makeOrb(color, size = 0.5) {
    return new THREE.Mesh(
      new THREE.SphereGeometry(size, TIER.sphereSegs, TIER.sphereSegs),
      physMat({
        color, roughness: 0.15, metalness: 0.05, clearcoat: 1,
        transmission: 0.2, sheen: 1,
      })
    );
  }

  function makeTorus(color) {
    return new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.14, TIER.torusTubes, TIER.torusSegs),
      physMat({ color, roughness: 0.3, metalness: 0.2, clearcoat: 0.7 })
    );
  }

  // ===== select objects per tier =====
  const objects = [];
  const allItems = [
    { mesh: makePackage(0xff8a9b, 0xfff5ec), pos: [-3.5, 1.4, 0], scale: 1 },
    { mesh: makePackage(0xffb88c, 0xff6f91), pos: [3.4, -0.9, -1], scale: 1.15 },
    { mesh: makeHeart(), pos: [-4, -0.2, -1], scale: 1 },
    { mesh: makeBag(0xff6f91), pos: [-2.5, -1.6, -1], scale: 1.05 },
    { mesh: makeOrb(0xffd6a5, 0.35), pos: [-1.5, 2.4, -2], scale: 1 },
    { mesh: makePackage(0xffd6a5, 0xff8a9b), pos: [2.8, 1.8, -2], scale: 0.85 },
    { mesh: makeBag(0xffb88c), pos: [4.5, 0.6, -3], scale: 0.9 },
    { mesh: makeHeart(), pos: [3.6, 2.2, 0.5], scale: 0.6 },
    { mesh: makeOrb(0xff8a9b, 0.25), pos: [1.5, -2.2, -1], scale: 1 },
    { mesh: makeOrb(0xfff5ec, 0.2), pos: [-3.2, 2.4, -3], scale: 1 },
    { mesh: makeTorus(0xff8a9b), pos: [-1.8, -2.3, -2], scale: 0.9 },
    { mesh: makeTorus(0xffb88c), pos: [4.2, 2, -2], scale: 0.7 },
  ];
  const items = allItems.slice(0, TIER.objectCount);

  items.forEach((it, idx) => {
    it.mesh.position.set(...it.pos);
    it.mesh.scale.setScalar(it.scale);
    it.mesh.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );
    it.mesh.userData = {
      baseY: it.pos[1],
      floatSpeed: 0.5 + Math.random() * 0.6,
      floatRange: 0.15 + Math.random() * 0.2,
      rotSpeed: {
        x: (Math.random() - 0.5) * 0.4,
        y: (Math.random() - 0.5) * 0.5,
        z: (Math.random() - 0.5) * 0.3,
      },
      offset: idx * 0.6,
    };
    world.add(it.mesh);
    objects.push(it.mesh);
  });

  // ===== particles =====
  const pPositions = new Float32Array(TIER.particleCount * 3);
  const pColors = new Float32Array(TIER.particleCount * 3);
  const palette = [
    new THREE.Color(0xff8a9b),
    new THREE.Color(0xffb88c),
    new THREE.Color(0xffd6a5),
    new THREE.Color(0xff6f91),
    new THREE.Color(0xfff5ec),
  ];
  for (let i = 0; i < TIER.particleCount; i++) {
    pPositions[i * 3]     = (Math.random() - 0.5) * 18;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
    const c = palette[Math.floor(Math.random() * palette.length)];
    pColors[i * 3]     = c.r;
    pColors[i * 3 + 1] = c.g;
    pColors[i * 3 + 2] = c.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
  const pMat = new THREE.PointsMaterial({
    size: isMobile ? 0.1 : 0.08,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // ===== input =====
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!isMobile && !reduceMotion) {
    window.addEventListener('mousemove', (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  // touch tilt parallax — only over hero, only one finger, doesn't block scroll
  if (isMobile && !reduceMotion) {
    const hero = canvas.parentElement;
    hero.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      const r = hero.getBoundingClientRect();
      mouse.tx = ((t.clientX - r.left) / r.width - 0.5) * 1.2;
      mouse.ty = ((t.clientY - r.top) / r.height - 0.5) * 1.2;
    }, { passive: true });
  }

  // ===== scroll =====
  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

  // ===== resize (debounced) =====
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    }, 150);
  }, { passive: true });

  // ===== visibility / pause when hero off-screen =====
  let heroInView = true;
  let docVisible = true;

  const visIO = new IntersectionObserver((entries) => {
    heroInView = entries[0].isIntersecting;
  }, { threshold: 0 });
  visIO.observe(canvas);

  document.addEventListener('visibilitychange', () => {
    docVisible = !document.hidden;
  });

  // ===== loop (frame-rate aware, pause-aware) =====
  const clock = new THREE.Clock();
  let running = true;

  function tick() {
    if (!running) return;
    requestAnimationFrame(tick);
    if (!heroInView || !docVisible) return; // skip render

    const t = clock.getElapsedTime();

    // smooth mouse / touch
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;

    if (!reduceMotion) {
      objects.forEach((o) => {
        const u = o.userData;
        o.position.y = u.baseY + Math.sin(t * u.floatSpeed + u.offset) * u.floatRange;
        o.rotation.x += u.rotSpeed.x * 0.005;
        o.rotation.y += u.rotSpeed.y * 0.005;
        o.rotation.z += u.rotSpeed.z * 0.005;
      });
      world.rotation.y = mouse.x * 0.18;
      world.rotation.x = -mouse.y * 0.12;
      particles.rotation.y = t * 0.02;
    }

    // scroll push (gentle)
    world.position.y = scrollY * (isMobile ? 0.0008 : 0.0015);
    camera.position.z = (isMobile ? 10.5 : 9) + scrollY * (isMobile ? 0.0006 : 0.001);

    renderer.render(scene, camera);
  }
  tick();

  // ===== cleanup on context loss =====
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    running = false;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    running = true;
    tick();
  });
}
