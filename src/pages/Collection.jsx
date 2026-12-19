import { useEffect, useMemo, useState } from 'react';
import { useStore, inStock, priceLabel, addToCart, orderViaWhatsApp } from '../store';
import { SECTIONS } from '../data/products';
import { PERFUME } from '../data/perfumeProfiles';
import { splitNotes, isIcy, Glyph } from '../data/notes';
import { WaIcon } from '../components/Layout';

const LAYERS = [
  ['top', 'القمة', 'أول ما تشمه، في الدقائق الأولى'],
  ['heart', 'القلب', 'يظهر بعد ربع ساعة ويبقى ساعات'],
  ['base', 'القاعدة', 'ما يبقى على الثوب إلى آخر اليوم'],
];

// deterministic scatter so every perfume keeps the same background
const rnd = (seed) => () => ((seed = (seed * 16807 + 11) % 2147483647) / 2147483647);

export function pyramid(p) {
  const f = PERFUME[p.srcId];
  if (!f) return null;
  return { ...f, top: splitNotes(f.top), heart: splitNotes(f.heart), base: splitNotes(f.base), icy: isIcy(f.family, f.top + f.heart) };
}

// The ingredients the perfume is made of, floating behind the bottle: top notes high, base notes low
function Ingredients({ py, seed, dense }) {
  const items = useMemo(() => {
    const r = rnd(seed + 7), out = [];
    const band = { top: [4, 30], heart: [34, 62], base: [66, 92] };
    for (const k of ['top', 'heart', 'base']) py[k].forEach((n) => {
      for (let i = 0; i < (dense ? 3 : 1); i++) {
        const side = r() < 0.5;
        out.push({ ...n, x: side ? 2 + r() * 24 : 72 + r() * 24, y: band[k][0] + r() * (band[k][1] - band[k][0]), s: (dense ? 54 : 30) + r() * (dense ? 70 : 26), rot: r() * 360, dur: 7 + r() * 8, far: i === 2 });
      }
    });
    if (py.icy) for (let i = 0; i < (dense ? 7 : 3); i++) out.push({ glyph: 'crystal', color: '#BFE3F5', x: r() * 96, y: r() * 92, s: 26 + r() * 40, rot: r() * 60, dur: 9 + r() * 6, far: i % 2 });
    return out;
  }, [seed, dense]);
  return (
    <div className="ingredients" aria-hidden="true">
      {items.map((n, i) => (
        <span key={i} className={n.far ? 'far' : ''} style={{ insetInlineStart: `${n.x}%`, top: `${n.y}%`, '--r': `${n.rot}deg`, animationDuration: `${n.dur}s` }}>
          <Glyph g={n.glyph} c={n.color} size={n.s} />
        </span>
      ))}
    </div>
  );
}

function PerfumeSheet({ p, onClose }) {
  const settings = useStore((s) => s.settings);
  const py = pyramid(p);
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', esc); document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, []);
  const tint = py?.top[0]?.color || '#3F5EB8';
  return (
    <div className="sheet sheet-perfume" role="dialog" aria-modal="true" aria-label={p.name}>
      <button className="x sheet-x" onClick={onClose} aria-label="إغلاق">✕</button>
      <div className="sheet-stage scent" style={{ '--tint': tint }}>
        {py && <Ingredients py={py} seed={Number(p.srcId) || 3} dense />}
        <img className="bottle" src={p.image} alt={p.name} />
        {py && <span className="family">{py.family}</span>}
      </div>
      <div className="sheet-info">
        <h2>{p.name}</h2>
        {py ? (
          <>
            <p className="lede">{py.house} · {py.origin}</p>
            <h3>ممَّ يتكون هذا العطر</h3>
            {LAYERS.map(([k, t, d]) => (
              <section key={k} className="layer">
                <header><b>{t}</b><small>{d}</small></header>
                <ul>{py[k].map((n) => <li key={n.name}><Glyph g={n.glyph} c={n.color} size={38} /><div><b>{n.name}</b><span>{n.desc}</span></div></li>)}</ul>
              </section>
            ))}
            {py.icy && <p className="explain">❄ بلورات الثلج في الخلفية تعني أن العطر بارد ومنعش، يناسب الحر.</p>}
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
    <div className="sheet" role="dialog" aria-modal="true" aria-label={p.name}>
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
  return (
    <div className={perfume ? 'night' : ''}>
      <section className="page-head">
        <p className="eyebrow">{all.filter(inStock).length} متوفر اليوم</p>
        <h1>{sec.title}</h1>
        <p className="lede">{perfume ? 'خلف كل عطر ترى ما صُنع منه: الثمار والأعشاب والأخشاب. اضغط على العطر لتقرأ شرح كل مكوّن.' : 'اضغط على القطعة لتسأل عن السعر والمقاس مباشرة.'}</p>
        <div className="chips" role="group" aria-label="النوع">
          <button className={`chip ${sub === 'all' ? 'on' : ''}`} aria-pressed={sub === 'all'} onClick={() => setSub('all')}>الكل</button>
          {subs.map((x) => <button key={x} className={`chip ${sub === x ? 'on' : ''}`} aria-pressed={sub === x} onClick={() => setSub(x)}>{x}</button>)}
        </div>
      </section>
      <section className={`grid ${perfume ? 'grid-perfume' : ''}`}>
        {list.map((p) => {
          const py = perfume ? pyramid(p) : null;
          return (
            <button key={p.id} className={`card ${inStock(p) ? '' : 'out'}`} onClick={() => setOpen(p)} style={py ? { '--tint': py.top[0]?.color } : undefined}>
              <span className="card-img">
                {py && <Ingredients py={py} seed={Number(p.srcId) || 3} />}
                <img src={p.image} alt={p.name} loading="lazy" />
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
