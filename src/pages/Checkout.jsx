import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, cartTotal, fmt, placeOrder } from '../store';

const CITIES = ['نواكشوط', 'نواذيبو', 'روصو', 'كيفة', 'أطار', 'زويرات', 'النعمة', 'كيهيدي', 'العيون', 'ألاك', 'أخرى'];

export default function Checkout() {
  const cart = useStore((s) => s.cart);
  const settings = useStore((s) => s.settings);
  const [f, setF] = useState({ name: '', phone: '', city: 'نواكشوط', address: '', method: 'bankily', txRef: '', note: '' });
  const [done, setDone] = useState(null);
  const [err, setErr] = useState('');
  const delivery = f.city === 'نواكشوط' ? settings.delivery.nouakchott : settings.delivery.interior;
  const sub = cartTotal(cart);
  const pay = settings.payments[f.method];
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim() || !/^[234]\d{7}$/.test(f.phone.replace(/\s/g, ''))) return setErr('أدخل الاسم ورقم هاتف موريتاني صحيح من 8 أرقام.');
    if (f.method !== 'cod' && !f.txRef.trim()) return setErr('أدخل رقم عملية التحويل حتى نتحقق من الدفع.');
    setErr('');
    setDone(placeOrder({ ...f, delivery, total: sub + delivery }));
  };

  if (done) {
    const msg = `السلام عليكم، طلب رقم ${done.id} باسم ${done.name}. المبلغ ${done.total} أوقية عبر ${settings.payments[done.method].label}${done.txRef ? ' — رقم العملية ' + done.txRef : ''}`;
    return (
      <div className="checkout done">
        <p className="eyebrow">شكراً لك</p>
        <h1 className="display">تم تسجيل طلبك <em>{done.id}</em></h1>
        <p className="lede">{done.method === 'cod' ? 'سنتصل بك لتأكيد موعد التوصيل.' : 'سنتحقق من التحويل ونؤكد طلبك خلال وقت قصير.'}</p>
        <div className="done-actions">
          <a className="btn btn-gold" href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer">أرسل الإيصال على واتساب</a>
          <Link className="btn btn-line" to="/">العودة للمتجر</Link>
        </div>
      </div>
    );
  }

  if (!cart.length) return <div className="checkout done"><h1 className="display">سلتك فارغة</h1><Link className="btn btn-dark" to="/daraa">اكتشف الدراعات</Link></div>;

  return (
    <form className="checkout" onSubmit={submit}>
      <div className="co-main">
        <p className="eyebrow">إتمام الطلب</p>
        <h1 className="display">معلومات التوصيل</h1>
        <div className="form-grid">
          <label>الاسم الكامل<input value={f.name} onChange={up('name')} /></label>
          <label>رقم الهاتف<input value={f.phone} onChange={up('phone')} inputMode="tel" placeholder="4X XX XX XX" /></label>
          <label>المدينة<select value={f.city} onChange={up('city')}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>العنوان / الحي<input value={f.address} onChange={up('address')} placeholder="تفرغ زينة، قرب…" /></label>
        </div>

        <h2 className="co-h2">طريقة الدفع</h2>
        <div className="pay-methods">
          {Object.entries(settings.payments).filter(([, p]) => p.enabled).map(([k, p]) => (
            <button type="button" key={k} className={`pay-method pay-${k} ${f.method === k ? 'on' : ''}`} onClick={() => setF({ ...f, method: k })}>
              <span className="pm-logo">{p.label}</span>
            </button>
          ))}
        </div>

        {f.method !== 'cod' ? (
          <div className="pay-box">
            <ol>
              <li>افتح تطبيق <strong>{pay.label}</strong> وحوّل مبلغ <strong>{fmt(sub + delivery)}</strong></li>
              <li>إلى الرقم <strong className="ltr">{pay.number}</strong> ({pay.holder})</li>
              <li>اكتب رقم العملية (Transaction ID) هنا:</li>
            </ol>
            <input value={f.txRef} onChange={up('txRef')} placeholder="رقم العملية" className="ltr" />
          </div>
        ) : (
          <div className="pay-box"><p>تدفع نقداً عند استلام طلبك. قد نتصل بك للتأكيد.</p></div>
        )}
        <label className="full">ملاحظة (اختياري)<textarea value={f.note} onChange={up('note')} rows="2" /></label>
        {err && <p className="err">{err}</p>}
      </div>

      <aside className="co-summary">
        <h3>ملخّص الطلب</h3>
        {cart.map((i) => (
          <div key={i.key} className="co-item">
            <div className="drawer-img"><img src={i.image} alt="" /><b>{i.qty}</b></div>
            <div><div className="drawer-name">{i.name}</div><div className="muted small">{Object.values(i.opts).join(' · ')}</div></div>
            <div>{fmt(i.price * i.qty)}</div>
          </div>
        ))}
        <div className="row"><span>المجموع الفرعي</span><span>{fmt(sub)}</span></div>
        <div className="row"><span>التوصيل ({f.city})</span><span>{fmt(delivery)}</span></div>
        <div className="row total"><span>المجموع</span><strong>{fmt(sub + delivery)}</strong></div>
        <button className="btn btn-gold w100" type="submit">تأكيد الطلب</button>
      </aside>
    </form>
  );
}
