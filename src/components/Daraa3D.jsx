import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// A real 3D daraa: two draped cloth panels (front and back) joined at the shoulders, lit and orbitable.
// The bazin pattern and the embroidery are painted onto the cloth texture from the product's colours.

const W = 1.25, H = 2.05, SX = 150, SY = 120;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function panel(sign) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= SY; j++) {
    const v = j / SY;
    for (let i = 0; i <= SX; i++) {
      const u = (i / SX) * 2 - 1, au = Math.abs(u);
      const rise = sm(0, 0.12, v);
      const torso = 0.27 * Math.exp(-((u / 0.36) ** 2)) * (1 - 0.45 * sm(0.3, 1, v)) * (sign > 0 ? 1 : 0.62);
      const ph = sign > 0 ? 0 : 1.7;
      const folds = Math.sin(u * 21 + 3 * v + Math.sin(v * 5 + ph) * 1.2 + ph) * (0.02 + 0.1 * v) * (0.3 + au ** 1.2)
        + Math.sin(u * 8.5 + v * 2.2 + ph * 2) * 0.06 * v;
      const edge = 1 - au ** 8 * sm(0.45, 0.7, v); // sides are sewn together below the arm opening
      const z = sign * ((torso + folds) * rise + 0.012) * edge;
      const x = u * W * (0.74 - 0.05 * v * au);
      const y = -v * H * (1 - 0.06 * au) - 0.72 * au ** 1.7 * (1 - 0.8 * v) + Math.cos(u * 21 + ph) * 0.015 * v;
      pos.push(x, y, z); uv.push((u + 1) / 2, 1 - v);
    }
  }
  for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) {
    const a = j * (SX + 1) + i, b = a + 1, c = a + SX + 1, d = c + 1;
    sign > 0 ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

const shade = (hex, f) => { const c = new THREE.Color(hex); c.multiplyScalar(f); return `#${c.getHexString()}`; };

// Bazin damask: glossy woven motifs a little lighter and darker than the base colour
function damask(x, S, base) {
  x.fillStyle = base; x.fillRect(0, 0, S, S);
  const light = shade(base, 1.1), dark = shade(base, 0.8);
  const step = S / 9;
  for (let r = -1; r < 11; r++) for (let c = -1; c < 11; c++) {
    const cx = c * step + (r % 2 ? step / 2 : 0), cy = r * step * 0.86;
    x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4);
    x.globalAlpha = 0.75; x.strokeStyle = (r + c) % 2 ? light : dark; x.lineWidth = 3;
    for (let k = 0; k < 4; k++) { x.rotate(Math.PI / 2); x.beginPath(); x.ellipse(step * 0.2, 0, step * 0.17, step * 0.09, 0, 0, 7); x.stroke(); }
    x.fillStyle = light; x.globalAlpha = 0.35; x.beginPath(); x.arc(0, 0, step * 0.05, 0, 7); x.fill();
    x.restore();
  }
  x.globalAlpha = 0.16; x.strokeStyle = light; x.lineWidth = step * 0.12;
  for (let k = -S; k < S * 2; k += step * 1.5) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + S * 0.6, S); x.stroke(); }
  x.globalAlpha = 1;
}

// Embroidery filled with fine stitch lines so it reads as thread, not paint
function threadFill(x, color) {
  const p = document.createElement('canvas'); p.width = p.height = 8;
  const c = p.getContext('2d');
  c.fillStyle = color; c.fillRect(0, 0, 8, 8);
  c.strokeStyle = shade(color, 1.35); c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 8); c.lineTo(8, 0); c.stroke();
  c.strokeStyle = shade(color, 0.7); c.beginPath(); c.moveTo(-2, 6); c.lineTo(6, -2); c.moveTo(2, 10); c.lineTo(10, 2); c.stroke();
  return x.createPattern(p, 'repeat');
}

function motif(x, cx, cy, r) { // the star-flower with drops seen on the shop's pocket embroidery
  x.save(); x.translate(cx, cy);
  for (let k = 0; k < 8; k++) {
    x.rotate(Math.PI / 4); x.beginPath();
    x.moveTo(0, 0); x.quadraticCurveTo(r * 0.42, -r * 0.35, 0, -r * (k % 2 ? 0.78 : 1.05)); x.quadraticCurveTo(-r * 0.42, -r * 0.35, 0, 0); x.fill();
  }
  for (const s of [-1, 1]) {
    x.beginPath(); x.moveTo(0, s * r * 1.05); x.quadraticCurveTo(r * 0.3, s * r * 1.55, 0, s * r * 1.85); x.quadraticCurveTo(-r * 0.3, s * r * 1.55, 0, s * r * 1.05); x.fill();
    x.beginPath(); x.arc(0, s * r * 2.0, r * 0.1, 0, 7); x.fill();
  }
  x.restore();
}

function makeTextures(fabricHex, threadHex) {
  const S = 1024;
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const back = mk(); damask(back.getContext('2d'), S, fabricHex);
  const front = mk(); const x = front.getContext('2d'); damask(x, S, fabricHex);
  const thread = threadHex || shade(fabricHex, 0.82);
  x.fillStyle = threadFill(x, thread); x.strokeStyle = x.fillStyle; x.lineJoin = 'round'; x.lineCap = 'round';
  const cx = S / 2;
  // neck band and the long placket
  x.lineWidth = 30; x.beginPath(); x.ellipse(cx, 20, 78, 66, 0, 0, Math.PI); x.stroke();
  x.beginPath(); x.moveTo(cx - 62, 70); x.lineTo(cx - 62, 470); x.lineTo(cx - 150, 560); x.lineTo(cx - 20, 470); x.lineTo(cx - 20, 86); x.closePath(); x.fill();
  // the pocket frame with its motif (the "dessia")
  x.lineWidth = 26; x.strokeRect(cx + 26, 150, 250, 300);
  motif(x, cx + 151, 300, 52);
  motif(x, cx - 41, 640, 26);
  x.lineWidth = 8; x.beginPath(); x.moveTo(cx + 26, 470); x.lineTo(cx + 276, 470); x.stroke();
  // neck opening (cut out)
  x.globalCompositeOperation = 'destination-out';
  x.beginPath(); x.ellipse(cx, 6, 62, 54, 0, 0, 7); x.fill();
  x.globalCompositeOperation = 'source-over';
  const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  return { front: tex(front), back: tex(back) };
}

const SPOTS = [
  { id: 'pocket', label: 'الدسية', text: 'تطريز الجيب: توقيع الدراعة. كلما كثرت الغرز ارتفعت القيمة.', at: [0.3, -0.62, 0.3], cam: [1.1, -0.5, 2.6] },
  { id: 'neck', label: 'الرقبة', text: 'شريط الرقبة مطرز بنفس خيط الجيب ويمتد إلى الصدر.', at: [-0.1, -0.2, 0.2], cam: [-0.5, 0.1, 2.5] },
  { id: 'cloth', label: 'البزان', text: 'قماش بزان لامع بنقشة منسوجة، يظهر بريقه مع الحركة والضوء.', at: [-0.62, -1.45, 0.12], cam: [-2.2, -1.3, 3.2] },
];

export default function Daraa3D({ fabricHex, threadHex, onFail }) {
  const wrap = useRef(), api = useRef({});
  const [spot, setSpot] = useState(null);
  const [hint, setHint] = useState(true);

  useEffect(() => {
    const el = wrap.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); }
    catch { onFail?.(); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.42;
    const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    const home = new THREE.Vector3(0.9, -0.7, 5.9), target = new THREE.Vector3(0, -1.08, 0);
    cam.position.copy(home);
    const key = new THREE.DirectionalLight('#ffffff', 2.1); key.position.set(3.4, 1.6, 2.2); scene.add(key);
    const rim = new THREE.DirectionalLight('#9db6ff', 1.1); rim.position.set(-3, 1, -3); scene.add(rim);

    const mat = (map) => new THREE.MeshPhysicalMaterial({ map, side: THREE.DoubleSide, roughness: 0.5, metalness: 0, sheen: 0.6, sheenRoughness: 0.4, sheenColor: new THREE.Color('#ffffff'), alphaTest: 0.5 });
    const group = new THREE.Group();
    const front = new THREE.Mesh(panel(1), mat(null)), back = new THREE.Mesh(panel(-1), mat(null));
    group.add(front, back);
    // a plain stand so the garment reads as worn: neck, pole and base
    const dark = new THREE.MeshStandardMaterial({ color: '#16224d', roughness: 0.6 });
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.12, 32), dark); neck.position.set(0, -0.02, 0);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.5, 16), dark); pole.position.set(0, -1.25, -0.02);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.05, 64), dark); base.position.set(0, -2.5, 0);
    group.add(neck, pole, base);
    scene.add(group);

    const ctl = new OrbitControls(cam, renderer.domElement);
    ctl.target.copy(target); ctl.enableDamping = true; ctl.enablePan = false;
    ctl.minDistance = 2.2; ctl.maxDistance = 7.5; ctl.minPolarAngle = 0.7; ctl.maxPolarAngle = 2.0;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    ctl.autoRotate = !calm; ctl.autoRotateSpeed = 1.4;
    ctl.addEventListener('start', () => { ctl.autoRotate = false; goal = null; setHint(false); });

    let goal = null, raf = 0, alive = true;
    const size = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    const ro = new ResizeObserver(size); ro.observe(el); size();
    const v = new THREE.Vector3();
    const tick = () => {
      if (!alive) return;
      if (goal) { cam.position.lerp(goal, 0.07); if (cam.position.distanceTo(goal) < 0.02) goal = null; }
      ctl.update(); renderer.render(scene, cam);
      el.querySelectorAll('[data-spot]').forEach((b, i) => {
        v.set(...SPOTS[i].at).project(cam);
        const facing = cam.position.z > 0.6;
        b.style.transform = `translate(${(v.x * 0.5 + 0.5) * el.clientWidth}px, ${(-v.y * 0.5 + 0.5) * el.clientHeight}px)`;
        b.style.opacity = facing ? 1 : 0; b.style.pointerEvents = facing ? 'auto' : 'none';
      });
      raf = requestAnimationFrame(tick);
    };
    tick();
    api.current = {
      paint(f, t) {
        const tx = makeTextures(f, t);
        [[front, tx.front], [back, tx.back]].forEach(([m, map]) => { m.material.map?.dispose(); m.material.map = map; m.material.needsUpdate = true; });
      },
      go(p) { ctl.autoRotate = false; goal = p ? new THREE.Vector3(...p) : home.clone(); },
      turn() { ctl.autoRotate = !ctl.autoRotate; },
    };
    api.current.paint(fabricHex, threadHex);
    return () => {
      alive = false; cancelAnimationFrame(raf); ro.disconnect(); ctl.dispose(); pm.dispose();
      scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } });
      renderer.dispose(); renderer.domElement.remove();
    };
  }, []);

  useEffect(() => { api.current.paint?.(fabricHex, threadHex); }, [fabricHex, threadHex]);

  const pick = (s) => { const on = spot?.id === s.id ? null : s; setSpot(on); api.current.go?.(on?.cam); };
  return (
    <div className="d3" ref={wrap}>
      {SPOTS.map((s) => (
        <button key={s.id} data-spot className={`d3-spot ${spot?.id === s.id ? 'on' : ''}`} onClick={() => pick(s)} aria-label={s.label}><i />{s.label}</button>
      ))}
      {spot && <p className="d3-note" role="status">{spot.text}</p>}
      {hint && <div className="d3-hint">اسحب لتدوير الدراعة · قرّب بإصبعين</div>}
      <div className="d3-tools">
        <button onClick={() => { setSpot(null); api.current.go?.(null); }}>المنظر الكامل</button>
        <button onClick={() => api.current.turn?.()}>تدوير تلقائي</button>
      </div>
    </div>
  );
}
