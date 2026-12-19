import { useEffect } from 'react';
import { useStore, useCartOpen, openCart, setQty, orderViaWhatsApp, set } from '../store';
import { WaIcon } from './Layout';

// "قائمتي": the pieces the customer wants to ask about, sent to the merchant in one WhatsApp message
export default function CartDrawer() {
  const open = useCartOpen();
  const cart = useStore((s) => s.cart);
  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === 'Escape' && openCart(false);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [open]);
  const send = () => { orderViaWhatsApp(cart); set(() => ({ cart: [] })); openCart(false); };
  return (
    <>
      <div className={`scrim ${open ? 'open' : ''}`} onClick={() => openCart(false)} />
      <aside className={`drawer ${open ? 'open' : ''}`} role="dialog" aria-modal="true" aria-label="قائمتي" inert={!open}>
        <div className="drawer-head">
          <h2>قائمتي</h2>
          <button className="x" onClick={() => openCart(false)} aria-label="إغلاق">✕</button>
        </div>
        {cart.length === 0 ? (
          <p className="drawer-empty">القائمة فارغة. أضف القطع التي أعجبتك ثم أرسلها كلها إلى المحل برسالة واحدة.</p>
        ) : (
          <>
            <ul className="drawer-list" data-lenis-prevent>
              {cart.map((i) => (
                <li key={i.key}>
                  <img src={i.image} alt="" loading="lazy" />
                  <div>
                    <b>{i.name}</b>
                    <small>{Object.entries(i.opts || {}).map(([k, v]) => `${k}: ${v}`).join(' · ')}</small>
                    <div className="qty">
                      <button onClick={() => setQty(i.key, i.qty - 1)} aria-label="أنقص">−</button>
                      <span>{i.qty}</span>
                      <button onClick={() => setQty(i.key, i.qty + 1)} aria-label="زد">+</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              <p>صاحب المحل يرد عليك بالسعر والتوصيل في نفس المحادثة.</p>
              <button className="btn btn-wa w100" onClick={send}><WaIcon /> أرسل القائمة على الواتساب</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
