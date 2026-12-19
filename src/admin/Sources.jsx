import { useStore, fmt, SOURCES, channelOf } from '../store';
import { ALL_HOOKS } from '../data/hooks';

// Where orders come from. Every post carries its own link (?src=channel-idea-product), so a visit and an order
// can be traced back to the exact post. Channel visit totals are demo numbers until analytics are connected.
const DEMO_CHANNEL_VISITS = { tiktok: 2140, facebook: 980, instagram: 410, whatsapp: 620, agent: 0, direct: 350 };
const IDEA = { guess: 'خمّن السعر', pov: 'POV العرس', eid: 'العد التنازلي للعيد', scarcity: 'آخر القطع' };
const postName = (key, products) => {
  const [ch, idea, ...rest] = key.split('-');
  const prod = products.find((p) => String(p.srcId) === rest.join('-') || p.id === rest.join('-'));
  const hook = ALL_HOOKS.find((h) => h.id === idea);
  return { ch: SOURCES[ch] || ch, idea: IDEA[idea] || hook?.group || `فيديو ${idea}`, prod: prod?.short || prod?.name || rest.join('-') };
};

export default function Sources() {
  const orders = useStore((s) => s.orders).filter((o) => o.status !== 'cancelled');
  const visits = useStore((s) => s.visits) || {};
  const products = useStore((s) => s.products);
  const rows = Object.keys(SOURCES).map((k) => {
    const os = orders.filter((o) => channelOf(o.source) === k);
    return { k, label: SOURCES[k], visits: DEMO_CHANNEL_VISITS[k], orders: os.length, revenue: os.reduce((a, o) => a + o.subtotal, 0) };
  });
  const postKeys = [...new Set([...Object.keys(visits), ...orders.map((o) => o.source || '')].filter((k) => k.split('-').length >= 3))];
  const posts = postKeys.map((k) => {
    const os = orders.filter((o) => o.source === k);
    return { k, ...postName(k, products), visits: visits[k] || 0, orders: os.length, revenue: os.reduce((a, o) => a + o.subtotal, 0) };
  }).sort((a, b) => b.revenue - a.revenue);
  const max = Math.max(...rows.map((r) => r.revenue), 1);
  const best = posts[0];
  const wa = orders.filter((o) => o.channel === 'whatsapp').length;
  return (
    <>
      <div className="kpis">
        <div className="kpi"><span>طلبات جاءت من تيك توك</span><strong>{rows[0].orders}</strong></div>
        <div className="kpi"><span>طلبات انتهت على واتساب</span><strong>{wa}</strong></div>
        <div className="kpi"><span>أفضل قناة</span><strong>{[...rows].sort((a, b) => b.revenue - a.revenue)[0].label}</strong></div>
        <div className="kpi hi"><span>أفضل منشور</span><strong>{best ? `${best.idea} · ${best.prod}` : 'لا يوجد بعد'}</strong></div>
      </div>
      <div className="card">
        <h3>كل منشور: كم دخل منه، وكم طلب، وكم باع</h3>
        <table className="atable">
          <thead><tr><th>المنشور</th><th>القناة</th><th>دخلوا من رابطه</th><th>طلبوا</th><th>من كل 100 زائر</th><th>المبيعات</th></tr></thead>
          <tbody>{posts.map((r) => (
            <tr key={r.k}><td><b>{r.idea}</b><br /><span className="muted">{r.prod}</span></td><td>{r.ch}</td><td>{r.visits || 'لا زيارات بعد'}</td><td>{r.orders}</td><td>{r.visits ? `${((r.orders / r.visits) * 100).toFixed(1)} يطلبون` : 'غير معروف'}</td><td>{fmt(r.revenue)}</td></tr>
          ))}</tbody>
        </table>
        <p className="muted small">الأرقام الأولى هنا تجريبية لتوضيح الشكل. كل رابط تنسخه من استوديو المحتوى يضيف سطراً حقيقياً هنا عند أول زيارة منه. عدد المشاهدات نفسه يبقى في تيك توك وفيسبوك، وهنا ترى ما لا يظهر هناك: من دخل ومن طلب.</p>
      </div>
      <div className="card">
        <h3>المبيعات حسب القناة</h3>
        {rows.map((r) => (
          <div key={r.k} className="meter src"><span>{r.label}</span><div><i style={{ width: `${(r.revenue / max) * 100}%` }} /></div><b>{fmt(r.revenue)}</b></div>
        ))}
      </div>
      <div className="card">
        <table className="atable">
          <thead><tr><th>القناة</th><th>الزيارات</th><th>الطلبات</th><th>نسبة التحويل</th><th>المبيعات</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.k}><td>{r.label}</td><td>{r.visits || 'غير متوفر'}</td><td>{r.orders}</td><td>{r.visits ? ((r.orders / r.visits) * 100).toFixed(1) + '%' : 'غير متوفر'}</td><td>{fmt(r.revenue)}</td></tr>
          ))}</tbody>
        </table>
        <p className="muted small">أرقام زيارات القنوات تجريبية حتى نربط أداة الإحصاء.</p>
      </div>
    </>
  );
}
