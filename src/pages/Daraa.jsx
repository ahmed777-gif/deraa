import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { useStore, inStock, priceLabel } from '../store';
import DaraaDetail from '../components/DaraaDetail';
import { calm } from '../components/Layout';

// The runway: every daraa stands in a line, the chosen one steps forward in focus and the rest fall back, blurred.
export default function Daraa() {
  const settings = useStore((s) => s.settings);
  const items = useStore((s) => s.products).filter((p) => p.category === 'daraa');
  const [q, setQ] = useSearchParams();
  const startAt = Math.max(0, items.findIndex((p) => p.id === q.get('p')));
  const [active, setActive] = useState(startAt);
  const [open, setOpen] = useState(q.get('p') && items[startAt] ? startAt : null);
  const stage = useRef();
  const drag = useRef(null);
  const entered = useRef(false);

  useEffect(() => {
    const lay = () => {
      const figs = stage.current.querySelectorAll('.rw-fig');
      const w = stage.current.clientWidth;
      const gap = w < 700 ? w * 0.56 : Math.min(w * 0.24, 330);
      figs.forEach((el, i) => {
        const o = i - active, a = Math.abs(o);
        gsap.to(el, {
          x: -o * gap, // RTL: the next daraa stands to the left
          scale: a === 0 ? 1 : Math.max(0.5, 0.74 - (a - 1) * 0.1),
          filter: `blur(${a === 0 ? 0 : Math.min(2 + a * 2.5, 9)}px) saturate(${a === 0 ? 1 : 0.55}) brightness(${a === 0 ? 1 : 0.7})`,
          opacity: a > 3 ? 0 : 1, zIndex: 20 - a,
          duration: calm() || !entered.current ? 0 : 1.05, ease: 'expo.out',
        });
      });
    };
    lay();
    if (!calm()) gsap.fromTo('.rw-caption > *', { y: 22, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.7, ease: 'expo.out' });
    addEventListener('resize', lay);
    return () => removeEventListener('resize', lay);
  }, [active, items.length]);

  useEffect(() => {
    if (!calm()) {
      gsap.from('.rw-fig', { yPercent: 40, opacity: 0, duration: 1.4, stagger: 0.07, ease: 'expo.out', delay: 0.25, clearProps: 'opacity' });
      gsap.from('.rw-list-item', { x: -40, opacity: 0, duration: 0.9, stagger: 0.05, ease: 'expo.out', delay: 0.5 });
    }
    entered.current = true;
  }, []);

  useEffect(() => {
    const key = (e) => {
      if (open !== null) return;
      if (e.key === 'ArrowLeft') go(1);
      if (e.key === 'ArrowRight') go(-1);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [open, items.length]);

  const go = (d) => setActive((a) => Math.max(0, Math.min(items.length - 1, a + d)));
  const show = (i) => { setOpen(i); setActive(i); setQ({ p: items[i].id }, { replace: true }); };
  const close = () => { setOpen(null); setQ({}, { replace: true }); };
  const cur = items[active];
  if (!cur) return null;

  return (
    <div className="runway">
      <div className="rw-intro">
        <p className="eyebrow">الممشى · {items.filter(inStock).length} دراعة متوفرة اليوم</p>
        <h1>الدراعة</h1>
        <p className="rw-intro-text">اسحب أو استعمل الأسهم لتمرّ على الدراعات. اضغط على التي في الوسط لتقرّب تطريزها وتعرف خنطها وخياطتها.</p>
      </div>

      <div
        className="rw-stage" ref={stage}
        onPointerDown={(e) => (drag.current = e.clientX)}
        onPointerUp={(e) => {
          if (drag.current === null) return;
          const dx = e.clientX - drag.current; drag.current = null;
          if (Math.abs(dx) > 50) go(dx < 0 ? -1 : 1);
        }}
      >
        <div className="rw-smoke" style={{ background: cur.tone }} />
        {items.map((p, i) => (
          <button key={p.id} className={`rw-fig ${i === active ? 'is-active' : ''} ${inStock(p) ? '' : 'out'}`} onClick={() => (i === active ? show(i) : setActive(i))} aria-label={`${p.name}${i === active ? '، اضغط للتفاصيل' : ''}`}>
            <img src={p.image} alt="" draggable="false" loading={Math.abs(i - startAt) < 3 ? 'eager' : 'lazy'} />
            {p.badge && <span className="badge">{p.badge}</span>}
            {i === active && <span className="rw-hint">اضغط لتقرّب التفاصيل</span>}
          </button>
        ))}
        <div className="rw-floor" />
      </div>

      <div className="rw-caption" aria-live="polite">
        <span className="rw-look">رقم {String(active + 1).padStart(2, '0')}</span>
        <h2>{cur.name}</h2>
        <p>{cur.stitch} · بزان {cur.shade}</p>
        <strong>{inStock(cur) ? priceLabel(cur, settings) : 'نفدت حالياً'}</strong>
      </div>

      <div className="rw-controls">
        <button onClick={() => go(-1)} disabled={active === 0} aria-label="السابقة">→</button>
        <span className="ltr">{String(active + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
        <button onClick={() => go(1)} disabled={active === items.length - 1} aria-label="التالية">←</button>
      </div>

      <aside className="rw-list" data-lenis-prevent aria-label="كل الدراعات">
        {items.map((p, i) => (
          <button key={p.id} className={`rw-list-item ${i === active ? 'on' : ''}`} onClick={() => (i === active ? show(i) : setActive(i))}>
            <img src={p.image} alt="" loading="lazy" />
            <span><b>{p.name}</b><small>{p.stitch}</small></span>
            <i>+</i>
          </button>
        ))}
      </aside>

      {open !== null && items[open] && <DaraaDetail p={items[open]} onClose={close} />}
    </div>
  );
}
