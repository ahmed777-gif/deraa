import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore, fmt } from '../store';
import { contentFor, setShowPrices } from '../data/content';
import { PERFUME } from '../data/perfumeProfiles';

// Content studio: 12+ post ideas per product (different hooks), a 9:16 reel built in the browser, captions with tracked links.
const W = 540, H = 960, DUR = 9;
const PLATFORMS = { tiktok: 'تيك توك', facebook: 'فيسبوك', instagram: 'إنستغرام', whatsapp: 'حالة واتساب' };
const CATS = { daraa: 'الدراعة', perfume: 'العطور', shirt: 'القمصان', shoe: 'النعل' };
const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
const sameOrigin = (u) => u && (u.startsWith('/') || u.startsWith('data:') || u.startsWith(location.origin));

export default function Studio() {
  const all = useStore((s) => s.products);
  const storeName = useStore((s) => s.settings.storeName);
  const showPrices = useStore((s) => s.settings.showPrices);
  setShowPrices(showPrices);
  const [cat, setCat] = useState('daraa');
  const list = all.filter((p) => p.category === cat);
  const [pid, setPid] = useState(null);
  const p = list.find((x) => x.id === pid) || list[0];
  const ideas = useMemo(() => contentFor(p, storeName), [p, storeName, showPrices]);
  const [ideaId, setIdeaId] = useState(null);
  const idea = ideas.find((i) => i.id === ideaId) || ideas[0];
  const [rec, setRec] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState('');
  const canvas = useRef();
  const imgs = useRef([]);
  const photos = [...(p?.gallery || []), p?.modelImage, p?.image].filter(sameOrigin);

  useEffect(() => {
    setRec(null);
    imgs.current = photos.map((src) => { const i = new Image(); i.src = src; return i; });
    let raf; const t0 = performance.now();
    const loop = (now) => { draw(((now - t0) / 1000) % DUR); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [p?.id, idea?.id]);

  function wrap(x, text, maxW) {
    const words = text.split(' '); const lines = []; let line = '';
    words.forEach((w) => { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    lines.push(line); return lines;
  }

  function draw(t) {
    const c = canvas.current; if (!c || !p) return;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#15120e'); g.addColorStop(1, p.tone || (cat === 'perfume' ? '#3a2a16' : '#2c4f8f'));
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.textAlign = 'center'; x.direction = 'rtl';
    const appear = (d) => Math.min(1, Math.max(0, (t - d) * 2.5));
    // 0–2.6s: the hook, full screen
    if (t < 2.6) {
      x.globalAlpha = Math.min(1, t * 3) * (t > 2.2 ? (2.6 - t) / 0.4 : 1);
      x.fillStyle = '#fff'; x.font = '600 46px "IBM Plex Sans Arabic", sans-serif';
      wrap(x, idea?.hook || '', W - 80).forEach((l, i, arr) => x.fillText(l, W / 2, H / 2 - (arr.length - 1) * 32 + i * 64));
      x.globalAlpha = 1; return;
    }
    const n = imgs.current.length;
    if (n) {
      const seg = (DUR - 2.6) / n, tt = t - 2.6, k = Math.floor(tt / seg) % n, lt = (tt % seg) / seg;
      const im = imgs.current[k];
      if (im.complete && im.naturalWidth) {
        const s = 1.04 + lt * 0.1;
        const r = Math.max((W * s) / im.naturalWidth, (H * 0.6 * s) / im.naturalHeight);
        const iw = im.naturalWidth * r, ih = im.naturalHeight * r;
        x.save(); x.globalAlpha = Math.min(1, lt * 6); x.beginPath(); x.roundRect(28, 120, W - 56, H * 0.6, [240, 240, 22, 22]); x.clip();
        x.drawImage(im, (W - iw) / 2, 120 + (H * 0.6 - ih) / 2, iw, ih); x.restore();
      }
    } else {
      x.globalAlpha = appear(2.6); x.strokeStyle = '#d6b16f55'; x.lineWidth = 2;
      x.beginPath(); x.roundRect(60, 140, W - 120, H * 0.55, [220, 220, 20, 20]); x.stroke();
      x.fillStyle = '#d6b16f'; x.font = 'italic 64px Alexandria, sans-serif';
      x.fillText(PERFUME[p.srcId]?.house || CATS[cat], W / 2, 140 + H * 0.3);
    }
    x.globalAlpha = 1;
    x.fillStyle = '#d6b16f'; x.font = 'italic 44px Alexandria, sans-serif'; x.fillText(storeName, W / 2, 82);
    x.globalAlpha = appear(3); x.fillStyle = '#fff'; x.font = '42px Amiri, serif';
    wrap(x, p.short || p.name.replace(/^عطر /, ''), W - 60).slice(0, 2).forEach((l, i) => x.fillText(l, W / 2, H * 0.6 + 190 + i * 48));
    x.globalAlpha = appear(3.6); x.fillStyle = '#e9dcc4'; x.font = '24px "IBM Plex Sans Arabic", sans-serif';
    const sub = cat === 'daraa' ? `خياطة ${p.stitch}` : cat === 'perfume' ? (PERFUME[p.srcId]?.family || p.sub) : p.sub;
    x.fillText(sub || '', W / 2, H * 0.6 + 290);
    x.globalAlpha = appear(4.2); x.fillStyle = '#d6b16f'; x.font = '600 40px "IBM Plex Sans Arabic", sans-serif'; x.fillText(fmt(p.price), W / 2, H * 0.6 + 345);
    x.globalAlpha = appear(5); x.fillStyle = '#1fa855'; x.beginPath(); x.roundRect(W / 2 - 170, H - 88, 340, 56, 28); x.fill();
    x.fillStyle = '#fff'; x.font = '23px "IBM Plex Sans Arabic", sans-serif'; x.fillText('اطلب الآن · الرابط في البايو', W / 2, H - 52);
    x.globalAlpha = 1;
  }

  async function record() {
    setBusy(true); setRec(null);
    try {
      const stream = canvas.current.captureStream(30);
      const type = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m));
      const mr = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6e6 });
      const chunks = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = () => { const blob = new Blob(chunks, { type }); setRec({ url: URL.createObjectURL(blob), ext: type.includes('mp4') ? 'mp4' : 'webm' }); setBusy(false); };
      mr.start(); setTimeout(() => mr.stop(), DUR * 1000);
    } catch { setBusy(false); alert('المتصفح لا يدعم تسجيل الفيديو'); }
  }

  const link = (platform) => `${location.origin}/${{ daraa: 'daraa', perfume: 'perfumes', shirt: 'shirts', shoe: 'sandals' }[cat]}?src=${platform}-${idea?.id}-${p?.srcId || p?.id}`;
  const caption = idea ? `${idea.caption}\n🔗 ${link(idea.platform)}` : '';
  const copy = (key, text) => { navigator.clipboard?.writeText(text); setCopied(key); setTimeout(() => setCopied(''), 1500); };
  const prof = cat === 'perfume' ? PERFUME[p?.srcId] : null;

  return (
    <>
      <div className="achips">{Object.entries(CATS).map(([k, t]) => <button key={k} className={cat === k ? 'on' : ''} onClick={() => { setCat(k); setPid(null); setIdeaId(null); }}>{t}</button>)}</div>
      <div className="studio">
        <div className="card studio-left">
          <h3>1. اختر المنتج</h3>
          <div className="studio-picks">
            {list.map((x) => (
              <button key={x.id} className={x.id === p?.id ? 'on' : ''} onClick={() => { setPid(x.id); setIdeaId(null); }}><img src={x.image} alt="" /><span>{x.short || x.name}</span></button>
            ))}
          </div>
          {prof && (
            <div className="perf-card">
              <b>{prof.house}</b> · {prof.origin}<br />
              <span className="muted">العائلة:</span> {prof.family}<br />
              <span className="muted">الافتتاحية:</span> {prof.top} · <span className="muted">القلب:</span> {prof.heart} · <span className="muted">القاعدة:</span> {prof.base}<br />
              <span className="muted">ستتذكر:</span> {prof.memory}
            </div>
          )}
          <h3>2. اختر نوع المحتوى ({ideas.length} فكرة لهذا المنتج)</h3>
          <div className="ideas">
            {ideas.map((i) => (
              <button key={i.id} className={`idea ${i.id === idea?.id ? 'on' : ''}`} onClick={() => setIdeaId(i.id)}>
                <span className="idea-type">{i.type} · {PLATFORMS[i.platform]}</span>
                <span className="idea-hook">{i.hook}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="studio-right">
          <div className="studio-phone"><canvas ref={canvas} width={W} height={H} /></div>
          <button className="abtn primary w100" onClick={record} disabled={busy}>{busy ? `جاري التسجيل (${DUR} ثوانٍ)…` : 'صنع فيديو ريلز 9:16'}</button>
          {rec && <a className="abtn w100" href={rec.url} download={`alfadl-${p.srcId || p.id}-${idea.id}.${rec.ext}`}>⬇ تحميل الفيديو ({rec.ext.toUpperCase()})</a>}
          {!photos.length && <p className="muted small">صور هذا المنتج من متجر خارجي، فالفيديو يستخدم تصميماً نصياً. ارفع صوره في صفحة المنتج ليظهر فيها.</p>}
        </div>
      </div>

      {idea && (
        <div className="card">
          <div className="row"><h3>{idea.type}: السيناريو والنص</h3><span className="status" style={{ background: '#a8803f22', color: '#a8803f' }}>الأنسب: {PLATFORMS[idea.platform]}</span></div>
          <p className="idea-big">“{idea.hook}”</p>
          <div className="script">
            <div><h4>اللقطات بالترتيب</h4><ol>{idea.shots.map((s, i) => <li key={i}>{s}</li>)}</ol><p className="muted small">الهوك يظهر في أول ثانيتين، وهو ما يوقف الإصبع عن التمرير.</p></div>
            <div><h4>النص للنشر (مع رابط التتبع)</h4><pre>{caption}</pre><button className="abtn sm" onClick={() => copy('cap', caption)}>{copied === 'cap' ? 'نُسخ ✓' : 'نسخ النص'}</button></div>
          </div>
        </div>
      )}

      <div className="card">
        <h3>خطة نشر الأسبوع (مقترحة تلقائياً من كل الأقسام)</h3>
        <div className="plan">
          {DAYS.map((d, i) => {
            const cats = ['daraa', 'perfume', 'daraa', 'shoe', 'daraa', 'shirt', 'perfume'];
            const pool = all.filter((x) => x.category === cats[i]);
            const prod = pool[i % pool.length];
            const id = contentFor(prod, storeName)[(i * 5) % 12];
            return <div key={d} className="plan-day"><b>{d}</b><img src={prod.image} alt="" /><span className="idea-type">{id.type}</span><small>{id.hook}</small></div>;
          })}
        </div>
        <p className="muted small">في النسخة الكاملة تصل هذه الحزمة كل صباح على واتساب التاجر جاهزة للنشر، ويمكن نشرها تلقائياً على فيسبوك وإنستغرام عبر واجهة Meta الرسمية.</p>
      </div>
    </>
  );
}
