import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../store';
import { contentFor, setShowPrices } from '../data/content';
import { scentOf, SCENES } from '../data/scents';
import { HOOK_GROUPS, ALL_HOOKS, CTAS, GOALS, HIS_VIDEOS, HIS_CAPTION, DIAGNOSIS, fill, goalOf } from '../data/hooks';

// Content studio. Its one job: more views on the shop's posts, and more viewers who send a WhatsApp message.
// Tab 1 builds a 9:16 reel from the product photos (or a video from the phone) with a hook, the merchant's own voice and one call to action.
// Tab 2 tests new hooks on the shop's published TikTok videos. Tab 3 is the hook bank. Tab 4 is the weekly plan.
const W = 540, H = 960;
const FONT = 'Alexandria, "Noto Naskh Arabic", sans-serif';
const PLATFORMS = { tiktok: 'تيك توك', facebook: 'فيسبوك', instagram: 'إنستغرام', whatsapp: 'حالة واتساب' };
const CATS = { daraa: 'الدراعة', perfume: 'العطور', shirt: 'القمصان', shoe: 'النعل' };
const PATHS = { daraa: 'daraa', perfume: 'perfumes', shirt: 'shirts', shoe: 'sandals' };
const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
const local = (u) => u && (u.startsWith('/') || u.startsWith('blob:') || u.startsWith('data:'));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (v) => 1 - Math.pow(1 - clamp(v, 0, 1), 3);
const phoneOf = (wa = '') => wa.replace(/^222/, '').replace(/(\d\d)(?=\d)/g, '$1 ');

function photosOf(p) {
  if (!p) return [];
  if (p.category === 'perfume') return scentOf(p).scenes.map((k) => SCENES[k]?.img).filter(Boolean);
  return [...new Set([...(p.gallery || []), p.modelImage, p.image])].filter(local);
}
const subOf = (p) => (p.category === 'daraa' ? `${p.stitch} · بزان ${p.shade}` : p.sub || CATS[p.category]);
const sayFor = (p, hook) => `${hook} هذي ${p.short || p.name} من حانوت الفضل. ${p.note || ''} التوصيل مجاني داخل نواكشوط. راسلنا على الواتساب.`.replace(/\s+/g, ' ');

function wrap(x, text, maxW) {
  const lines = []; let line = '';
  text.split(' ').forEach((w) => { const t = line ? `${line} ${w}` : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
  if (line) lines.push(line);
  return lines;
}
function coverDraw(x, src, sw, sh, bx, by, bw, bh, zoom = 1, px = 0, py = 0) {
  const r = Math.max(bw / sw, bh / sh) * zoom, w = sw * r, h = sh * r;
  x.drawImage(src, bx + (bw - w) / 2 + (px * (w - bw)) / 2, by + (bh - h) / 2 + (py * (h - bh)) / 2, w, h);
}
// A small blurred copy of a photo, drawn once, used as the backdrop behind landscape photos.
function backdrop(img) {
  const c = document.createElement('canvas'); c.width = W / 4; c.height = H / 4;
  const x = c.getContext('2d');
  try { x.filter = 'blur(10px) brightness(.55) saturate(1.2)'; } catch { /* older Safari: plain darkened copy */ }
  coverDraw(x, img, img.naturalWidth, img.naturalHeight, -8, -8, c.width + 16, c.height + 16);
  x.filter = 'none'; x.fillStyle = '#0e183855'; x.fillRect(0, 0, c.width, c.height);
  return c;
}

export default function Studio() {
  const all = useStore((s) => s.products);
  const settings = useStore((s) => s.settings);
  setShowPrices(settings.showPrices);
  const [tab, setTab] = useState('make');
  const [cat, setCat] = useState('daraa');
  const [pid, setPid] = useState(null);
  const list = all.filter((p) => p.category === cat);
  const p = list.find((x) => x.id === pid) || list[0];
  const ideas = useMemo(() => contentFor(p, settings.storeName), [p, settings.storeName, settings.showPrices]);

  const [goal, setGoal] = useState('all');
  const [hookId, setHookId] = useState('wedding1');
  const [hook, setHook] = useState('');
  const [say, setSay] = useState('');
  const [cta, setCta] = useState(CTAS[0]);
  const [platform, setPlatform] = useState('tiktok');
  const [video, setVideo] = useState(null); // { url, name } : a clip from the merchant's phone
  const [vdur, setVdur] = useState(12);
  const [voice, setVoice] = useState(null); // { blob, url, dur }
  const [recording, setRecording] = useState(0);
  const [micErr, setMicErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState(null);
  const [copied, setCopied] = useState('');

  const canvas = useRef(); const vid = useRef(); const player = useRef(); const mic = useRef(); const clock = useRef(performance.now());
  const media = useRef([]); const live = useRef({});

  const pick = (h, id) => { setHookId(id); setHook(fill(h.hook, p)); setSay(h.say ? fill(h.say, p) : sayFor(p, fill(h.hook, p))); setOut(null); };
  // New product: keep the chosen hook, refill the product name in it.
  useEffect(() => {
    const h = ALL_HOOKS.find((x) => x.id === hookId) || ideas.find((i) => `idea-${i.id}` === hookId) || ALL_HOOKS[0];
    setHook(fill(h.hook, p)); setSay(h.say ? fill(h.say, p) : sayFor(p, fill(h.hook, p))); setOut(null);
  }, [p?.id]);

  const photos = useMemo(() => photosOf(p), [p?.id]);
  const dur = video ? clamp(vdur || 12, 5, 30) : voice ? clamp(voice.dur + 1.5, 7, 30) : 10;
  live.current = { ...live.current, hook, cta: fill(cta, p), p, dur, video: !!video, name: settings.storeName, phone: phoneOf(settings.whatsapp), delivery: 'التوصيل مجاني داخل نواكشوط' };

  useEffect(() => {
    media.current = photos.map((src) => { const im = new Image(); im.onload = () => { im.bg = backdrop(im); }; im.src = src; return im; });
  }, [photos]);

  useEffect(() => {
    if (tab !== 'make') return undefined;
    let raf;
    const loop = (now) => {
      const L = live.current;
      const t = L.video && vid.current ? vid.current.currentTime : ((now - clock.current) / 1000) % L.dur;
      draw(t, L);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tab]);

  function draw(t, L) {
    const c = canvas.current; if (!c || !L.p) return;
    const x = c.getContext('2d');
    x.globalAlpha = 1; x.fillStyle = '#0e1838'; x.fillRect(0, 0, W, H);
    const ims = media.current.filter((im) => im.complete && im.naturalWidth);
    const n = Math.max(ims.length, 1), seg = L.dur / Math.max(n, 3);
    // 1. the product fills the frame
    if (L.video && vid.current?.videoWidth) {
      coverDraw(x, vid.current, vid.current.videoWidth, vid.current.videoHeight, 0, 0, W, H);
    } else if (ims.length) {
      const k = Math.floor(t / seg) % n, lt = (t % seg) / seg;
      const shot = (im, i, a, prog) => {
        const dir = i % 2 ? -1 : 1, zoom = 1.06 + prog * 0.16;
        x.globalAlpha = a;
        if (im.naturalWidth / im.naturalHeight < 0.8) { coverDraw(x, im, im.naturalWidth, im.naturalHeight, 0, 0, W, H, zoom, dir * (0.5 - prog), -0.2); return; }
        if (im.bg) x.drawImage(im.bg, 0, 0, W, H);
        const by = 190, bh = 560;
        x.save(); x.beginPath(); x.roundRect(22, by, W - 44, bh, 30); x.clip();
        coverDraw(x, im, im.naturalWidth, im.naturalHeight, 22, by, W - 44, bh, zoom, dir * (0.6 - prog * 1.2), dir * (prog - 0.5) * 0.6);
        x.restore();
        x.strokeStyle = '#d9a441'; x.lineWidth = 3; x.beginPath(); x.roundRect(22, by, W - 44, bh, 30); x.stroke();
      };
      shot(ims[k], k, 1, lt);
      if (lt > 0.86 && n > 1) shot(ims[(k + 1) % n], k + 1, (lt - 0.86) / 0.14, 0);
      x.globalAlpha = 1;
    } else {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#22357a'); g.addColorStop(1, '#0e1838'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    // 2. shade for readable text
    let g = x.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, '#0e1838cc'); g.addColorStop(1, '#0e183800'); x.fillStyle = g; x.fillRect(0, 0, W, 200);
    g = x.createLinearGradient(0, H - 330, 0, H); g.addColorStop(0, '#0e183800'); g.addColorStop(0.55, '#0e1838d0'); g.addColorStop(1, '#0e1838'); x.fillStyle = g; x.fillRect(0, H - 330, W, 330);
    x.direction = 'rtl'; x.textBaseline = 'middle';
    // 3. story bars + shop name
    const bars = Math.max(n, 3), bw = (W - 44 - (bars - 1) * 6) / bars;
    for (let i = 0; i < bars; i++) {
      const bx = W - 22 - (i + 1) * bw - i * 6;
      x.fillStyle = '#ffffff55'; x.beginPath(); x.roundRect(bx, 22, bw, 4, 2); x.fill();
      const f = clamp((t - i * (L.dur / bars)) / (L.dur / bars), 0, 1);
      if (f > 0) { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(bx + bw * (1 - f), 22, bw * f, 4, 2); x.fill(); }
    }
    x.fillStyle = '#d9a441'; x.beginPath(); x.roundRect(W - 22 - 40, 44, 40, 40, 12); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(W - 53, 74); x.lineTo(W - 53, 62); x.arc(W - 42, 62, 11, Math.PI, 0); x.lineTo(W - 31, 74); x.stroke();
    x.textAlign = 'right'; x.fillStyle = '#fff'; x.font = `800 24px ${FONT}`; x.fillText(L.name, W - 74, 65);
    // 4. the hook: first seconds, on top of the product, big enough to read on a muted phone
    const hookEnd = Math.min(3.6, L.dur * 0.42);
    if (t < hookEnd + 0.4 && L.hook) {
      x.textAlign = 'center'; x.font = `800 40px ${FONT}`;
      const lines = wrap(x, L.hook, W - 110).slice(0, 4), lh = 70, y0 = 430 - ((lines.length - 1) * lh) / 2;
      const fade = t > hookEnd ? 1 - (t - hookEnd) / 0.4 : 1;
      lines.forEach((l, i) => {
        const a = ease((t - 0.1 - i * 0.14) / 0.35); if (a <= 0) return;
        const w = x.measureText(l).width + 44, y = y0 + i * lh + (1 - a) * 26;
        x.globalAlpha = a * fade;
        x.fillStyle = i === lines.length - 1 ? '#d9a441' : '#fff'; x.beginPath(); x.roundRect(W / 2 - w / 2, y - 31, w, 62, 16); x.fill();
        x.fillStyle = '#0e1530'; x.fillText(l, W / 2, y + 2);
      });
      x.globalAlpha = 1;
    }
    // 5. what it is
    const a1 = ease((t - hookEnd) / 0.5);
    if (a1 > 0) {
      x.globalAlpha = a1; x.textAlign = 'right';
      x.fillStyle = '#fff'; x.font = `800 44px ${FONT}`; x.fillText(L.p.short || L.p.name.replace(/^عطر /, ''), W - 28, H - 236 + (1 - a1) * 20);
      x.fillStyle = '#dce6f8'; x.font = `400 24px ${FONT}`; x.fillText(subOf(L.p), W - 28, H - 186 + (1 - a1) * 20);
      x.globalAlpha = 1;
    }
    // 6. one call to action: delivery line first, then the WhatsApp ask for the last seconds
    const ctaAt = L.dur - 3.4, a2 = ease((t - ctaAt) / 0.45), a3 = ease((t - hookEnd - 0.5) / 0.5) * (1 - a2);
    x.textAlign = 'center';
    if (a3 > 0) {
      x.globalAlpha = a3; x.font = `600 22px ${FONT}`;
      const w = x.measureText(L.delivery).width + 40;
      x.fillStyle = '#ffffff22'; x.beginPath(); x.roundRect(W - 28 - w, H - 148, w, 46, 23); x.fill();
      x.fillStyle = '#ffe2a6'; x.textAlign = 'right'; x.fillText(L.delivery, W - 48, H - 124); x.textAlign = 'center';
    }
    if (a2 > 0) {
      const pulse = 1 + Math.sin(t * 6) * 0.015;
      x.globalAlpha = a2; x.save(); x.translate(W / 2, H - 112); x.scale(pulse, pulse);
      x.fillStyle = '#14803c'; x.beginPath(); x.roundRect(-(W - 56) / 2, -40, W - 56, 80, 40); x.fill();
      x.fillStyle = '#fff'; x.font = `800 25px ${FONT}`;
      const cl = wrap(x, L.cta, W - 110).slice(0, 2);
      cl.forEach((l, i) => x.fillText(l, 0, (i - (cl.length - 1) / 2) * 32 + 2));
      x.restore();
      x.fillStyle = '#fff'; x.font = `600 24px ${FONT}`; x.fillText(`واتساب  \u2066${L.phone}\u2069`, W / 2, H - 38);
    }
    x.globalAlpha = 1;
  }

  // ---- the merchant's voice ----
  async function toggleMic() {
    if (mic.current) { mic.current.stop(); return; }
    setMicErr('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const mr = new MediaRecorder(stream); const chunks = []; const t0 = performance.now();
      const tick = setInterval(() => { const s = (performance.now() - t0) / 1000; setRecording(s); if (s >= 30) mr.stop(); }, 200);
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = () => {
        clearInterval(tick); stream.getTracks().forEach((tr) => tr.stop()); mic.current = null; setRecording(0);
        const blob = new Blob(chunks, { type: mr.mimeType });
        setVoice({ blob, url: URL.createObjectURL(blob), dur: (performance.now() - t0) / 1000 }); setOut(null); clock.current = performance.now();
      };
      mic.current = mr; mr.start(); setRecording(0.1);
    } catch { setMicErr('لم نصل إلى الميكروفون. اسمح للمتصفح باستعمال الميكروفون ثم حاول مرة أخرى.'); }
  }
  const restart = (withSound) => {
    clock.current = performance.now();
    if (vid.current) { vid.current.currentTime = 0; vid.current.muted = !!voice || !withSound; vid.current.play().catch(() => {}); }
    if (withSound && voice && player.current) { player.current.currentTime = 0; player.current.play().catch(() => {}); }
  };

  async function exportReel() {
    setBusy(true); setOut(null);
    let ac;
    try {
      const tracks = [...canvas.current.captureStream(30).getVideoTracks()];
      if (voice) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const dest = ac.createMediaStreamDestination();
        const src = ac.createBufferSource(); src.buffer = await ac.decodeAudioData(await voice.blob.arrayBuffer()); src.connect(dest);
        tracks.push(...dest.stream.getAudioTracks()); src.start(ac.currentTime + 0.05);
      } else if (video && vid.current) {
        const vs = vid.current.captureStream?.() || vid.current.mozCaptureStream?.();
        if (vs) tracks.push(...vs.getAudioTracks());
      }
      const type = ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m));
      const mr = new MediaRecorder(new MediaStream(tracks), { mimeType: type, videoBitsPerSecond: 6e6 });
      const chunks = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = () => { ac?.close(); setOut({ url: URL.createObjectURL(new Blob(chunks, { type })), ext: type.includes('mp4') ? 'mp4' : 'webm', voice: !!voice }); setBusy(false); };
      restart(false); if (vid.current && !voice) vid.current.muted = false;
      mr.start(); setTimeout(() => mr.state !== 'inactive' && mr.stop(), live.current.dur * 1000);
    } catch { ac?.close(); setBusy(false); setMicErr('هذا المتصفح لا يدعم صنع الفيديو. جرّب كروم.'); }
  }

  const link = `${location.origin}/${PATHS[cat]}?p=${p?.id}&src=${platform}-${hookId.replace('idea-', '')}-${p?.srcId || p?.id}`;
  const caption = p ? `${hook}\n${p.short || p.name} · ${subOf(p)}\n${fill(cta, p)}\n📍 سوق العاصمة، حانوت A35,5 · واتساب ${phoneOf(settings.whatsapp).replace(/ /g, '')}\n#حانوت_الفضل #دراعة #موريتانيا #نواكشوط\n🔗 ${link}` : '';
  const copy = (key, text) => { navigator.clipboard?.writeText(text); setCopied(key); setTimeout(() => setCopied(''), 1500); };
  const Goal = ({ g }) => <span className={`goal ${g}`}>{GOALS[g]}</span>;
  const useHook = (h, id, productId) => { if (productId) { setCat('daraa'); setPid(productId); } setTab('make'); setTimeout(() => pick(h, id), 0); scrollTo({ top: 0 }); };

  return (
    <>
      <div className="funnel">
        {[['مشاهدة', 'هوك في أول ثانيتين يوقف الإصبع'], ['بقاء', 'صوتك يشرح القطعة وهي تملأ الشاشة'], ['رسالة واتساب', 'طلب واحد واضح في آخر الفيديو'], ['بيع نعرف مصدره', 'رابط خاص بكل منشور']].map(([a, b], i) => (
          <div key={a}><i>{i + 1}</i><b>{a}</b><span>{b}</span></div>
        ))}
      </div>
      <div className="stabs" role="tablist">
        {[['make', 'اصنع الريل'], ['mine', 'جرّب على فيديوهاتك'], ['bank', 'بنك الهوكات'], ['plan', 'خطة الأسبوع']].map(([k, t]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}</button>
        ))}
      </div>

      {tab === 'make' && p && (
        <div className="studio">
          <div className="studio-left">
            <div className="card step">
              <h3><i>1</i> المنتج والصورة</h3>
              <div className="achips">{Object.entries(CATS).map(([k, t]) => <button key={k} className={cat === k ? 'on' : ''} onClick={() => { setCat(k); setPid(null); }}>{t}</button>)}</div>
              <div className="studio-picks">
                {list.map((x) => <button key={x.id} className={x.id === p.id ? 'on' : ''} onClick={() => setPid(x.id)}><img src={x.image} alt="" /><span>{x.short || x.name}</span></button>)}
              </div>
              <div className="row gap">
                <label className="abtn sm filebtn">{video ? 'غيّر الفيديو' : 'أو ارفع فيديو صورته بهاتفك'}
                  <input type="file" accept="video/*" hidden onChange={(e) => { const f = e.target.files[0]; if (f) { setVideo({ url: URL.createObjectURL(f), name: f.name }); setOut(null); } }} />
                </label>
                {video && <button className="abtn sm" onClick={() => { setVideo(null); setOut(null); }}>ارجع إلى الصور</button>}
                <span className="muted small">{video ? `الفيديو: ${video.name}. الهوك والطلب يُكتبان فوقه.` : `${photos.length} صور لهذا المنتج تتحرك وتملأ الشاشة.`}</span>
              </div>
            </div>

            <div className="card step">
              <h3><i>2</i> الهوك: الجملة التي توقف الإصبع</h3>
              <textarea className="hook-input" rows="2" value={hook} onChange={(e) => { setHook(e.target.value); setOut(null); }} aria-label="نص الهوك" />
              <div className="achips">
                {[['all', 'كل الاقتراحات'], ['views', GOALS.views], ['convert', GOALS.convert]].map(([k, t]) => <button key={k} className={goal === k ? 'on' : ''} onClick={() => setGoal(k)}>{t}</button>)}
              </div>
              <div className="ideas">
                {ALL_HOOKS.filter((h) => goal === 'all' || h.goal === goal).map((h) => (
                  <button key={h.id} className={`idea ${hookId === h.id ? 'on' : ''}`} onClick={() => pick(h, h.id)}>
                    <span className="idea-type">{h.group} <Goal g={h.goal} /></span><span className="idea-hook">{fill(h.hook, p)}</span>
                  </button>
                ))}
                {ideas.filter((i) => goal === 'all' || goalOf(i.id) === goal).map((i) => (
                  <button key={i.id} className={`idea ${hookId === `idea-${i.id}` ? 'on' : ''}`} onClick={() => pick(i, `idea-${i.id}`)}>
                    <span className="idea-type">{i.type} <Goal g={goalOf(i.id)} /></span><span className="idea-hook">{i.hook}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="card step">
              <h3><i>3</i> صوتك: قل ما ستعرضه في الفيديو</h3>
              <p className="muted small">الفيديو الذي فيه صوت صاحب المحل يُصدَّق أكثر من موسيقى فقط. اقرأ النص بطريقتك وبلهجتك، أو قل ما تشاء.</p>
              <textarea className="say" rows="3" value={say} onChange={(e) => setSay(e.target.value)} aria-label="النص الذي ستقرؤه" />
              <div className="row gap">
                <button className={`mic ${recording ? 'live' : ''}`} onClick={toggleMic} aria-pressed={!!recording}>
                  <span className="mic-dot" />{recording ? `أوقف التسجيل · ${recording.toFixed(0)} ث` : voice ? 'سجّل من جديد' : 'سجّل صوتك'}
                </button>
                {voice && !recording && <audio ref={player} src={voice.url} controls />}
                {voice && !recording && <button className="abtn sm danger" onClick={() => { setVoice(null); setOut(null); }}>احذف التسجيل</button>}
              </div>
              {voice && !recording && <p className="ok small">تسجيلك {voice.dur.toFixed(0)} ثانية. طول الفيديو صار {dur.toFixed(0)} ثانية ليوافق صوتك.</p>}
              {micErr && <p className="bad small" role="alert">{micErr}</p>}
            </div>

            <div className="card step">
              <h3><i>4</i> الطلب في آخر الفيديو، والنص مع رابط التتبع</h3>
              <div className="achips">{CTAS.map((c) => <button key={c} className={cta === c ? 'on' : ''} onClick={() => { setCta(c); setOut(null); }}>{fill(c, p)}</button>)}</div>
              <div className="achips"><span className="muted small">سأنشره على:</span>{Object.entries(PLATFORMS).map(([k, t]) => <button key={k} className={platform === k ? 'on' : ''} onClick={() => setPlatform(k)}>{t}</button>)}</div>
              <pre className="cap">{caption}</pre>
              <button className="abtn sm" onClick={() => copy('cap', caption)}>{copied === 'cap' ? 'نُسخ ✓' : 'انسخ النص'}</button>
              <p className="muted small">الرابط خاص بهذا المنشور. كل من يدخل منه ثم يطلب يظهر في «مصادر الطلبات» باسم هذا الفيديو.</p>
            </div>
          </div>

          <div className="studio-right">
            <div className="studio-phone">
              <canvas ref={canvas} width={W} height={H} />
              {video && <video ref={vid} src={video.url} muted loop playsInline autoPlay onLoadedMetadata={(e) => setVdur(e.target.duration)} hidden />}
            </div>
            <button className="abtn w100" onClick={() => restart(true)}>▶ شاهده من البداية{voice ? ' مع صوتك' : ''}</button>
            <button className="abtn primary w100" onClick={exportReel} disabled={busy || !!recording}>{busy ? `يُصنع الآن… ${dur.toFixed(0)} ثانية` : `اصنع الفيديو 9:16 (${dur.toFixed(0)} ث)`}</button>
            {out && <a className="abtn gold w100" href={out.url} download={`alfadl-${p.srcId || p.id}.${out.ext}`}>⬇ حمّل الفيديو{out.voice ? ' بصوتك' : ''} ({out.ext.toUpperCase()})</a>}
            {!voice && <p className="muted small">بدون تسجيل صوتي يخرج الفيديو صامتاً، وتضيف له صوتاً من تيك توك.</p>}
          </div>
        </div>
      )}

      {tab === 'mine' && (
        <>
          <div className="card">
            <h3>ماذا ينقص فيديوهاتك الحالية</h3>
            <ul className="diag">{DIAGNOSIS.map((d) => <li key={d}>{d}</li>)}</ul>
            <p className="muted small">هذه أربعة من فيديوهاتك المنشورة. شغّل كل واحد، ثم اضغط «جرّب الهوك» لترى كيف يبدو بهوك وطلب واضح، وانسخ النص الجديد.</p>
          </div>
          <div className="mine">{HIS_VIDEOS.map((v) => <MyVideo key={v.id} v={v} settings={settings} copy={copy} copied={copied} onUse={() => useHook({ hook: v.hook }, `tt${v.id.slice(-4)}`, v.product)} />)}</div>
        </>
      )}

      {tab === 'bank' && (
        <>
          <div className="card rules">
            <h3>قاعدة الثواني الثلاث</h3>
            <div><b>الثانية 0 إلى 2</b><span>الهوك مكتوباً ومنطوقاً، والدراعة ظاهرة من أول لقطة. لا مقدمة ولا شعار.</span></div>
            <div><b>الثانية 2 إلى 8</b><span>شيء واحد يُرى: الدسية عن قرب، الخنط بين الأصابع، أو الفرق بين خياطتين.</span></div>
            <div><b>آخر 3 ثوانٍ</b><span>طلب واحد فقط: «اكتب كذا على الواتساب». ليس رقماً وحده.</span></div>
          </div>
          {HOOK_GROUPS.map((g) => (
            <div className="card" key={g.id}>
              <h3>{g.title}</h3>
              <div className="bank">
                {g.hooks.map((h, i) => (
                  <div key={h.hook} className="bank-item">
                    <Goal g={h.goal} />
                    <b>{fill(h.hook, p)}</b>
                    <p>يُقال: {fill(h.say, p)}</p>
                    {h.note && <p className="warn small">{h.note}</p>}
                    <div className="row gap"><button className="abtn sm primary" onClick={() => useHook(h, `${g.id}${i + 1}`)}>اصنع به ريلاً</button><button className="abtn sm" onClick={() => copy(h.hook, fill(h.hook, p))}>{copied === h.hook ? 'نُسخ ✓' : 'انسخ'}</button></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="card">
            <h3>عبارات الطلب (آخر الفيديو وآخر النص)</h3>
            <div className="achips">{CTAS.map((c) => <button key={c} onClick={() => copy(c, fill(c, p))}>{copied === c ? 'نُسخ ✓' : fill(c, p)}</button>)}</div>
            <p className="muted small">العبارات مكتوبة بعربية بسيطة. قلها بلهجتك كما تكلم زبونك في المحل.</p>
          </div>
        </>
      )}

      {tab === 'plan' && (
        <div className="card">
          <h3>خطة نشر الأسبوع: فيديو كل يوم، وكل يوم هدف</h3>
          <div className="plan">
            {DAYS.map((d, i) => {
              const pool = all.filter((x) => x.category === 'daraa');
              const prod = pool[i % pool.length];
              const h = [ALL_HOOKS[11], ALL_HOOKS[0], ALL_HOOKS[16], ALL_HOOKS[2], ALL_HOOKS[12], ALL_HOOKS[9], ALL_HOOKS[21]][i];
              return (
                <button key={d} className="plan-day" onClick={() => useHook(h, h.id, prod.id)}>
                  <b>{d}</b><img src={prod.image} alt="" /><Goal g={h.goal} /><small>{fill(h.hook, prod)}</small>
                </button>
              );
            })}
          </div>
          <p className="muted small">خمسة أيام لجلب المشاهدات ويومان للطلب المباشر. اضغط أي يوم ليُفتح الريل جاهزاً. صفحتك نشرت 47 فيديو بفترات صمت تصل إلى أشهر، والانتظام هو أول ما يرفع المشاهدات.</p>
        </div>
      )}
    </>
  );
}

function MyVideo({ v, settings, copy, copied, onUse }) {
  const [on, setOn] = useState(false);
  const [test, setTest] = useState(false);
  const link = `${location.origin}/daraa?p=${v.product}&src=tiktok-${v.id.slice(-4)}-${v.product.replace('d-', '')}`;
  const cap = `${v.hook}\nدراعة ${v.type} من حانوت الفضل\n${v.cta}\n📍 سوق العاصمة، حانوت A35,5 · واتساب ${phoneOf(settings.whatsapp).replace(/ /g, '')}\n#حانوت_الفضل #دراعة #موريتانيا #نواكشوط\n🔗 ${link}`;
  return (
    <div className="card myvid">
      <div className="myvid-frame">
        {on ? <iframe src={`https://www.tiktok.com/embed/v2/${v.id}`} title={`فيديو ${v.type}`} allow="encrypted-media; fullscreen" loading="lazy" />
          : <button className="myvid-poster" onClick={() => setOn(true)}><img src={v.poster} alt="" /><span>▶ شغّل الفيديو من تيك توك</span></button>}
        {test && <div className="myvid-test" aria-hidden="true"><b>{v.hook}</b><em>{v.cta}</em></div>}
      </div>
      <div className="myvid-info">
        <div className="row"><h3>دراعة {v.type}</h3><span className="status">{v.views.toLocaleString('en')} مشاهدة</span></div>
        <h4>النص الحالي</h4>
        <pre className="cap old">{HIS_CAPTION(v.type)}</pre>
        <h4>النص المقترح</h4>
        <pre className="cap">{cap}</pre>
        <div className="row gap">
          <button className={`abtn sm ${test ? 'primary' : ''}`} onClick={() => setTest(!test)} aria-pressed={test}>{test ? 'أخفِ الهوك' : 'جرّب الهوك فوق الفيديو'}</button>
          <button className="abtn sm" onClick={() => copy(v.id, cap)}>{copied === v.id ? 'نُسخ ✓' : 'انسخ النص الجديد'}</button>
          <button className="abtn sm" onClick={onUse}>اصنع ريلاً جديداً بهذا الهوك</button>
        </div>
      </div>
    </div>
  );
}
