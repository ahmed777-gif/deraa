import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, inStock, priceLabel, orderViaWhatsApp, waLink } from '../store';
import { FABRICS } from '../data/products';
import { WaIcon } from './Layout';

// مساعد الجرد: a guided catalogue helper. No AI, no negotiation: it answers "what do you have?"
// from the live stock list and hands the customer to the merchant's WhatsApp for price and delivery.
const CATS = { daraa: 'دراعة', shoe: 'نعل', shirt: 'قميص', perfume: 'عطر' };
const PATH = { daraa: '/daraa', shoe: '/sandals', shirt: '/shirts', perfume: '/perfumes' };
const WORDS = [
  ['daraa', /دراع|ازبي|أزبي|كزنير|گزنير|جواد|فوسن|بزان|اكسل|اورج/],
  ['shoe', /نعل|نعال|نعايل|بوكس|صندل|حذا/],
  ['shirt', /قميص|قمص|بولو|تيشرت|تيشيرت/],
  ['perfume', /عطر|عطور|مسك|ريح|عود/],
];

export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState([]);
  const [text, setText] = useState('');
  const products = useStore((s) => s.products);
  const settings = useStore((s) => s.settings);
  const end = useRef();
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [log, open]);
  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [open]);

  const say = (me, bot) => setLog((l) => [...l, { me }, bot]);
  const stock = (cat, filter = () => true) => products.filter((p) => p.category === cat && inStock(p) && filter(p));

  const showCat = (cat, label = `ماذا عندكم من ${CATS[cat]}؟`) => {
    const items = stock(cat);
    if (cat === 'daraa') return say(label, { text: `عندنا اليوم ${items.length} دراعات. أي لون تفضل؟`, chips: [['أبيض', () => showColor('white')], ['أزرق', () => showColor('blue')], ['كلها', () => list('daraa', items, 'كل الدراعات')]] });
    list(cat, items, label);
  };
  const showColor = (c) => list('daraa', stock('daraa', (p) => p.fabric === c), `دراعة ${FABRICS[c].label}`);
  const list = (cat, items, label) => say(label, items.length
    ? { text: `هذا المتوفر الآن (${items.length}):`, items: items.slice(0, 6), more: items.length > 6 ? PATH[cat] : null }
    : { text: 'هذا النوع نفد اليوم. اسأل صاحب المحل متى يرجع.', wa: `السلام عليكم، متى يتوفر ${label}؟` });
  const info = (label, text, wa) => say(label, { text, wa });

  const START = [
    ['دراعة', () => showCat('daraa')], ['نعل', () => showCat('shoe')], ['قميص', () => showCat('shirt')], ['عطر', () => showCat('perfume')],
    ['أين المحل؟', () => info('أين المحل؟', settings.address, 'السلام عليكم، أين موقع المحل بالضبط؟')],
    ['التوصيل', () => info('كيف التوصيل؟', settings.deliveryNote, 'السلام عليكم، أريد أن أسأل عن التوصيل.')],
    ['السعر', () => info('كم الأسعار؟', 'السعر يحدده صاحب المحل حسب القطعة والمقاس. اختر القطعة واضغط زر الواتساب فيرد عليك مباشرة.')],
  ];

  const ask = (e) => {
    e.preventDefault();
    const q = text.trim(); if (!q) return; setText('');
    if (/سعر|بكم|بكام|ثمن|كم /.test(q)) return START[6][1]();
    if (/وين|أين|اين|عنوان|موقع|محل/.test(q)) return START[4][1]();
    if (/توصيل|يوصل|توصل/.test(q)) return START[5][1]();
    const byName = products.filter((p) => inStock(p) && q.length > 2 && p.name.includes(q));
    if (byName.length) return list(byName[0].category, byName, q);
    const cat = WORDS.find(([, re]) => re.test(q));
    if (cat) return showCat(cat[0], q);
    say(q, { text: 'ما لقيت هذا في القائمة. اختر من الأقسام، أو اسأل صاحب المحل مباشرة.', wa: `السلام عليكم، ${q}` });
  };

  return (
    <>
      <button className={`helper-fab ${open ? 'hide' : ''}`} onClick={() => setOpen(true)} aria-haspopup="dialog">ماذا عندكم اليوم؟</button>
      <section className={`helper ${open ? 'open' : ''}`} role="dialog" aria-label="مساعد الجرد" inert={!open}>
        <header>
          <div><b>مساعد الجرد</b><small>يعرض المتوفر في المحل الآن</small></div>
          <button className="x" onClick={() => setOpen(false)} aria-label="إغلاق">✕</button>
        </header>
        <div className="helper-log" aria-live="polite" data-lenis-prevent>
          <div className="bot"><p>مرحباً بك في {settings.storeName}. عمَّ تبحث؟</p></div>
          {log.map((m, i) => m.me ? <div key={i} className="me"><p>{m.me}</p></div> : (
            <div key={i} className="bot">
              <p>{m.text}</p>
              {m.chips && <div className="chips">{m.chips.map(([t, fn]) => <button key={t} className="chip" onClick={fn}>{t}</button>)}</div>}
              {m.items && <ul className="helper-items">{m.items.map((p) => (
                <li key={p.id}>
                  <img src={p.image} alt="" loading="lazy" />
                  <div><b>{p.name}</b><small>{priceLabel(p, settings)}</small></div>
                  <button className="mini-wa" onClick={() => orderViaWhatsApp([p], { source: 'agent' })} aria-label={`اسأل عن ${p.name} على الواتساب`}><WaIcon /></button>
                </li>
              ))}</ul>}
              {m.more && <Link className="more" to={m.more} onClick={() => setOpen(false)}>شاهد الباقي في الصفحة</Link>}
              {m.wa && <a className="btn btn-wa sm" href={waLink(m.wa, settings)} target="_blank" rel="noopener noreferrer"><WaIcon /> اسأل صاحب المحل</a>}
            </div>
          ))}
          <div className="chips start">{START.map(([t, fn]) => <button key={t} className="chip" onClick={fn}>{t}</button>)}</div>
          <i ref={end} />
        </div>
        <form onSubmit={ask}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب: دراعة، نعل، عطر…" aria-label="اكتب ما تبحث عنه" />
          <button className="btn btn-gold sm">ابحث</button>
        </form>
      </section>
    </>
  );
}
