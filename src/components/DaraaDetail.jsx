import { useEffect, useState } from 'react';
import Daraa3D from './Daraa3D';
import { WaIcon } from './Layout';
import { useStore, inStock, priceLabel, addToCart, orderViaWhatsApp } from '../store';
import { FABRICS, THREADS, STITCH, DARAA_SIZES } from '../data/products';

export default function DaraaDetail({ p, onClose }) {
  const settings = useStore((s) => s.settings);
  const [view, setView] = useState('3d');
  const [photo, setPhoto] = useState(0);
  const [size, setSize] = useState('9');
  const ok = inStock(p);
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, []);
  const item = { ...p, opts: { المقاس: size } };
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={p.name}>
      <button className="x sheet-x" onClick={onClose} aria-label="إغلاق">✕</button>
      <div className={`sheet-stage fabric-${p.fabric}`}>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={view === '3d'} className={view === '3d' ? 'on' : ''} onClick={() => setView('3d')}>ثلاثي الأبعاد</button>
          <button role="tab" aria-selected={view === 'photo'} className={view === 'photo' ? 'on' : ''} onClick={() => setView('photo')}>صور من المحل ({p.gallery.length})</button>
        </div>
        {view === '3d'
          ? <Daraa3D fabricHex={FABRICS[p.fabric].hex} threadHex={THREADS[p.thread].hex} onFail={() => setView('photo')} />
          : (
            <div className="photos">
              <img src={p.gallery[photo]} alt={`${p.name}، صورة ${photo + 1}`} />
              {p.gallery.length > 1 && <div className="thumbs">{p.gallery.map((g, i) => <button key={g} className={i === photo ? 'on' : ''} onClick={() => setPhoto(i)} aria-label={`صورة ${i + 1}`}><img src={g} alt="" /></button>)}</div>}
            </div>
          )}
      </div>
      <div className="sheet-info">
        {p.badge && <span className="badge static">{p.badge}</span>}
        <h2>{p.name}</h2>
        <p className="lede">{p.note}</p>
        <dl className="specs">
          <div><dt>القماش</dt><dd>بزان {FABRICS[p.fabric].label}</dd></div>
          <div><dt>التطريز</dt><dd>{THREADS[p.thread].label}</dd></div>
          <div><dt>الخياطة</dt><dd>{p.stitch}</dd></div>
          <div><dt>الحالة</dt><dd className={ok ? 'ok' : 'bad'}>{ok ? 'متوفرة في المحل' : 'نفدت حالياً'}</dd></div>
        </dl>
        <p className="explain">{STITCH[p.stitch]}</p>
        <h3>المقاس</h3>
        <div className="chips" role="group" aria-label="المقاس">
          {DARAA_SIZES.map((z) => <button key={z} className={`chip ${size === z ? 'on' : ''}`} aria-pressed={size === z} onClick={() => setSize(z)}>{z}</button>)}
        </div>
        <div className="price-row"><span>السعر</span><b>{priceLabel(p, settings)}</b></div>
        <button className="btn btn-wa w100" onClick={() => orderViaWhatsApp([item])}><WaIcon /> {ok ? 'اسأل عن السعر واطلب' : 'اسأل متى ترجع'}</button>
        <button className="btn btn-line w100" onClick={() => { addToCart(p, { المقاس: size }); onClose(); }}>أضفها إلى قائمتي</button>
        <p className="fine">المجسم يعرض شكل الدراعة ولونها وموضع التطريز. تفاصيل الغرزة الحقيقية في تبويب الصور.</p>
      </div>
    </div>
  );
}
