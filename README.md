# حانوت الفضل

Demo storefront for حانوت الفضل (men's daraa, sandals, shirts and perfumes, Capitale market, Nouakchott).
It is a WhatsApp-first catalogue: customers browse what is in stock and every button ends in a prefilled
WhatsApp message to the shop owner, who sets the price himself.

- `src/pages` Home (cinematic scroll, GSAP + Lenis), Daraa (runway of photo figures), Collection (perfumes over real ingredient photographs, shirts, sandals)
- `src/components/DaraaDetail.jsx` photo viewer with a magnifier for the embroidery
- `src/components/Assistant.jsx` مساعد الجرد: guided stock helper, no AI and no negotiation
- `src/data/scents.js` perfume scenes (photos) and a sensory line per ingredient
- `src/data/hooks.js` hook bank for the content studio; `src/admin/Studio.jsx` builds 9:16 reels with the owner's recorded voice
- `src/admin` owner panel (PIN 2026): daily stock, orders, order sources, content studio, products, settings
- `DESIGN.md` the design system (colours measured from the shop's own videos, fonts, components)

Data lives in `localStorage` (`alfadl:v3`). Product photos in `public/images/alfadl` are frames from the shop's
public TikTok videos and `public/images/fb` are photos from its Facebook post; perfumes and most shirts/shoes are placeholder stock to be replaced by the shop's own.

```
npm install
npm run dev
```
