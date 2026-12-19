import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { WaIcon, calm } from './Layout';
import { useStore, inStock, priceLabel, addToCart, orderViaWhatsApp } from '../store';
import { FABRICS, THREADS, STITCH, DARAA_SIZES } from '../data/products';

// Daraa sheet: the shop's real photos, with a magnifier that follows the finger so the stitch can be read.
export default function DaraaDetail({ p, onClose }) {
  const settings = useStore((s) => s.settings);
  const [photo, setPhoto] = useState(0);
  const [zoom, setZoom] = useState(null);
  const [size, setSize] = useState('9');
  const root = useRef();
  const ok = inStock(p);
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    if (!calm()) {
      gsap.from(root.current.querySelector('.zoomer img'), { scale: 1.25, duration: 1.6, ease: 'expo.out' });
      gsap.from(root.current.querySelectorAll('.sheet-info > *'), { y: 26, opacity: 0, duration: 0.7, stagger: 0.05, ease: 'expo.out', delay: 0.15 });
    }
    return () => { removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, []);
  const at = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const item = { ...p, opts: { المقاس: size } };
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={p.name} ref={root} data-lenis-prevent>
      <button className="x sheet-x" onClick={onClose} aria-label="إغلاق">✕</button>
      <div className="sheet-stage dark">
        <div className="photos">
          <div className={`zoomer ${zoom ? 'on' : ''}`} onPointerMove={(e) => e.pointerType === 'mouse' && at(e)} onPointerLeave={() => setZoom(null)} onClick={(e) => (zoom && e.nativeEvent.pointerType !== 'mouse' ? setZoom(null) : at(e))}>
            <img key={p.gallery[photo]} src={p.gallery[photo]} alt={`${p.name}، صورة ${photo + 1}`} style={zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%`, transform: 'scale(2.4)' } : undefined} />
            <span className="zoom-hint">{zoom ? 'أنت ترى الغرزة عن قرب' : 'حرّك أو اضغط على الصورة لتقرّب التطريز'}</span>
          </div>
          {p.gallery.length > 1 && <div className="thumbs">{p.gallery.map((g, i) => <button key={g} className={i === photo ? 'on' : ''} onClick={() => { setPhoto(i); setZoom(null); }} aria-label={`صورة ${i + 1}`}><img src={g} alt="" /></button>)}</div>}
        </div>
      </div>
      <div className="sheet-info">
        {p.badge && <span className="badge static">{p.badge}</span>}
        <h2>{p.name}</h2>
        <p className="lede">{p.note}</p>
        <dl className="specs">
          <div><dt>الخنط</dt><dd>بزان {FABRICS[p.fabric]?.label}</dd></div>
          <div><dt>الدسية</dt><dd>{THREADS[p.thread]?.label}</dd></div>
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
        <p className="fine">الصور مأخوذة من صفحات المحل على فيسبوك وتيك توك.</p>
      </div>
    </div>
  );
}
