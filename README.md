# BYTEBIT DIGITAL SOLUTIONS – Website

**Simple. Fast. Reliable.**

A single-page website for Bytebit's technology accessories shop and cyber services. It runs entirely in the browser: no backend, no database, no customer accounts. It uses HTML5, CSS3, vanilla JavaScript, Bootstrap 5, Bootstrap Icons, LocalStorage and SessionStorage.

---

## 1. Running the site

**Option A: open the file.** Double-click `index.html`. Everything works offline, because Bootstrap, the icons and the fonts are bundled in `/vendor`.

**Option B: local development server (recommended while editing).**

```bash
# from inside the BYTEBIT folder
python -m http.server 8000        # then open http://localhost:8000
# or
npx serve .
```

**Publishing:** upload the whole folder to any static host, such as cPanel `public_html`, Netlify, GitHub Pages or Cloudflare Pages. No build step is needed.

> The JavaScript files are plain scripts that share one `window.BB` namespace, so they load in this order: config → storage → products → services → cart → service-cart → service-requests → checkout → whatsapp → app. ES `import`/`export` modules were deliberately not used, because browsers block them when a page is opened straight from the file system. This way the site works both when you double-click it and when you serve it.

---

## Pages (single file, works like a multi-page site)

The site is still one `index.html`, but each page is its own view, addressed in the browser's address bar:

| Address | Page |
|---|---|
| `#home` | Overview: a short preview of every page, with "View all" and "Load more" buttons |
| `#cctv` | CCTV Installation page: 4 CCTV services, how it works, cameras and a Get a Quote banner (reached from the Home CCTV section, the CCTV slide and the services tabs; not in the main menu) |
| `#services` | Cyber Services: all 35 services (including CCTV installation) with category tabs and Load more |
| `#shop` | Shop: search, filters, sorting, Load more, new arrivals, recently viewed |
| `#product-<id>` | One product, e.g. `#product-tplink-tl-wr840n`, with related products |
| `#about` | About Bytebit |
| `#contact` | Contact details, opening hours and a message form that opens WhatsApp |

How it behaves:
- Each page opens at the top, with its own browser-tab title, so it feels like a separate page.
- The Back button works, and you can share a link to any page (for example a single product).
- Unknown addresses fall back to Home.
- The router is in `js/app.js` (`renderRoute`), and the pages are the `<div class="view">` blocks in `index.html`.

## 2. Project structure

```
BYTEBIT/
├── index.html                 All sections, modals and the cart drawer
├── css/style.css              Branding & layout (navy / white / electric blue-cyan)
├── js/
│   ├── config.js              ← Business details, WhatsApp number, delivery fee, social links, payment options
│   ├── storage.js             saveData / loadData / removeData / clearTemporaryData
│   ├── products.js            ← PRODUCT CATALOGUE + product rendering, search, filter, sort
│   ├── services.js            ← CYBER SERVICES CATALOGUE + service rendering
│   ├── cart.js                Shared cart (products + services), totals, cart drawer
│   ├── service-cart.js        Adds fixed-price / quote services to the cart
│   ├── service-requests.js    Service request form, validation, references, saving
│   ├── checkout.js            Guest checkout, order references, local order saving
│   ├── whatsapp.js            Message builders + click-to-chat preview
│   └── app.js                 UI helpers, navigation, search suggestions, event delegation
├── assets/
│   ├── images/                Logo, empty-cart illustration
│   ├── products/              ← Put real product photos here
│   │   └── placeholders/      Illustrated fallback images (SVG)
│   ├── banners/               Hero illustration
│   └── icons/                 Favicon
└── vendor/                    Bootstrap 5.3.3, Bootstrap Icons 1.11.3, Inter font
```

---

## 3. Everyday edits

### Change a price, stock level or product
Open `js/products.js`. Each product looks like this:

```js
{
  id: 'tplink-tl-wr840n', name: 'TP-Link TL-WR840N 300Mbps Router', brand: 'TP-Link', category: 'tenda', subcategory: 'Wi-Fi Routers',
  price: 3500, availability: 'in-stock', featured: true, dateAdded: '2026-11-05',
  image: '', fallback: PH + 'router.svg',
  description: '…',
  features: ['…', '…']
}
```

- `price`: number in KES.
- `availability`: `'in-stock'`, `'limited'` or `'out-of-stock'`. Out-of-stock items cannot be added to the cart; customers can enquire on WhatsApp instead.
- `featured: true` shows the product in **Featured Products**.
- `dateAdded` drives **New Arrivals**, the "New" badge (within 10 days of the newest product; change this in `config.js`) and **Newest** sorting.
- `category` must be one of `oraimo`, `tenda`, `security`, `computer` or `other`.
- To add a product, copy a block and give it a unique `id`.

> The descriptions and features are deliberately general. Check them against the official listing for each exact model before you go live.

### Photos: where they come from and how to change them
The site now loads real photos straight from the web:

| What | Source |
|---|---|
| Oraimo products (SpaceBuds Lite, SpaceBuds Z, SpaceBuds 2, SpaceBuds Neo, Necklace, Headphones, SpaceBox speaker, PowerGaN 252 charger, Watch 6N) | Official images from oraimo Kenya (ke.oraimo.com Daily Deals page, `cdn-img.oraimo.com`) |
| Tenda products (N300, F3, Wi-Fi Extender) | Official images from Tenda's website (`static.tenda.com.cn`) |
| Calus cameras, charger, mouse, keyboard, HDMI cable | Unsplash photos (free licence). **The Calus photos are stock stand-ins, not the actual Calus models.** Replace them with your own shop photos. |
| Category cards, cyber service banners, About section | Unsplash photos (free licence) |
| Foam Cleaner | Illustration. No suitable photo was found. |

Notes:
- **The Necklace and Headphones images show specific models** (Necklace Lite OEB-311 and BoomPop Lite OHP-317). Check that they match what you stock.
- **Before launch, host the images yourself.** Linking to brand websites can break if they move or block images. Save each photo into `assets/products/` and change `image:` to the local path, such as `'assets/products/networking/tplink-tl-wr840n.jpg'`. Unsplash allows and recommends linking to its CDN, so those links can stay.
- **Fallbacks:** if any photo can't load, its illustration appears automatically, so the page never shows a broken image. (The claude.ai preview blocks outside images, so you'll only see illustrations there. Open `index.html` in a browser with internet to see the photos.)
- **Photo vs cut-out:** `imageFit: 'cover'` fills the card edge to edge (best for photos). `imageFit: 'contain'` shows the whole item on a soft background (best for cut-out product shots).
- **Unsplash photos:** use `U.unsplash('photo-…')` with the ID from the photo's address on unsplash.com.

### CCTV & security installation
The Home page has its own CCTV section that links to the CCTV page. Every "Get a Quote" button opens the request form with CCTV Camera Installation already selected.

A "CCTV & Security Installation" category has 4 services:
- CCTV Camera Installation
- Smart Camera Setup & Phone Viewing
- Security Site Survey & Quotation
- CCTV Maintenance & Repair

All 4 are quote-based. Customers enter the number of cameras when they request one. CCTV Camera Installation also shows on the Home page and in the security slide of the carousel. Every camera product page has a "Book CCTV installation" link.

### Load more
Products show **6 at a time** and cyber services **9 at a time**, with a "Load more" button and a progress bar. Change these numbers in `js/config.js` → `pageSize`.

### Set cyber service prices
Open `js/services.js`. Every service starts at `price: null`, so it shows **"Request a Quote"**. No prices were invented.

```js
{ id: 'print-bw', …, price: 10, unit: 'per page', quantityLabel: 'Number of pages', … }
```

- `price: null` shows "Request a Quote". In the cart it appears as "Price to be confirmed" and is **not** added to the total.
- `price: 10` makes it a fixed-price service. Its cost is added to the cart total (price × quantity).
- `quantityLabel` adds a pages/copies field to the request form. Use `null` when it doesn't apply.
- `popular: true` shows the service under **Popular Cyber Services**.
- To add a service, copy a block with a unique `id` and an existing `category`.

### Business details, delivery fee and social links
Edit `js/config.js`:
- `business`: name, phone, WhatsApp (`whatsappIntl: '254108316930'` is used in links), location and hours.
- `deliveryFee: null` means delivery is "To be confirmed". Set a number, such as `200`, to charge a flat fee.
- `social`: paste full URLs. Empty links show a "coming soon" message instead of a dead link.
- `paymentMethods`: the payment options shown at checkout. These are demonstrations only.

---

### Oraimo products added from ke.oraimo.com
Five oraimo products were added from the oraimo Kenya Daily Deals page: SpaceBuds 2 (OTW-631), SpaceBuds Neo (OTW-323), SpaceBox speaker (OBS-382), PowerGaN 252 charger kit (OCW-5253UCC) and Watch 6N (OSW-8000N). **Their prices are oraimo's own listed prices on 9 Dec 2026**, and they are marked as in stock. Set your own prices and stock in `js/products.js` before launch.

## 4. How ordering works

1. Customers browse, search, filter and add products or services to **one shared cart**. Physical products and cyber services are grouped separately.
2. **Guest checkout** asks for name, phone, optional email, delivery or collection, a payment option and instructions. There are no accounts or logins.
3. When they confirm, the order gets a unique reference (for example `BB-ORD-261209-X4TM7`). It is saved in this browser with the status **Pending confirmation**, and the cart is cleared.
4. The customer taps **Send Order on WhatsApp**, checks and edits the message, then opens WhatsApp. **Nothing is sent automatically**: WhatsApp still needs them to press Send.
5. Bytebit confirms availability, quotes, the delivery fee and payment details in the chat.

Cyber service requests work the same way. They get a `BB-SR-…` reference, are saved locally and are sent on WhatsApp. Customers can list the documents they plan to share. Files are **never uploaded**; they attach them in WhatsApp or bring them to the shop. The forms never ask for passwords, PINs or OTPs, and they reject text that looks like one.

Customers can view, resend or delete their saved orders and requests under **My Orders** (in the menu and the footer).

---

## 5. Browser storage: important limitations

| Stored in | What | Lifetime |
|---|---|---|
| LocalStorage | Cart, orders, service requests, recently viewed, sort preference, contact details (**only if the customer ticks "Remember my details"**) | Until the browser data is cleared |
| SessionStorage | Shop filters, unfinished checkout and request forms | Until the tab is closed |

- **Bytebit cannot see orders or requests saved on a customer's device.** The WhatsApp message is what reaches you. Without a backend, there is no central order list.
- Data stays on one browser and one device. It is lost if the customer clears their browser data or uses another phone.
- If storage is blocked (some private-browsing modes), the site keeps working for that visit and shows a notice.
- Corrupted or tampered data is detected and discarded safely.
- No payments are processed. The M-Pesa, bank and cash options are only preferences sent with the order.

---

## 6. Ready for a future backend

Business logic, storage and rendering are kept separate:

- `storage.js` is the only file that touches browser storage. Swap `saveData`/`loadData` for API calls, or replace `Checkout.saveOrder`/`getOrders` and `ServiceRequests.saveServiceRequest`/`getRequests` with `fetch()` calls to PHP/MySQL or another API.
- Order and request objects are already plain JSON with customer, items, pricing status and totals, ready to `POST` to an endpoint.
- `PRODUCTS` and `SERVICES` can be loaded from an API to drive an admin dashboard, inventory and pricing without changing the UI code.
- `paymentMethods` and the checkout flow have a clear place for M-Pesa Daraja (STK Push) or card payments after the order is saved.

---

## 7. Testing

The project was tested with an automated headless-browser suite (110 checks covering every page, routing, the Back button, Load more, the cart, checkout, WhatsApp messages, the contact form and photo fallbacks) covering:
- the shop: rendering, images, details modal, search, filters, sorting, add to cart and quantities;
- cyber services: categories, quote and fixed-price handling, request validation, references and saving;
- the cart: mixed products and services, totals and persistence across refreshes;
- checkout: validation, order creation, unique references and clearing the cart;
- WhatsApp: message contents, URL encoding and the preview before opening;
- recovery from malformed storage;
- desktop, tablet and mobile layouts;
- opening `index.html` directly from the file system.

Before launch, check these by hand:
- Tap a WhatsApp button on a real phone to confirm it opens the chat with +254 108 316930.
- Replace the placeholder illustrations with real product photos.
- Set your cyber service prices and social links.


## oraimo product photos (Dec 2026)
The 23 oraimo product photos are local files in `assets/products/oraimo/` (cropped from ke.oraimo.com),
so they show everywhere, including the preview. Prices are oraimo Kenya's normal prices; the
temporary offer prices and discounts are not shown. Edit `price` in `js/products.js` to change any of them.

## Search engines & AI search (SEO)
What is already in place:
- Page title, description, social-sharing tags and a share image (`assets/images/og-image.jpg`).
- Structured data (JSON-LD) in `index.html`: local business (address, hours, phones, brands, products and services), FAQ and website. Each blog page has article, FAQ and breadcrumb data.
- A visible FAQ and "Guides & tips" on the About page; four crawlable guide pages in `/blog/`.
- `robots.txt` (allows all crawlers, including AI search), `sitemap.xml`, `llms.txt` (plain-text summary for AI assistants) and `site.webmanifest`.

Before launch:
1. Replace `YOUR-DOMAIN` in `robots.txt` and `sitemap.xml` with your real web address.
2. Submit the sitemap in Google Search Console and Bing Webmaster Tools.
3. Create or claim your **Google Business Profile** with exactly the same name, address, phone and hours as on the site – this matters most for "near me" searches.
4. Add your Facebook/Instagram/TikTok links to the `sameAs` list in the business JSON-LD once the pages exist.
5. Keep publishing a short guide every few weeks (copy one of the files in `/blog/`).
