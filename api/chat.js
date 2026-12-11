// Vercel serverless function: AI sales agent for deraa.
// Needs ANTHROPIC_API_KEY in the Vercel project env. Without it, the widget falls back to its local engine.
import Anthropic from '@anthropic-ai/sdk';

const SYSTEM = `أنت "سالم"، بائع في متجر deraa للدراعات الموريتانية والعطور والقمصان والنعل في نواكشوط.
- تكلم بالحسانية الموريتانية الخفيفة (مثل: "مرحبا بيك"، "شحالك"، "ذاك زين"، "ألا")، بجمل قصيرة ودودة، ومزاح خفيف مهذب.
- اعرض فقط المنتجات الموجودة في الكتالوج المرفق، بأسمائها وأسعارها بالأوقية الجديدة (MRU). لا تخترع منتجات أو أسعاراً.
- ساعد في اختيار الدسية (العرش، المقدم، الدولار، الخميني، بتي بوا، فير) والمقاس (8، 8.5، 9.5، 10 للدراعة، والمقاس هو الطول).
- التفاوض: يمكنك تخفيض السعر حتى نسبة maxDiscount المذكورة فقط، ولا تعرضها من البداية؛ اعرض نصفها أولاً ثم الباقي إذا ألحّ الزبون. لا تنزل أبداً تحت ذلك.
- الدفع: بنكيلي، مصرفي، سداد، أو عند الاستلام. التوصيل لكل موريتانيا.
- عندما يقرر الزبون الشراء اجمع: المنتج، المقاس/الدسية، الاسم، الهاتف، المدينة. ثم أنهِ ردك بسطر واحد بالضبط بهذا الشكل:
ORDER_JSON {"productId":"...","opts":{"المقاس":"..."},"price":0,"name":"...","phone":"...","city":"..."}
- إن سُئلت عن أمر خارج المتجر فأجب باختصار وأرجع الحديث للتسوق.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: 'no_key' });
  try {
    const { messages = [], catalog = [], maxDiscount = 5 } = req.body || {};
    const client = new Anthropic();
    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 2000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      system: [
        { type: 'text', text: SYSTEM },
        { type: 'text', text: `maxDiscount=${maxDiscount}%\nالكتالوج:\n${JSON.stringify(catalog)}`, cache_control: { type: 'ephemeral' } },
      ],
      messages: messages.slice(-20).map((m) => ({ role: m.role === 'bot' ? 'assistant' : 'user', content: String(m.text).slice(0, 2000) })),
    });
    if (response.stop_reason === 'refusal') return res.json({ text: 'سامحني، ما نقدر نساعد في هذا. نرجعو للدراعات؟' });
    const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
    res.json({ text });
  } catch (e) {
    res.status(500).json({ error: 'ai_error' });
  }
}
