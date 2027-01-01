// A real three.js blood moon for the homepage hero — the one showpiece the redesign brief asked
// for a genuine 3D model, not a CSS illusion. Everywhere else keeps the lightweight CSS sphere
// (BVCommon.mountBloodMoon, which early-returns on this page — see its own comment) since it's
// ambient decoration there, not the subject. This is the only WebGL canvas on the site: it pauses
// its render loop when scrolled off-screen or the tab is hidden, and under prefers-reduced-motion
// it renders a single still frame — still real, lit, 3D geometry, just not spinning.
//
// Loaded as a native ES module (an import map resolves the bare "three" specifier to jsDelivr —
// three.js dropped its UMD/global build, only ships build/three.module.js now), so this self-
// mounts on DOMContentLoaded rather than relying on a classic-script call after it, since module
// scripts execute deferred relative to any plain inline script later in the same document.
import * as THREE from 'three';

window.BVMoon3D = (function () {
  /** A small deterministic crater bump map — fixed pseudo-random sequence so the moon looks the
   * same on every visit rather than re-rolling craters each load. */
  function craterTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, c.width, c.height);
    let seed = 1337;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    // Two passes: many small craters for fine surface grain, a handful of large ones for
    // silhouette-level relief — a field of same-size dots reads flat under raking light.
    for (let i = 0; i < 140; i++) {
      const x = rand() * c.width;
      const y = rand() * c.height;
      const r = 3 + rand() * 10;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(15,15,15,0.95)');
      g.addColorStop(0.65, 'rgba(50,50,50,0.6)');
      g.addColorStop(0.82, 'rgba(210,210,210,0.45)');
      g.addColorStop(1, 'rgba(128,128,128,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 16; i++) {
      const x = rand() * c.width;
      const y = rand() * c.height;
      const r = 24 + rand() * 40;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(10,10,10,0.9)');
      g.addColorStop(0.6, 'rgba(60,60,60,0.5)');
      g.addColorStop(0.88, 'rgba(195,195,195,0.3)');
      g.addColorStop(1, 'rgba(128,128,128,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    return new THREE.CanvasTexture(c);
  }

  function mount() {
    if (document.getElementById('bvMoon3D')) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'bvMoon3D';
    document.body.appendChild(canvas);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = () => (window.matchMedia('(max-width: 860px)').matches ? 130 : 240);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    // z=7 at this FOV gives a visible half-height of ~1.74 world units, comfortably past the rim
    // shell's 1.48 radius — without this margin the sphere overfills the frame edge-to-edge with
    // no silhouette against the page behind it (the canvas itself is transparent outside the moon).
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 12);
    camera.position.z = 7;

    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(1.35, 64, 64),
      new THREE.MeshStandardMaterial({
        color: 0x6e0d16, roughness: 0.92, metalness: 0.04,
        bumpMap: craterTexture(), bumpScale: 0.4,
        emissive: 0x3a0609, emissiveIntensity: 0.5,
      }),
    );
    scene.add(moon);

    // Soft additive rim glow: a slightly larger backside-rendered shell — the standard cheap
    // "atmosphere" trick, no custom shader needed.
    const rim = new THREE.Mesh(
      new THREE.SphereGeometry(1.48, 48, 48),
      new THREE.MeshBasicMaterial({ color: 0xe02a3a, transparent: true, opacity: 0.35, side: THREE.BackSide, blending: THREE.AdditiveBlending }),
    );
    scene.add(rim);

    scene.add(new THREE.AmbientLight(0x2a0d13, 0.6));
    // A grazing (near edge-on) key light reveals bump-map relief far better than a front-on one.
    const key = new THREE.DirectionalLight(0xffc7ba, 2.3);
    key.position.set(-4, 0.6, 0.8);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x7a1c28, 0.5);
    fill.position.set(2.5, -1, 1.5);
    scene.add(fill);
    const rimLight = new THREE.PointLight(0xe02a3a, 1.4, 9);
    rimLight.position.set(2, -0.5, -2);
    scene.add(rimLight);

    function resize() {
      const s = size();
      renderer.setSize(s, s, false);
      camera.updateProjectionMatrix();
      if (!running) renderer.render(scene, camera);
    }

    let running = false;
    let tabVisible = document.visibilityState === 'visible';
    let onScreen = true;
    function frame() {
      moon.rotation.y += 0.0016;
      rim.rotation.y = moon.rotation.y;
      renderer.render(scene, camera);
      if (running) requestAnimationFrame(frame);
    }
    function start() {
      if (running || reduce) return;
      running = true;
      requestAnimationFrame(frame);
    }
    function stop() { running = false; }
    function sync() { if (onScreen && tabVisible) start(); else stop(); }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (reduce) {
      renderer.render(scene, camera); // one real, lit, 3D frame — just not spinning
      return;
    }
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }, { threshold: 0 }).observe(canvas);
    document.addEventListener('visibilitychange', () => { tabVisible = document.visibilityState === 'visible'; sync(); });
    start();
  }

  return { mount };
})();

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', window.BVMoon3D.mount);
else window.BVMoon3D.mount();
