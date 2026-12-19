# حانوت الفضل

Demo storefront for حانوت الفضل (men's daraa, sandals, shirts and perfumes, Capitale market, Nouakchott).
It is a WhatsApp-first catalogue: customers browse what is in stock and every button ends in a prefilled
WhatsApp message to the shop owner, who sets the price himself.

- `src/pages` Home, Daraa (grid + 3D sheet), Collection (perfumes with ingredient backgrounds, shirts, sandals)
- `src/components/Daraa3D.jsx` Three.js draped-cloth daraa, coloured from the product's fabric and thread
- `src/components/Assistant.jsx` مساعد الجرد: guided stock helper, no AI and no negotiation
- `src/data/notes.jsx` perfume ingredient library (shape, colour, plain-words explanation)
- `src/admin` owner panel (PIN 2026): daily stock, orders, order sources, content studio, products, settings
- `DESIGN.md` the design system (colours measured from the shop's own videos, fonts, components)

Data lives in `localStorage` (`alfadl:v1`). Product photos in `public/images/alfadl` are frames from the shop's
public TikTok videos; perfumes and most shirts/shoes are placeholder stock to be replaced by the shop's own.

```
npm install
npm run dev
```
