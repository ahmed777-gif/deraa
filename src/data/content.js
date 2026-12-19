import { PERFUME } from './perfumeProfiles';
import { STITCH } from './products';

// Content engine: 12+ post ideas per product, each with a different hook, shot list, caption and best platform.
const tag = (store) => `#${store.replace(/\s+/g, '_')} #موريتانيا #نواكشوط`;

// Price in captions: the merchant's own price when he has set one and chosen to show it, otherwise a WhatsApp prompt.
let SHOW = false;
const priceText = (p) => (SHOW && p.price ? `${p.price} أوقية` : 'السعر على الواتساب');
export const setShowPrices = (v) => { SHOW = !!v; };

export function contentFor(p, store = 'حانوت_الفضل') {
  if (!p) return [];
  if (p.category === 'daraa') return daraa(p, store);
  if (p.category === 'perfume') return perfume(p, store);
  if (p.category === 'shirt') return shirt(p, store);
  return shoe(p, store);
}

function daraa(p, s) {
  const n = p.short, pr = priceText(p), st = p.stitch;
  return [
    { id: 'pov', type: 'POV', platform: 'tiktok', hook: `POV: دخلت العرس بـ ${n} 👀`, shots: ['لقطة الباب يُفتح ببطء', 'الكاميرا تصعد من النعل إلى الدسية', 'التفات الحضور (لقطات سريعة)', 'السعر على الشاشة'], caption: `لما الدراعة تتكلم عنك 😮‍💨 ${n} · خياطة ${st}\n${pr} · التوصيل لكل موريتانيا\n${tag(s)} #عرس #دراعة` },
    { id: 'guess', type: 'خمّن السعر', platform: 'tiktok', hook: 'خمّن سعر هذي الدراعة… 90% يخطئون 🤔', shots: ['الدراعة تدور بدون سعر', 'زوم على الدسية والخياطة', '3 ثوانٍ عدّ تنازلي', `كشف السعر: ${pr}`], caption: `قول تخمينك في التعليقات قبل ما تشوف آخر الفيديو 👇\n${tag(s)}` },
    { id: 'asmr', type: 'ASMR تفاصيل', platform: 'instagram', hook: 'صوت الخنط الأصلي… ركّب السماعات 🎧', shots: ['يد تلمس القماش (صوت)', 'زوم بطيء على غرز الخياطة', 'لمعة الخيط تحت الضوء', 'الدراعة كاملة'], caption: `بزان ${p.shade} · ${STITCH[st] || ''}\n${tag(s)}` },
    { id: 'mistakes', type: '3 أخطاء', platform: 'tiktok', hook: '3 أخطاء تخرّب لبس الدراعة ❌', shots: ['خطأ 1: مقاس أطول من اللازم', 'خطأ 2: قميص بلون يتعارض', 'خطأ 3: نعل رياضي', `الطريقة الصحيحة مع ${n} ✅`], caption: `احفظ الفيديو قبل العيد 📌\n${tag(s)} #نصائح` },
    { id: 'eid', type: 'العد التنازلي للعيد', platform: 'facebook', hook: 'باقي أسبوع على العيد… وأنت ما اخترت دراعتك؟ ⏳', shots: ['تقويم يقلب الأيام', 'تشكيلة الدراعات تمر بسرعة', `${n} في الوسط`, 'زر الطلب + التوصيل قبل العيد'], caption: `اطلب الآن ونوصّل قبل العيد إن شاء الله 🌙\n${n} · ${pr}\n${tag(s)} #عيد` },
    { id: 'dessia', type: 'قصة الدسية', platform: 'instagram', hook: 'تعرف كيف تفرق دسية اليد من الماكينة؟ 👑', shots: ['زوم على التطريز', 'نص: الدسية توقيع الدراعة', 'مقارنة سريعة بين العرش والمقدم والدولار', 'اختر دسيتك'], caption: `كل دسية لها شخصية. أنت أي وحدة؟ 👇\n${tag(s)}` },
    { id: 'compare', type: 'مقارنة', platform: 'tiktok', hook: 'خياطة اليد ولا الماكينة؟ الفرق اللي ما حد قال لك 🧵', shots: ['شاشة مقسومة', 'زوم على كل خياطة', 'أيهما يدوم أكثر', `${n} بخياطة ${st}`], caption: `${STITCH['دوبل8']}\n${STITCH['فلوراية']}\n${tag(s)}` },
    { id: 'outfit', type: 'لبسة كاملة', platform: 'instagram', hook: 'لبسة كاملة من حانوت واحد 🔥', shots: ['الدراعة', 'قميص أبيض تحتها', 'عطر بلمسة', 'نعل جلد', 'اللبسة كاملة على الموديل'], caption: `${n} + قميص + عطر + نعل = هيبة كاملة\nكلها من ${s} 👌\n${tag(s)}` },
    { id: 'review', type: 'رأي زبون', platform: 'facebook', hook: '"ما توقعت الخياطة بهذي الجودة" 💬', shots: ['لقطة شاشة رسالة زبون (بإذنه)', 'الزبون بالدراعة', 'تفاصيل القطعة', 'زر الطلب'], caption: `شكراً لثقتكم 🙏 اطلب ${n} من الرابط\n${tag(s)}` },
    { id: 'bts', type: 'خلف الكواليس', platform: 'tiktok', hook: 'كيف نجهّز طلبيتك قبل ما توصلك 📦', shots: ['فحص الخياطة', 'الكوي والطي', 'التغليف بالعلبة', 'تسليم للموصل'], caption: `كل قطعة نشوفها بعيننا قبل ما تخرج ✋\n${tag(s)}` },
    { id: 'scarcity', type: 'كمية محدودة', platform: 'whatsapp', hook: `باقي ${Math.max(2, (p.stock || 5) % 7)} قطع فقط من ${n} ⚠️`, shots: ['الرف يفرغ', 'آخر القطع', 'السعر', 'اطلب الآن'], caption: `آخر القطع من ${n} بـ ${pr}. اللي يسبق يلحق 🏃‍♂️` },
    { id: 'question', type: 'سؤال للتعليقات', platform: 'facebook', hook: 'أبيض ولا أزرق نيلي للعرس؟ صوّت 👇', shots: ['دراعتان جنباً إلى جنب', 'تصويت بالتعليقات', 'وعد بخصم للفائز'], caption: `علّق بـ 1 للأبيض و2 للأزرق، واللون الفائز عليه خصم 48 ساعة 🎁\n${tag(s)}` },
    { id: 'transform', type: 'قبل/بعد', platform: 'tiktok', hook: 'من لبس عادي إلى هيبة في 3 ثوانٍ ⚡', shots: ['تيشيرت عادي', 'حركة يد/قفزة (انتقال)', `${n} كاملة`, 'السعر'], caption: `الانتقال اللي يستاهل 😎\n${tag(s)}` },
  ];
}

function perfume(p, s) {
  const f = PERFUME[p.srcId] || { house: '', origin: '', family: 'عطر فاخر', top: '', heart: '', base: '', memory: 'لحظة لا تُنسى', when: 'كل يوم' };
  const n = p.name.replace(/^عطر /, ''), pr = priceText(p);
  return [
    { id: 'memory', type: 'ستتذكر…', platform: 'tiktok', hook: `هذا العطر ريحته تشبه… ${f.memory.split('؛')[0]} ✨`, shots: ['زجاجة على خلفية داكنة', 'رشّة بطيئة (سلو موشن)', 'لقطات توحي بالذكرى', 'اسم العطر والسعر'], caption: `${n}: ${f.memory}\n${pr}\n${tag(s)} #عطور` },
    { id: 'origin', type: 'أصل العطر', platform: 'instagram', hook: `من وين جاء ${n}؟ 🌍`, shots: ['خريطة/علم بلد الدار', `الدار: ${f.house}`, f.origin, 'الزجاجة'], caption: `${n} من ${f.house} — ${f.origin}\nعائلة: ${f.family}\n${tag(s)}` },
    { id: 'pyramid', type: 'الطبقات الثلاث', platform: 'tiktok', hook: 'هذا العطر يتغير 3 مرات على جلدك 🔺', shots: [`الافتتاحية: ${f.top}`, `القلب (بعد 30 دقيقة): ${f.heart}`, `القاعدة (ساعات): ${f.base}`, 'السعر'], caption: `🔸 الافتتاحية: ${f.top}\n🔸 القلب: ${f.heart}\n🔸 القاعدة: ${f.base}\n${tag(s)}` },
    { id: 'when', type: 'متى تلبسه', platform: 'facebook', hook: `عطر ${f.when}… لا تخلطه مع عطر النهار ⏰`, shots: ['ساعة اليد', 'المناسبة المناسبة', 'رشّتين على الرقبة', 'الزجاجة'], caption: `أفضل وقت لـ ${n}: ${f.when}\n${tag(s)}` },
    { id: 'guess', type: 'خمّن العطر', platform: 'tiktok', hook: 'شمّيته في عرس وسألت عن اسمه؟ هذا هو 👃', shots: ['ردة فعل شخص يشم', 'الكشف عن الزجاجة', 'المكونات', 'السعر'], caption: `العطر اللي الكل يسأل عنه 😏 ${n}\n${tag(s)}` },
    { id: 'last', type: 'كم يدوم؟', platform: 'tiktok', hook: 'رشيته الصباح… وهذي النتيجة الليل 🕗', shots: ['رشة 8 صباحاً', 'لقطات اليوم', '8 مساءً: لا يزال موجوداً', 'السعر'], caption: `ثبات يستاهل كل أوقية 💪 ${n}\n${tag(s)}` },
    { id: 'daraa', type: 'العطر والدراعة', platform: 'instagram', hook: 'الدراعة بدون عطر نص هيبة 🤌', shots: ['لبس الدراعة', 'رشة العطر على الرقبة والدسية', 'الخروج بثقة'], caption: `لبستك تكمل بـ ${n} — عائلة ${f.family}\n${tag(s)}` },
    { id: 'gift', type: 'هدية', platform: 'facebook', hook: 'أحسن هدية لأبوك أو أخوك في العيد 🎁', shots: ['علبة مغلّفة', 'فتح العلبة', 'ابتسامة', 'السعر والتوصيل'], caption: `${n} هدية ما تُنسى. نغلّفها لك مجاناً 🎀\n${tag(s)}` },
    { id: 'myth', type: 'خرافة أم حقيقة', platform: 'tiktok', hook: 'رش العطر على الملابس أحسن من الجلد؟ ❌✅', shots: ['السؤال على الشاشة', 'الجواب', 'نصيحة الرش الصحيح', `${n}`], caption: `نصيحة: رشّتين على نبض الرقبة والمعصم، ولا تفرك 👌\n${tag(s)}` },
    { id: 'compare', type: 'نيش ولا مصممين؟', platform: 'instagram', hook: 'ليش عطر النيش أغلى؟ الجواب يصدمك 💎', shots: ['زجاجتان', 'الفرق في التركيز والمكونات', 'من ينصح بماذا', `${n}`], caption: `${p.sub === 'نيش' ? 'عطر نيش: إصدار محدود ومكونات نادرة' : 'عطر مصممين: كلاسيكية مضمونة يحبها الجميع'}\n${tag(s)}` },
    { id: 'scarcity', type: 'كمية محدودة', platform: 'whatsapp', hook: `${n} رجع للمخزون… والكمية قليلة ⚠️`, shots: ['الزجاجة', 'السعر', 'اطلب الآن'], caption: `رجع ${n} بـ ${pr}. احجز قطعتك قبل ما يخلص 🏃` },
    { id: 'question', type: 'سؤال للتعليقات', platform: 'facebook', hook: 'عطرك المفضل يقول عنك شي… شنهو عطرك؟ 👇', shots: ['مجموعة زجاجات', 'سؤال', `${n} في الوسط`], caption: `اكتب اسم عطرك ونقول لك شخصيتك 😄\n${tag(s)}` },
  ];
}

function shirt(p, s) {
  const n = p.name, pr = priceText(p);
  return [
    { id: 'ways', type: '3 طرق للبسه', platform: 'tiktok', hook: 'قميص واحد… 3 لبسات مختلفة 🔁', shots: ['مع جينز', 'تحت الدراعة', 'مع سروال رسمي', 'السعر'], caption: `${n}: لبسة للنهار، للعرس، وللعمل 👌 ${pr}\n${tag(s)}` },
    { id: 'under', type: 'تحت الدراعة', platform: 'instagram', hook: 'سر الدراعة الأنيقة؟ القميص اللي تحتها 🤫', shots: ['قميص وحده', 'لبس الدراعة فوقه', 'زوم على الياقة'], caption: `${n} — الياقة اللي تظهر من الدراعة تفرق كثير\n${tag(s)}` },
    { id: 'fabric', type: 'جودة القماش', platform: 'tiktok', hook: 'اختبار القماش: بعد 10 غسلات 🧺', shots: ['القميص جديد', 'الغسالة', 'بعد الغسل: نفس اللون', 'السعر'], caption: `قماش يدوم 💪 ${n}\n${tag(s)}` },
    { id: 'pov', type: 'POV', platform: 'tiktok', hook: 'POV: أول يوم في الشغل الجديد 💼', shots: ['المرآة', 'تعديل الياقة', 'الخروج بثقة'], caption: `البداية تكون صح 😎 ${n}\n${tag(s)}` },
    { id: 'colors', type: 'أي لون؟', platform: 'facebook', hook: 'أي لون يناسب بشرتك؟ 🎨', shots: ['ألوان القميص', 'نصيحة سريعة', 'اختر لونك'], caption: `${n} متوفر بعدة ألوان. علّق بلونك 👇\n${tag(s)}` },
    { id: 'brand', type: 'قصة الماركة', platform: 'instagram', hook: 'تعرف قصة هذي الماركة؟ 🏷️', shots: ['شعار الماركة', 'معلومة سريعة', 'القميص'], caption: `${n} — ماركة عالمية بسعر محلي ${pr}\n${tag(s)}` },
    { id: 'outfit', type: 'لبسة كاملة', platform: 'instagram', hook: 'لبسة الويكند بأقل من 5000 أوقية 🔥', shots: ['القميص', 'السروال', 'النعل', 'اللبسة كاملة'], caption: `كلها من ${s} 👌\n${tag(s)}` },
    { id: 'size', type: 'دليل المقاس', platform: 'facebook', hook: 'لا تشتري قميص قبل ما تعرف هذا 📏', shots: ['قياس الكتف', 'قياس الصدر', 'جدول المقاسات'], caption: `محتار في المقاس؟ راسلنا ونساعدك 🙏\n${tag(s)}` },
    { id: 'bts', type: 'خلف الكواليس', platform: 'tiktok', hook: 'وصلت شحنة جديدة… افتحها معي 📦', shots: ['فتح الكرتون', 'القمصان', 'المفضل عندي'], caption: `الجديد وصل 🔥 ${tag(s)}` },
    { id: 'review', type: 'رأي زبون', platform: 'facebook', hook: '"المقاس جا مضبوط والقماش ممتاز" 💬', shots: ['رسالة زبون', 'القميص', 'زر الطلب'], caption: `شكراً لثقتكم 🙏 ${tag(s)}` },
    { id: 'scarcity', type: 'كمية محدودة', platform: 'whatsapp', hook: `${n}: آخر المقاسات ⚠️`, shots: ['القميص', 'المقاسات المتبقية', 'السعر'], caption: `باقي مقاسات قليلة من ${n} بـ ${pr} 🏃` },
    { id: 'question', type: 'سؤال للتعليقات', platform: 'facebook', hook: 'بولو ولا قميص بأزرار؟ صوّت 👇', shots: ['قميصان', 'تصويت'], caption: `علّق 1 أو 2 👇 ${tag(s)}` },
  ];
}

function shoe(p, s) {
  const n = p.name, pr = priceText(p);
  return [
    { id: 'daraa', type: 'مع الدراعة', platform: 'tiktok', hook: 'النعل اللي يكمّل الدراعة… مو أي نعل 👞', shots: ['الدراعة', 'زوم للأسفل', `${n}`, 'اللبسة كاملة'], caption: `${n} + دراعة = هيبة 👌 ${pr}\n${tag(s)}` },
    { id: 'walk', type: 'اختبار المشي', platform: 'tiktok', hook: 'مشيت فيه يوم كامل… هذي النتيجة 🚶', shots: ['الصباح', 'السوق', 'المساء: مرتاح'], caption: `راحة طول اليوم ✅ ${n}\n${tag(s)}` },
    { id: 'leather', type: 'جودة الجلد', platform: 'instagram', hook: 'هذا الجلد الأصلي يُعرف من هنا 🔍', shots: ['زوم على الجلد', 'الخياطة', 'النعل من الأسفل'], caption: `تفاصيل تستاهل ✨ ${n}\n${tag(s)}` },
    { id: 'pov', type: 'POV', platform: 'tiktok', hook: 'POV: صاحبك سألك من وين النعل 😏', shots: ['نظرة للنعل', 'ردة فعل', 'الجواب: من ' + s], caption: `الكل يسأل 😎 ${tag(s)}` },
    { id: 'outfit', type: '3 لبسات', platform: 'instagram', hook: 'نعل واحد… 3 لبسات 🔁', shots: ['مع دراعة', 'مع جينز', 'مع سروال رسمي'], caption: `${n} يمشي مع كل شي 👌\n${tag(s)}` },
    { id: 'care', type: 'العناية', platform: 'facebook', hook: 'خلّ نعلك يعيش 5 سنين بهذي الحركة 🧽', shots: ['التنظيف', 'التلميع', 'الحفظ'], caption: `نصيحة للحفاظ على ${n} 👍\n${tag(s)}` },
    { id: 'size', type: 'دليل المقاس', platform: 'facebook', hook: 'مقاسك الأوروبي الصحيح؟ قيسه في 10 ثواني 📏', shots: ['ورقة وقلم', 'قياس القدم', 'الجدول'], caption: `محتار في المقاس؟ راسلنا 🙏 ${tag(s)}` },
    { id: 'unbox', type: 'فتح العلبة', platform: 'tiktok', hook: 'فتح علبة ' + n + ' 📦', shots: ['العلبة', 'فتحها', 'النعل', 'السعر'], caption: `${pr} فقط 🔥 ${tag(s)}` },
    { id: 'eid', type: 'العيد', platform: 'facebook', hook: 'جاهز للعيد من فوق لتحت؟ 🌙', shots: ['الدراعة', 'العطر', 'النعل', 'اللبسة'], caption: `كمّل لبسة العيد بـ ${n} 🌙\n${tag(s)}` },
    { id: 'review', type: 'رأي زبون', platform: 'facebook', hook: '"أريح نعل لبسته" 💬', shots: ['رسالة زبون', 'النعل', 'زر الطلب'], caption: `شكراً لثقتكم 🙏 ${tag(s)}` },
    { id: 'scarcity', type: 'كمية محدودة', platform: 'whatsapp', hook: `${n}: باقي مقاسات قليلة ⚠️`, shots: ['النعل', 'المقاسات', 'السعر'], caption: `آخر المقاسات من ${n} بـ ${pr} 🏃` },
    { id: 'question', type: 'سؤال للتعليقات', platform: 'facebook', hook: 'صندل ولا حذاء جلد مع الدراعة؟ 👇', shots: ['الخياران', 'تصويت'], caption: `علّق برأيك 👇 ${tag(s)}` },
  ];
}
