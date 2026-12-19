import { useStore, fmt, SOURCES } from '../store';

// Where orders come from: proves which post/channel brings money. Visits are demo numbers until analytics are connected.
const DEMO_VISITS = { tiktok: 2140, facebook: 980, instagram: 410, whatsapp: 620, agent: 0, direct: 350 };

export default function Sources() {
  const orders = useStore((s) => s.orders).filter((o) => o.status !== 'cancelled');
  const rows = Object.keys(SOURCES).map((k) => {
    const os = orders.filter((o) => (o.source || 'direct') === k);
    return { k, label: SOURCES[k], visits: DEMO_VISITS[k], orders: os.length, revenue: os.reduce((a, o) => a + o.subtotal, 0) };
  });
  const max = Math.max(...rows.map((r) => r.revenue), 1);
  const agent = rows.find((r) => r.k === 'agent');
  const wa = orders.filter((o) => o.channel === 'whatsapp').length;
  return (
    <>
      <div className="kpis">
        <div className="kpi"><span>طلبات جاءت من تيك توك</span><strong>{rows[0].orders}</strong></div>
        <div className="kpi"><span>طلبات جاءت من مساعد الجرد</span><strong>{agent.orders}</strong></div>
        <div className="kpi"><span>طلبات انتهت على واتساب</span><strong>{wa}</strong></div>
        <div className="kpi"><span>أفضل مصدر</span><strong>{[...rows].sort((a, b) => b.revenue - a.revenue)[0].label}</strong></div>
      </div>
      <div className="card">
        <h3>المبيعات حسب المصدر</h3>
        {rows.map((r) => (
          <div key={r.k} className="meter src"><span>{r.label}</span><div><i style={{ width: `${(r.revenue / max) * 100}%` }} /></div><b>{fmt(r.revenue)}</b></div>
        ))}
      </div>
      <div className="card">
        <table className="atable">
          <thead><tr><th>المصدر</th><th>الزيارات</th><th>الطلبات</th><th>نسبة التحويل</th><th>المبيعات</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.k}><td>{r.label}</td><td>{r.visits || '—'}</td><td>{r.orders}</td><td>{r.visits ? ((r.orders / r.visits) * 100).toFixed(1) + '%' : '—'}</td><td>{fmt(r.revenue)}</td></tr>
          ))}</tbody>
        </table>
        <p className="muted small">كل منشور يحمل رابطاً خاصاً (مثل ‎/daraa?src=tiktok‎)، فيُنسب كل طلب إلى المنشور الذي جاء منه. أرقام الزيارات هنا تجريبية حتى نربط أداة الإحصاء.</p>
      </div>
    </>
  );
}
