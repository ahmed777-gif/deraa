// Ingredient library for the perfume pages: every note maps to a drawn shape, a colour and a one-line
// explanation in plain words. Order matters: the first keyword found in the note text wins.
const N = [
  ['أناناس', 'fruit', '#E2B33C', 'فاكهة استوائية حلوة تفتح العطر بانتعاش'],
  ['برغموت', 'citrus', '#B9C43C', 'حمضية بين الليمون والبرتقال، انتعاش أنيق'],
  ['كشمش', 'berries', '#6B3A86', 'توت داكن، حامض وحلو معاً'],
  ['بتولا', 'wood', '#8A6A4B', 'خشب مدخّن يذكّر بالجلد والنار'],
  ['زهر البرتقال', 'flower', '#F3D9A4', 'زهر أبيض حلو فيه لمسة عسل'],
  ['ياسمين', 'flower', '#F4F0DE', 'زهرة بيضاء ناعمة وحلوة'],
  ['مسك', 'cloud', '#E9E2D6', 'نظافة ناعمة تلتصق بالثوب وتطيل بقاء العطر'],
  ['طحلب', 'grass', '#5F7A3A', 'رائحة الغابة الرطبة والأرض بعد المطر'],
  ['عنبر', 'drop', '#D08A2E', 'دفء حلو يشبه العسل والخشب'],
  ['جريب', 'citrus', '#F08A5D', 'حمضية وردية فيها مرارة خفيفة'],
  ['ليمون', 'citrus', '#E6D23A', 'قشر الليمون الطازج'],
  ['يوسفي', 'citrus', '#F0993A', 'يوسفي حلو وعصيري'],
  ['حمضيات', 'citrus', '#E6C23A', 'عصير حمضيات طازج'],
  ['نعناع', 'leaf', '#4FA36B', 'برودة خضراء كمكعب الثلج'],
  ['ورق البنفسج', 'leaf', '#4E8F5A', 'ورق أخضر ندي'],
  ['ريحان', 'leaf', '#3F8F4F', 'عشب أخضر عطري'],
  ['أوريغانو', 'leaf', '#6B8F3F', 'عشب جبلي حار'],
  ['مريمية', 'leaf', '#8FA58A', 'عشب رمادي هادئ ونظيف'],
  ['باتشولي', 'leaf', '#5A4A2E', 'ورق ترابي داكن وعميق'],
  ['تبغ', 'leaf', '#8A5A2B', 'ورق تبغ مجفف، حلو ودافئ'],
  ['إكليل', 'sprig', '#6F9A6A', 'عشب إبري منعش'],
  ['لافندر', 'sprig', '#8E7CC3', 'خزامى بنفسجية، نظيفة ومهدئة'],
  ['فلفل', 'dots', '#C4553F', 'لسعة توابل توقظ العطر'],
  ['كمون', 'dots', '#A9803A', 'توابل دافئة'],
  ['توابل', 'dots', '#B5642E', 'خليط توابل دافئة'],
  ['بخور', 'smoke', '#A4A9BD', 'دخان اللبان في المبخرة'],
  ['لبدانوم', 'drop', '#7A4A22', 'راتنج داكن فيه دفء الجلد'],
  ['عود', 'wood', '#4A2E1E', 'خشب العود: عميق ودخاني وفاخر'],
  ['صندل', 'wood', '#C9A27A', 'خشب كريمي ناعم ودافئ'],
  ['أرز', 'wood', '#A9784B', 'خشب جاف ونظيف كقلم الرصاص'],
  ['غاياك', 'wood', '#7B5A3C', 'خشب مدخّن حلو'],
  ['أخشاب', 'wood', '#8A6A4B', 'قاعدة خشبية دافئة'],
  ['قرفة', 'wood', '#B5652E', 'عود قرفة حلو وحار'],
  ['فيتيفر', 'grass', '#7A8A4A', 'جذور عشبية ترابية وجافة'],
  ['جلد', 'patch', '#6B3F26', 'جلد طبيعي فاخر'],
  ['تفاح', 'fruit', '#A9C94A', 'تفاح أخضر مقرمش'],
  ['جيرانيوم', 'flower', '#D0688F', 'زهرة وردية فيها لمسة نعناع'],
  ['بنفسج', 'flower', '#7A5FB0', 'زهرة بودرية ناعمة'],
  ['سوسن', 'flower', '#B9A7DA', 'زهرة بودرية فاخرة'],
  ['نيرولي', 'flower', '#F3E3B0', 'زهر النارنج، منعش ونظيف'],
  ['زنبق', 'flower', '#F6F2E6', 'زهرة بيضاء مائية'],
  ['زهور', 'flower', '#F1D6DE', 'باقة زهور ناعمة'],
  ['فانيليا', 'pod', '#E8D2A0', 'حلاوة دافئة وكريمية'],
  ['تونكا', 'pod', '#6A4526', 'حبة حلوة بين الفانيليا واللوز'],
  ['هيل', 'pod', '#8FAE5A', 'هيل الشاي: حار ومنعش'],
  ['برالين', 'hex', '#C98A3A', 'سكر محمّص بالبندق'],
  ['عسل', 'hex', '#E0A526', 'عسل ذهبي دافئ'],
  ['زنجبيل', 'star', '#E0B45A', 'حرارة منعشة ولاذعة'],
  ['جوزة', 'star', '#9A6A3A', 'جوزة الطيب: توابل حلوة'],
  ['زعفران', 'threads', '#C8442B', 'خيوط الزعفران: فاخرة وجلدية'],
  ['منعش', 'crystal', '#9FD3EE', 'برودة نقية كالثلج'],
];

export function noteInfo(text) {
  const hit = N.find(([k]) => text.includes(k));
  return hit ? { name: text.trim(), glyph: hit[1], color: hit[2], desc: hit[3] } : { name: text.trim(), glyph: 'cloud', color: '#D9D2C4', desc: 'لمسة تكمل التركيبة' };
}
export const splitNotes = (s = '') => s.split('،').map((x) => x.trim()).filter(Boolean).map(noteInfo);

// Fresh and aquatic families get ice crystals in the background even when no single note says so
export const isIcy = (family = '', all = '') => /منعش|مائي/.test(family) || /نعناع/.test(all);

const dk = (hex, f = 0.62) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${Math.round(((n >> 16) & 255) * f)},${Math.round(((n >> 8) & 255) * f)},${Math.round((n & 255) * f)})`;
};

// Each glyph is drawn in a 100×100 box
export function Glyph({ g, c, size = 80, style, className }) {
  const d = dk(c);
  const body = {
    citrus: (<>
      <circle cx="50" cy="50" r="44" fill={c} /><circle cx="50" cy="50" r="37" fill="#fff8d8" opacity=".9" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M50 50 L44 17 Q50 12 56 17 Z" fill={c} transform={`rotate(${a} 50 50)`} />)}
      <circle cx="50" cy="50" r="5" fill="#fff8d8" />
    </>),
    leaf: (<>
      <path d="M50 6 C86 24 90 68 50 94 C10 68 14 24 50 6 Z" fill={c} />
      <path d="M50 12 V90 M50 34 L30 24 M50 34 L70 24 M50 54 L26 44 M50 54 L74 44 M50 72 L34 66 M50 72 L66 66" stroke={d} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>),
    sprig: (<>
      <path d="M50 96 V30" stroke={dk(c, 0.5)} strokeWidth="3" strokeLinecap="round" />
      {[10, 22, 34, 46, 58].map((y, i) => <g key={y}><ellipse cx={41 - (i % 2)} cy={y} rx="8" ry="6" fill={c} /><ellipse cx={59 + (i % 2)} cy={y + 5} rx="8" ry="6" fill={d} /></g>)}
      <ellipse cx="50" cy="6" rx="6" ry="6" fill={c} />
    </>),
    flower: (<>
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="50" cy="24" rx="15" ry="24" fill={c} stroke={d} strokeWidth="1.2" transform={`rotate(${a} 50 50)`} />)}
      <circle cx="50" cy="50" r="9" fill="#E7B93C" />
    </>),
    wood: (<>
      <rect x="8" y="30" width="84" height="40" rx="20" fill={c} />
      <ellipse cx="74" cy="50" rx="16" ry="20" fill={dk(c, 1.25)} /><ellipse cx="74" cy="50" rx="9" ry="12" fill="none" stroke={d} strokeWidth="2" /><ellipse cx="74" cy="50" rx="3" ry="4" fill={d} />
      <path d="M16 42 H50 M22 58 H54" stroke={d} strokeWidth="2" strokeLinecap="round" />
    </>),
    grass: (<>
      {[-28, -14, 0, 14, 28].map((a, i) => <path key={a} d="M50 96 Q46 50 50 8 Q56 50 54 96 Z" fill={i % 2 ? d : c} transform={`rotate(${a} 50 96)`} />)}
    </>),
    drop: (<>
      <path d="M50 6 C70 36 84 52 84 66 A34 30 0 0 1 16 66 C16 52 30 36 50 6 Z" fill={c} />
      <ellipse cx="38" cy="62" rx="7" ry="12" fill="#fff" opacity=".35" />
    </>),
    smoke: (<>
      <path d="M50 96 C30 80 70 66 50 50 C32 36 68 24 50 6" stroke={c} strokeWidth="8" fill="none" strokeLinecap="round" opacity=".9" />
      <path d="M30 92 C18 78 42 70 30 56" stroke={c} strokeWidth="5" fill="none" strokeLinecap="round" opacity=".55" />
      <path d="M72 90 C84 76 62 66 72 54" stroke={c} strokeWidth="5" fill="none" strokeLinecap="round" opacity=".55" />
    </>),
    pod: (<>
      <path d="M22 90 Q30 40 78 10 Q70 60 22 90 Z" fill={c} stroke={d} strokeWidth="2" />
      <path d="M28 82 Q40 46 72 18" stroke={d} strokeWidth="2" fill="none" />
    </>),
    star: (<>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M50 50 L42 14 Q50 4 58 14 Z" fill={a % 90 ? d : c} transform={`rotate(${a} 50 50)`} />)}
      <circle cx="50" cy="50" r="8" fill={dk(c, 0.45)} />
    </>),
    dots: (<>
      {[[30, 30, 13], [66, 26, 10], [50, 56, 15], [24, 68, 9], [76, 66, 12], [52, 86, 8]].map(([x, y, r], i) => <g key={i}><circle cx={x} cy={y} r={r} fill={i % 2 ? d : c} /><circle cx={x - r / 3} cy={y - r / 3} r={r / 4} fill="#fff" opacity=".35" /></g>)}
    </>),
    fruit: (<>
      <circle cx="50" cy="58" r="36" fill={c} /><ellipse cx="38" cy="46" rx="9" ry="13" fill="#fff" opacity=".3" />
      <path d="M50 24 Q52 12 60 8" stroke={dk(c, 0.4)} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M56 16 Q74 6 82 18 Q68 26 56 16 Z" fill="#5E9A4A" />
    </>),
    berries: (<>
      {[[36, 40], [62, 36], [48, 62], [72, 60], [28, 66]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="15" fill={i % 2 ? d : c} /><circle cx={x - 5} cy={y - 5} r="4" fill="#fff" opacity=".35" /></g>)}
      <path d="M50 30 Q52 14 64 8" stroke="#4E7A3A" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>),
    hex: (<>
      {[[50, 30], [28, 66], [72, 66]].map(([x, y], i) => <path key={i} d="M0 -24 L21 -12 L21 12 L0 24 L-21 12 L-21 -12 Z" transform={`translate(${x} ${y})`} fill={i ? c : dk(c, 1.15)} stroke={d} strokeWidth="2.5" />)}
    </>),
    cloud: (<>
      <circle cx="34" cy="56" r="22" fill={c} /><circle cx="58" cy="44" r="26" fill={c} /><circle cx="72" cy="62" r="18" fill={c} /><circle cx="50" cy="66" r="20" fill={c} />
      <circle cx="52" cy="40" r="10" fill="#fff" opacity=".45" />
    </>),
    crystal: (<>
      {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a} 50 50)`}><path d="M50 4 V96 M50 20 L38 10 M50 20 L62 10 M50 80 L38 90 M50 80 L62 90" stroke={c} strokeWidth="5" strokeLinecap="round" fill="none" /></g>)}
      <circle cx="50" cy="50" r="7" fill="#fff" />
    </>),
    patch: (<>
      <rect x="14" y="20" width="72" height="60" rx="12" fill={c} />
      <rect x="22" y="28" width="56" height="44" rx="7" fill="none" stroke={dk(c, 1.6)} strokeWidth="2.5" strokeDasharray="6 5" />
    </>),
    threads: (<>
      {[-22, -8, 6, 20].map((a, i) => <path key={a} d="M50 94 Q44 50 50 10 Q54 6 56 12" stroke={i % 2 ? d : c} strokeWidth="5" fill="none" strokeLinecap="round" transform={`rotate(${a} 50 94)`} />)}
    </>),
  }[g];
  return <svg viewBox="0 0 100 100" width={size} height={size} style={style} className={className} aria-hidden="true">{body}</svg>;
}
