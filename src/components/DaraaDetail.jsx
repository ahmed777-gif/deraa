import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { lenis } from './Layout';
import { DESSIA, STITCH, DARAA_SIZES } from '../data/products';
import { addToCart, fmt, useStore, orderViaWhatsApp } from '../store';

// hotspots (relative to image box) for the zoom lens
const SPOTS = [
  { id: 'pocket', label: 'الجيب والدسية', x: 64, y: 40, zoom: 3 },
  { id: 'neck', label: 'الرقبة والخياطة', x: 50, y: 13, zoom: 3 },
  { id: 'hem', label: 'الحافة والخنط', x: 30, y: 78, zoom: 2.6 },
];

export default function DaraaDetail({ items, index, onIndex, onClose }) {
  const p = items[index];
  const wa = useStore((s) => s.settings.whatsapp);
  const [dessia, setDessia] = useState(DESSIA[0]);
  const [size, setSize] = useState(DARAA_SIZES[0]);
  const [spot, setSpot] = useState(null);
  const [frame, setFrame] = useState(0);
  const [photo, setPhoto] = useState(null); // null = 360 view, else gallery url
  const root = useRef();
  const spinner = useRef();
  const rot = useRef({ y: 0 });
  const dragX = useRef(null);
  const price = p.price + size.delta;
  const hasFrames = p.frames && p.frames.length > 1;

  useEffect(() => {
    lenis?.stop();
    const tl = gsap.timeline();
    tl.fromTo(root.current, { clipPath: 'circle(0% at 50% 55%)' }, { clipPath: 'circle(150% at 50% 55%)', duration: 1.1, ease: 'expo.inOut' })
      .from('.dd-info > *', { y: 40, opacity: 0, stagger: 0.05, duration: 0.9, ease: 'expo.out' }, '-=0.4');
    return () => lenis?.start();
  }, []);

  // signature spin each time a daraa opens
  useEffect(() => {
    setSpot(null); setPhoto(null);
    if (hasFrames) {
      const o = { f: 0 };
      gsap.to(o, { f: p.frames.length - 1, duration: 2.2, ease: 'power2.inOut', onUpdate: () => setFrame(Math.round(o.f)) });
    } else {
      rot.current.y = 0;
      gsap.fromTo(rot.current, { y: 0 }, { y: 360, duration: 2.2, ease: 'power3.inOut', delay: 0.5, onUpdate: apply, onComplete: () => { rot.current.y = 0; apply(); } });
    }
    gsap.fromTo('.dd-price', { opacity: 0 }, { opacity: 1, duration: 0.6 });
  }, [index]);

  function apply() { if (spinner.current) spinner.current.style.transform = `rotateY(${rot.current.y}deg)`; }

  const onDown = (e) => { dragX.current = e.clientX; setSpot(null); };
  const onMove = (e) => {
    if (dragX.current === null) return;
    const dx = e.clientX - dragX.current; dragX.current = e.clientX;
    if (hasFrames) setFrame((f) => (f + (dx > 0 ? 1 : -1) + p.frames.length) % p.frames.length);
    else { rot.current.y += dx * 0.6; apply(); }
  };
  const onUp = () => {
    dragX.current = null;
    if (!hasFrames) { const snap = Math.round(rot.current.y / 180) * 180; gsap.to(rot.current, { y: snap, duration: 0.8, ease: 'expo.out', onUpdate: apply }); }
  };

  const close = () => gsap.to(root.current, { clipPath: 'circle(0% at 50% 55%)', duration: 0.8, ease: 'expo.inOut', onComplete: onClose });
  const img = hasFrames ? p.frames[frame] : (p.modelImage || p.image);

  return (
    <div className="dd" ref={root} data-lenis-prevent>
      <button className="dd-close" onClick={close}>إغلاق ✕</button>
      <div className="dd-bg-word">{p.shade}</div>

      <div className="dd-stage" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}>
        <div className="dd-smoke" style={{ background: `radial-gradient(circle, ${p.tone}55 0%, transparent 65%)` }} />
        <div className="dd-spinner" ref={spinner}>
          <img className="dd-face front" src={img} alt={p.name} draggable="false" />
          {!hasFrames && <img className="dd-face back" src={img} alt="" draggable="false" />}
          {SPOTS.map((s) => (
            <button key={s.id} className={`dd-spot ${spot?.id === s.id ? 'on' : ''}`} style={{ left: `${s.x}%`, top: `${s.y}%` }}
              onPointerDown={(e) => e.stopPropagation()} onClick={() => setSpot(spot?.id === s.id ? null : s)}>
              <span />
            </button>
          ))}
        </div>
        {spot && (
          <div className="dd-lens" style={{ left: `${spot.x}%`, top: `${spot.y}%` }}>
            <div className="dd-lens-img" style={{ backgroundImage: `url(${img})`, backgroundSize: `${spot.zoom * 100}%`, backgroundPosition: `${spot.x}% ${spot.y}%` }} />
            <span>{spot.label}</span>
          </div>
        )}
        <div className="dd-drag">↔ اسحب لتدوير الدراعة</div>
        {photo && (
          <div className="dd-photo" onPointerDown={(e) => e.stopPropagation()}>
            <img key={photo} src={photo} alt="" />
          </div>
        )}
        {p.gallery?.length > 0 && (
          <div className="dd-thumbs" onPointerDown={(e) => e.stopPropagation()}>
            <button className={`dd-thumb ${!photo ? 'on' : ''}`} onClick={() => setPhoto(null)}><img src={p.image} alt="" /><span>360°</span></button>
            {p.gallery.map((g) => (
              <button key={g} className={`dd-thumb ${photo === g ? 'on' : ''}`} onClick={() => setPhoto(g)}><img src={g} alt="" /></button>
            ))}
          </div>
        )}
      </div>

      <div className="dd-info">
        <p className="eyebrow">LOOK {String(index + 1).padStart(2, '0')} · دراعة</p>
        <h2 className="dd-title">{p.short}</h2>
        <div className="dd-price">{fmt(price)}</div>

        <dl className="dd-specs">
          <div><dt>الخنط</dt><dd>{p.fabric}</dd></div>
          <div><dt>الدرجة</dt><dd>{p.shade}</dd></div>
          <div><dt>اللون</dt><dd><i className="dot" style={{ background: p.tone }} />{p.color}</dd></div>
          <div><dt>الخياطة</dt><dd>{p.stitch}</dd></div>
        </dl>
        <p className="dd-note">{STITCH[p.stitch]}</p>

        <div className="dd-group">
          <div className="dd-label">الدسية (تطريز الجيب): <strong>{dessia.name}</strong></div>
          <div className="chips">
            {DESSIA.map((d) => <button key={d.id} className={`chip ${dessia.id === d.id ? 'on' : ''}`} onClick={() => setDessia(d)}>{d.name}</button>)}
          </div>
          <p className="dd-note">{dessia.note}</p>
        </div>

        <div className="dd-group">
          <div className="dd-label">المقاس (طول الدراعة)</div>
          <div className="chips">
            {DARAA_SIZES.map((s) => <button key={s.size} className={`chip ${size.size === s.size ? 'on' : ''}`} onClick={() => setSize(s)}>{s.size}</button>)}
          </div>
        </div>

        <div className="dd-actions">
          <button className="btn btn-gold" onClick={() => addToCart(p, { 'الدسية': dessia.name, 'المقاس': size.size }, price)}>أضف إلى السلة</button>
          <button className="btn btn-wa" onClick={() => orderViaWhatsApp([{ id: p.id, name: p.name, image: p.image, price, opts: { 'الدسية': dessia.name, 'المقاس': size.size } }])}>اطلب عبر واتساب</button>
        </div>

        <div className="dd-nav">
          <button disabled={index === 0} onClick={() => onIndex(index - 1)}>→ السابقة</button>
          <button disabled={index === items.length - 1} onClick={() => onIndex(index + 1)}>التالية ←</button>
        </div>
      </div>
    </div>
  );
}
