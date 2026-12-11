import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Floating gold particles (Three.js) for the perfume hero
export default function GoldDust() {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    cam.position.z = 6;
    const N = 900;
    const pos = new Float32Array(N * 3);
    const seed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      seed[i] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { t: { value: 0 }, mouse: { value: new THREE.Vector2() } },
      vertexShader: `uniform float t; uniform vec2 mouse; attribute float seed; varying float vA;
        void main(){ vec3 p = position; p.y += mod(t*0.15*(0.4+seed) + seed*9.0, 9.0) - 4.5 - position.y*0.0;
          p.x += sin(t*0.4 + seed*20.0)*0.25 + mouse.x*seed*0.6; p.y += mouse.y*seed*0.4;
          vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv;
          gl_PointSize = (2.0 + seed*5.0) * (6.0 / -mv.z); vA = 0.25 + seed*0.75; }`,
      fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5) discard;
          gl_FragColor = vec4(0.86,0.68,0.38, vA*(1.0-d*2.0)); }`,
    });
    scene.add(new THREE.Points(geo, mat));
    const resize = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    resize();
    const mm = (e) => mat.uniforms.mouse.value.set(e.clientX / innerWidth - 0.5, -(e.clientY / innerHeight - 0.5));
    window.addEventListener('resize', resize); window.addEventListener('mousemove', mm);
    let raf; const clock = new THREE.Clock();
    const loop = () => { mat.uniforms.t.value = clock.getElapsedTime(); renderer.render(scene, cam); raf = requestAnimationFrame(loop); };
    loop();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('mousemove', mm); renderer.dispose(); geo.dispose(); mat.dispose(); el.innerHTML = ''; };
  }, []);
  return <div className="gold-dust" ref={ref} />;
}
