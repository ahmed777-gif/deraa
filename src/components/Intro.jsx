import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function Intro() {
  const ref = useRef();
  useEffect(() => {
    if (sessionStorage.getItem('intro')) { ref.current.style.display = 'none'; return; }
    sessionStorage.setItem('intro', '1');
    const el = ref.current;
    const tl = gsap.timeline();
    tl.from(el.querySelectorAll('.intro-letter'), { yPercent: 120, rotate: 6, duration: 1, stagger: 0.07, ease: 'expo.out' })
      .from(el.querySelector('.intro-line'), { scaleX: 0, duration: 0.9, ease: 'expo.inOut' }, '-=0.6')
      .from(el.querySelector('.intro-sub'), { opacity: 0, y: 10, duration: 0.6 }, '-=0.4')
      .to(el.querySelector('.intro-inner'), { opacity: 0, y: -30, duration: 0.6, delay: 0.5 })
      .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=0.2')
      .set(el, { display: 'none' });
  }, []);
  return (
    <div className="intro" ref={ref}>
      <div className="intro-inner">
        <div className="intro-word">{'deraa'.split('').map((c, i) => <span key={i} className="intro-mask"><span className="intro-letter">{c}</span></span>)}</div>
        <div className="intro-line" />
        <div className="intro-sub">الدراعة الموريتانية · NOUAKCHOTT</div>
      </div>
    </div>
  );
}
