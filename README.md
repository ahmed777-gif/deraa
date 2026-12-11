# deraa — متجر الدراعة الموريتانية (نسخة تجريبية)

Vite + React · GSAP/ScrollTrigger · Lenis · Three.js

- `npm install && npm run dev` للتشغيل محلياً، و`npm run build` للبناء.
- `/admin` لوحة التحكم (الرمز التجريبي 2026): الطلبات، مصادر الطلبات، استوديو المحتوى، المنتجات، الإعدادات.
- البائع الذكي "سالم": `api/chat.js` (دالة Vercel). يحتاج `ANTHROPIC_API_KEY` في إعدادات Vercel، وبدونه يعمل بردود مبرمجة.
- البيانات حالياً في المتصفح (localStorage) للعرض فقط؛ المرحلة التالية: قاعدة بيانات (Supabase) ورفع الصور.
- صور الكتالوج تُعرض من متجر Classy Men RIM مؤقتاً.
