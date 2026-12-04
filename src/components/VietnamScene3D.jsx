import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const THEME_CONFIG = {
  hoian: {
    bg: new THREE.Color('#0d0510'),
    fog: new THREE.Color('#16081a'),
    keyColor: new THREE.Color('#ffbe55'),
    fillColor: new THREE.Color('#ff3d6e'),
    rimColor: new THREE.Color('#3be8b0'),
    waterColor: new THREE.Color('#09101f'),
    cameraPos: new THREE.Vector3(0, 3.0, 8.6),
  },
  dongson: {
    bg: new THREE.Color('#140a04'),
    fog: new THREE.Color('#211108'),
    keyColor: new THREE.Color('#ffd166'),
    fillColor: new THREE.Color('#e07a16'),
    rimColor: new THREE.Color('#ffb703'),
    waterColor: new THREE.Color('#140c05'),
    cameraPos: new THREE.Vector3(0.4, 3.8, 6.3),
  },
  tet: {
    bg: new THREE.Color('#180307'),
    fog: new THREE.Color('#29060c'),
    keyColor: new THREE.Color('#ffe066'),
    fillColor: new THREE.Color('#ff2e3b'),
    rimColor: new THREE.Color('#ff9f1c'),
    waterColor: new THREE.Color('#160509'),
    cameraPos: new THREE.Vector3(-0.5, 2.7, 9.0),
  },
};

function createDongSonDrumTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, size * 0.5);
  grad.addColorStop(0, '#ffe082');
  grad.addColorStop(0.28, '#c68b2c');
  grad.addColorStop(0.65, '#7e5217');
  grad.addColorStop(1, '#3f2708');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const rings = [58, 86, 128, 168, 206, 236];
  rings.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx % 2 === 0 ? '#ffe8a3' : '#331d05';
    ctx.lineWidth = idx === 2 ? 4 : 2.5;
    ctx.stroke();
  });

  // 12-ray Sun Star
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(10, -18);
    ctx.lineTo(-10, -18);
    ctx.closePath();
    ctx.fillStyle = '#fff0b3';
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fillStyle = '#fff7d6';
  ctx.fill();
  ctx.restore();

  // Lac bird motifs
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-14, -148);
    ctx.quadraticCurveTo(0, -162, 18, -146);
    ctx.quadraticCurveTo(4, -142, -14, -148);
    ctx.fillStyle = '#ffd966';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16, -146);
    ctx.lineTo(25, -143);
    ctx.lineTo(16, -141);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 212, cy + Math.sin(a) * 212);
    ctx.lineTo(cx + Math.cos(a) * 232, cy + Math.sin(a) * 232);
    ctx.strokeStyle = '#ffda75';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createGlowSpriteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255, 252, 230, 1)');
  g.addColorStop(0.28, 'rgba(255, 204, 92, 0.9)');
  g.addColorStop(0.65, 'rgba(255, 102, 51, 0.28)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildDongSonDrum(drumTex) {
  const group = new THREE.Group();
  const points = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.45, 0.0),
    new THREE.Vector2(1.48, 0.14),
    new THREE.Vector2(1.12, 0.65),
    new THREE.Vector2(1.06, 1.05),
    new THREE.Vector2(1.38, 1.38),
    new THREE.Vector2(1.52, 1.56),
    new THREE.Vector2(1.52, 1.66),
    new THREE.Vector2(0.0, 1.66),
  ];
  const bodyGeo = new THREE.LatheGeometry(points, 48);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xc2852d,
    metalness: 0.82,
    roughness: 0.3,
  });
  group.add(new THREE.Mesh(bodyGeo, bodyMat));

  const topGeo = new THREE.CircleGeometry(1.5, 48);
  const topMat = new THREE.MeshStandardMaterial({
    map: drumTex,
    bumpMap: drumTex,
    bumpScale: 0.05,
    metalness: 0.85,
    roughness: 0.25,
    emissive: new THREE.Color(0x3a2004),
    emissiveIntensity: 0.35,
  });
  const topMesh = new THREE.Mesh(topGeo, topMat);
  topMesh.rotation.x = -Math.PI / 2;
  topMesh.position.y = 1.665;
  group.add(topMesh);

  const handleGeo = new THREE.TorusGeometry(0.16, 0.036, 10, 24);
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const handle = new THREE.Mesh(handleGeo, bodyMat);
    handle.position.set(Math.cos(angle) * 1.24, 1.15, Math.sin(angle) * 1.24);
    handle.rotation.y = -angle + Math.PI / 2;
    group.add(handle);
  }

  return group;
}

function buildLantern(colorHex, scale = 1) {
  const group = new THREE.Group();
  const silkGeo = new THREE.SphereGeometry(0.42, 20, 16);
  silkGeo.scale(1, 1.22, 1);
  const silkMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 1.55, // HDR bloom target
    roughness: 0.4,
    metalness: 0.1,
  });
  group.add(new THREE.Mesh(silkGeo, silkMat));

  const capGeo = new THREE.CylinderGeometry(0.18, 0.2, 0.08, 16);
  const capMat = new THREE.MeshStandardMaterial({
    color: 0x2b1208,
    metalness: 0.5,
    roughness: 0.4,
  });
  const topCap = new THREE.Mesh(capGeo, capMat);
  topCap.position.y = 0.51;
  group.add(topCap);

  const botCap = new THREE.Mesh(capGeo, capMat);
  botCap.position.y = -0.51;
  group.add(botCap);

  const tasselGeo = new THREE.ConeGeometry(0.06, 0.35, 10);
  const tasselMat = new THREE.MeshStandardMaterial({
    color: 0xf5c451,
    emissive: 0xb87600,
    emissiveIntensity: 0.8,
  });
  const tassel = new THREE.Mesh(tasselGeo, tasselMat);
  tassel.position.y = -0.72;
  group.add(tassel);

  const cordGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.9, 6);
  const cord = new THREE.Mesh(cordGeo, tasselMat);
  cord.position.y = 0.96;
  group.add(cord);

  group.scale.setScalar(scale);
  return group;
}

function buildLotus(scale = 1) {
  const group = new THREE.Group();
  const petalGeo = new THREE.ConeGeometry(0.16, 0.45, 6);
  petalGeo.scale(1, 1, 0.35);

  const outerMat = new THREE.MeshStandardMaterial({
    color: 0xff6b9d,
    emissive: 0xb01e56,
    emissiveIntensity: 0.7,
    roughness: 0.35,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0xffb3cc,
    emissive: 0xe63973,
    emissiveIntensity: 0.95,
    roughness: 0.3,
  });

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const p = new THREE.Mesh(petalGeo, outerMat);
    p.position.set(Math.cos(a) * 0.22, 0.08, Math.sin(a) * 0.22);
    p.rotation.y = -a;
    p.rotation.z = -0.78;
    group.add(p);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const p = new THREE.Mesh(petalGeo, innerMat);
    p.scale.setScalar(0.8);
    p.position.set(Math.cos(a) * 0.13, 0.14, Math.sin(a) * 0.13);
    p.rotation.y = -a;
    p.rotation.z = -0.45;
    group.add(p);
  }

  const coreGeo = new THREE.SphereGeometry(0.1, 12, 10);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xffc300,
    emissiveIntensity: 2.2, // HDR bloom core
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.y = 0.15;
  group.add(core);

  const padGeo = new THREE.CircleGeometry(0.46, 20);
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x1e5c4a,
    roughness: 0.65,
  });
  const pad = new THREE.Mesh(padGeo, padMat);
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.01;
  group.add(pad);

  group.scale.setScalar(scale);
  return group;
}

export default function VietnamScene3D({ theme = 'hoian', burstSignal = 0 }) {
  const containerRef = useRef(null);
  const themeRef = useRef(theme);
  const triggerBurstRef = useRef(null);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (burstSignal > 0 && triggerBurstRef.current) {
      triggerBurstRef.current();
    }
  }, [burstSignal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const initialTheme = THEME_CONFIG[themeRef.current] || THEME_CONFIG.hoian;
    scene.background = initialTheme.bg.clone();
    scene.fog = new THREE.FogExp2(initialTheme.fog.getHex(), 0.038);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    camera.position.copy(initialTheme.cameraPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // HDR HalfFloatType EffectComposer + Selective UnrealBloomPass
    const renderTarget = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    const composer = new EffectComposer(renderer, renderTarget);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.38, // restrained bloom strength
      0.32, // tight radius
      0.95, // selective threshold so only hot cores & lanterns bloom
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    // Lighting
    const ambient = new THREE.AmbientLight(0xffe8c2, 0.48);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(initialTheme.keyColor, 2.1);
    keyLight.position.set(4, 8, 5);
    scene.add(keyLight);

    const fillLight = new THREE.PointLight(initialTheme.fillColor, 4.5, 22);
    fillLight.position.set(-4.5, 3.2, 3.5);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(initialTheme.rimColor, 3.8, 20);
    rimLight.position.set(4.5, 2.4, -3.8);
    scene.add(rimLight);

    // Reflective Lacquer Water Plane
    const waterGeo = new THREE.CircleGeometry(26, 64);
    const waterMat = new THREE.MeshStandardMaterial({
      color: initialTheme.waterColor,
      metalness: 0.88,
      roughness: 0.18,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.y = -0.02;
    scene.add(waterMesh);

    // Continuous Animated Water Ripple Rings
    const rippleRings = [];
    for (let i = 0; i < 3; i++) {
      const rGeo = new THREE.RingGeometry(1.65, 1.7, 64);
      const rMat = new THREE.MeshBasicMaterial({
        color: 0xf5c451,
        transparent: true,
        opacity: 0.4,
        side: THREE.DoubleSide,
      });
      const rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.rotation.x = -Math.PI / 2;
      rMesh.position.y = 0.005;
      scene.add(rMesh);
      rippleRings.push({ mesh: rMesh, mat: rMat, offset: i / 3 });
    }

    // Centerpiece: Dong Son Bronze Drum
    const drumTex = createDongSonDrumTexture();
    const drumGroup = buildDongSonDrum(drumTex);
    scene.add(drumGroup);

    // Orbital Golden Constellation Ring (Lac Bird / Heritage Orbit)
    const orbitGroup = new THREE.Group();
    const beadGeo = new THREE.OctahedronGeometry(0.07, 0);
    const beadMat = new THREE.MeshStandardMaterial({
      color: 0xffe066,
      emissive: 0xffb703,
      emissiveIntensity: 1.8,
    });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const bead = new THREE.Mesh(beadGeo, beadMat);
      bead.position.set(Math.cos(a) * 2.25, 1.85 + Math.sin(a * 2) * 0.18, Math.sin(a) * 2.25);
      orbitGroup.add(bead);
    }
    scene.add(orbitGroup);

    // Floating Hoi An Silk Lanterns
    const lanternPalette = [0xe63946, 0xf4a261, 0xffbe0b, 0x2ec4b6, 0xd90429, 0xfb8500];
    const lanterns = [];
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      const radius = 3.3 + (i % 3) * 1.15;
      const baseY = 2.0 + (i % 3) * 0.95;
      const lantern = buildLantern(lanternPalette[i % lanternPalette.length], 0.7 + (i % 2) * 0.22);
      lantern.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
      scene.add(lantern);
      lanterns.push({
        mesh: lantern,
        baseY,
        phase: i * 0.85,
      });
    }

    // Floating Lotus Flowers
    const lotuses = [];
    const lotusCoords = [
      [-2.5, 1.9, 1.05],
      [2.7, 1.6, 0.9],
      [-1.8, -2.6, 0.95],
      [2.2, -2.4, 1.1],
      [0.2, 3.1, 0.85],
    ];
    lotusCoords.forEach(([x, z, s], idx) => {
      const lotus = buildLotus(s);
      lotus.position.set(x, 0.02, z);
      scene.add(lotus);
      lotuses.push({ mesh: lotus, phase: idx * 1.2 });
    });

    // Ambient Floating Spark / Blossom Particles
    const glowTex = createGlowSpriteTexture();
    const particleCount = 280;
    const pPositions = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 18;
      pPositions[i * 3 + 1] = Math.random() * 8.5;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 18;
      pSpeeds[i] = 0.25 + Math.random() * 0.55;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.24,
      map: glowTex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xffd166,
    });
    scene.add(new THREE.Points(pGeo, pMat));

    // Interactive Click-to-Burst Firework + Golden Shockwave Ring (Zero-Alloc)
    const burstCount = 110;
    const bPositions = new Float32Array(burstCount * 3);
    const bVelocities = new Float32Array(burstCount * 3);
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.BufferAttribute(bPositions, 3));
    const bMat = new THREE.PointsMaterial({
      size: 0.36,
      map: glowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xffe066,
    });
    scene.add(new THREE.Points(bGeo, bMat));

    const shockGeo = new THREE.RingGeometry(0.4, 0.65, 64);
    const shockMat = new THREE.MeshBasicMaterial({
      color: 0xffe066,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const shockMesh = new THREE.Mesh(shockGeo, shockMat);
    shockMesh.rotation.x = -Math.PI / 2;
    shockMesh.position.y = 0.04;
    scene.add(shockMesh);

    let burstLife = 0;
    let shockLife = 0;
    const spawnBurst = (originX = 0, originY = 2.6, originZ = 0) => {
      burstLife = 1.0;
      shockLife = 1.0;
      shockMesh.position.set(originX, 0.04, originZ);
      for (let i = 0; i < burstCount; i++) {
        bPositions[i * 3] = originX;
        bPositions[i * 3 + 1] = originY;
        bPositions[i * 3 + 2] = originZ;

        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 2.0 + Math.random() * 3.8;
        bVelocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
        bVelocities[i * 3 + 1] = Math.cos(phi) * speed + 1.4;
        bVelocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
      }
      bGeo.attributes.position.needsUpdate = true;
    };
    triggerBurstRef.current = () => spawnBurst(0, 2.5, 0);

    // Pointer Drag, Parallax & Scroll-Driven Camera Choreography
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let orbitYaw = 0;
    let orbitPitch = 0.28;
    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    let scrollTarget = 0;
    let scrollCurrent = 0;

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      scrollTarget = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const onPointerDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerOffsetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.6;
      pointerOffsetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;

      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      orbitYaw -= dx * 0.006;
      orbitPitch = THREE.MathUtils.clamp(orbitPitch + dy * 0.004, 0.08, 0.95);
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onClick = (e) => {
      if (Math.abs(e.clientX - prevX) > 4) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 4.2;
      const ny = 2.0 + (0.5 - e.clientY / window.innerHeight) * 2.5;
      spawnBurst(nx, ny, 0.4);
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('click', onClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const lookTarget = new THREE.Vector3(0, 1.35, 0);
    const desiredCam = new THREE.Vector3();
    const clock = new THREE.Clock();
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const activeTheme = THEME_CONFIG[themeRef.current] || THEME_CONFIG.hoian;
      scene.background.lerp(activeTheme.bg, dt * 2.2);
      scene.fog.color.lerp(activeTheme.fog, dt * 2.2);
      keyLight.color.lerp(activeTheme.keyColor, dt * 2.2);
      fillLight.color.lerp(activeTheme.fillColor, dt * 2.2);
      rimLight.color.lerp(activeTheme.rimColor, dt * 2.2);
      waterMat.color.lerp(activeTheme.waterColor, dt * 2.2);

      scrollCurrent += (scrollTarget - scrollCurrent) * Math.min(1, dt * 4.5);

      if (!isDragging) {
        orbitYaw += dt * 0.14;
      }

      const baseDist = activeTheme.cameraPos.length();
      const scrollDist =
        baseDist + Math.sin(scrollCurrent * Math.PI) * 2.2 - scrollCurrent * 1.1;
      const scrollYaw = orbitYaw + scrollCurrent * Math.PI * 0.8;
      const scrollPitch = THREE.MathUtils.clamp(
        orbitPitch + scrollCurrent * 0.25,
        0.08,
        0.95,
      );

      desiredCam.set(
        Math.sin(scrollYaw + pointerOffsetX * 0.4) * Math.cos(scrollPitch) * scrollDist,
        Math.sin(scrollPitch) * scrollDist + 0.8 + pointerOffsetY * 0.5 - scrollCurrent * 0.5,
        Math.cos(scrollYaw + pointerOffsetX * 0.4) * Math.cos(scrollPitch) * scrollDist,
      );
      camera.position.lerp(desiredCam, dt * 3.5);
      lookTarget.set(0, 1.35 - scrollCurrent * 0.35, 0);
      camera.lookAt(lookTarget);

      // Rotate Dong Son drum & orbital constellation
      drumGroup.rotation.y = elapsed * 0.18;
      orbitGroup.rotation.y = -elapsed * 0.28;
      orbitGroup.rotation.z = Math.sin(elapsed * 0.4) * 0.08;

      // Expanding water ripple rings
      for (let i = 0; i < rippleRings.length; i++) {
        const r = rippleRings[i];
        const t = (elapsed * 0.22 + r.offset) % 1;
        const s = 1 + t * 2.6;
        r.mesh.scale.set(s, s, 1);
        r.mat.opacity = (1 - t) * 0.42;
      }

      // Sway lanterns
      for (let i = 0; i < lanterns.length; i++) {
        const l = lanterns[i];
        l.mesh.position.y = l.baseY + Math.sin(elapsed * 1.25 + l.phase) * 0.24;
        l.mesh.rotation.z = Math.sin(elapsed * 1.5 + l.phase) * 0.08;
        l.mesh.rotation.y = elapsed * 0.3 + l.phase;
      }

      // Bob lotuses
      for (let i = 0; i < lotuses.length; i++) {
        const lt = lotuses[i];
        lt.mesh.position.y = 0.02 + Math.sin(elapsed * 1.6 + lt.phase) * 0.03;
        lt.mesh.rotation.y = elapsed * 0.15 + lt.phase;
      }

      // Drift ambient particles upward
      const posArr = pGeo.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        posArr[i * 3 + 1] += pSpeeds[i] * dt;
        posArr[i * 3] += Math.sin(elapsed + i) * 0.004;
        if (posArr[i * 3 + 1] > 8.5) {
          posArr[i * 3 + 1] = 0.1;
          posArr[i * 3] = (Math.random() - 0.5) * 18;
          posArr[i * 3 + 2] = (Math.random() - 0.5) * 18;
        }
      }
      pGeo.attributes.position.needsUpdate = true;

      // Update burst particles
      if (burstLife > 0) {
        burstLife = Math.max(0, burstLife - dt * 0.8);
        bMat.opacity = burstLife;
        const bArr = bGeo.attributes.position.array;
        for (let i = 0; i < burstCount; i++) {
          bVelocities[i * 3 + 1] -= 3.2 * dt;
          bArr[i * 3] += bVelocities[i * 3] * dt;
          bArr[i * 3 + 1] += bVelocities[i * 3 + 1] * dt;
          bArr[i * 3 + 2] += bVelocities[i * 3 + 2] * dt;
        }
        bGeo.attributes.position.needsUpdate = true;
      } else {
        bMat.opacity = 0;
      }

      // Update golden shockwave ring
      if (shockLife > 0) {
        shockLife = Math.max(0, shockLife - dt * 1.35);
        const progress = 1 - shockLife;
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const scale = 1 + easeOut * 11;
        shockMesh.scale.set(scale, scale, 1);
        shockMat.opacity = shockLife * 0.75;
      } else {
        shockMat.opacity = 0;
      }

      composer.render();
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      drumTex.dispose();
      glowTex.dispose();
      composer.dispose();
      renderTarget.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        cursor: 'grab',
      }}
      title="Kéo để xoay góc nhìn 3D • Nhấn để kích hoạt sóng xung kích & pháo hoa vàng"
    />
  );
}
