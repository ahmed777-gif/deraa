import { useSyncExternalStore } from 'react';
import { SEED } from './data/products';

// Local data layer (demo). Swap these functions for API calls when the backend is connected.
const KEY = 'alfadl:v3';
const DEFAULT_SETTINGS = {
  storeName: 'حانوت الفضل',
  address: 'سوق العاصمة (مرصة كبيتال القديمة)، حانوت رقم A35,5، نواكشوط',
  whatsapp: '22234710358',
  phone2: '48 81 75 79',
  tiktok: 'https://www.tiktok.com/@boutiquealva8el',
  facebook: 'https://www.facebook.com/profile.php?id=61591323722912',
  showPrices: false, // the merchant negotiates prices himself; turn on to publish them
  deliveryNote: 'التوصيل مجاني داخل نواكشوط، وللداخل عبر وكالات النقل.',
  payments: {
    bankily: { enabled: true, label: 'بنكيلي', number: '34710358', holder: 'حانوت الفضل' },
    masrvi: { enabled: true, label: 'مصرفي', number: '', holder: '' },
    sedad: { enabled: true, label: 'سداد', number: '', holder: '' },
    cod: { enabled: true, label: 'الدفع عند الاستلام', number: '', holder: '' },
    whatsapp: { enabled: true, label: 'طلب واتساب', number: '', holder: '' },
  },
  delivery: { nouakchott: 200, interior: 500 },
  adminPin: '2026',
};

// Demo numbers so the per-post table is not empty on first open; real visits are added on top.
const DEMO_VISITS = { 'tiktok-guess-jawad': 655, 'tiktok-pov-jazira-gold': 412, 'facebook-eid-ezbi-yad': 198, 'whatsapp-scarcity-guiznir': 96 };

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && raw.products) return { ...raw, settings: { ...DEFAULT_SETTINGS, ...raw.settings } };
  } catch {}
  return { products: SEED, orders: demoOrders(), cart: [], settings: DEFAULT_SETTINGS, visits: DEMO_VISITS };
}

let state = typeof window === 'undefined' ? null : load();
const subs = new Set();
const emit = () => { localStorage.setItem(KEY, JSON.stringify(state)); subs.forEach((f) => f()); };
export const set = (fn) => { state = { ...state, ...fn(state) }; emit(); };
export const get = () => state;
export function useStore(sel = (s) => s) {
  return useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => sel(state));
}

export const fmt = (n) => `${Number(n).toLocaleString('fr-FR').replace(/ /g, ' ')} أوقية`;

// ---------- traffic source (?src=tiktok etc.) ----------
export function getSource() {
  try {
    const q = new URLSearchParams(location.search).get('src');
    if (q && sessionStorage.getItem('src') !== q) {
      sessionStorage.setItem('src', q);
      // one visit per session and per tracked link, so the dashboard can show visits next to orders
      set((st) => ({ visits: { ...(st.visits || {}), [q]: ((st.visits || {})[q] || 0) + 1 } }));
    }
    return sessionStorage.getItem('src') || (document.referrer.includes('facebook') ? 'facebook' : document.referrer.includes('tiktok') ? 'tiktok' : 'direct');
  } catch { return 'direct'; }
}
// A tracked link looks like ?src=tiktok-guess-jawad : channel, then the post idea, then the product.
export const channelOf = (src = 'direct') => String(src).split('-')[0];
export const SOURCES = { tiktok: 'تيك توك', facebook: 'فيسبوك', instagram: 'إنستغرام', whatsapp: 'حالة واتساب', agent: 'مساعد الجرد', direct: 'مباشر' };

export const inStock = (p) => (p.stock || 0) > 0;
// Public price label: hidden unless the merchant publishes prices
export const priceLabel = (p, settings = get().settings, price = p.price) =>
  settings.showPrices && price ? fmt(price) : 'السعر عند الطلب';
export const waLink = (text, settings = get().settings) => `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(text)}`;

// WhatsApp-first order: logs the request in the dashboard, then opens the merchant's WhatsApp with the details.
// The merchant confirms price and delivery himself in the chat.
export function orderViaWhatsApp(items, extra = {}) {
  const s = get();
  const id = 'F-' + String(1000 + s.orders.length + 1);
  const subtotal = items.reduce((a, i) => a + (i.price || 0) * (i.qty || 1), 0);
  const order = { id, createdAt: new Date().toISOString(), items: items.map((i) => ({ qty: 1, opts: {}, key: i.id, ...i })), subtotal, delivery: 0,
    name: extra.name || 'زبون واتساب', phone: extra.phone || '', city: extra.city || '', address: '', method: 'whatsapp', txRef: '',
    status: 'pending_payment', channel: 'whatsapp', source: extra.source || getSource() };
  set((st) => ({ orders: [order, ...st.orders] }));
  const lines = items.map((i) => {
    const o = Object.entries(i.opts || {}).map(([k, v]) => `${k}: ${v}`).join('، ');
    return `• ${i.name}${(i.qty || 1) > 1 ? ' × ' + i.qty : ''}${o ? ' (' + o + ')' : ''}`;
  });
  const msg = `السلام عليكم ${s.settings.storeName}،\nشفت في الموقع وأريد:\n${lines.join('\n')}\nكم السعر وهل هي متوفرة؟\nرقم الطلب: ${id}`;
  window.open(waLink(msg, s.settings), '_blank', 'noopener');
  return order;
}

// ---------- cart ----------
export const cartOpen = { v: false, subs: new Set() };
export function openCart(v = true) { cartOpen.v = v; cartOpen.subs.forEach((f) => f()); }
export function useCartOpen() {
  return useSyncExternalStore((f) => (cartOpen.subs.add(f), () => cartOpen.subs.delete(f)), () => cartOpen.v);
}
export function addToCart(product, opts = {}, price = product.price) {
  const key = product.id + JSON.stringify(opts);
  set((s) => {
    const ex = s.cart.find((i) => i.key === key);
    const cart = ex
      ? s.cart.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
      : [...s.cart, { key, id: product.id, name: product.name, image: product.image, opts, price, qty: 1 }];
    return { cart };
  });
  openCart(true);
}
export const setQty = (key, qty) =>
  set((s) => ({ cart: qty <= 0 ? s.cart.filter((i) => i.key !== key) : s.cart.map((i) => (i.key === key ? { ...i, qty } : i)) }));
export const cartTotal = (cart) => cart.reduce((a, i) => a + i.price * i.qty, 0);

// ---------- orders ----------
export const STATUSES = {
  pending_payment: { label: 'بانتظار التحقق من الدفع', color: '#b07a1f' },
  confirmed: { label: 'مؤكد', color: '#2f6fb5' },
  shipping: { label: 'قيد التوصيل', color: '#6b4fb5' },
  delivered: { label: 'تم التسليم', color: '#2e8b57' },
  cancelled: { label: 'ملغى', color: '#b03a2e' },
};
export function placeOrder(data) {
  const s = get();
  const id = 'F-' + String(1000 + s.orders.length + 1);
  const order = {
    id, createdAt: new Date().toISOString(), items: s.cart, subtotal: cartTotal(s.cart),
    status: data.method === 'cod' ? 'confirmed' : 'pending_payment', channel: 'site', source: getSource(), ...data,
  };
  set((st) => ({ orders: [order, ...st.orders], cart: [] }));
  return order;
}
export const updateOrder = (id, patch) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) }));
export const updateProduct = (id, patch) => set((s) => ({ products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
export const addProduct = (p) => set((s) => ({ products: [p, ...s.products] }));
export const removeProduct = (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) }));
export const updateSettings = (patch) => set((s) => ({ settings: { ...s.settings, ...patch } }));
export const resetDemo = () => { localStorage.removeItem(KEY); state = load(); emit(); };

function demoOrders() {
  const names = ['محمد ولد أحمد', 'أحمدو ولد سيدي', 'محمد فال', 'يحيى ولد الشيخ', 'المختار ولد اباه', 'سيدي ولد الطالب', 'عبد الله ولد محمدن', 'إبراهيم ولد أعمر', 'سيدي محمد', 'الشيخ ولد عبد الله', 'أحمد سالم', 'محمد الأمين', 'عبد الرحمن', 'إسلمو ولد محمد', 'الحسن ولد بلال'];
  const st = ['pending_payment', 'confirmed', 'shipping', 'delivered', 'delivered', 'delivered', 'shipping', 'delivered', 'delivered', 'delivered', 'shipping', 'confirmed', 'pending_payment', 'delivered', 'pending_payment', 'cancelled'];
  const m = ['bankily', 'whatsapp', 'bankily', 'masrvi', 'bankily', 'sedad', 'whatsapp', 'bankily', 'masrvi', 'bankily', 'cod', 'sedad', 'bankily', 'cod', 'masrvi', 'bankily'];
  const now = Date.now();
  return names.map((n, i) => {
    const prod = i % 3 === 2 ? SEED[(i * 7) % SEED.length] : SEED[i % 7];
    const qty = 1 + (i % 2);
    return {
      id: 'F-' + (1008 - i), createdAt: new Date(now - i * 86400000 * 0.8).toISOString(),
      name: n, phone: '4' + String(6000000 + i * 1371).slice(0, 7), city: i % 3 ? 'نواكشوط' : 'نواذيبو',
      address: 'تفرغ زينة', method: m[i], txRef: ['cod', 'whatsapp'].includes(m[i]) ? '' : 'TX' + (884210 + i * 37),
      items: [{ key: prod.id, id: prod.id, name: prod.name, image: prod.image, opts: {}, price: prod.price, qty }],
      subtotal: prod.price * qty, delivery: i % 3 ? 200 : 500, status: st[i],
      source: ['tiktok-guess-jawad', 'agent', 'tiktok-pov-jazira-gold', 'facebook-eid-ezbi-yad', 'tiktok-guess-jawad', 'agent', 'whatsapp-scarcity-guiznir', 'tiktok-pov-jazira-gold', 'facebook-eid-ezbi-yad', 'agent', 'tiktok-guess-jawad', 'instagram', 'facebook', 'direct', 'agent', 'tiktok'][i], channel: i % 2 ? 'whatsapp' : 'site',
    };
  });
}
