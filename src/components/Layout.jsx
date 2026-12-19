import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useStore, openCart, getSource, waLink } from '../store';
import { SECTIONS } from '../data/products';
import CartDrawer from './CartDrawer';
import Assistant from './Assistant';

export const WaIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.700-1.700-.800s-.400-.100-.600.100-.700.800-.800 1-.300.200-.500.100a6.700 6.700 0 0 1-3.300-2.900c-.300-.400.200-.400.700-1.300.100-.200 0-.300 0-.500l-.800-1.800c-.200-.500-.400-.400-.600-.400h-.500a1 1 0 0 0-.700.300 2.900 2.900 0 0 0-.900 2.200 5 5 0 0 0 1.100 2.700 11.500 11.500 0 0 0 4.400 3.900c1.600.700 2.300.700 3.100.600a2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .200-1.200c-.100-.200-.300-.200-.500-.300Z"/></svg>
);

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const count = useStore((s) => s.cart.reduce((a, i) => a + i.qty, 0));
  const s = useStore((st) => st.settings);
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    getSource();
    const on = () => setSolid(scrollY > 24);
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setMenu(false); }, [pathname]);

  return (
    <div className={`site ${pathname === '/perfumes' ? 'on-night' : ''}`}>
      <a className="skip" href="#main">تخطَّ إلى المحتوى</a>
      <header className={`nav ${solid || pathname !== '/' ? 'nav--solid' : ''}`}>
        <Link to="/" className="logo" aria-label={`${s.storeName}، الصفحة الرئيسية`}>
          <Star />
          <span><b>{s.storeName}</b><small>مرصة كبيتال القديمة</small></span>
        </Link>
        <nav id="nav-links" className={`nav-links ${menu ? 'open' : ''}`} aria-label="الأقسام">
          {SECTIONS.map((x) => <NavLink key={x.key} to={x.path}>{x.title}</NavLink>)}
        </nav>
        <div className="nav-actions">
          <button className="list-btn" onClick={() => openCart(true)} aria-label={`قائمتي، ${count} قطعة`}>قائمتي <span>{count}</span></button>
          <button className="nav-burger" onClick={() => setMenu(!menu)} aria-label="القائمة" aria-expanded={menu} aria-controls="nav-links"><span /><span /></button>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="footer">
        <div className="footer-grid">
          <div>
            <div className="footer-logo"><Star />{s.storeName}</div>
            <p>دراعة، نعل، قمصان وعطور. شاهد المتوفر اليوم واتفق مع صاحب المحل مباشرة على الواتساب.</p>
          </div>
          <div>
            <h2>الأقسام</h2>
            {SECTIONS.map((x) => <Link key={x.key} to={x.path}>{x.title}</Link>)}
          </div>
          <div>
            <h2>العنوان</h2>
            <p>{s.address}</p>
            <p className="ltr">+222 {s.whatsapp.slice(3).replace(/(\d\d)(?=\d)/g, '$1 ')}<br />+222 {s.phone2}</p>
          </div>
          <div>
            <h2>تواصل</h2>
            <a href={waLink(`السلام عليكم ${s.storeName}`, s)} target="_blank" rel="noopener noreferrer">واتساب</a>
            <a href={s.tiktok} target="_blank" rel="noopener noreferrer">تيك توك</a>
            <Link to="/admin">لوحة صاحب المحل</Link>
          </div>
        </div>
        <div className="footer-base">© {new Date().getFullYear()} {s.storeName}، نواكشوط. نسخة تجريبية.</div>
      </footer>
      <CartDrawer />
      <Assistant />
    </div>
  );
}

export const Star = () => (
  <svg className="star" viewBox="0 0 64 64" width="34" height="34" aria-hidden="true"><path d="M32 4l6 13 14-5-5 14 13 6-13 6 5 14-14-5-6 13-6-13-14 5 5-14-13-6 13-6-5-14 14 5z" fill="currentColor" /><circle cx="32" cy="32" r="7" fill="var(--nila-deep)" /></svg>
);
