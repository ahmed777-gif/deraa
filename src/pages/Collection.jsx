import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useStore, inStock, priceLabel, addToCart, orderViaWhatsApp } from '../store';
import { SECTIONS } from '../data/products';
import { PERFUME } from '../data/perfumeProfiles';
import { splitNotes, scentOf, SCENES } from '../data/scents';
import { WaIcon, calm } from '../components/Layout';

gsap.registerPlugin(ScrollTrigger);

const LAYERS = [
  ['top', 'القمة', 'أول ما تشمه، في الدقائق الأولى'],
  ['heart', 'القلب', 'يظهر بعد ربع ساعة ويبقى ساعات'],
  ['base', 'القاعدة', 'ما يبقى على الثوب إلى آخر اليوم'],
];

export function pyramid(p) {
  const f = PERFUME[p.srcId];
  if (!f) return null;
  return { ...f, top: splitNotes(f.top), heart: splitNotes(f.heart), base: splitNotes(f.base) };
}

// Full-frame photographs of what the perfume is made of, melted into one picture behind the bottle
function Scene({ p, tall }) {
  const { scenes } = scentOf(p);
  const list = tall ? scenes : scenes.slice(0, 2);
  return (
    <span className={`scene scene-${list.length}`} aria-hidden="true">
      {list.map((k, i) => <img key={k + i} src={SCENES[k].img} alt="" loading="lazy" style={{ '--i': i }} />)}
    </span>
  );
}

function PerfumeSheet({ p, onClose }) {
  const settings = useStore((s) => s.settings);
  const py = pyramid(p);
  const sc = scentOf(p);
  const root = useRef();
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', esc); document.body.style.overflow = 'hidden';
    if (!calm()) {
      gsap.from(root.current.querySelector('.bottle'), { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', delay: 0.15 });
      gsap.from(root.current.querySelectorAll('.scene img'), { scale: 1.25, duration: 2.2, ease: 'expo.out', stagger: 0.12 });
      gsap.from(root.current.querySelectorAll('.sheet-info > *'), { y: 26, opacity: 0, duration: 0.7, stagger: 0.05, ease: 'expo.out', delay: 0.2 });
    }
    return () => { removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, []);
  return (
    <div className="sheet sheet-perfume" role="dialog" aria-modal="true" aria-label={p.name} ref={root} data-lenis-prevent>
      <button className="x sheet-x" onClick={onClose} aria-label="إغلاق">✕</button>
      <div className="sheet-stage scent">
        <Scene p={p} tall />
        <img className="bottle" src={p.image} alt={p.name} />
        <ul className="scene-tags">{sc.scenes.map((k, i) => <li key={k + i}><small>{LAYERS[i][1]}</small>{SCENES[k].label}</li>)}</ul>
      </div>
      <div className="sheet-info">
        {py && <p className="eyebrow">{py.house} · {py.family}</p>}
        <h2>{p.name}</h2>
        {sc.imagine && <p className="imagine">{sc.imagine}</p>}
        {py ? (
          <>
            <p className="fine">{py.origin}</p>
            <h3>ممَّ يتكون، وماذا ستشعر</h3>
            {LAYERS.map(([k, t, d]) => (
              <section key={k} className="layer">
                <header><b>{t}</b><small>{d}</small></header>
                <ul>{py[k].map((n) => <li key={n.name}><img src={n.img} alt="" loading="lazy" /><div><b>{n.name}</b><span>{n.desc}</span></div></li>)}</ul>
              </section>
            ))}
            <dl className="specs">
              <div><dt>ماذا ستتذكر</dt><dd>{py.memory}</dd></div>
              <div><dt>متى تلبسه</dt><dd>{py.when}</dd></div>
            </dl>
          </>
        ) : <p className="lede">اسأل صاحب المحل عن مكونات هذا العطر.</p>}
        <div className="price-row"><span>السعر</span><b>{priceLabel(p, settings)}</b></div>
        <button className="btn btn-wa w100" onClick={() => orderViaWhatsApp([p])}><WaIcon /> اسأل عن السعر واطلب</button>
        <button className="btn btn-line w100" onClick={() => { addToCart(p); onClose(); }}>أضفه إلى قائمتي</button>
      </div>
    </div>
  );
}

function ItemSheet({ p, onClose }) {
  const settings = useStore((s) => s.settings);
  const [i, setI] = useState(0);
  const g = p.gallery?.length ? p.gallery : [p.image];
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', esc); document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, []);
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={p.name} data-lenis-prevent>
      <button className="x sheet-x" onClick={onClose} aria-label="إغلاق">✕</button>
      <div className="sheet-stage">
        <div className="photos">
          <img src={g[i]} alt={p.name} />
          {g.length > 1 && <div className="thumbs">{g.map((x, k) => <button key={x} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`صورة ${k + 1}`}><img src={x} alt="" /></button>)}</div>}
        </div>
      </div>
      <div className="sheet-info">
        <h2>{p.name}</h2>
        <dl className="specs">
          <div><dt>النوع</dt><dd>{p.sub}</dd></div>
          <div><dt>الحالة</dt><dd className={inStock(p) ? 'ok' : 'bad'}>{inStock(p) ? 'متوفر في المحل' : 'نفد حالياً'}</dd></div>
        </dl>
        <div className="price-row"><span>السعر</span><b>{priceLabel(p, settings)}</b></div>
        <button className="btn btn-wa w100" onClick={() => orderViaWhatsApp([p])}><WaIcon /> اسأل عن السعر والمقاس</button>
        <button className="btn btn-line w100" onClick={() => { addToCart(p); onClose(); }}>أضفه إلى قائمتي</button>
      </div>
    </div>
  );
}

export default function Collection({ kind }) {
  const sec = SECTIONS.find((s) => s.key === kind);
  const settings = useStore((s) => s.settings);
  const all = useStore((s) => s.products).filter((p) => p.category === kind);
  const subs = [...new Set(all.map((p) => p.sub))];
  const [sub, setSub] = useState('all');
  const [open, setOpen] = useState(null);
  useEffect(() => { setSub('all'); setOpen(null); }, [kind]);
  const list = all.filter((p) => sub === 'all' || p.sub === sub);
  const perfume = kind === 'perfume';
  const root = useRef();
  useEffect(() => {
    if (calm()) return;
    const ctx = gsap.context(() => {
      gsap.from('.col-title .ch', { yPercent: 115, duration: 1.1, stagger: 0.05, ease: 'expo.out', delay: 0.1 });
      gsap.from('.col-hero .eyebrow, .col-hero .lede, .col-hero .chips', { y: 24, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.4 });
      gsap.to('.col-outline', { xPercent: 12, ease: 'none', scrollTrigger: { trigger: '.col-hero', start: 'top top', end: 'bottom top', scrub: true } });
      ScrollTrigger.batch('.card', { start: 'top 92%', once: true, onEnter: (els) => gsap.fromTo(els, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.06, ease: 'expo.out', overwrite: true }) });
    }, root);
    return () => ctx.revert();
  }, [kind, sub]);
  return (
    <div className={perfume ? 'night' : ''} ref={root}>
      <section className={`col-hero col-${kind}`}>
        {perfume && <span className="scene scene-3 col-scene" aria-hidden="true">{['snow', 'mint', 'smoke'].map((k, i) => <img key={k} src={SCENES[k].img} alt="" style={{ '--i': i }} />)}</span>}
        <span className="col-outline" aria-hidden="true">{sec.title}</span>
        <p className="eyebrow">{all.filter(inStock).length} متوفر اليوم</p>
        <h1 className="col-title" aria-label={sec.title}>{sec.title.split(' ').map((w, i) => <span key={i} className="mask"><span className="ch">{w}</span></span>)}</h1>
        <p className="lede">{perfume ? 'خلف كل قارورة صورة حقيقية لما صُنع منه العطر: ثلج، بحر، خزامى، بخور. اضغط على العطر لتعرف ماذا ستشعر حين ترشّه.' : 'اضغط على القطعة لتسأل عن السعر والمقاس مباشرة.'}</p>
        <div className="chips" role="group" aria-label="النوع">
          <button className={`chip ${sub === 'all' ? 'on' : ''}`} aria-pressed={sub === 'all'} onClick={() => setSub('all')}>الكل</button>
          {subs.map((x) => <button key={x} className={`chip ${sub === x ? 'on' : ''}`} aria-pressed={sub === x} onClick={() => setSub(x)}>{x}</button>)}
        </div>
      </section>
      <section className={`grid ${perfume ? 'grid-perfume' : ''}`}>
        {list.map((p) => {
          const py = perfume ? pyramid(p) : null;
          return (
            <button key={p.id} className={`card ${inStock(p) ? '' : 'out'}`} onClick={() => setOpen(p)}>
              <span className="card-img">
                {perfume && <Scene p={p} />}
                <img className="card-pic" src={p.image} alt={p.name} loading="lazy" />
              </span>
              <b>{p.name}</b>
              <small>{py ? py.family : p.sub}</small>
              <em>{inStock(p) ? priceLabel(p, settings) : 'نفد حالياً'}</em>
            </button>
          );
        })}
      </section>
      {open && (perfume ? <PerfumeSheet p={open} onClose={() => setOpen(null)} /> : <ItemSheet p={open} onClose={() => setOpen(null)} />)}
    </div>
  );
}
