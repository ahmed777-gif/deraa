import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useStore, fmt, addToCart, orderViaWhatsApp } from '../store';
const GoldDust = lazy(() => import('../components/GoldDust'));
import { lenis } from '../components/Layout';
import { PERFUME } from '../data/perfumeProfiles';

gsap.registerPlugin(ScrollTrigger);

const CONF = {
  perfume: {
    eyebrow: 'Parfums · عطور', title: 'ابحث عن', em: 'أثرك.', lede: 'عطور النيش النادرة وكلاسيكيات المصممين — لكل مزاج عطر، ولكل عطر حكاية.',
    options: { label: 'الحجم', values: ['100 مل'] }, cls: 'col-perfume',
  },
  shirt: {
    eyebrow: 'Chemises · قمصان', title: 'قصّة حديثة', em: 'لكل يوم.', lede: 'بولو، أكمام طويلة وقصيرة — قمصان مختارة من أشهر الدور العالمية.',
    options: { label: 'المقاس', values: ['S', 'M', 'L', 'XL', 'XXL'] }, cls: 'col-shirt',
  },
  shoe: {
    eyebrow: 'Sandales · نعل', title: 'خطوةٌ', em: 'تكمل الهيبة.', lede: 'صنادل وأحذية جلدية ورياضية تليق بالدراعة والقميص معاً.',
    options: { label: 'المقاس', values: ['40', '41', '42', '43', '44', '45'] }, cls: 'col-shoe',
  },
};

export default function Collection({ kind }) {
  const c = CONF[kind];
  const all = useStore((s) => s.products);
  const items = all.filter((p) => p.category === kind);
  const subs = useMemo(() => ['الكل', ...new Set(items.map((p) => p.sub))], [items]);
  const [sub, setSub] = useState('الكل');
  const [quick, setQuick] = useState(null);
  const root = useRef();
  const shown = items.filter((p) => sub === 'الكل' || p.sub === sub);
  const hero = items[0];
  const signature = items.slice(0, 6);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.col-title .mask > span', { yPercent: 110, duration: 1.3, stagger: 0.1, ease: 'expo.out', delay: 0.9 });
      gsap.from('.col-hero-img', { scale: 0.7, opacity: 0, rotate: kind === 'shoe' ? -14 : 0, duration: 1.8, ease: 'expo.out', delay: 0.9 });
      gsap.to('.col-hero-img', { yPercent: 25, rotate: kind === 'shoe' ? 10 : 0, ease: 'none', scrollTrigger: { trigger: '.col-hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.col-outline', { xPercent: 30, ease: 'none', scrollTrigger: { trigger: '.col-hero', start: 'top top', end: 'bottom top', scrub: true } });
      const track = root.current.querySelector('.sig-track');
      if (track) {
        const dist = () => track.scrollWidth - window.innerWidth + 80;
        gsap.to(track, { x: () => dist(), ease: 'none', scrollTrigger: { trigger: '.sig', start: 'top top', end: () => '+=' + dist(), scrub: 1, pin: true, invalidateOnRefresh: true } });
      }
    }, root);
    return () => ctx.revert();
  }, [kind]);

  useEffect(() => {
    gsap.fromTo('.pcard', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.04, ease: 'expo.out', clearProps: 'transform' });
    ScrollTrigger.refresh();
  }, [sub, kind]);

  const tilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(e.currentTarget.querySelector('.pcard-img img'), { rotateY: x * 14, rotateX: -y * 14, scale: 1.06, duration: 0.6, ease: 'power3.out' });
  };
  const untilt = (e) => gsap.to(e.currentTarget.querySelector('.pcard-img img'), { rotateY: 0, rotateX: 0, scale: 1, duration: 0.8, ease: 'expo.out' });

  return (
    <div className={`collection ${c.cls}`} ref={root}>
      <section className="col-hero">
        {kind === 'perfume' && <Suspense fallback={null}><GoldDust /></Suspense>}
        <div className="col-outline">{c.eyebrow.split(' · ')[0]} {c.eyebrow.split(' · ')[0]}</div>
        <div className="col-hero-copy">
          <p className="eyebrow">{c.eyebrow}</p>
          <h1 className="col-title display"><span className="mask"><span>{c.title}</span></span><br /><span className="mask"><span><em>{c.em}</em></span></span></h1>
          <p className="lede">{c.lede}</p>
        </div>
        {hero && <img className="col-hero-img" src={hero.image} alt="" />}
      </section>

      {signature.length > 3 && (
        <section className="sig">
          <div className="sig-head"><p className="eyebrow">التوقيعات</p><h2 className="display">الأكثر طلباً</h2></div>
          <div className="sig-track">
            {signature.map((p, i) => (
              <button key={p.id} className="sig-card" onClick={() => setQuick(p)}>
                <span className="sig-num">0{i + 1}</span>
                <img src={p.image} alt="" />
                <div className="sig-name">{p.name}</div>
                <div className="sig-price">{fmt(p.price)}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="col-grid-wrap">
        <div className="filters">
          {subs.map((s) => <button key={s} className={`chip ${sub === s ? 'on' : ''}`} onClick={() => setSub(s)}>{s}</button>)}
          <span className="muted small">{shown.length} منتج</span>
        </div>
        <div className="col-grid">
          {shown.map((p) => (
            <button key={p.id} className="pcard" onMouseMove={tilt} onMouseLeave={untilt} onClick={() => setQuick(p)}>
              <div className="pcard-img"><img src={p.image} alt={p.name} loading="lazy" /></div>
              <div className="pcard-sub">{p.sub}</div>
              <div className="pcard-name">{p.name}</div>
              <div className="pcard-price">{fmt(p.price)}</div>
            </button>
          ))}
        </div>
      </section>

      {quick && <QuickView p={quick} opt={c.options} onClose={() => setQuick(null)} />}
    </div>
  );
}

function QuickView({ p, opt, onClose }) {
  const [v, setV] = useState(opt.values[Math.min(2, opt.values.length - 1)]);
  const ref = useRef();
  useEffect(() => {
    lenis?.stop();
    gsap.fromTo(ref.current, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    gsap.fromTo(ref.current.querySelector('.qv-card'), { y: 80, scale: 0.96 }, { y: 0, scale: 1, duration: 0.9, ease: 'expo.out' });
    gsap.fromTo(ref.current.querySelector('.qv-img img'), { rotateY: -90, opacity: 0 }, { rotateY: 0, opacity: 1, duration: 1.2, ease: 'expo.out', delay: 0.1 });
    return () => lenis?.start();
  }, [p]);
  return (
    <div className="qv" ref={ref} onClick={onClose} data-lenis-prevent>
      <div className="qv-card" onClick={(e) => e.stopPropagation()}>
        <button className="x qv-x" onClick={onClose}>✕</button>
        <div className="qv-img"><img src={p.image} alt={p.name} /></div>
        <div className="qv-info">
          <p className="eyebrow">{p.sub}</p>
          <h3>{p.name}</h3>
          <div className="dd-price">{fmt(p.price)}</div>
          {PERFUME[p.srcId] && (() => { const f = PERFUME[p.srcId]; return (
            <div className="qv-perf">
              <div className="muted small">{f.house} · {f.origin}</div>
              <div className="qv-notes"><span>الافتتاحية<b>{f.top}</b></span><span>القلب<b>{f.heart}</b></span><span>القاعدة<b>{f.base}</b></span></div>
              <p className="qv-memory">“{f.memory}”</p>
            </div>); })()}
          <div className="dd-label">{opt.label}</div>
          <div className="chips">{opt.values.map((x) => <button key={x} className={`chip ${v === x ? 'on' : ''}`} onClick={() => setV(x)}>{x}</button>)}</div>
          <button className="btn btn-gold w100" onClick={() => { addToCart(p, { [opt.label]: v }); onClose(); }}>أضف إلى السلة</button>
          <button className="btn btn-wa w100" onClick={() => orderViaWhatsApp([{ id: p.id, name: p.name, image: p.image, price: p.price, opts: { [opt.label]: v } }])}>اطلب عبر واتساب</button>
          <p className="muted small">توصيل لكل موريتانيا · الدفع ببنكيلي، مصرفي، سداد</p>
        </div>
      </div>
    </div>
  );
}
