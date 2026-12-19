import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useStore, waLink } from '../store';
import { SECTIONS } from '../data/products';
import { WaIcon, calm } from '../components/Layout';

gsap.registerPlugin(ScrollTrigger);

const MANIFESTO = 'لا نبيع ثياباً من على الرف. كل دراعة في حانوت الفضل تُختار قطعة قطعة: الخنط أولاً، ثم الخياطة، ثم الدسية. تراها هنا كما هي في المحل، وتتفق مع صاحبه مباشرة على الواتساب.';
const CRAFT = [
  ['01', 'الخنط', 'ازبي، كزنير، فوسنيگر والجزيرة. نختار لمعته وثقله بالعين قبل اليد.'],
  ['02', 'الخياطة', 'خياطة اليد غرزة غرزة، أو خياطة الماكينة المنتظمة. نقول لك الفرق بصراحة.'],
  ['03', 'الدسية', 'تطريز الصدر والجيب هو توقيع الدراعة. قرّب الصورة وشاهده خيطاً خيطاً.'],
];
const STEPS = [
  ['١', 'تصفّح', 'شاهد الدراعات والنعل والعطور المتوفرة اليوم في المحل.'],
  ['٢', 'اضغط', 'اختر القطعة والمقاس واضغط زر الواتساب.'],
  ['٣', 'اتفق', 'تصل رسالتك جاهزة لصاحب المحل، ويرد عليك بالسعر والتوصيل.'],
];
const COVER = { daraa: '/images/fb/d3.jpg', perfume: '/images/scent/smoke.jpg', shirt: '/images/alfadl/polo.jpg', shoe: '/images/alfadl/sandal-a.jpg' };
const LATIN = { daraa: 'Daraa', perfume: 'Parfums', shirt: 'Chemises', shoe: 'Sandales' };

export default function Home() {
  const root = useRef();
  const s = useStore((st) => st.settings);
  const products = useStore((st) => st.products);
  const bottle = products.find((p) => p.category === 'perfume')?.image;
  const top = products.filter((p) => p.category === 'daraa' && p.views).sort((a, b) => b.views - a.views).slice(0, 3);

  useEffect(() => {
    if (calm()) return;
    const mm = gsap.matchMedia(root);
    mm.add('all', () => {
      gsap.from('.hero-title .ch', { yPercent: 115, duration: 1.3, stagger: 0.07, ease: 'expo.out', delay: 0.15 });
      gsap.from('.hero-fig', { y: 120, opacity: 0, duration: 1.5, stagger: 0.14, ease: 'expo.out', delay: 0.35 });
      gsap.from('.hero-meta > *', { opacity: 0, y: 24, duration: 0.9, stagger: 0.1, delay: 0.8 });
      gsap.to('.hero-figs', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero-title', { yPercent: -35, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.fromTo('.manifesto .w', { opacity: 0.14 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top 75%', end: 'bottom 50%', scrub: true } });
      gsap.utils.toArray('.reveal').forEach((el) => gsap.from(el, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
      gsap.utils.toArray('.lb-grid img').forEach((el, i) => gsap.fromTo(el, { yPercent: 12 + i * 8 }, { yPercent: -8 - i * 6, ease: 'none', scrollTrigger: { trigger: '.lookbook', start: 'top bottom', end: 'bottom top', scrub: true } }));
    });
    mm.add('(min-width: 901px)', () => {
      // pinned zoom into the embroidery
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.craft', start: 'top top', end: '+=1900', scrub: 1, pin: true } });
      tl.fromTo('.craft-img', { scale: 1.05 }, { scale: 2.3, xPercent: 6, yPercent: 14, ease: 'none' }, 0)
        .to('.craft-step', { opacity: 1, y: 0, stagger: 0.33, duration: 0.2 }, 0.05)
        .to('.craft-step:not(:last-child)', { opacity: 0.3, stagger: 0.33, duration: 0.2 }, 0.3);
      // sections slide sideways (RTL: the track moves to the right)
      const track = root.current.querySelector('.portals-track');
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      gsap.to(track, { x: () => dist(), ease: 'none', scrollTrigger: { trigger: '.portals', start: 'top top', end: () => '+=' + dist(), scrub: 1, pin: true, invalidateOnRefresh: true } });
      const move = (e) => {
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        gsap.to('.hero-fig', { x: (i) => x * (i === 1 ? 24 : 54), y: (i) => y * (i === 1 ? 12 : 26), duration: 1.2, ease: 'power3.out' });
      };
      addEventListener('mousemove', move);
      return () => removeEventListener('mousemove', move);
    });
    mm.add('(max-width: 900px)', () => {
      gsap.to('.craft-step', { opacity: 1, y: 0, stagger: 0.15, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: '.craft-steps', start: 'top 85%' } });
      gsap.fromTo('.craft-img', { scale: 1.05 }, { scale: 1.5, ease: 'none', scrollTrigger: { trigger: '.craft', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className="home">
      <section className="hero">
        <div className="hero-glow" />
        <h1 className="hero-title" aria-label={s.storeName}>
          {['ا', 'ل', 'ف', 'ض', 'ل'].map((c, i) => <span key={i} className="mask"><span className="ch">{c}</span></span>)}
        </h1>
        <div className="hero-figs">
          <Link to="/daraa?p=d-jazira-gold" className="hero-fig hero-fig-0"><img src="/images/fb/d3.jpg" alt="دراعة الجزيرة بدسية ذهبية" /></Link>
          <Link to="/daraa" className="hero-fig hero-fig-1"><img src="/images/model-blue-full.jpg" alt="رجل يلبس دراعة زرقاء بتطريز ذهبي" fetchPriority="high" /></Link>
          <Link to="/daraa?p=d-ezbi-yad" className="hero-fig hero-fig-2"><img src="/images/alfadl/white-gold-c.jpg" alt="دراعة ازبي أبيض بخياطة اليد" /></Link>
        </div>
        <div className="hero-meta">
          <p className="eyebrow">حانوت الفضل · سوق العاصمة، نواكشوط</p>
          <p className="lede">دراعة مختارة قطعة قطعة، من مرصة كبيتال إلى باب بيتك.</p>
          <div className="hero-cta">
            <Link to="/daraa" className="btn btn-gold">ادخل ممشى الدراعات</Link>
            <a className="btn btn-wa" href={waLink(`السلام عليكم ${s.storeName}، أريد أن أسأل عن دراعة`, s)} target="_blank" rel="noopener noreferrer"><WaIcon /> واتساب</a>
          </div>
        </div>
        <div className="hero-scroll" aria-hidden="true"><span>مرّر</span><i /></div>
      </section>

      <section className="manifesto">
        <p className="eyebrow">طريقتنا</p>
        <p className="manifesto-text">{MANIFESTO.split(' ').map((w, i) => <span key={i} className="w">{w} </span>)}</p>
      </section>

      <section className="craft">
        <div className="craft-visual"><div className="craft-frame"><img className="craft-img" src="/images/fb/d5.jpg" alt="تطريز الدسية عن قرب" loading="lazy" /></div></div>
        <div className="craft-copy">
          <p className="eyebrow">من صور المحل نفسه</p>
          <h2 className="display">قرّب، <em>وشاهد الغرزة.</em></h2>
          <div className="craft-steps">
            {CRAFT.map(([n, t, d]) => <div key={n} className="craft-step"><span>{n}</span><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>

      <section className="portals">
        <div className="portals-head"><p className="eyebrow">الأقسام</p><h2 className="display">أربعة أقسام،<br />حانوت واحد</h2></div>
        <div className="portals-track">
          {SECTIONS.map((x, i) => (
            <Link to={x.path} key={x.key} className={`portal portal-${x.key}`}>
              <img className="portal-bg" src={COVER[x.key]} alt="" loading="lazy" />
              {x.key === 'perfume' && bottle && <img className="portal-bottle" src={bottle} alt="" loading="lazy" />}
              <span className="portal-num">0{i + 1}</span>
              <div className="portal-text">
                <span className="portal-latin">{LATIN[x.key]}</span>
                <h3>{x.title}</h3>
                <p>{x.tag}</p>
                <span className="portal-cta">ادخل القسم ←</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="lookbook">
        <div className="lb-copy reveal">
          <p className="eyebrow">الدراعة كما تُلبس</p>
          <h2 className="display">هيبة <em>من أول نظرة.</em></h2>
          <p className="lede">أزرق بتطريز ذهبي للعرس، وأبيض هادئ للجمعة. اختر دراعتك وأرسلها لصاحب المحل بضغطة واحدة.</p>
          <Link to="/daraa" className="btn btn-dark">شاهد كل الدراعات</Link>
        </div>
        <div className="lb-grid">
          <img className="lb-a" src="/images/model-blue-half.jpg" alt="دراعة زرقاء على الموديل" loading="lazy" />
          <img className="lb-b" src="/images/model-white.jpg" alt="دراعة بيضاء على الموديل" loading="lazy" />
          <img className="lb-c" src="/images/closeup-white-embroidery.jpg" alt="تطريز أبيض عن قرب" loading="lazy" />
        </div>
      </section>

      {top.length > 0 && (
        <section className="band">
          <div className="sec-head reveal"><p className="eyebrow">من صفحة المحل على تيك توك</p><h2 className="display sm">الأكثر مشاهدة</h2></div>
          <div className="top3">
            {top.map((p, i) => (
              <Link key={p.id} to={`/daraa?p=${p.id}`} className="top-card reveal">
                <span className="rank">{i + 1}</span>
                <img src={p.image} alt={p.name} loading="lazy" />
                <div><b>{p.name}</b><small>{p.views.toLocaleString('en')} مشاهدة</small></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="steps">
        <div className="sec-head reveal"><p className="eyebrow">بدون حساب وبدون تعقيد</p><h2 className="display sm">الطلب في ثلاث خطوات</h2></div>
        <ol>{STEPS.map(([n, t, d]) => <li key={n} className="reveal"><span>{n}</span><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </section>

      <section className="visit reveal">
        <div>
          <p className="eyebrow">زرنا في المحل</p>
          <h2 className="display sm">{s.address}</h2>
          <p>{s.deliveryNote}</p>
        </div>
        <a className="btn btn-wa" href={waLink(`السلام عليكم ${s.storeName}، أين موقع المحل؟`, s)} target="_blank" rel="noopener noreferrer"><WaIcon /> اسأل عن الموقع</a>
      </section>
    </div>
  );
}
