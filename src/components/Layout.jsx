import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useStore, openCart, getSource, waLink } from '../store';
import { SECTIONS } from '../data/products';
import CartDrawer from './CartDrawer';
import Assistant from './Assistant';
import Intro from './Intro';
import Logo from './Logo';

gsap.registerPlugin(ScrollTrigger);
export const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis = null;

export const WaIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm0 18.200a8.200 8.200 0 0 1-4.200-1.200l-.300-.200-3 .800.800-2.900-.200-.300A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.200-.100-1.500-.700-1.700-.800s-.400-.100-.600.100-.700.800-.800 1-.300.200-.500.100a6.700 6.700 0 0 1-3.300-2.900c-.300-.400.200-.400.700-1.300.100-.200 0-.300 0-.500l-.800-1.800c-.200-.500-.400-.400-.600-.400h-.500a1 1 0 0 0-.700.300 2.900 2.900 0 0 0-.900 2.200 5 5 0 0 0 1.100 2.700 11.500 11.500 0 0 0 4.400 3.900c1.600.700 2.300.700 3.100.600a2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .200-1.200c-.100-.200-.300-.200-.500-.300Z"/></svg>
);

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const count = useStore((s) => s.cart.reduce((a, i) => a + i.qty, 0));
  const s = useStore((st) => st.settings);
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);
  const curtain = useRef();
  const first = useRef(true);
  const dark = pathname === '/' || pathname === '/perfumes' || pathname === '/daraa';

  // smooth scrolling drives every scroll animation
  useEffect(() => {
    getSource();
    const on = () => setSolid(scrollY > 24);
    on(); addEventListener('scroll', on, { passive: true });
    if (calm()) return () => removeEventListener('scroll', on);
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0);
    return () => { removeEventListener('scroll', on); gsap.ticker.remove(raf); lenis.destroy(); lenis = null; };
  }, []);

  // curtain between sections
  useEffect(() => {
    setMenu(false);
    if (lenis) lenis.scrollTo(0, { immediate: true }); else scrollTo(0, 0);
    const t = setTimeout(() => ScrollTrigger.refresh(), 150);
    if (first.current || calm()) { first.current = false; return () => clearTimeout(t); }
    const sec = SECTIONS.find((x) => x.path === pathname);
    const el = curtain.current;
    el.querySelector('.curtain-title').textContent = sec ? sec.title : s.storeName;
    el.querySelector('.curtain-sub').textContent = sec ? sec.tag : '';
    const tl = gsap.timeline();
    tl.set(el, { display: 'flex', yPercent: 0 })
      .fromTo(el.querySelectorAll('.curtain-title, .curtain-sub'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.08, ease: 'power3.out' })
      .to(el, { yPercent: -100, duration: 0.8, ease: 'expo.inOut', delay: 0.2 })
      .set(el, { display: 'none' });
    return () => { clearTimeout(t); tl.kill(); gsap.set(el, { display: 'none' }); };
  }, [pathname]);

  return (
    <div className={`site ${dark ? 'on-night' : ''}`}>
      <a className="skip" href="#main">تخطَّ إلى المحتوى</a>
      <Intro />
      <div className="curtain" ref={curtain} aria-hidden="true"><div className="curtain-title" /><div className="curtain-sub" /></div>
      <header className={`nav ${solid ? 'nav--solid' : ''} ${dark ? '' : 'nav--light'}`}>
        <Link to="/" className="logo" aria-label={`${s.storeName}، الصفحة الرئيسية`}><Logo name={s.storeName} /></Link>
        <nav id="nav-links" className={`nav-links ${menu ? 'open' : ''}`} aria-label="الأقسام">
          {SECTIONS.map((x) => <NavLink key={x.key} to={x.path}>{x.title}</NavLink>)}
          <Link to="/admin" className="nav-admin">لوحة صاحب المحل</Link>
        </nav>
        <div className="nav-actions">
          <button className="list-btn" onClick={() => openCart(true)} aria-label={`قائمتي، ${count} قطعة`}>قائمتي <span>{count}</span></button>
          <button className="nav-burger" onClick={() => setMenu(!menu)} aria-label="القائمة" aria-expanded={menu} aria-controls="nav-links"><span /><span /></button>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="footer">
        <div className="marquee" aria-hidden="true"><div className="marquee-track">
          {[0, 1].map((k) => <span key={k}>دراعة مختارة قطعة قطعة ✦ خياطة اليد ✦ التوصيل مجاني داخل نواكشوط ✦ اطلب على الواتساب ✦ بنكيلي · مصرفي · سداد ✦ سوق العاصمة، حانوت A35,5 ✦ </span>)}
        </div></div>
        <div className="footer-grid">
          <div>
            <div className="footer-logo"><Logo name={s.storeName} size={48} /></div>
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
            <a href={s.facebook} target="_blank" rel="noopener noreferrer">فيسبوك</a>
            <Link to="/admin" className="footer-admin">لوحة صاحب المحل ←</Link>
          </div>
        </div>
        <div className="footer-base">© {new Date().getFullYear()} {s.storeName}، نواكشوط. نسخة تجريبية.</div>
      </footer>
      <CartDrawer />
      <Assistant />
    </div>
  );
}
