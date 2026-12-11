import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { get, fmt, orderViaWhatsApp, useStore } from '../store';
import { DESSIA, DARAA_SIZES } from '../data/products';

// "سالم" — the store's sales agent. Uses the AI endpoint (/api/chat) when it is configured,
// and a built-in Hassaniya sales script otherwise, so the demo always works.
const CAT_WORDS = { daraa: ['دراع', 'ازبي', 'أزبي', 'بازان'], perfume: ['عطر', 'ريح', 'برفان'], shirt: ['قميص', 'قمصان', 'بولو', 'شمیز', 'شميز'], shoe: ['نعل', 'حذاء', 'صندل', 'سباط'] };
const QUICK = ['ورّيني الدراعات', 'نبغي عطر زين', 'عندي 8000 أوقية', 'كيف ندفع؟'];
const norm = (t) => t.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

export default function ChatAgent() {
  const settings = useStore((s) => s.settings);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const st = useRef({ step: null, product: null, opts: {}, price: 0, haggle: 0, ai: null, order: {} });
  const box = useRef();
  const bubble = useRef();

  useEffect(() => {
    const t = setTimeout(() => bubble.current && gsap.fromTo(bubble.current, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(2)' }), 6000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => { box.current?.scrollTo({ top: 1e6, behavior: 'smooth' }); }, [msgs, typing]);
  useEffect(() => {
    if (open && !msgs.length) bot('مرحبا بيك في deraa 👋 أنا سالم. شنهو اللي تدوّر عليه اليوم؟ دراعة للعيد؟ عطر؟ ولا نعل يكمّل الهيبة؟', { chips: QUICK });
  }, [open]);

  const push = (m) => setMsgs((x) => [...x, m]);
  function bot(text, extra = {}) {
    setTyping(true);
    setTimeout(() => { setTyping(false); push({ role: 'bot', text, ...extra }); }, 500 + Math.min(text.length * 12, 1200));
  }
  const products = () => get().products;

  async function send(textIn) {
    const text = (textIn ?? input).trim();
    if (!text) return;
    setInput('');
    push({ role: 'user', text });
    if (st.current.ai !== false) {
      const ok = await tryAI([...msgs, { role: 'user', text }]);
      if (ok) return;
    }
    localReply(text);
  }

  async function tryAI(history) {
    try {
      setTyping(true);
      const catalog = products().map((p) => ({ id: p.id, name: p.name, price: p.price, category: p.category, stitch: p.stitch, color: p.color }));
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.filter((m) => m.text), catalog, maxDiscount: settings.maxDiscount }) });
      if (!r.ok) throw new Error();
      const { text } = await r.json();
      setTyping(false);
      st.current.ai = true;
      const m = text.match(/ORDER_JSON\s*(\{.*\})/s);
      push({ role: 'bot', text: text.replace(/ORDER_JSON.*$/s, '').trim() });
      if (m) {
        const o = JSON.parse(m[1]);
        const p = products().find((x) => x.id === o.productId);
        if (p) finishOrder(p, o.opts || {}, o.price || p.price, o);
      }
      return true;
    } catch {
      setTyping(false);
      st.current.ai = false;
      return false;
    }
  }

  function cards(list) { return list.slice(0, 6).map((p) => ({ id: p.id, name: p.short || p.name, price: p.price, image: p.image })); }

  function pick(p) {
    const s = st.current;
    s.product = p; s.opts = {}; s.price = p.price; s.haggle = 0;
    if (p.category === 'daraa') {
      s.step = 'size';
      bot(`اختيار زين 👌 ${p.short}، خياطة ${p.stitch}، بـ ${fmt(p.price)}. شنهو مقاسك؟ (المقاس هو طول الدراعة)`, { chips: DARAA_SIZES.map((x) => x.size) });
    } else {
      s.step = 'name';
      bot(`${p.name} بـ ${fmt(p.price)}. ذاك زين عليك! نكمّلو الطلب؟ عطيني اسمك الكريم.`, { chips: ['نقّص شوي في السعر'] });
    }
  }

  function finishOrder(p, opts, price, info) {
    const o = orderViaWhatsApp([{ id: p.id, name: p.name, image: p.image, price, opts }], { ...info, source: 'agent' });
    bot(`تم ✅ طلبك رقم ${o.id} تسجّل. فتحت لك واتساب المتجر بالتفاصيل، أرسل الرسالة ونأكدو لك التوصيل. الدفع ببنكيلي أو مصرفي أو سداد أو عند الاستلام. ألف مبروك مقدماً 🎉`);
    st.current = { ...st.current, step: null, product: null };
  }

  function localReply(raw) {
    const t = norm(raw);
    const s = st.current;
    const max = settings.maxDiscount || 5;

    // haggling at any step
    if (/(نقص|تخفيض|غالي|خفض|خصم|ارخص|رخص|ساعدني في السعر)/.test(t) && s.product) {
      s.haggle++;
      const base = s.product.price + (DARAA_SIZES.find((x) => x.size === s.opts['المقاس'])?.delta || 0);
      if (s.haggle === 1) { s.price = Math.round((base * (1 - max / 200)) / 50) * 50; return bot(`هههه والله السعر أصلاً مدروس، لكن عشانك نعطيك ${fmt(s.price)} بدل ${fmt(base)} 🤝`); }
      if (s.haggle === 2) { s.price = Math.round((base * (1 - max / 100)) / 50) * 50; return bot(`طيب، آخر كلمة ومن قلبي: ${fmt(s.price)}. هذا أقل سعر نقدر عليه، والتاجر ما يدري 😄`); }
      return bot(`يا خوي ${fmt(s.price)} هو آخر سعر، الخنط والخياطة يستاهلو. نكمّلو؟`);
    }

    if (s.step === 'size') {
      const sz = DARAA_SIZES.find((x) => t.includes(x.size));
      if (!sz) return bot('اختار المقاس من هذو 👇', { chips: DARAA_SIZES.map((x) => x.size) });
      s.opts['المقاس'] = sz.size; s.price = s.product.price + sz.delta; s.step = 'dessia';
      return bot(`مقاس ${sz.size} السعر ${fmt(s.price)}. وشنهي الدسية اللي تعجبك؟ العرش هي الأفخم 👑`, { chips: DESSIA.map((d) => d.name) });
    }
    if (s.step === 'dessia') {
      const d = DESSIA.find((x) => t.includes(norm(x.name)));
      if (!d) return bot('اختار دسية من هذو 👇', { chips: DESSIA.map((x) => x.name) });
      s.opts['الدسية'] = d.name; s.step = 'name';
      return bot(`${d.name}: ${d.note} ذوق رفيع! باش نسجّل الطلب، عطيني اسمك.`, { chips: ['نقّص شوي في السعر'] });
    }
    if (s.step === 'name') { s.order.name = raw; s.step = 'phone'; return bot(`تشرفنا يا ${raw} 🙏 رقم هاتفك؟`); }
    if (s.step === 'phone') {
      const ph = t.replace(/\D/g, '');
      if (!/^[234]\d{7}$/.test(ph)) return bot('الرقم يكون 8 أرقام ويبدأ بـ 2 أو 3 أو 4. عاود كتبو 🙂');
      s.order.phone = ph; s.step = 'city';
      return bot('وفين نوصلو لك؟', { chips: ['نواكشوط', 'نواذيبو', 'روصو', 'كيفة', 'أطار'] });
    }
    if (s.step === 'city') { s.order.city = raw; return finishOrder(s.product, s.opts, s.price, s.order); }

    // intents
    if (/(سلام|مرحبا|شحالك|اشحالك|صباح|مساء|هاي)/.test(t)) return bot('وعليكم السلام، لاباس الحمد لله 😊 شنهو نقدر نخدمك؟', { chips: QUICK });
    if (/(دفع|بنكيلي|مصرفي|سداد|نخلص)/.test(t)) return bot('الدفع سهل: بنكيلي، مصرفي، سداد، ولا نقداً عند الاستلام. والتوصيل لكل موريتانيا 🚚');
    if (/(توصيل|نوصل|شحن)/.test(t)) return bot(`نوصلو لكل موريتانيا. داخل نواكشوط ${fmt(settings.delivery.nouakchott)}، والداخل ${fmt(settings.delivery.interior)}.`);
    if (/(مقاس|طول)/.test(t)) return bot('مقاس الدراعة هو طولها: 8، 8.5، 9.5، 10. إذا كنت تلبس عادة 9.5 خذ نفسها. وإذا عندك شك قول لي طولك ونقترح لك 📏');
    if (/(عيد|عرس|زواج|مناسبه)/.test(t)) {
      const l = products().filter((p) => p.category === 'daraa' && p.stitch === 'فلوراية');
      return bot('للمناسبات ننصحك بأزبي سيكة بخياطة فلوراية ودسية العرش، تبان فخمة في الصور 📸', { products: cards(l) });
    }
    const money = t.match(/(\d{3,6})/);
    if (money) {
      const n = +money[1];
      const l = products().filter((p) => p.price <= n).sort((a, b) => b.price - a.price);
      if (!l.length) return bot(`بـ ${fmt(n)} عندنا قمصان ونعل زينين. الدراعات تبدا من ${fmt(Math.min(...products().filter((p) => p.category === 'daraa').map((p) => p.price)))}.`);
      return bot(`بميزانية ${fmt(n)} هذو أحسن اللي نقترح عليك 👇`, { products: cards(l) });
    }
    for (const [cat, words] of Object.entries(CAT_WORDS)) {
      if (words.some((w) => t.includes(norm(w)))) {
        let l = products().filter((p) => p.category === cat);
        if (/ابيض/.test(t)) l = l.filter((p) => (p.shade || p.name).includes('بيض'));
        if (/(ازرق|زرق|نيلي)/.test(t)) l = l.filter((p) => (p.color || '').includes('أزرق'));
        const intro = { daraa: 'هذي تشكيلة الدراعات، كل وحدة تحفة 😍', perfume: 'عطورنا بين النيش النادر وكلاسيكيات المصممين 👇', shirt: 'قمصان مختارة 👇', shoe: 'نعل وأحذية تكمل اللبسة 👇' }[cat];
        return bot(intro, { products: cards(l) });
      }
    }
    if (/(شكرا|مشكور|يعطيك)/.test(t)) return bot('العفو، المتجر متجرك 🙏');
    bot('ما فهمتك زين 😅 تقدر تقول لي مثلاً: "ورّيني الدراعات"، "عطر بأقل من 10000"، أو "شنهي طرق الدفع".', { chips: QUICK });
  }

  return (
    <>
      <button ref={bubble} className={`agent-fab ${open ? 'on' : ''}`} onClick={() => setOpen(!open)} aria-label="تحدث مع سالم">
        {open ? '✕' : <><span className="agent-dot" />تكلّم مع سالم</>}
      </button>
      {open && (
        <div className="agent" data-lenis-prevent>
          <div className="agent-head">
            <div className="agent-avatar">س</div>
            <div><b>سالم</b><span>بائع deraa · يرد حالاً</span></div>
          </div>
          <div className="agent-body" ref={box}>
            {msgs.map((m, i) => (
              <div key={i} className={`amsg ${m.role}`}>
                {m.text && <div className="amsg-text">{m.text}</div>}
                {m.products && (
                  <div className="amsg-cards">
                    {m.products.map((p) => (
                      <button key={p.id} className="amsg-card" onClick={() => { push({ role: 'user', text: `نبغي ${p.name}` }); pick(products().find((x) => x.id === p.id)); }}>
                        <img src={p.image} alt="" /><span>{p.name}</span><b>{fmt(p.price)}</b>
                      </button>
                    ))}
                  </div>
                )}
                {m.chips && i === msgs.length - 1 && (
                  <div className="amsg-chips">{m.chips.map((c) => <button key={c} onClick={() => send(c)}>{c}</button>)}</div>
                )}
              </div>
            ))}
            {typing && <div className="amsg bot"><div className="amsg-text typing"><i /><i /><i /></div></div>}
          </div>
          <form className="agent-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="اكتب رسالتك…" />
            <button>إرسال</button>
          </form>
        </div>
      )}
    </>
  );
}
