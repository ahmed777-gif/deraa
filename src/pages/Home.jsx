import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useStore } from '../store';
import { SECTIONS } from '../data/products';

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const root = useRef();
  const products = useStore((s) => s.products);
  const daraa = products.filter((p) => p.category === 'daraa');
  const pick = (cat, n = 0) => products.filter((p) => p.category === cat)[n];
  const heroFigs = [daraa[1], daraa[0], daraa[2]].filter(Boolean);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // hero entrance
      gsap.from('.hero-title .ch', { yPercent: 110, duration: 1.4, stagger: 0.06, ease: 'expo.out', delay: 0.2 });
      gsap.from('.hero-fig', { y: 120, opacity: 0, duration: 1.6, stagger: 0.15, ease: 'expo.out', delay: 0.4 });
      gsap.from('.hero-meta > *', { opacity: 0, y: 20, duration: 1, stagger: 0.1, delay: 0.9 });
      // hero parallax on scroll
      gsap.to('.hero-figs', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero-title', { yPercent: -40, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      // manifesto: words light up
      gsap.fromTo('.manifesto .w', { opacity: 0.12 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top 75%', end: 'bottom 45%', scrub: true } });

      // craft: pinned zoom into the embroidery
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.craft', start: 'top top', end: '+=2200', scrub: 1, pin: true } });
      tl.fromTo('.craft-img', { scale: 1.15 }, { scale: 2, xPercent: -8, yPercent: 12, ease: 'none' }, 0)
        .to('.craft-step', { opacity: 1, y: 0, stagger: 0.33, duration: 0.2 }, 0.05)
        .to('.craft-step:not(:last-child)', { opacity: 0.25, stagger: 0.33, duration: 0.2 }, 0.3);

      // portals: horizontal scroll (RTL -> move right)
      const track = document.querySelector('.portals-track');
      const dist = () => track.scrollWidth - window.innerWidth;
      gsap.to(track, { x: () => dist(), ease: 'none', scrollTrigger: { trigger: '.portals', start: 'top top', end: () => '+=' + dist(), scrub: 1, pin: true, invalidateOnRefresh: true } });

      gsap.utils.toArray('.lb-grid img').forEach((el, i) =>
        gsap.fromTo(el, { yPercent: 15 + i * 10 }, { yPercent: -10 - i * 8, ease: 'none', scrollTrigger: { trigger: '.lookbook', start: 'top bottom', end: 'bottom top', scrub: true } }));
      gsap.utils.toArray('.reveal').forEach((el) =>
        gsap.from(el, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
    }, root);

    // mouse parallax
    const move = (e) => {
      const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      gsap.to('.hero-fig', { x: (i) => x * (i === 1 ? 30 : 60), y: (i) => y * (i === 1 ? 15 : 30), duration: 1.2, ease: 'power3.out' });
    };
    window.addEventListener('mousemove', move);
    return () => { ctx.revert(); window.removeEventListener('mousemove', move); };
  }, []);

  const manifesto = 'لا نبيع ثياباً من على الرفّ. كل دراعة عندنا تُختار قطعةً قطعة، من الخنط إلى آخر غرزة في الدسية، لرجلٍ يعرف أن الهيبة تبدأ من التفاصيل.';
  const craftImg = '/images/closeup-blue-embroidery.jpg';

  return (
    <div ref={root} className="home">
      <section className="hero">
        <div className="hero-glow" />
        <h1 className="hero-title" aria-label="الدراعة">
          {'الدراعة'.split('').map((c, i) => <span key={i} className="mask"><span className="ch">{c}</span></span>)}
        </h1>
        <div className="hero-figs">
          {heroFigs.map((p, i) => (
            <Link to="/daraa" key={p.id} className={`hero-fig hero-fig-${i}`}>
              {i === 1 ? <div className="hero-arch"><img src="/images/model-blue-full.jpg" alt={p.name} /></div> : <img src={p.image} alt={p.name} />}
            </Link>
          ))}
        </div>
        <div className="hero-meta">
          <p className="eyebrow">مجموعة شتاء 2026</p>
          <p className="lede">أناقة الصحراء، بقصّة اليوم.</p>
          <Link to="/daraa" className="btn btn-dark">اكتشف الدراعات</Link>
        </div>
        <div className="hero-scroll"><span>مرّر</span><i /></div>
      </section>

      <section className="manifesto">
        <p className="eyebrow">فلسفتنا</p>
        <p className="manifesto-text">{manifesto.split(' ').map((w, i) => <span key={i} className="w">{w} </span>)}</p>
      </section>

      <section className="craft">
        <div className="craft-visual">
          <div className="craft-frame"><img className="craft-img" src={craftImg} alt="" /></div>
        </div>
        <div className="craft-copy">
          <h2 className="display">صُنعت ببطء،<br /><em>باليد.</em></h2>
          <div className="craft-steps">
            <div className="craft-step"><span>01</span><h3>الخنط</h3><p>أزبي وبازان أصلي، نختار درجته ولمعته بالعين قبل اليد.</p></div>
            <div className="craft-step"><span>02</span><h3>الخياطة</h3><p>دوبل 8 أو فلوراية — غرزة تتحمل السنين وتحفظ شكل القطعة.</p></div>
            <div className="craft-step"><span>03</span><h3>الدسية</h3><p>تطريز الجيب: العرش، المقدم، الدولار… توقيع كل دراعة.</p></div>
          </div>
        </div>
      </section>

      <section className="portals">
        <div className="portals-head"><p className="eyebrow">الأقسام</p><h2 className="display">أربع حكايات، بيت واحد</h2></div>
        <div className="portals-track">
          {SECTIONS.map((s, i) => {
            const p = s.key === 'daraa' ? daraa[3] : pick(s.key, s.key === 'shoe' ? 0 : 1);
            return (
              <Link to={s.path} key={s.key} className={`portal portal-${s.key}`}>
                <span className="portal-num">0{i + 1}</span>
                <div className="portal-img"><img src={p?.image} alt="" /></div>
                <div className="portal-text">
                  <span className="portal-latin">{s.latin}</span>
                  <h3>{s.title}</h3>
                  <p>{s.tag}</p>
                  <span className="portal-cta">ادخل القسم ←</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="lookbook">
        <div className="lb-copy reveal">
          <p className="eyebrow">على الموديل</p>
          <h2 className="display">الدراعة <em>كما تُلبس.</em></h2>
          <p className="lede">أزبي سيكة بتطريز ذهبي، تُلبس مع قميص أبيض أو مخطط، وساعة جلدية تكمل الحضور.</p>
          <Link to="/daraa" className="btn btn-dark">ادخل الممشى</Link>
        </div>
        <div className="lb-grid">
          <img className="lb-a" src="/images/model-blue-half.jpg" alt="" />
          <img className="lb-b" src="/images/model-white.jpg" alt="" />
          <img className="lb-c" src="/images/closeup-white-embroidery.jpg" alt="" />
        </div>
      </section>

      <section className="quote reveal">
        <p className="quote-text">“لبستُ دراعات كثيرة في حياتي، لكن هذه أول مرة أشعر أن القطعة اختيرت لي أنا.”</p>
        <p className="muted">— الشيخ، نواكشوط</p>
      </section>

      <section className="promises">
        {[['التوصيل', 'لكل موريتانيا، نواكشوط والداخل'], ['الدفع', 'بنكيلي · مصرفي · سداد · عند الاستلام'], ['المقاس', 'نساعدك عبر واتساب قبل الشراء']].map(([t, d]) => (
          <div key={t} className="promise reveal"><h4>{t}</h4><p>{d}</p></div>
        ))}
      </section>
    </div>
  );
}
