import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useStore, fmt } from '../store';
import DaraaDetail from '../components/DaraaDetail';

export default function Daraa() {
  const all = useStore((s) => s.products);
  const items = all.filter((p) => p.category === 'daraa');
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(null);
  const stage = useRef();
  const drag = useRef(null);

  // layout figures around the active one
  useEffect(() => {
    const figs = stage.current.querySelectorAll('.rw-fig');
    const w = window.innerWidth;
    const gap = w < 700 ? w * 0.34 : Math.min(w * 0.15, 230);
    figs.forEach((el, i) => {
      const o = i - active;
      const a = Math.abs(o);
      gsap.to(el, {
        x: -o * gap - Math.sign(o) * (a > 0 ? gap * 0.35 : 0), // RTL: next items to the left
        scale: a === 0 ? 1 : Math.max(0.5, 0.78 - a * 0.08),
        filter: `blur(${a === 0 ? 0 : Math.min(a * 2.2, 8)}px) saturate(${a === 0 ? 1 : 0.6})`,
        opacity: a > 4 ? 0 : a === 0 ? 1 : 0.85 - a * 0.15,
        zIndex: 20 - a,
        duration: 1.1, ease: 'expo.out',
      });
    });
    gsap.to('.rw-smoke', { backgroundColor: items[active]?.tone || '#8a6b4a', duration: 1.2 });
    gsap.fromTo('.rw-caption > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.8, ease: 'expo.out' });
  }, [active, items.length]);

  useEffect(() => {
    gsap.from('.rw-fig', { y: 200, opacity: 0, duration: 1.6, stagger: 0.08, ease: 'expo.out', delay: 0.9 });
    gsap.from('.rw-list-item', { x: -40, opacity: 0, duration: 1, stagger: 0.06, ease: 'expo.out', delay: 1.1 });
    const key = (e) => {
      if (open !== null) return;
      if (e.key === 'ArrowLeft') setActive((a) => Math.min(items.length - 1, a + 1));
      if (e.key === 'ArrowRight') setActive((a) => Math.max(0, a - 1));
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [open, items.length]);

  const go = (d) => setActive((a) => Math.max(0, Math.min(items.length - 1, a + d)));
  const cur = items[active];
  if (!cur) return null;

  return (
    <div className="runway">
      <div className="rw-intro">
        <p className="eyebrow">الممشى · مجموعة 2026</p>
        <p className="rw-intro-text">ثماني دراعات، ثماني شخصيات. اضغط على الدراعة في الوسط لتدور أمامك وتكشف لك خنطها وخياطتها ودسيتها.</p>
      </div>

      <div
        className="rw-stage" ref={stage}
        onPointerDown={(e) => (drag.current = e.clientX)}
        onPointerUp={(e) => {
          if (drag.current === null) return;
          const dx = e.clientX - drag.current; drag.current = null;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }}
      >
        <div className="rw-smoke" />
        <div className="rw-floor" />
        {items.map((p, i) => (
          <button
            key={p.id} className={`rw-fig ${i === active ? 'is-active' : ''}`}
            onClick={() => (i === active ? setOpen(i) : setActive(i))}
            aria-label={p.name}
          >
            <img src={p.modelImage || p.image} alt={p.name} draggable="false" />
            {i === active && <span className="rw-hint">اضغط للتفاصيل</span>}
          </button>
        ))}
      </div>

      <div className="rw-caption">
        <span className="rw-look">LOOK {String(active + 1).padStart(2, '0')}</span>
        <h2>{cur.short}</h2>
        <p>خياطة {cur.stitch} · {cur.color}</p>
        <strong>ابتداءً من {fmt(cur.price)}</strong>
      </div>

      <div className="rw-controls">
        <button onClick={() => go(-1)} disabled={active === 0}>→</button>
        <span>{String(active + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
        <button onClick={() => go(1)} disabled={active === items.length - 1}>←</button>
      </div>

      <aside className="rw-list" data-lenis-prevent>
        {items.map((p, i) => (
          <button key={p.id} className={`rw-list-item ${i === active ? 'on' : ''}`} onClick={() => (i === active ? setOpen(i) : setActive(i))}>
            <div className="rw-list-img"><img src={p.image} alt="" /></div>
            <div>
              <div className="rw-list-name">{p.short}</div>
              <div className="muted small">خياطة {p.stitch}</div>
              <div className="rw-list-price">{fmt(p.price)}</div>
            </div>
            <span className="rw-plus">+</span>
          </button>
        ))}
      </aside>

      {open !== null && (
        <DaraaDetail items={items} index={open} onIndex={(i) => { setOpen(i); setActive(i); }} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}
