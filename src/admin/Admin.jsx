import { Fragment, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, fmt, inStock, STATUSES, updateOrder, updateProduct, addProduct, removeProduct, updateSettings, resetDemo } from '../store';
import Studio from './Studio';
import Sources from './Sources';
import Logo, { Mark } from '../components/Logo';
import './admin.css';
import '../styles.css';
import { FABRICS, THREADS, STITCH } from '../data/products';

const ICONS = {
  stock: 'M4 7l8-4 8 4v10l-8 4-8-4V7zm8 4l8-4M12 11v10M12 11L4 7',
  dash: 'M4 13h6V4H4v9zm10 7h6V4h-6v16zM4 20h6v-3H4v3z',
  orders: 'M6 4h12v16l-3-2-3 2-3-2-3 2V4zm3 5h6M9 13h6',
  sources: 'M4 20V10m6 10V4m6 16v-7m4 7H2',
  studio: 'M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1zm5 5v6l5-3-5-3z',
  products: 'M4 5h7v7H4V5zm9 0h7v7h-7V5zM4 14h7v6H4v-6zm9 0h7v6h-7v-6z',
  settings: 'M4 7h10m4 0h2M4 17h2m4 0h10M14 4v6M6 14v6',
};
const CAT = { daraa: 'دراعة', perfume: 'عطر', shirt: 'قميص', shoe: 'نعل' };

export default function Admin() {
  const pin = useStore((s) => s.settings.adminPin);
  const [ok, setOk] = useState(sessionStorage.getItem('adm') === '1');
  const [tab, setTab] = useState('stock');
  const [v, setV] = useState('');
  const [bad, setBad] = useState(false);
  if (!ok)
    return (
      <div className="adm-login">
        <form onSubmit={(e) => { e.preventDefault(); if (v === pin) { sessionStorage.setItem('adm', '1'); setOk(true); } else setBad(true); }}>
          <Mark size={56} />
          <h1>لوحة صاحب المحل</h1>
          <p>أدخل رمز الدخول. في النسخة التجريبية الرمز هو 2026.</p>
          <input type="password" inputMode="numeric" aria-label="رمز الدخول" value={v} onChange={(e) => { setV(e.target.value); setBad(false); }} autoFocus />
          {bad && <p className="bad small" role="alert">الرمز غير صحيح. جرّب 2026.</p>}
          <button className="abtn primary">دخول</button>
          <Link to="/" className="muted small">← رجوع إلى المتجر</Link>
        </form>
      </div>
    );
  const TABS = { stock: 'الجرد اليومي', dash: 'نظرة عامة', orders: 'الطلبات', sources: 'مصادر الطلبات', studio: 'استوديو المحتوى', products: 'المنتجات', settings: 'الإعدادات' };
  return (
    <div className="adm">
      <aside className="adm-side">
        <div className="adm-brand"><Logo size={38} /><small>لوحة صاحب المحل</small></div>
        <nav className="adm-nav" aria-label="أقسام اللوحة">
          {Object.entries(TABS).map(([k, t]) => <button key={k} className={tab === k ? 'on' : ''} aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[k]} /></svg>{t}</button>)}
        </nav>
        <Link to="/" className="adm-back">← عرض المتجر</Link>
      </aside>
      <main className="adm-main">
        <header className="adm-top"><h1 className="adm-h1">{TABS[tab]}</h1><span className="adm-date">{new Date().toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'long' })}</span></header>
        {tab === 'stock' && <Stock />}
        {tab === 'dash' && <Dash go={setTab} />}
        {tab === 'orders' && <Orders />}
        {tab === 'products' && <Products />}
        {tab === 'studio' && <Studio />}
        {tab === 'sources' && <Sources />}
        {tab === 'settings' && <Settings />}
      </main>
    </div>
  );
}

function Dash({ go }) {
  const orders = useStore((s) => s.orders);
  const products = useStore((s) => s.products);
  const live = orders.filter((o) => o.status !== 'cancelled');
  const revenue = live.reduce((a, o) => a + o.subtotal, 0);
  const pending = orders.filter((o) => o.status === 'pending_payment').length;
  const days = useMemo(() => {
    const arr = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (13 - i)); return { k: d.toDateString(), label: d.getDate(), v: 0 }; });
    live.forEach((o) => { const x = arr.find((a) => a.k === new Date(o.createdAt).toDateString()); if (x) x.v += o.subtotal; });
    return arr;
  }, [orders]);
  const max = Math.max(...days.map((d) => d.v), 1);
  const byMethod = live.reduce((a, o) => ((a[o.method] = (a[o.method] || 0) + o.subtotal), a), {});
  return (
    <>
      <div className="kpis">
        <div className="kpi"><span>المبيعات</span><strong>{fmt(revenue)}</strong></div>
        <div className="kpi"><span>الطلبات</span><strong>{orders.length}</strong></div>
        <div className="kpi warn" onClick={() => go('orders')}><span>بانتظار التحقق من الدفع</span><strong>{pending}</strong></div>
        <div className="kpi"><span>المنتجات</span><strong>{products.length}</strong></div>
      </div>
      <div className="adm-cards">
        <div className="card">
          <h3>المبيعات — آخر 14 يوماً</h3>
          <svg viewBox="0 0 560 200" className="bars">
            {days.map((d, i) => {
              const h = (d.v / max) * 160;
              return (
                <g key={i}>
                  <rect x={i * 40 + 8} y={170 - h} width="24" height={Math.max(h, 1)} rx="3" fill={d.v ? '#3f5eb8' : '#dce6f8'}><title>{fmt(d.v)}</title></rect>
                  <text x={i * 40 + 20} y="190" textAnchor="middle">{d.label}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="card">
          <h3>حسب وسيلة الدفع</h3>
          {Object.entries(byMethod).map(([m, v]) => (
            <div key={m} className="meter"><span>{({ bankily: 'بنكيلي', masrvi: 'مصرفي', sedad: 'سداد', cod: 'عند الاستلام', whatsapp: 'واتساب' })[m]}</span><div><i style={{ width: `${(v / revenue) * 100}%` }} /></div><b>{fmt(v)}</b></div>
          ))}
        </div>
      </div>
      <div className="card"><h3>أحدث الطلبات</h3><OrderTable orders={orders.slice(0, 5)} /></div>
    </>
  );
}

// الجرد اليومي: one tap per product. What is marked available is what the site and the assistant show.
function Stock() {
  const products = useStore((s) => s.products);
  const [cat, setCat] = useState('daraa');
  const list = products.filter((p) => p.category === cat);
  const left = (k) => products.filter((p) => p.category === k && inStock(p)).length;
  return (
    <>
      <p className="adm-lede">اضغط «متوفر» أو «نافد» لكل قطعة. الموقع ومساعد الجرد يعرضان للزبون المتوفر فقط.</p>
      <div className="achips">
        {Object.entries(CAT).map(([k, t]) => <button key={k} className={cat === k ? 'on' : ''} onClick={() => setCat(k)}>{t} ({left(k)} متوفر)</button>)}
      </div>
      <div className="stock">
        {list.map((p) => (
          <div key={p.id} className={`stock-row ${inStock(p) ? '' : 'off'}`}>
            <img src={p.image} alt="" loading="lazy" />
            <b>{p.name}</b>
            <div className="stock-qty">
              <button onClick={() => updateProduct(p.id, { stock: Math.max(0, (p.stock || 0) - 1) })} aria-label="أنقص">−</button>
              <span>{p.stock || 0}</span>
              <button onClick={() => updateProduct(p.id, { stock: (p.stock || 0) + 1 })} aria-label="زد">+</button>
            </div>
            <button className={`stock-toggle ${inStock(p) ? 'on' : ''}`} onClick={() => updateProduct(p.id, { stock: inStock(p) ? 0 : 1 })}>{inStock(p) ? 'متوفر' : 'نافد'}</button>
          </div>
        ))}
      </div>
    </>
  );
}

function Orders() {
  const orders = useStore((s) => s.orders);
  const [f, setF] = useState('all');
  const list = orders.filter((o) => f === 'all' || o.status === f);
  return (
    <>
      <div className="achips">
        <button className={f === 'all' ? 'on' : ''} onClick={() => setF('all')}>الكل ({orders.length})</button>
        {Object.entries(STATUSES).map(([k, s]) => <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{s.label} ({orders.filter((o) => o.status === k).length})</button>)}
      </div>
      <div className="card"><OrderTable orders={list} full /></div>
    </>
  );
}

function OrderTable({ orders, full }) {
  const [open, setOpen] = useState(null);
  const pays = useStore((s) => s.settings.payments);
  return (
    <table className="atable">
      <thead><tr><th>الطلب</th><th>الزبون</th><th>المبلغ</th><th>الدفع</th><th>الحالة</th>{full && <th />}</tr></thead>
      <tbody>
        {orders.map((o) => (
          <Fragment key={o.id}>
            <tr key={o.id} onClick={() => setOpen(open === o.id ? null : o.id)} className="clickable">
              <td><b>{o.id}</b><div className="muted">{new Date(o.createdAt).toLocaleDateString('ar')}</div></td>
              <td>{o.name}<div className="muted ltr">{o.phone} · {o.city}</div></td>
              <td>{fmt(o.subtotal + (o.delivery || 0))}</td>
              <td>{pays[o.method]?.label}{o.txRef && <div className="muted ltr">{o.txRef}</div>}</td>
              <td><span className="status" style={{ background: STATUSES[o.status].color + '22', color: STATUSES[o.status].color }}>{STATUSES[o.status].label}</span></td>
              {full && (
                <td onClick={(e) => e.stopPropagation()}>
                  {o.status === 'pending_payment' && <button className="abtn primary sm" onClick={() => updateOrder(o.id, { status: 'confirmed' })}>تأكيد الدفع</button>}
                  <select value={o.status} onChange={(e) => updateOrder(o.id, { status: e.target.value })}>
                    {Object.entries(STATUSES).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
                  </select>
                </td>
              )}
            </tr>
            {open === o.id && (
              <tr key={o.id + 'x'} className="expand"><td colSpan={full ? 6 : 5}>
                {o.items.map((i) => <div key={i.key} className="oitem"><img src={i.image} alt="" />{i.name} × {i.qty} <span className="muted">{Object.values(i.opts || {}).join(' · ')}</span> — {fmt(i.price * i.qty)}</div>)}
                <div className="muted">العنوان: {o.address || '—'} {o.note && `· ملاحظة: ${o.note}`} · التوصيل: {fmt(o.delivery || 0)}</div>
                <a className="abtn sm" href={`https://wa.me/222${o.phone}`} target="_blank" rel="noreferrer">مراسلة الزبون على واتساب</a>
              </td></tr>
            )}
          </Fragment>
        ))}
      </tbody>
    </table>
  );
}

function Products() {
  const products = useStore((s) => s.products);
  const [cat, setCat] = useState('daraa');
  const [edit, setEdit] = useState(null);
  const list = products.filter((p) => p.category === cat);
  return (
    <>
      <div className="achips">
        {Object.entries(CAT).map(([k, t]) => <button key={k} className={cat === k ? 'on' : ''} onClick={() => setCat(k)}>{t} ({products.filter((p) => p.category === k).length})</button>)}
        <button className="abtn primary" onClick={() => setEdit({ id: 'n' + Date.now(), category: cat, name: '', price: 0, image: '', stock: 1, sub: '', isNew: true, gallery: [] })}>+ منتج جديد</button>
      </div>
      <div className="pgrid">
        {list.map((p) => (
          <div key={p.id} className="pitem" onClick={() => setEdit(p)}>
            <div className="pimg"><img src={p.image} alt="" /></div>
            <b>{p.name}</b>
            <div className="row"><span>{fmt(p.price)}</span><span className={p.stock > 0 ? 'ok' : 'bad'}>المخزون: {p.stock}</span></div>
          </div>
        ))}
      </div>
      {edit && <ProductEditor p={edit} onClose={() => setEdit(null)} />}
    </>
  );
}

function ProductEditor({ p, onClose }) {
  const [f, setF] = useState({ ...p, galleryText: (p.gallery || []).join('\n') });
  const up = (k, num) => (e) => setF({ ...f, [k]: num ? Number(e.target.value) : e.target.value });
  const save = () => {
    const { galleryText, isNew, ...rest } = f;
    const out = { ...rest, gallery: galleryText.split('\n').map((x) => x.trim()).filter(Boolean) };
    if (out.category === 'daraa') { out.fabric = out.fabric || 'white'; out.thread = out.thread || 'gold'; out.stitch = out.stitch || 'خياطة الماكينة'; out.shade = FABRICS[out.fabric].label; out.short = out.short || out.name; if (!out.gallery.length) out.gallery = [out.image]; }
    isNew ? addProduct(out) : updateProduct(p.id, out);
    onClose();
  };
  const toData = (k) => (e) => {
    const file = e.target.files[0]; if (!file) return;
    const r = new FileReader(); r.onload = () => setF((x) => ({ ...x, [k]: r.result })); r.readAsDataURL(file);
  };
  return (
    <div className="amodal" onClick={onClose}>
      <div className="amodal-card" onClick={(e) => e.stopPropagation()}>
        <h2>{p.isNew ? 'منتج جديد' : 'تعديل المنتج'}</h2>
        <div className="aform">
          <label>الاسم<input value={f.name} onChange={up('name')} /></label>
          <label>السعر (أوقية)<input type="number" value={f.price} onChange={up('price', 1)} /></label>
          <label>المخزون<input type="number" value={f.stock} onChange={up('stock', 1)} /></label>
          {f.category !== 'daraa' && <label>الفئة الفرعية<input value={f.sub || ''} onChange={up('sub')} placeholder="بولو، نيش، صندل…" /></label>}
          {f.category === 'daraa' && (
            <>
              <label>النوع (ازبي، كزنير…)<input value={f.type || ''} onChange={(e) => setF({ ...f, type: e.target.value, name: `دراعة ${e.target.value}`, short: `دراعة ${e.target.value}` })} /></label>
              <label>لون القماش<select value={f.fabric || 'white'} onChange={(e) => setF({ ...f, fabric: e.target.value, shade: FABRICS[e.target.value].label })}>{Object.entries(FABRICS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
              <label>لون التطريز<select value={f.thread || 'gold'} onChange={up('thread')}>{Object.entries(THREADS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
              <label>الخياطة<select value={f.stitch || 'خياطة الماكينة'} onChange={up('stitch')}>{Object.keys(STITCH).map((k) => <option key={k}>{k}</option>)}</select></label>
              <label className="full">وصف قصير<input value={f.note || ''} onChange={up('note')} /></label>
            </>
          )}
          <label className="full">الصورة الرئيسية (رابط أو رفع صورة من الهاتف)
            <input value={f.image?.startsWith('data:') ? '(صورة مرفوعة)' : f.image} onChange={up('image')} />
            <input type="file" accept="image/*" onChange={toData('image')} />
          </label>
          {f.category === 'daraa' && (
            <>
              <label className="full">صور المعرض (رابط في كل سطر)<textarea rows="3" value={f.galleryText} onChange={up('galleryText')} /></label>
            </>
          )}
        </div>
        <div className="arow">
          <button className="abtn primary" onClick={save}>حفظ</button>
          <button className="abtn" onClick={onClose}>إلغاء</button>
          {!p.isNew && <button className="abtn danger" onClick={() => { removeProduct(p.id); onClose(); }}>حذف المنتج</button>}
        </div>
      </div>
    </div>
  );
}

function Settings() {
  const s = useStore((st) => st.settings);
  const setPay = (k, patch) => updateSettings({ payments: { ...s.payments, [k]: { ...s.payments[k], ...patch } } });
  return (
    <div className="card aform-wrap">
      <h3>المتجر</h3>
      <div className="aform">
        <label>اسم المتجر<input value={s.storeName} onChange={(e) => updateSettings({ storeName: e.target.value })} /></label>
        <label>رقم واتساب (بالرمز الدولي)<input className="ltr" value={s.whatsapp} onChange={(e) => updateSettings({ whatsapp: e.target.value })} /></label>
        <label>التوصيل داخل نواكشوط<input type="number" value={s.delivery.nouakchott} onChange={(e) => updateSettings({ delivery: { ...s.delivery, nouakchott: +e.target.value } })} /></label>
        <label>التوصيل للداخل<input type="number" value={s.delivery.interior} onChange={(e) => updateSettings({ delivery: { ...s.delivery, interior: +e.target.value } })} /></label>
        <label>رقم الهاتف الثاني<input className="ltr" value={s.phone2} onChange={(e) => updateSettings({ phone2: e.target.value })} /></label>
        <label className="full">العنوان<input value={s.address} onChange={(e) => updateSettings({ address: e.target.value })} /></label>
        <label className="full">جملة التوصيل<input value={s.deliveryNote} onChange={(e) => updateSettings({ deliveryNote: e.target.value })} /></label>
        <label className="chk full"><input type="checkbox" checked={s.showPrices} onChange={(e) => updateSettings({ showPrices: e.target.checked })} /> أظهر الأسعار للزبائن في الموقع (إذا لم تُفعَّل يظهر «السعر عند الطلب»)</label>
        <label>رمز دخول اللوحة<input value={s.adminPin} onChange={(e) => updateSettings({ adminPin: e.target.value })} /></label>
      </div>
      <h3>وسائل الدفع</h3>
      {Object.entries(s.payments).filter(([k]) => k !== 'whatsapp').map(([k, p]) => (
        <div key={k} className="aform pay-row">
          <label className="chk"><input type="checkbox" checked={p.enabled} onChange={(e) => setPay(k, { enabled: e.target.checked })} /> {p.label}</label>
          {k !== 'cod' && <>
            <label>رقم التحويل<input className="ltr" value={p.number} onChange={(e) => setPay(k, { number: e.target.value })} /></label>
            <label>اسم صاحب الحساب<input value={p.holder} onChange={(e) => setPay(k, { holder: e.target.value })} /></label>
          </>}
        </div>
      ))}
      <button className="abtn danger" onClick={resetDemo}>إعادة ضبط البيانات التجريبية</button>
    </div>
  );
}
