/* =====================================================
   MECHERIA SHOPPING — Three.js Hero Scene
   Floating shopping packages + soft particles
   ===================================================== */

import * as THREE from 'three';

const canvas = document.getElementById('heroCanvas');
if (canvas) initHero();

function initHero() {
  const scene = new THREE.Scene();

  // ---- camera ----
  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 9);

  // ---- renderer ----
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  // ---- lights ----
  const ambient = new THREE.AmbientLight(0xfff5ec, 0.7);
  scene.add(ambient);

  const key = new THREE.DirectionalLight(0xffd6a5, 1.4);
  key.position.set(5, 6, 5);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xff8a9b, 1.1);
  rim.position.set(-6, 2, -3);
  scene.add(rim);

  const fill = new THREE.PointLight(0xffb88c, 1.2, 20);
  fill.position.set(0, 0, 4);
  scene.add(fill);

  // ---- groups ----
  const world = new THREE.Group();
  scene.add(world);

  // ===== build a stylized "shopping package" =====
  function makePackage(color, ribbonColor) {
    const group = new THREE.Group();

    // box
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const boxMat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.35,
      metalness: 0.05,
      clearcoat: 0.4,
      clearcoatRoughness: 0.3,
      sheen: 0.6,
      sheenColor: new THREE.Color(0xffffff),
    });
    const box = new THREE.Mesh(boxGeo, boxMat);
    group.add(box);

    // ribbon — two thin boxes that wrap the package
    const ribMat = new THREE.MeshPhysicalMaterial({
      color: ribbonColor,
      roughness: 0.3,
      metalness: 0.1,
      sheen: 1,
      sheenColor: new THREE.Color(0xffffff),
    });
    const ribbonH = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.16, 1.04), ribMat);
    group.add(ribbonH);
    const ribbonV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.04, 1.04), ribMat);
    group.add(ribbonV);

    // bow knot on top
    const knot = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      ribMat
    );
    knot.position.y = 0.55;
    group.add(knot);

    // bow loops
    const loopGeo = new THREE.TorusGeometry(0.14, 0.045, 12, 24);
    const loop1 = new THREE.Mesh(loopGeo, ribMat);
    loop1.position.set(-0.13, 0.6, 0);
    loop1.rotation.z = Math.PI / 4;
    group.add(loop1);
    const loop2 = new THREE.Mesh(loopGeo, ribMat);
    loop2.position.set(0.13, 0.6, 0);
    loop2.rotation.z = -Math.PI / 4;
    group.add(loop2);

    return group;
  }

  // ===== build a stylized "shopping bag" =====
  function makeBag(color) {
    const group = new THREE.Group();

    const bodyGeo = new THREE.BoxGeometry(1, 1.1, 0.45);
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.6,
      metalness: 0,
      sheen: 0.8,
      sheenColor: new THREE.Color(0xffffff),
      clearcoat: 0.2,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    group.add(body);

    // handles
    const handleMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff5ec,
      roughness: 0.4,
      metalness: 0.1,
    });
    const handleGeo = new THREE.TorusGeometry(0.22, 0.025, 12, 32, Math.PI);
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

  // ===== build a heart =====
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
      bevelSegments: 4,
      bevelSize: 0.06,
      bevelThickness: 0.06,
    });
    geo.center();
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xff6f91,
      roughness: 0.25,
      metalness: 0.1,
      clearcoat: 0.6,
      sheen: 1,
      sheenColor: new THREE.Color(0xffffff),
    });
    return new THREE.Mesh(geo, mat);
  }

  // ===== sphere/orb =====
  function makeOrb(color, size = 0.5) {
    const geo = new THREE.SphereGeometry(size, 48, 48);
    const mat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.15,
      metalness: 0.05,
      clearcoat: 1,
      transmission: 0.2,
      ior: 1.4,
      sheen: 1,
      sheenColor: new THREE.Color(0xffffff),
    });
    return new THREE.Mesh(geo, mat);
  }

  // ===== torus =====
  function makeTorus(color) {
    const geo = new THREE.TorusGeometry(0.45, 0.14, 24, 64);
    const mat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.3,
      metalness: 0.2,
      clearcoat: 0.7,
    });
    return new THREE.Mesh(geo, mat);
  }

  // ===== add all shapes =====
  const objects = [];

  const items = [
    { mesh: makePackage(0xff8a9b, 0xfff5ec), pos: [-3.5, 1.4, 0], scale: 1 },
    { mesh: makePackage(0xffb88c, 0xff6f91), pos: [3.4, -0.9, -1], scale: 1.15 },
    { mesh: makePackage(0xffd6a5, 0xff8a9b), pos: [2.8, 1.8, -2], scale: 0.85 },
    { mesh: makeBag(0xff6f91), pos: [-2.5, -1.6, -1], scale: 1.05 },
    { mesh: makeBag(0xffb88c), pos: [4.5, 0.6, -3], scale: 0.9 },
    { mesh: makeHeart(), pos: [-4, -0.2, -1], scale: 1 },
    { mesh: makeHeart(), pos: [3.6, 2.2, 0.5], scale: 0.6 },
    { mesh: makeOrb(0xffd6a5, 0.35), pos: [-1.5, 2.4, -2], scale: 1 },
    { mesh: makeOrb(0xff8a9b, 0.25), pos: [1.5, -2.2, -1], scale: 1 },
    { mesh: makeOrb(0xfff5ec, 0.2), pos: [-3.2, 2.4, -3], scale: 1 },
    { mesh: makeTorus(0xff8a9b), pos: [-1.8, -2.3, -2], scale: 0.9 },
    { mesh: makeTorus(0xffb88c), pos: [4.2, 2, -2], scale: 0.7 },
  ];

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
  const particleCount = 240;
  const pPositions = new Float32Array(particleCount * 3);
  const pColors = new Float32Array(particleCount * 3);
  const palette = [
    new THREE.Color(0xff8a9b),
    new THREE.Color(0xffb88c),
    new THREE.Color(0xffd6a5),
    new THREE.Color(0xff6f91),
    new THREE.Color(0xfff5ec),
  ];

  for (let i = 0; i < particleCount; i++) {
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
    size: 0.08,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // ===== mouse parallax =====
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('mousemove', (e) => {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // ===== scroll-driven camera ===== 
  let scrollY = 0;
  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
  });

  // ===== resize =====
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ===== loop =====
  const clock = new THREE.Clock();
  function tick() {
    const t = clock.getElapsedTime();

    // smooth mouse
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;

    // animate objects
    objects.forEach((o) => {
      const u = o.userData;
      o.position.y = u.baseY + Math.sin(t * u.floatSpeed + u.offset) * u.floatRange;
      o.rotation.x += u.rotSpeed.x * 0.005;
      o.rotation.y += u.rotSpeed.y * 0.005;
      o.rotation.z += u.rotSpeed.z * 0.005;
    });

    // parallax tilt the world
    world.rotation.y = mouse.x * 0.18;
    world.rotation.x = -mouse.y * 0.12;

    // particles drift
    particles.rotation.y = t * 0.02;
    particles.rotation.x = mouse.y * 0.05;

    // scroll push
    world.position.y = scrollY * 0.0015;
    camera.position.z = 9 + scrollY * 0.001;

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();
}
