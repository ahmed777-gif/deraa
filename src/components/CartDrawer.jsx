import { useNavigate } from 'react-router-dom';
import { useStore, useCartOpen, openCart, setQty, cartTotal, fmt, orderViaWhatsApp, set } from '../store';

export default function CartDrawer() {
  const open = useCartOpen();
  const cart = useStore((s) => s.cart);
  const nav = useNavigate();
  return (
    <>
      <div className={`drawer-veil ${open ? 'show' : ''}`} onClick={() => openCart(false)} />
      <aside className={`drawer ${open ? 'open' : ''}`} data-lenis-prevent>
        <div className="drawer-head">
          <h3>سلتك</h3>
          <button onClick={() => openCart(false)} className="x">✕</button>
        </div>
        {cart.length === 0 ? (
          <p className="muted drawer-empty">سلتك فارغة. اكتشف تشكيلتنا.</p>
        ) : (
          <div className="drawer-items">
            {cart.map((i) => (
              <div key={i.key} className="drawer-item">
                <div className="drawer-img"><img src={i.image} alt="" /></div>
                <div className="drawer-info">
                  <div className="drawer-name">{i.name}</div>
                  <div className="muted small">{Object.entries(i.opts).map(([k, v]) => `${k}: ${v}`).join(' · ')}</div>
                  <div className="qty">
                    <button onClick={() => setQty(i.key, i.qty - 1)}>−</button>
                    <span>{i.qty}</span>
                    <button onClick={() => setQty(i.key, i.qty + 1)}>+</button>
                  </div>
                </div>
                <div className="drawer-price">{fmt(i.price * i.qty)}</div>
              </div>
            ))}
          </div>
        )}
        <div className="drawer-foot">
          <div className="row"><span>المجموع الفرعي</span><strong>{fmt(cartTotal(cart))}</strong></div>
          <p className="muted small">تُحتسب رسوم التوصيل في الخطوة التالية.</p>
          <button className="btn btn-gold w100" disabled={!cart.length} onClick={() => { openCart(false); nav('/checkout'); }}>إتمام الطلب</button>
          <button className="btn btn-wa w100" disabled={!cart.length} onClick={() => { orderViaWhatsApp(cart); set(() => ({ cart: [] })); openCart(false); }}>اطلب السلة عبر واتساب</button>
        </div>
      </aside>
    </>
  );
}
