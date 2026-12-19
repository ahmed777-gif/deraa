// Catalog for حانوت الفضل. Daraa, the polo and the sandals come from the shop's own TikTok videos (@boutiquealva8el).
// Perfumes and the remaining shirts/shoes are demo stock (Classy Men RIM catalogue) until the shop's own stock is photographed.
// Prices are internal demo values: the public site shows them only when the merchant turns "show prices" on.
export const IMG = (id, v, size = 1024) =>
  `https://classymenrim.com/api/v1/catalog/media/product/${id}?v=${v}&size=${size}`;
const A = (n) => `/images/alfadl/${n}.jpg`;
const F = (n) => `/images/fb/d${n}.jpg`; // full-size photos from the shop's Facebook post (27 June 2026)

export const STITCH = {
  'خياطة اليد': 'خياطة اليد: كل غرزة بالإبرة، تطريز أكثف وأبرز ويعيش سنوات.',
  'خياطة الماكينة': 'خياطة الماكينة: غرزة منتظمة ونظيفة وسعر أخف.',
};
export const DARAA_SIZES = ['8', '8.5', '9', '9.5', '10'];

// fabric: colour of the bazin; thread: colour of the embroidery.
export const FABRICS = {
  white: { label: 'أبيض', hex: '#dfe5f1' },
  blue: { label: 'أزرق', hex: '#4867c3' },
  sky: { label: 'سماوي مربعات', hex: '#9db9ea' },
};
export const THREADS = {
  gold: { label: 'ذهبي', hex: '#a8761f' },
  silver: { label: 'فضي', hex: '#9aa5a2' },
  tonal: { label: 'بلون القماش', hex: '' },
};

const d = (id, type, fabric, thread, stitch, price, images, extra = {}) => ({
  id: `d-${id}`, srcId: id, category: 'daraa', type,
  name: `دراعة ${type}`, short: `دراعة ${type}`,
  fabric, thread, stitch, shade: FABRICS[fabric].label, color: FABRICS[fabric].label,
  tone: fabric === 'white' ? '#22357a' : '#3f5eb8',
  price, image: images[0], gallery: images, stock: 6, ...extra,
});

export const DARAA = [
  d('jazira-gold', 'الجزيرة ذهبي', 'sky', 'gold', 'خياطة الماكينة', 9000, [F(3), F(5)], { badge: 'جديد على فيسبوك', note: 'قماش الجزيرة السماوي بمربعاته الناعمة، ودسية بنية ذهبية بارزة على الصدر والجيب، مع سروالها.' }),
  d('jazira-sky', 'الجزيرة سماوي', 'sky', 'tonal', 'خياطة الماكينة', 8500, [F(2), F(4), F(1)], { note: 'الجزيرة السماوي بتطريز هادئ بلون القماش أو رمادي فضي. أناقة لا ترفع صوتها.' }),
  d('jawad', 'الجواد', 'white', 'silver', 'خياطة الماكينة', 9000, [A('jawad'), A('jawad-top')], { views: 3790, badge: 'الأكثر مشاهدة', note: 'بزان أبيض بتطريز فضي هادئ. أكثر فيديو شوهد في صفحة المحل.' }),
  d('ezbi-yad', 'ازبي خياطة اليد', 'white', 'gold', 'خياطة اليد', 12500, [A('white-gold-c'), A('white-gold-d'), A('white-gold-e')], { views: 2673, badge: 'خياطة اليد', note: 'ازبي أبيض وتطريز ذهبي كثيف مخيط باليد غرزة غرزة.' }),
  d('ezbi-blue', 'ازبي', 'blue', 'gold', 'خياطة الماكينة', 9500, [A('blue-gold-b'), A('blue-gold-a'), A('blue-folded')], { note: 'ازبي أزرق لامع ودسية ذهبية على الجيب.' }),
  d('guiznir', 'كزنير', 'white', 'gold', 'خياطة الماكينة', 8500, [A('white-gold-a'), A('white-gold-b')], { views: 1755, note: 'كزنير أبيض بإطار ذهبي عريض حول الجيب، مع سروالها.' }),
  d('fosniger', 'فوسنيگر', 'blue', 'tonal', 'خياطة الماكينة', 8000, [A('blue-stack'), A('bazin-blue')], { views: 1068, note: 'فوسنيگر أزرق بنقشة البزان الظاهرة ولمعة قوية.' }),
  d('original', 'اورجينال', 'white', 'tonal', 'خياطة الماكينة', 7500, [A('white-tonal')], { note: 'أبيض على أبيض: تطريز بلون القماش للأناقة الهادئة.' }),
  d('excellence', 'اكسلانص', 'blue', 'gold', 'خياطة اليد', 11000, [A('blue-gold-a'), A('blue-gold-b')], { note: 'اكسلانص أزرق وتطريز ذهبي باليد.' }),
];

const p = (category, sub) => ([id, name, price, v]) => ({
  id: `${category[0]}${id}`, srcId: id, category, sub, name, price, image: IMG(id, v), stock: 8, demo: true,
});

export const PERFUMES = [
  ...[
    [171, 'عطر كريد أفينتوس', 21000, 'c5959ea666fd'],
    [153, 'عطر لويس فيتون باسيفيك تشيل', 24000, '8f36f0f7b8bc'],
    [218, 'عطر أمواج إنترلود', 24500, 'd5374f4ab992'],
    [254, 'عطر بارفان دو مارلي لايتون', 15000, '6cd99cbbc244'],
    [712, 'عطر بارفان دو مارلي ألتاير', 18000, '02c8d970a7d8'],
    [564, 'عطر بوديسيا ذا فيكتوريوس بلو سافاير', 35000, '5d891d19e924'],
    [154, 'عطر روجا إليزيوم بارفان كولونيا', 16000, 'c750f929e3e6'],
    [159, 'عطر زيرجوف ناكسوس', 15000, '163b34440277'],
    [707, 'عطر أمواج ريفلكشن 45', 36000, '47798973fec0'],
    [872, 'عطر فريدريك مال ليس ميديتيرانيه', 16500, '6a170513c4be'],
  ].map(p('perfume', 'نيش')),
  ...[
    [132, 'عطر شانيل بلو دو شانيل', 7300, '76b9320531b3'],
    [1618, 'عطر ديور أوم', 8500, '8acb1d4709f3'],
    [233, 'عطر جورجيو أرماني كود بارفان', 6000, '1efc68817b22'],
    [232, 'عطر إيف سان لوران لوم', 6000, '896bc898bd55'],
    [136, 'عطر جان بول غوتييه لو مال', 6500, '90a58c1af357'],
    [1135, 'عطر سلطاني العربية للعود', 8500, '056314d4df76'],
    [352, 'عطر يخت العربية للعود', 6000, '623c080e75ff'],
    [306, 'عطر شانيل ألور', 7000, '9efa4d5a5dd7'],
  ].map(p('perfume', 'مصممين')),
];

export const SHIRTS = [
  ...[
    [1086, 'قميص بولو أصلي (بوس 01)', 3800, '7aa2d25488b4'],
    [1098, 'قميص بولو أصلي (لاكوست 01)', 3400, 'f8a3685205d7'],
    [1572, 'قميص بولو (رالف لورين)', 1300, '87e32cc68842'],
    [1163, 'قميص بولو (غانت)', 1200, '30723da69578'],
    [1159, 'قميص بولو (مونكلير)', 1200, 'e2314a00a20d'],
    [1172, 'قميص بولو (فريد بيري)', 1200, 'f00824b1754e'],
  ].map(p('shirt', 'بولو')),
  ...[
    [950, 'قميص بأكمام طويلة (بوس)', 4500, 'ae12b054df5b'],
    [1865, 'قميص بأكمام طويلة (رالف لورين)', 1600, '910385c19e28'],
    [1861, 'قميص بأكمام طويلة (لورو بيانا)', 1200, '664595551752'],
    [1298, 'قميص بأكمام طويلة (غوتشي)', 1500, '9ae045722e06'],
    [1862, 'قميص بأكمام طويلة (ستون آيلاند)', 1300, '254f6dd3b02a'],
    [95, 'قميص شتوي (بربري)', 1200, '1be5fb4a1fb0'],
    [1869, 'بلوفر (زارا)', 2000, 'c0ba8c5963a4'],
  ].map(p('shirt', 'أكمام طويلة')),
  ...[
    [1170, 'قميص أصلي (كالفن كلاين)', 4500, 'c14e56d93dbc'],
    [1171, 'قميص (لورو بيانا)', 1200, '3b0bd1d440ed'],
    [808, 'قميص (كيابي)', 1300, 'c2aa529093e8'],
  ].map(p('shirt', 'أكمام قصيرة')),
];

export const SHOES = [
  ...[[702, 'صندل (هيرميس)', 2500, '67d1f18748c4']].map(p('shoe', 'صندل')),
  ...[
    [1139, 'حذاء (هيرميس X)', 2800, '2e8355acc848'],
    [151, 'حذاء (برونيلو كوتشينيلي)', 2300, '1870d91a8127'],
    [947, 'حذاء رسمي (بيير كاردان)', 2500, '6595b89581e4'],
    [1449, 'حذاء جلد (كونينكوير)', 2500, '4ba089b63561'],
    [201, 'حذاء (لويس فيتون)', 2500, '6e0cb09eb822'],
    [188, 'حذاء (فيرساتشي)', 2500, '185259fe7ce5'],
    [205, 'حذاء (فندي)', 2500, 'c2a48249690a'],
    [689, 'حذاء (فالنتينو غارافاني)', 2000, 'a5bdf1f62fdc'],
    [173, 'حذاء مرن H05', 1000, 'ad53fa46351a'],
  ].map(p('shoe', 'كلاسيكي')),
  ...[
    [1043, 'حذاء رياضي (لاكوست)', 2500, '36f02ce45924'],
    [1044, 'حذاء رياضي (أديداس 01)', 2500, '931cf6623928'],
    [1046, 'حذاء رياضي (دولتشي آند غابانا)', 2500, 'b2a71be1ed74'],
    [1047, 'حذاء رياضي (كولومبيا)', 2500, '4f34675d0aa9'],
  ].map(p('shoe', 'رياضي')),
];


// The shop's own non-daraa items seen in its videos
const OWN = [
  { id: 's-polo3', srcId: 'polo3', category: 'shirt', sub: 'بولو', name: 'قميص بولو ثلاثي الألوان', price: 1500, image: A('polo'), stock: 5 },
  { id: 'h-amod', srcId: 'amod', category: 'shoe', sub: 'نعل', name: 'نعل بوكس أسود AMOD', price: 1800, image: A('sandal-a'), gallery: [A('sandal-a'), A('sandal-b')], stock: 7 },
];

export const SEED = [...DARAA, ...PERFUMES, OWN[0], ...SHIRTS, OWN[1], ...SHOES];

export const SECTIONS = [
  { key: 'daraa', path: '/daraa', title: 'الدراعة', tag: 'ازبي، كزنير، الجواد، خياطة اليد' },
  { key: 'perfume', path: '/perfumes', title: 'العطور', tag: 'كل عطر ومكوناته' },
  { key: 'shirt', path: '/shirts', title: 'القمصان', tag: 'بولو وأكمام طويلة' },
  { key: 'shoe', path: '/sandals', title: 'النعل', tag: 'بوكسات ونعايل جلد' },
];
