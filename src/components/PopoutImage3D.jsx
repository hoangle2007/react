import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Multi-layer 3D Pop-Out Card using CSS preserve-3d + real-time pointer tilt
 * so the real heritage photo, specular sheen, and floating badge separate in Z-depth.
 */
export function PopoutCard3D({ site, onClick, isBroken, onImageError }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 50, hovered: false });

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const ry = (nx - 0.5) * 18; // max +-9 deg
    const rx = (0.5 - ny) * 16; // max +-8 deg
    setTilt({
      rx,
      ry,
      px: nx * 100,
      py: ny * 100,
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, px: 50, py: 50, hovered: false });
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={() => onClick(site)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="vn-glass popout-card-3d"
      style={{
        textAlign: 'left',
        padding: 0,
        borderRadius: '22px',
        cursor: 'pointer',
        color: 'var(--text-main)',
        display: 'flex',
        flexDirection: 'column',
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) ${
          tilt.hovered ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)'
        }`,
        boxShadow: tilt.hovered
          ? `${-tilt.ry * 1.4}px ${tilt.rx * 1.4 + 18}px 42px rgba(0, 0, 0, 0.72), 0 0 28px rgba(245, 196, 81, 0.28)`
          : '0 14px 36px rgba(0, 0, 0, 0.45)',
        borderColor: tilt.hovered
          ? 'rgba(245, 196, 81, 0.82)'
          : 'var(--glass-border)',
      }}
    >
      {/* 3D Pop-Out Photo Stage */}
      <div className="popout-stage-3d">
        {/* Layer 0: Deep ambient glow backdrop */}
        <div
          className="popout-layer-bg"
          style={{
            background: `radial-gradient(circle at ${tilt.px}% ${tilt.py}%, rgba(245, 196, 81, 0.32), rgba(20, 8, 10, 0.95) 75%)`,
          }}
        />

        {/* Layer 1: Real photo lifted in Z-space */}
        <div
          className="popout-layer-photo"
          style={{
            transform: tilt.hovered
              ? `translateZ(34px) translateX(${(tilt.px - 50) * -0.14}px) translateY(${(tilt.py - 50) * -0.14}px) scale(1.08)`
              : 'translateZ(12px) scale(1.02)',
          }}
        >
          {!isBroken ? (
            <img
              src={site.image}
              alt={site.title}
              loading="lazy"
              onError={onImageError}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--gold-soft)',
                fontFamily: 'var(--font-display)',
                fontSize: '1.3rem',
              }}
            >
              {site.title}
            </div>
          )}
        </div>

        {/* Layer 2: Dynamic Holographic Specular Sheen */}
        <div
          className="popout-layer-sheen"
          style={{
            opacity: tilt.hovered ? 0.65 : 0.15,
            background: `radial-gradient(240px circle at ${tilt.px}% ${tilt.py}%, rgba(255, 244, 200, 0.38), transparent 68%)`,
          }}
        />

        {/* Layer 3: Floating 3D Pop-Out Badge */}
        <span
          className="popout-layer-badge"
          style={{
            transform: tilt.hovered ? 'translateZ(62px) translateY(-2px)' : 'translateZ(26px)',
          }}
        >
          {site.location}
        </span>

        {/* Layer 4: 3D Depth Tag */}
        <span
          className="popout-depth-pill"
          style={{
            transform: tilt.hovered ? 'translateZ(66px) scale(1.05)' : 'translateZ(24px)',
          }}
        >
          3D Nổi
        </span>
      </div>

      {/* Text Content lifted slightly */}
      <div
        style={{
          padding: '16px 18px 20px',
          transform: tilt.hovered ? 'translateZ(24px)' : 'translateZ(0px)',
          transition: 'transform 0.28s ease',
        }}
      >
        <h3
          style={{
            margin: '0 0 8px',
            fontFamily: 'var(--font-display)',
            fontSize: '1.45rem',
            color: 'var(--gold-soft)',
          }}
        >
          {site.title}
        </h3>
        <p
          style={{
            margin: 0,
            fontSize: '0.88rem',
            lineHeight: 1.6,
            color: 'var(--text-muted)',
          }}
        >
          {site.shortDesc}
        </p>
      </div>
    </button>
  );
}

/**
 * Real-time Three.js 3D Relief (Displacement + Bump) Viewer for a real heritage photo.
 * Renders the photo as a sculpted 3D bas-relief mesh that tilts with the pointer.
 */
export function ReliefPhotoCanvas3D({ imageUrl, title }) {
  const mountRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 300;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#13070a');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 0, 4.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xfff0d4, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffd27d, 1.8);
    keyLight.position.set(2.5, 3, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xff4d6d, 2.2, 12);
    rimLight.position.set(-3, -1.5, 2.5);
    scene.add(rimLight);

    // Sculpted 3D Relief Plane (subdivided so displacementMap pops out in real 3D!)
    const planeGeo = new THREE.PlaneGeometry(4.4, 2.55, 96, 64);
    const planeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.12,
      displacementScale: 0.42,
      bumpScale: 0.06,
    });
    const photoMesh = new THREE.Mesh(planeGeo, planeMat);
    scene.add(photoMesh);

    // Golden 3D Frame behind the relief
    const frameGeo = new THREE.BoxGeometry(4.62, 2.75, 0.12);
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xd49b35,
      metalness: 0.82,
      roughness: 0.28,
    });
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    frameMesh.position.z = -0.09;
    scene.add(frameMesh);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    let loadedTex = null;
    loader.load(
      imageUrl,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        loadedTex = tex;
        planeMat.map = tex;
        planeMat.displacementMap = tex;
        planeMat.bumpMap = tex;
        planeMat.needsUpdate = true;
      },
      undefined,
      () => {
        setFallback(true);
      },
    );

    let targetRx = 0;
    let targetRy = 0;
    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetRy = nx * 0.55;
      targetRx = -ny * 0.42;
    };
    const onPointerLeave = () => {
      targetRx = 0;
      targetRy = 0;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerleave', onPointerLeave);

    const clock = new THREE.Clock();
    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const autoRy = Math.sin(t * 0.8) * 0.14;
      const autoRx = Math.cos(t * 0.65) * 0.06;

      photoMesh.rotation.y += ((targetRy + autoRy) - photoMesh.rotation.y) * 0.08;
      photoMesh.rotation.x += ((targetRx + autoRx) - photoMesh.rotation.x) * 0.08;
      frameMesh.rotation.copy(photoMesh.rotation);

      keyLight.position.x = Math.sin(t * 0.9) * 3.2;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerleave', onPointerLeave);
      planeGeo.dispose();
      planeMat.dispose();
      frameGeo.dispose();
      frameMat.dispose();
      if (loadedTex) loadedTex.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [imageUrl]);

  if (fallback) {
    return (
      <img
        src={imageUrl}
        alt={title}
        style={{ width: '100%', height: '290px', objectFit: 'cover', display: 'block' }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      style={{ width: '100%', height: '290px', cursor: 'move', position: 'relative' }}
      title="Di chuột để xoay khối ảnh nổi 3D"
    />
  );
}

