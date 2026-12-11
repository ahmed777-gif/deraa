import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useStore, openCart } from '../store';
import { SECTIONS } from '../data/products';
import CartDrawer from './CartDrawer';
import Intro from './Intro';
import ChatAgent from './ChatAgent';
import { getSource } from '../store';

gsap.registerPlugin(ScrollTrigger);
export let lenis = null;

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const count = useStore((s) => s.cart.reduce((a, i) => a + i.qty, 0));
  const storeName = useStore((s) => s.settings.storeName);
  const curtain = useRef();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dark = pathname === '/perfumes';

  useEffect(() => {
    getSource();
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', (e) => { ScrollTrigger.update(); setScrolled(e.scroll > 40); });
    const raf = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(raf); lenis.destroy(); };
  }, []);

  // cinematic curtain on route change
  useEffect(() => {
    setMenu(false);
    lenis?.scrollTo(0, { immediate: true });
    const sec = SECTIONS.find((s) => s.path === pathname);
    const el = curtain.current;
    el.querySelector('.curtain-title').textContent = sec ? sec.title : '';
    el.querySelector('.curtain-latin').textContent = sec ? sec.latin : '';
    const tl = gsap.timeline();
    tl.set(el, { display: 'flex', yPercent: 0 })
      .fromTo(el.querySelectorAll('.curtain-title, .curtain-latin'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: 'power3.out' })
      .to(el, { yPercent: -100, duration: 0.9, ease: 'expo.inOut', delay: 0.25 })
      .set(el, { display: 'none' });
    setTimeout(() => ScrollTrigger.refresh(), 100);
    return () => tl.kill();
  }, [pathname]);

  return (
    <div className={`site ${dark ? 'theme-dark' : ''}`}>
      <Intro />
      <div className="curtain" ref={curtain}>
        <div className="curtain-title" />
        <div className="curtain-latin" />
      </div>
      <header className={`nav ${scrolled ? 'nav--solid' : ''}`}>
        <button className="nav-burger" onClick={() => setMenu(!menu)} aria-label="القائمة"><span /><span /></button>
        <nav className={`nav-links ${menu ? 'open' : ''}`}>
          {SECTIONS.map((s) => (
            <NavLink key={s.key} to={s.path}>{s.title}</NavLink>
          ))}
        </nav>
        <Link to="/" className="logo">
          <span className="logo-ar">{storeName}</span>
          <span className="logo-lat">دراعة · MAISON RIM</span>
        </Link>
        <div className="nav-actions">
          <button className="cart-btn" onClick={() => openCart(true)}>
            السلة <span className="cart-count">{count}</span>
          </button>
        </div>
      </header>
      <main>{children}</main>
      <Footer />
      <CartDrawer />
      <ChatAgent />
    </div>
  );
}

function Footer() {
  const s = useStore((st) => st.settings);
  return (
    <footer className="footer">
      <div className="marquee"><div className="marquee-track">
        {Array.from({ length: 2 }).map((_, k) => (
          <span key={k}>توصيل لكل موريتانيا ✦ ادفع ببنكيلي ✦ مصرفي ✦ سداد ✦ قطع منتقاة قطعةً قطعة ✦ خياطة يدوية ✦ </span>
        ))}
      </div></div>
      <div className="footer-grid">
        <div>
          <div className="footer-logo">{s.storeName}</div>
          <p>بيت الأناقة الموريتانية. دراعات مختارة بعناية، عطور نادرة، قمصان وأحذية بلمسة عصرية.</p>
        </div>
        <div>
          <h4>الأقسام</h4>
          {SECTIONS.map((x) => <Link key={x.key} to={x.path}>{x.title}</Link>)}
        </div>
        <div>
          <h4>الدفع</h4>
          <div className="pay-badges">
            {Object.entries(s.payments).filter(([, p]) => p.enabled).map(([k, p]) => <span key={k} className={`pay-badge pay-${k}`}>{p.label}</span>)}
          </div>
        </div>
        <div>
          <h4>تواصل</h4>
          <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer">واتساب</a>
          <Link to="/admin">لوحة التحكم</Link>
        </div>
      </div>
      <div className="footer-base">© {new Date().getFullYear()} {s.storeName} — نواكشوط، موريتانيا</div>
    </footer>
  );
}
