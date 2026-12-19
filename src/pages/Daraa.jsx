import { useState, lazy, Suspense } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore, inStock, priceLabel } from '../store';
import { FABRICS } from '../data/products';

const DaraaDetail = lazy(() => import('../components/DaraaDetail'));

export default function Daraa() {
  const all = useStore((s) => s.products).filter((p) => p.category === 'daraa');
  const settings = useStore((s) => s.settings);
  const [q, setQ] = useSearchParams();
  const [f, setF] = useState('all');
  const list = all.filter((p) => f === 'all' || p.fabric === f);
  const open = all.find((p) => p.id === q.get('p'));
  const show = (id) => setQ(id ? { p: id } : {}, { replace: !id });
  return (
    <>
      <section className="page-head">
        <p className="eyebrow">{all.filter(inStock).length} قطعة متوفرة اليوم</p>
        <h1>الدراعة</h1>
        <p className="lede">اضغط على أي دراعة لتراها مجسمة تدور بين يديك، مع صورها الحقيقية من المحل.</p>
        <div className="chips" role="group" aria-label="لون القماش">
          <button className={`chip ${f === 'all' ? 'on' : ''}`} aria-pressed={f === 'all'} onClick={() => setF('all')}>الكل</button>
          {Object.entries(FABRICS).map(([k, v]) => (
            <button key={k} className={`chip ${f === k ? 'on' : ''}`} aria-pressed={f === k} onClick={() => setF(k)}><i style={{ background: v.hex }} />{v.label}</button>
          ))}
        </div>
      </section>
      <section className="daraa-grid">
        {list.map((p) => (
          <button key={p.id} className={`daraa-card ${inStock(p) ? '' : 'out'}`} onClick={() => show(p.id)}>
            <span className="daraa-img"><img src={p.image} alt={p.name} loading="lazy" width="846" height="753" /></span>
            {p.badge && <span className="badge">{p.badge}</span>}
            <span className="daraa-meta">
              <b>{p.name}</b>
              <small>{p.shade} · {p.stitch}</small>
              <em>{inStock(p) ? priceLabel(p, settings) : 'نفدت حالياً'}</em>
            </span>
            <span className="see3d">شاهدها مجسمة</span>
          </button>
        ))}
      </section>
      {open && <Suspense fallback={<div className="sheet-loading">جارٍ فتح الدراعة…</div>}><DaraaDetail p={open} onClose={() => show(null)} /></Suspense>}
    </>
  );
}
