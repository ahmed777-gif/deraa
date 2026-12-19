import { Link } from 'react-router-dom';
import { useStore, waLink } from '../store';
import { SECTIONS } from '../data/products';
import { WaIcon } from '../components/Layout';

const STEPS = [
  ['١', 'تصفّح', 'شاهد الدراعات والنعل والعطور المتوفرة اليوم في المحل.'],
  ['٢', 'اضغط', 'اختر القطعة والمقاس واضغط زر الواتساب.'],
  ['٣', 'اتفق', 'تصل رسالتك جاهزة لصاحب المحل، ويرد عليك بالسعر والتوصيل.'],
];
const COVER = { daraa: '/images/alfadl/blue-gold-b.jpg', perfume: '', shirt: '/images/alfadl/polo.jpg', shoe: '/images/alfadl/sandal-a.jpg' };

export default function Home() {
  const s = useStore((st) => st.settings);
  const products = useStore((st) => st.products);
  const top = products.filter((p) => p.category === 'daraa' && p.views).sort((a, b) => b.views - a.views).slice(0, 3);
  const perfume = products.find((p) => p.category === 'perfume');
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">مرصة كبيتال القديمة · نواكشوط</p>
          <h1>{s.storeName}<span>دراعة تليق بالمقام</span></h1>
          <p className="lede">ازبي، كزنير، الجواد وخياطة اليد. شاهد كل قطعة من كل الجهات، ثم راسلنا على الواتساب.</p>
          <div className="hero-cta">
            <Link className="btn btn-gold" to="/daraa">شاهد الدراعات</Link>
            <a className="btn btn-wa" href={waLink(`السلام عليكم ${s.storeName}، ماذا عندكم اليوم؟`, s)} target="_blank" rel="noopener noreferrer"><WaIcon /> راسلنا</a>
          </div>
        </div>
        <div className="hero-art">
          <img src="/images/alfadl/white-gold-a.jpg" alt="دراعة بيضاء بتطريز ذهبي من حانوت الفضل" width="620" height="633" fetchPriority="high" />
          <span className="hero-tag">خياطة اليد</span>
        </div>
      </section>

      <section className="band">
        <header className="sec-head">
          <p className="eyebrow">الأكثر مشاهدة عند متابعينا</p>
          <h2>القطع التي أحبها الناس</h2>
        </header>
        <div className="top3">
          {top.map((p, i) => (
            <Link key={p.id} to={`/daraa?p=${p.id}`} className="top-card">
              <img src={p.image} alt={p.name} loading="lazy" width="846" height="753" />
              <span className="rank">{i + 1}</span>
              <div><b>{p.name}</b><small>{p.views.toLocaleString('en')} مشاهدة في تيك توك</small></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="portals" aria-label="الأقسام">
        {SECTIONS.map((x) => (
          <Link key={x.key} to={x.path} className={`portal portal-${x.key}`}>
            {(COVER[x.key] || perfume?.image) && <img src={COVER[x.key] || perfume.image} alt="" loading="lazy" />}
            <div><h3>{x.title}</h3><p>{x.tag}</p></div>
          </Link>
        ))}
      </section>

      <section className="steps">
        <header className="sec-head"><p className="eyebrow">ثلاث خطوات</p><h2>كيف تطلب</h2></header>
        <ol>{STEPS.map(([n, t, d]) => <li key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </section>

      <section className="visit">
        <div>
          <p className="eyebrow">زورونا</p>
          <h2>{s.address}</h2>
          <p>{s.deliveryNote}</p>
        </div>
        <a className="btn btn-wa" href={waLink(`السلام عليكم ${s.storeName}، أين موقع المحل بالضبط؟`, s)} target="_blank" rel="noopener noreferrer"><WaIcon /> اسأل عن الموقع</a>
      </section>
    </>
  );
}
