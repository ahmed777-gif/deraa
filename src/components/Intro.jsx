import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Mark } from './Logo';

// Opening title card, once per visit
export default function Intro() {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    const skip = sessionStorage.getItem('intro') || matchMedia('(prefers-reduced-motion: reduce)').matches || location.pathname.startsWith('/admin');
    if (skip) { el.style.display = 'none'; return; }
    sessionStorage.setItem('intro', '1');
    const tl = gsap.timeline();
    tl.from(el.querySelector('.mark'), { scale: 0.4, opacity: 0, duration: 0.7, ease: 'back.out(1.6)' })
      .from(el.querySelectorAll('.intro-letter'), { yPercent: 120, duration: 0.9, stagger: 0.06, ease: 'expo.out' }, '-=0.3')
      .from(el.querySelector('.intro-line'), { scaleX: 0, duration: 0.8, ease: 'expo.inOut' }, '-=0.6')
      .from(el.querySelector('.intro-sub'), { opacity: 0, y: 10, duration: 0.5 }, '-=0.4')
      .to(el.querySelector('.intro-inner'), { opacity: 0, y: -30, duration: 0.5, delay: 0.35 })
      .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=0.2')
      .set(el, { display: 'none' });
    return () => tl.kill();
  }, []);
  return (
    <div className="intro" ref={ref} aria-hidden="true">
      <div className="intro-inner">
        <Mark size={72} />
        <div className="intro-word">{['ا', 'ل', 'ف', 'ض', 'ل'].map((c, i) => <span key={i} className="intro-letter">{c}</span>)}</div>
        <div className="intro-line" />
        <div className="intro-sub">حانوت الفضل · سوق العاصمة · نواكشوط</div>
      </div>
    </div>
  );
}
