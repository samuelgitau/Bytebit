/**
 * BYTEBIT – Product catalogue & product rendering
 * -----------------------------------------------
 * EDIT PRODUCTS HERE. Prices are in KES. To add a product, copy an
 * existing object, give it a unique `id`, and fill in the fields.
 *
 * Images:
 *   `image`    – path to the genuine product photo, e.g.
 *                'assets/products/oraimo-spacebuds-lite.webp'.
 *                Download authorised images from the manufacturer
 *                (oraimo.com, tendacn.com, etc.) or use your own photos,
 *                save them in assets/products/ and set the path here.
 *                Leave '' to show the illustrated placeholder.
 *   `fallback` – illustrated placeholder shown when no photo is set or
 *                the photo fails to load.
 *
 * Availability: 'in-stock' | 'limited' | 'out-of-stock'
 * Descriptions and features are deliberately general – confirm details
 * against the official product listing before publishing.
 */
(function (BB) {
  'use strict';

  const U = BB.Utils;
  const PH = 'assets/products/placeholders/';

  const CATEGORIES = [
    { id: 'oraimo', photo: 'assets/products/oraimo/spacebuds-2.jpg', name: 'Oraimo Accessories', icon: 'bi-earbuds', blurb: 'Earbuds, headphones, speakers, power & charging', art: PH + 'earbuds.svg' },
    { id: 'tenda', photo: 'assets/products/networking/tplink-tl-wr840n.jpg', name: 'Networking', icon: 'bi-router', blurb: 'Tenda & TP-Link routers and Wi-Fi extenders', art: PH + 'router.svg' },
    { id: 'security', photo: 'assets/products/security/ezviz-4mp-ptz.jpg', name: 'CCTV & Security', icon: 'bi-camera-video', blurb: 'CCTV, smart cameras & memory cards', art: PH + 'camera.svg' },
    { id: 'computer', photo: 'assets/products/computer/laptop-charger.jpg', name: 'Computer Accessories', icon: 'bi-laptop', blurb: 'Chargers, keyboards, mice, stands & cables', art: PH + 'keyboard.svg' },
    { id: 'other', photo: 'assets/products/other/handboss-foam-cleaner.jpg', name: 'Other Tech Accessories', icon: 'bi-stars', blurb: 'Cleaning products & everyday tech extras', art: PH + 'cleaner.svg' }
  ];

  const PRODUCTS = [
    /* ---- oraimo products. Photos cropped from ke.oraimo.com screenshots
       (assets/products/oraimo). Prices are oraimo Kenya's normal (non-offer)
       prices, 10 Dec 2026 – change them to Bytebit's own prices if different. */
    {
      id: 'oraimo-necklace', name: 'Necklace Lite Wireless Neckband', brand: 'Oraimo', category: 'oraimo', subcategory: 'Neckband Earphones',
      price: 3000, availability: 'in-stock', featured: false, dateAdded: '2026-12-01',
      image: 'assets/products/oraimo/necklace-lite.jpg', imageFit: 'cover',
      fallback: PH + 'neckband.svg',
      description: 'oraimo Necklace Lite wireless neckband headphones with call vibration alert and up to 30 hours of playtime.',
      features: ['Wireless neckband design', 'Vibrates for incoming calls', 'Up to 30 hours playtime (lights on)', 'Magnetic earbuds', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-spacebuds-neo', name: 'SpaceBuds Neo', brand: 'Oraimo', category: 'oraimo', subcategory: 'Wireless Earbuds',
      price: 2500, availability: 'in-stock', featured: false, dateAdded: '2026-12-02',
      image: 'assets/products/oraimo/spacebuds-neo.jpg', imageFit: 'cover',
      fallback: PH + 'earbuds.svg',
      description: 'oraimo SpaceBuds Neo spatial audio earbuds with noise reduction for clearer calls.',
      features: ['Spatial audio', 'Noise reduction in calls', 'Compact charging case', 'Touch controls', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-headphones', name: 'BoomPop N Wireless Headphones', brand: 'Oraimo', category: 'oraimo', subcategory: 'Headphones',
      price: 5000, availability: 'in-stock', featured: true, dateAdded: '2026-12-03',
      image: 'assets/products/oraimo/boompop-n.jpg', imageFit: 'cover',
      fallback: PH + 'headphones.svg',
      description: 'oraimo BoomPop N over-ear wireless headphones with hybrid noise cancellation.',
      features: ['Hybrid noise cancellation', 'Over-ear cushioned design', 'Built-in microphone', 'Long battery life', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-spacebox', name: 'SpaceBox 8W FM Wireless Speaker', brand: 'Oraimo', category: 'oraimo', subcategory: 'Bluetooth Speakers',
      price: 4000, availability: 'in-stock', featured: true, dateAdded: '2026-12-04',
      image: 'assets/products/oraimo/spacebox-8w.jpg', imageFit: 'cover',
      fallback: PH + 'speaker.svg',
      description: 'oraimo SpaceBox 8W wireless speaker with FM radio, RGB light ring and powerful, punchy bass.',
      features: ['8W speaker with punchy bass', 'Built-in FM radio', 'RGB light ring', 'Bluetooth connection', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-spacebuds-lite', name: 'SpaceBuds Lite', brand: 'Oraimo', category: 'oraimo', subcategory: 'Wireless Earbuds',
      price: 2500, availability: 'in-stock', featured: true, dateAdded: '2026-12-05',
      image: 'assets/products/oraimo/spacebuds-lite.jpg', imageFit: 'cover',
      fallback: PH + 'earbuds.svg',
      description: 'oraimo SpaceBuds Lite true wireless earbuds with Sound360 spatial audio.',
      features: ['Sound360 spatial audio', 'True wireless earbuds', 'Pocket-size charging case', 'Built-in microphone for calls', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-spacebuds-n', name: 'SpaceBuds N ANC Earbuds', brand: 'Oraimo', category: 'oraimo', subcategory: 'Wireless Earbuds',
      price: 4000, availability: 'in-stock', featured: false, dateAdded: '2026-12-06',
      image: 'assets/products/oraimo/spacebuds-n.jpg', imageFit: 'cover',
      fallback: PH + 'earbuds.svg',
      description: 'oraimo SpaceBuds N wireless earbuds with active noise cancellation and up to 38 hours of playtime.',
      features: ['Active noise cancellation (ANC)', 'Up to 38 hours playtime', 'Charging case included', 'Hands-free calling', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-boompop-lite', name: 'BoomPop Lite ENC Headphones', brand: 'Oraimo', category: 'oraimo', subcategory: 'Headphones',
      price: 5000, availability: 'in-stock', featured: false, dateAdded: '2026-12-07',
      image: 'assets/products/oraimo/boompop-lite.jpg', imageFit: 'cover',
      fallback: PH + 'headphones.svg',
      description: 'oraimo BoomPop Lite wireless headphones with ENC call noise reduction and up to 60 hours of playtime.',
      features: ['Up to 60 hours playtime', 'ENC call noise reduction', 'Soft over-ear cushions', 'Foldable design', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-spacebuds-2', name: 'SpaceBuds 2 AI Smart Earbuds', brand: 'Oraimo', category: 'oraimo', subcategory: 'Wireless Earbuds',
      price: 5800, availability: 'in-stock', featured: true, dateAdded: '2026-12-08',
      image: 'assets/products/oraimo/spacebuds-2.jpg', imageFit: 'cover',
      fallback: PH + 'earbuds.svg',
      description: 'oraimo SpaceBuds 2 AI smart true wireless earbuds with AI translation, voice prompts and up to 45 hours of playtime.',
      features: ['AI translation & voice prompts', 'Up to 45 hours playtime', 'Charging case included', 'Built-in microphone for calls', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-opensnap-air', name: 'OpenSnap Air Open-Ear Earbuds', brand: 'Oraimo', category: 'oraimo', subcategory: 'Wireless Earbuds',
      price: 4200, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/opensnap-air.jpg', imageFit: 'cover',
      fallback: PH + 'earbuds.svg',
      description: 'oraimo OpenSnap Air open-ear true wireless earbuds with smart adaptive volume – hear your music and your surroundings.',
      features: ['Open-ear clip design', 'Smart adaptive volume', 'Charging case included', 'Comfortable all-day wear', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-watch-6n', name: 'Watch 6N Smart Watch', brand: 'Oraimo', category: 'oraimo', subcategory: 'Smart Watches',
      price: 2600, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/watch-6n.jpg', imageFit: 'cover',
      fallback: PH + 'watch.svg',
      description: 'oraimo Watch 6N smart watch with a 1.83-inch full-touch colour screen and AI-generated watch faces.',
      features: ['1.83-inch full-touch colour screen', 'AI-generated watch faces', 'Fitness and health tracking', 'Rechargeable battery', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-watch-lumos-n', name: 'Watch Lumos N Smart Watch', brand: 'Oraimo', category: 'oraimo', subcategory: 'Smart Watches',
      price: 2900, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/watch-lumos-n.jpg', imageFit: 'cover',
      fallback: PH + 'watch.svg',
      description: 'oraimo Watch Lumos N smart watch with a 2.01-inch HD display and IP68 water resistance.',
      features: ['2.01-inch HD display', 'IP68 water resistance', 'AI-generated watch faces', 'Fitness tracking', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-watch-muse', name: 'Watch Muse AMOLED Smart Watch', brand: 'Oraimo', category: 'oraimo', subcategory: 'Smart Watches',
      price: 7000, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/watch-muse.jpg', imageFit: 'cover',
      fallback: PH + 'watch.svg',
      description: 'oraimo Watch Muse smart watch with a 1.32-inch AMOLED screen and an elegant metal mesh strap.',
      features: ['1.32-inch AMOLED screen', 'Metal mesh strap', 'AI-generated watch faces', 'Fitness tracking', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-watch-6r', name: 'Watch 6R Smart Watch', brand: 'Oraimo', category: 'oraimo', subcategory: 'Smart Watches',
      price: 3500, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/watch-6r.jpg', imageFit: 'cover',
      fallback: PH + 'watch.svg',
      description: 'oraimo Watch 6R smart watch with a 1.39-inch anti-scratch screen and IP68 water resistance.',
      features: ['1.39-inch anti-scratch round screen', 'IP68 water resistance', 'AI-generated watch faces', 'Sport strap', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-watch-6-lite', name: 'Watch 6 Lite Smart Watch', brand: 'Oraimo', category: 'oraimo', subcategory: 'Smart Watches',
      price: 3000, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/watch-6-lite.jpg', imageFit: 'cover',
      fallback: PH + 'watch.svg',
      description: 'oraimo Watch 6 Lite smart watch with a 2.01-inch HD full-touch screen.',
      features: ['2.01-inch HD full-touch screen', 'Fitness and health tracking', 'Soft silicone strap', 'Rechargeable battery', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-watch-cable', name: '2 Pin Smart Watch Charging Cable', brand: 'Oraimo', category: 'oraimo', subcategory: 'Cables',
      price: 800, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/watch-cable-2pin.jpg', imageFit: 'cover',
      fallback: PH + 'charger.svg',
      description: 'oraimo 2-pin magnetic charging cable for smart watches.',
      features: ['Magnetic 2-pin connector', 'USB-A plug', 'Fits oraimo 2-pin smart watches', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-magcable-60w', name: 'MagCable 60W Type-C to Type-C Cable (1M)', brand: 'Oraimo', category: 'oraimo', subcategory: 'Cables',
      price: 1000, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/magcable-60w.jpg', imageFit: 'cover',
      fallback: PH + 'charger.svg',
      description: 'oraimo MagCable 1-metre 60W Type-C to Type-C braided data cable that coils neatly with magnetic self-aligning.',
      features: ['60W fast charging', 'Type-C to Type-C, 1 metre', 'Magnetic self-aligning coils', 'Braided cable', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-robustline', name: 'RobustLine Fast-Charging Data Cable', brand: 'Oraimo', category: 'oraimo', subcategory: 'Cables',
      price: 400, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/robustline-cable.jpg', imageFit: 'cover',
      fallback: PH + 'charger.svg',
      description: 'oraimo RobustLine durable fast-charging Type-C data cable with 480Mbps transfer.',
      features: ['Fast charging', '480Mbps data transfer', 'Durable flat cable', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-powernova-q21', name: 'PowerNova Q21 20000mAh Power Bank', brand: 'Oraimo', category: 'oraimo', subcategory: 'Power Banks',
      price: 3400, availability: 'in-stock', featured: true, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/powernova-q21.jpg', imageFit: 'cover',
      fallback: PH + 'charger.svg',
      description: 'oraimo PowerNova Q21 20000mAh 22.5W power bank with digital display, QC3.0 and PD3.0 fast charging.',
      features: ['20000mAh capacity', '22.5W fast charging', 'QC3.0 & PD3.0 compatible', 'Digital battery display', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-toast-byte', name: 'Toast 22.5 Byte 10000mAh Power Bank', brand: 'Oraimo', category: 'oraimo', subcategory: 'Power Banks',
      price: 2500, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/toast-byte-10000.jpg', imageFit: 'cover',
      fallback: PH + 'charger.svg',
      description: 'oraimo Toast 22.5 Byte 10000mAh 22.5W power bank – slim, with a digital display and PD & QC 3.0 support.',
      features: ['10000mAh capacity', '22.5W fast charging', 'PD & QC 3.0 compatible', 'Digital battery display', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-powerflow-b11', name: 'PowerFlow B11 10000mAh Power Bank', brand: 'Oraimo', category: 'oraimo', subcategory: 'Power Banks',
      price: 1800, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/powerflow-b11.jpg', imageFit: 'cover',
      fallback: PH + 'charger.svg',
      description: 'oraimo PowerFlow B11 10000mAh slim power bank – up to 46 hours of extra phone use.',
      features: ['10000mAh capacity', 'Up to 46 hours extra phone use', 'Slim pocket design', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-powerjet-130', name: 'PowerJet 130 27600mAh 130W Power Bank', brand: 'Oraimo', category: 'oraimo', subcategory: 'Power Banks',
      price: 12000, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/powerjet-130.jpg', imageFit: 'cover',
      fallback: PH + 'charger.svg',
      description: 'oraimo PowerJet 130 27600mAh power bank with 130W Type-C fast charging – powerful enough for laptops.',
      features: ['27600mAh capacity', '130W Type-C fast charging', 'Charges laptops and phones', 'Digital power display', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-powercube-12', name: 'PowerCube 12 Sleek 12W Charger Kit', brand: 'Oraimo', category: 'oraimo', subcategory: 'Chargers',
      price: 600, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/powercube-12.jpg', imageFit: 'cover',
      fallback: PH + 'charger.svg',
      description: 'oraimo PowerCube 12 sleek 12W wall charger kit with dual USB ports and cable.',
      features: ['12W smart fast charging', 'Dual USB ports', 'Cable included', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-powergan-451', name: 'PowerGaN 451 45W Fast Wall Charger', brand: 'Oraimo', category: 'oraimo', subcategory: 'Chargers',
      price: 2100, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/oraimo/powergan-451.jpg', imageFit: 'cover',
      fallback: PH + 'charger.svg',
      description: 'oraimo PowerGaN 451 45W GaN fast wall charger with Type-C cable and 9 layers of safety protection.',
      features: ['45W GaN fast charging', 'Type-C to Type-C cable included', '9 layers of safety', 'Compact design', 'Genuine oraimo product']
    },
    {
      id: 'oraimo-spacebuds-z', name: 'SpaceBuds Z', brand: 'Oraimo', category: 'oraimo', subcategory: 'Wireless Earbuds',
      price: 3000, availability: 'in-stock', featured: false, dateAdded: '2026-12-02',
      image: 'https://cdn-img.oraimo.com/fit-in/600x600/GH/product/2024/11/01/spacebuds-z-otw-625-en-black.png', imageFit: 'contain', // Official oraimo product image
      fallback: PH + 'earbuds.svg',
      description: 'Oraimo SpaceBuds Z wireless earbuds – a step up for clear sound, comfortable fit and all-day everyday use.',
      features: ['True wireless Bluetooth earbuds', 'Comfortable in-ear fit', 'Charging case included', 'Hands-free calling', 'Genuine Oraimo product']
    },
    {
      id: 'tplink-tl-wr840n', name: 'TP-Link TL-WR840N 300Mbps Router', brand: 'TP-Link', category: 'tenda', subcategory: 'Wi-Fi Routers',
      price: 3500, availability: 'in-stock', featured: true, dateAdded: '2026-11-05',
      image: 'assets/products/networking/tplink-tl-wr840n.jpg', imageFit: 'cover',
      fallback: PH + 'router.svg',
      description: 'TP-Link TL-WR840N 300Mbps wireless N router with two 5dBi antennas – stable Wi-Fi for homes and small offices.',
      features: ['300Mbps wireless speed (N300)', 'Two 5dBi antennas', 'Router, access point and range extender modes', 'Easy setup', 'Genuine TP-Link product']
    },
    {
      id: 'tenda-f3', name: 'Tenda F3 N300 Router', brand: 'Tenda', category: 'tenda', subcategory: 'Wi-Fi Routers',
      price: 2000, availability: 'in-stock', featured: false, dateAdded: '2026-09-20',
      image: 'assets/products/networking/tenda-f3.jpg', imageFit: 'cover',
      fallback: PH + 'router.svg',
      description: 'Affordable Tenda F3 Wi-Fi router – a simple, reliable way to share your internet connection.',
      features: ['Budget-friendly Wi-Fi router', 'Multiple external antennas', 'Quick setup', 'Suitable for homes and small spaces', 'Genuine Tenda product']
    },
    {
      id: 'tenda-extender', name: 'Tenda A9 N300 Wi-Fi Extender', brand: 'Tenda', category: 'tenda', subcategory: 'Wi-Fi Extenders',
      price: 3500, availability: 'limited', featured: false, dateAdded: '2026-12-05',
      image: 'assets/products/networking/tenda-a9-extender.jpg', imageFit: 'cover',
      fallback: PH + 'extender.svg',
      description: 'Plug-in Tenda Wi-Fi extender to boost your signal into rooms where Wi-Fi is weak.',
      features: ['Extends existing Wi-Fi coverage', 'Plugs straight into a wall socket', 'Signal indicator', 'Works with most routers', 'Genuine Tenda product']
    },
    {
      id: 'calus-single-lens', name: 'Calus Single Lens Bulb Camera', brand: 'Calus', category: 'security', subcategory: 'Smart Security Cameras',
      price: 2000, availability: 'in-stock', featured: true, dateAdded: '2026-10-28',
      image: 'assets/products/security/bulb-camera-single.jpg', imageFit: 'cover',
      fallback: PH + 'camera.svg',
      description: 'Calus single-lens smart Wi-Fi bulb camera – screws into a standard E27 bulb holder so you can watch your home, shop or office from your phone.',
      features: ['Fits a standard E27 bulb holder', 'Single-lens Wi-Fi camera', 'Live view from your smartphone', 'Supports memory card recording', 'Indoor monitoring', 'Easy installation']
    },
    {
      id: 'calus-dual-lens', name: 'Calus Dual Lens Bulb Camera', brand: 'Calus', category: 'security', subcategory: 'Smart Security Cameras',
      price: 2500, availability: 'in-stock', featured: true, dateAdded: '2026-11-18',
      image: 'assets/products/security/bulb-camera-dual.jpg', imageFit: 'cover',
      fallback: PH + 'dual-camera.svg',
      description: 'Calus dual-lens smart Wi-Fi bulb camera that covers two views at once – fits a standard E27 bulb holder.',
      features: ['Dual-lens design for two views', 'Live view from your smartphone', 'Supports memory card recording', 'Great for shops and entrances', 'Easy installation']
    },
    {
      id: 'ezviz-4mp-ptz', name: 'EZVIZ 4MP Indoor PTZ Camera (2K)', brand: 'EZVIZ', category: 'security', subcategory: 'Smart Security Cameras',
      price: 5500, availability: 'in-stock', featured: true, dateAdded: '2026-12-10',
      image: 'assets/products/security/ezviz-4mp-ptz.jpg', imageFit: 'cover',
      fallback: PH + 'camera.svg',
      description: 'EZVIZ 4MP smart indoor pan & tilt camera with sharp 2K video, 360° coverage, night vision and two-way talk.',
      features: ['4MP (2K) video', 'Pan & tilt with 360° coverage', 'Infrared night vision up to 10 m', 'Two-way audio', 'Human motion detection & privacy mode', 'MicroSD (up to 256GB) or EZVIZ Cloud storage']
    },
    {
      id: 'oale-ihome-01', name: 'OALE iHome 01 360° Camera', brand: 'OALE', category: 'security', subcategory: 'Smart Security Cameras',
      price: 3500, availability: 'in-stock', featured: true, dateAdded: '2026-12-10',
      image: 'assets/products/security/oale-ihome-01.jpg', imageFit: 'cover',
      fallback: PH + 'camera.svg',
      description: 'OALE iHome 01 smart indoor camera with 360° pan and tilt – watch every corner of the room live from your phone.',
      features: ['360° pan & tilt view', 'Live view from your smartphone', 'Night vision', 'Two-way talk', 'Memory card recording']
    },
    {
      id: 'laptop-charger', name: 'Laptop Charger', brand: 'Generic', category: 'computer', subcategory: 'Laptop Chargers',
      price: 1500, availability: 'in-stock', featured: false, dateAdded: '2026-09-12',
      image: 'assets/products/computer/laptop-charger.jpg', imageFit: 'cover',
      fallback: PH + 'charger.svg',
      description: 'Replacement laptop charger. Tell us your laptop model and we will match the right connector.',
      features: ['Replacement laptop power adapter', 'Matched to your laptop model', 'Bring or share your model number', 'Tested before collection']
    },
    {
      id: 'rechargeable-mouse', name: 'Rechargeable Mouse', brand: 'Generic', category: 'computer', subcategory: 'Wireless Mice',
      price: 800, availability: 'in-stock', featured: true, dateAdded: '2026-11-24',
      image: 'assets/products/computer/wireless-mouse.jpg', imageFit: 'cover',
      fallback: PH + 'mouse.svg',
      description: 'Rechargeable wireless mouse – no more buying batteries. Smooth, quiet and travel-friendly.',
      features: ['Wireless connection', 'Rechargeable – no batteries needed', 'Comfortable everyday grip', 'Works with laptops and desktops']
    },
    {
      id: 'mini-laptop-keyboard', name: 'Mini Wireless Keyboard & Mouse Set', brand: 'Generic', category: 'computer', subcategory: 'Keyboards & Mice',
      price: 1500, availability: 'in-stock', featured: false, dateAdded: '2026-11-01',
      image: 'assets/products/computer/mini-keyboard-white.jpg', imageFit: 'cover',
      fallback: PH + 'keyboard.svg',
      description: 'Compact keyboard that saves desk space – ideal for laptops, home offices and small workstations.',
      features: ['Compact space-saving layout', 'Comfortable keys for typing', 'Works with laptops and desktops', 'Lightweight and portable']
    },
    {
      id: 'hdmi-cable-1-5m', name: 'HDMI Cable 1.5M', brand: 'Generic', category: 'computer', subcategory: 'HDMI Cables',
      price: 350, availability: 'in-stock', featured: false, dateAdded: '2026-08-30',
      image: 'assets/products/computer/hdmi-cable.jpg', imageFit: 'cover',
      fallback: PH + 'hdmi.svg',
      description: '1.5 metre HDMI cable for connecting laptops, decoders and consoles to TVs, monitors and projectors.',
      features: ['1.5 m length', 'Standard HDMI connectors on both ends', 'For TVs, monitors and projectors', 'Durable cable']
    },
    /* ---- Mouse pad: one product in three sizes. Each size is its own entry
       (own price, photo and cart line); the shop lists the group once and the
       product page shows Small / Medium / Large buttons. ---- */
    {
      id: 'mouse-pad-small', name: 'Mouse Pad – Small', group: 'mouse-pad', groupTitle: 'Mouse Pad', size: 'Small', sizeNote: 'about 25 × 21 cm',
      brand: 'Generic', category: 'computer', subcategory: 'Mouse Pads',
      price: 300, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/computer/mouse-pad-small.jpg', imageFit: 'cover', fallback: PH + 'mouse.svg',
      description: 'Small cloth mouse pad with a smooth surface and non-slip rubber base – fits any desk or laptop bag.',
      features: ['Small: about 25 × 21 cm', 'Smooth cloth surface for accurate tracking', 'Non-slip rubber base', 'Stitched edges']
    },
    {
      id: 'mouse-pad-medium', name: 'Mouse Pad – Medium', group: 'mouse-pad', groupTitle: 'Mouse Pad', size: 'Medium', sizeNote: 'about 35 × 30 cm',
      brand: 'Generic', category: 'computer', subcategory: 'Mouse Pads',
      price: 800, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/computer/mouse-pad-medium.jpg', imageFit: 'cover', fallback: PH + 'mouse.svg',
      description: 'Medium mouse pad with extra room for wide mouse movements – great for office work and gaming.',
      features: ['Medium: about 35 × 30 cm', 'Low-friction surface', 'Non-slip base', 'Thin, desk-friendly profile']
    },
    {
      id: 'mouse-pad-large', name: 'Mouse Pad – Large (Desk Mat)', group: 'mouse-pad', groupTitle: 'Mouse Pad', size: 'Large', sizeNote: 'desk mat, about 80 × 30 cm',
      brand: 'Generic', category: 'computer', subcategory: 'Mouse Pads',
      price: 1500, availability: 'in-stock', featured: false, dateAdded: '2026-12-10',
      image: 'assets/products/computer/mouse-pad-large.jpg', imageFit: 'cover', fallback: PH + 'mouse.svg',
      description: 'Large extended desk mat that fits your keyboard and mouse together – protects the desk and looks neat.',
      features: ['Large desk mat: about 80 × 30 cm', 'Fits keyboard and mouse', 'Stitched anti-fray edges', 'Non-slip rubber base']
    },
    {
      id: 'foam-cleaner', name: 'Handboss Foam Cleaner', brand: 'Handboss', category: 'other', subcategory: 'Cleaning Products',
      price: 350, availability: 'in-stock', featured: false, dateAdded: '2026-10-20',
      image: 'assets/products/other/handboss-foam-cleaner.jpg', imageFit: 'cover', fallback: PH + 'cleaner.svg',
      description: 'Handboss multi-purpose foam cleaning agent with a built-in brush – lifts dirt from keyboards, laptops, monitors and device surfaces.',
      features: ['Foam cleaning agent with built-in brush cap', 'Cleans keyboards, screens casings & surfaces', 'Use with a soft cloth', 'Suitable for laptops, phones & monitors']
    }
  ];

  const AVAILABILITY = {
    'in-stock': { label: 'In Stock', cls: 'stock-in', icon: 'bi-check-circle-fill' },
    limited: { label: 'Limited Stock', cls: 'stock-limited', icon: 'bi-exclamation-circle-fill' },
    'out-of-stock': { label: 'Out of Stock', cls: 'stock-out', icon: 'bi-x-circle-fill' }
  };

  /* ------------------------------------------------------------------ */
  /* Data access                                                         */
  /* ------------------------------------------------------------------ */
  /* Size variants: only the first entry of a group is listed in the shop. */
  const isListed = (p) => !p.group || PRODUCTS.find((x) => x.group === p.group) === p;
  const LISTED = () => PRODUCTS.filter(isListed);
  const getVariants = (p) => (p && p.group ? PRODUCTS.filter((x) => x.group === p.group) : []);
  const displayName = (p) => (p.group && isListed(p) ? p.groupTitle : p.name);
  const getAll = () => LISTED();
  const getById = (id) => PRODUCTS.find((p) => p.id === id) || null;
  const getCategory = (id) => CATEGORIES.find((c) => c.id === id) || null;
  const getBrands = () => [...new Set(PRODUCTS.map((p) => p.brand))].sort();
  const isPurchasable = (p) => p && p.availability !== 'out-of-stock';
  const imageSrc = (p) => (p.image && p.image.trim()) || p.fallback;

  const newestDate = () => Math.max(...PRODUCTS.map((p) => Date.parse(p.dateAdded) || 0));
  /* "New" = the 6 most recently added products that are also inside the
     new-arrival window, so the badge stays meaningful. */
  const NEW_BADGE_LIMIT = 6;
  let newIds = null;
  function isNew(p) {
    if (!newIds) {
      const windowMs = BB.Config.newArrivalWindowDays * 86400000;
      const top = newestDate();
      newIds = new Set(PRODUCTS.filter((x) => top - (Date.parse(x.dateAdded) || 0) <= windowMs)
        .sort((a, b) => (Date.parse(b.dateAdded) || 0) - (Date.parse(a.dateAdded) || 0))
        .slice(0, NEW_BADGE_LIMIT).map((x) => x.id));
    }
    return newIds.has(p.id);
  }

  /* ------------------------------------------------------------------ */
  /* Search / filter / sort (pure functions – reusable with a backend)   */
  /* ------------------------------------------------------------------ */
  function searchProducts(query, list = LISTED()) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return list.slice();
    const terms = q.split(/\s+/);
    return list.filter((p) => {
      const cat = getCategory(p.category);
      const haystack = [p.name, p.brand, p.subcategory, p.description, cat ? cat.name : '', p.features.join(' ')]
        .join(' ')
        .toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }

  function filterProducts(list, filters = {}) {
    const { brand = 'all', category = 'all', availability = 'all' } = filters;
    const min = Number(filters.minPrice) || 0;
    const max = filters.maxPrice === '' || filters.maxPrice == null ? Infinity : Number(filters.maxPrice);
    return list.filter((p) => {
      if (brand !== 'all' && p.brand !== brand) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (availability === 'available' && p.availability === 'out-of-stock') return false;
      if (availability !== 'all' && availability !== 'available' && p.availability !== availability) return false;
      if (p.price < min) return false;
      if (Number.isFinite(max) && p.price > max) return false;
      return true;
    });
  }

  function sortProducts(list, sort = 'featured') {
    const arr = list.slice();
    switch (sort) {
      case 'price-asc':
        return arr.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
      case 'price-desc':
        return arr.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
      case 'newest':
        return arr.sort((a, b) => Date.parse(b.dateAdded) - Date.parse(a.dateAdded));
      case 'featured':
      default:
        return arr.sort((a, b) => Number(b.featured) - Number(a.featured) || PRODUCTS.indexOf(a) - PRODUCTS.indexOf(b));
    }
  }

  /* ------------------------------------------------------------------ */
  /* Recently viewed (LocalStorage)                                      */
  /* ------------------------------------------------------------------ */
  function getRecentlyViewed() {
    const ids = BB.Storage.loadData(BB.Storage.KEYS.RECENTLY_VIEWED, [], 'local', Array.isArray);
    return ids.map(getById).filter(Boolean);
  }

  function addRecentlyViewed(id) {
    const ids = BB.Storage.loadData(BB.Storage.KEYS.RECENTLY_VIEWED, [], 'local', Array.isArray).filter((x) => x !== id);
    ids.unshift(id);
    BB.Storage.saveData(BB.Storage.KEYS.RECENTLY_VIEWED, ids.slice(0, BB.Config.recentlyViewedLimit));
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */
  function availabilityBadge(p) {
    const a = AVAILABILITY[p.availability] || AVAILABILITY['in-stock'];
    return `<span class="stock-badge ${a.cls}"><i class="bi ${a.icon}"></i> ${a.label}</span>`;
  }

  /**
   * Product image with shimmer placeholder, fade-in on load and automatic
   * fallback to the illustration if the remote photo is unavailable.
   * referrerpolicy="no-referrer" avoids referrer-based hotlink blocking.
   */
  function imgTag(p, cls = '') {
    const fit = p.image && p.imageFit === 'cover' ? 'fit-cover' : 'fit-contain';
    return `<img src="${U.escapeHTML(imageSrc(p))}" data-fallback="${U.escapeHTML(p.fallback)}" alt="${U.escapeHTML(p.brand + ' ' + p.name)}" class="bb-img ${fit} ${cls}" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="600" height="450">`;
  }

  function productCardHTML(p, i = 0) {
    const e = U.escapeHTML;
    const href = `#product-${e(p.id)}`;
    const tags = [
      isNew(p) ? '<span class="tag tag-new">New</span>' : '',
      p.availability === 'limited' ? '<span class="tag tag-limited">Few left</span>' : '',
      p.availability === 'out-of-stock' ? '<span class="tag tag-out">Sold out</span>' : ''
    ].join('');
    const variants = getVariants(p);
    const isGroup = variants.length > 1;
    const buyBtn = isGroup
      ? `<a class="btn btn-add" href="${href}" data-action="view-product" data-id="${e(p.id)}" aria-label="Choose a size for ${e(p.groupTitle)}"><i class="bi bi-arrows-angle-expand"></i><span>Sizes</span></a>`
      : isPurchasable(p)
      ? `<button type="button" class="btn btn-add" data-action="add-product" data-id="${e(p.id)}" aria-label="Add ${e(p.name)} to cart"><i class="bi bi-plus-lg"></i><span>Add</span></button>`
      : `<button type="button" class="btn btn-add" data-action="whatsapp-product" data-id="${e(p.id)}" aria-label="Enquire about ${e(p.name)}"><i class="bi bi-whatsapp"></i><span>Ask</span></button>`;
    return `
      <div class="col" style="--i:${i % 8}">
        <article class="product-card h-100" data-product-id="${e(p.id)}">
          <a class="product-media ${p.image && p.imageFit === 'cover' ? 'is-photo' : ''}" href="${href}" data-action="view-product" data-id="${e(p.id)}" aria-label="${e(p.name)} – view details">
            ${tags ? `<span class="product-tags">${tags}</span>` : ''}
            ${imgTag(p)}
          </a>
          <div class="product-body">
            <span class="product-brand">${e(p.brand)}</span>
            <h3 class="product-name"><a href="${href}" data-action="view-product" data-id="${e(p.id)}">${e(isGroup ? p.groupTitle : p.name)}</a></h3>
            <p class="product-sub">${isGroup ? `${variants.length} sizes · ${variants.map((v) => e(v.size)).join(' / ')}` : e(p.subcategory)}</p>
            <div class="product-foot">
              <span class="product-price">${isGroup ? `<small class="from">From</small> ` : ''}${U.formatKES(isGroup ? Math.min(...variants.map((v) => v.price)) : p.price)}</span>
              ${buyBtn}
            </div>
          </div>
        </article>
      </div>`;
  }

  /**
   * Render a list of products into a container element.
   * @param {{append?: boolean, offset?: number}} [opts] append adds cards
   *        after existing ones (used by "Load more").
   */
  function renderProducts(container, list, opts = {}) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return;
    const html = list.map((p, i) => productCardHTML(p, i)).join('');
    if (opts.append) el.insertAdjacentHTML('beforeend', html);
    else el.innerHTML = html;
  }

  function renderCategories(container) {
    const el = document.getElementById(container);
    if (!el) return;
    el.innerHTML = CATEGORIES.map((c, i) => {
      const count = LISTED().filter((p) => p.category === c.id).length;
      return `
        <button type="button" class="category-tile ${i === 0 ? 'is-wide' : ''}" data-action="filter-category" data-category="${c.id}" style="--i:${i}">
          <img class="bb-img fit-contain" src="${U.escapeHTML(c.photo)}" data-fallback="${c.art}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="600" height="600">
          <span class="category-caption">
            <span class="category-name">${U.escapeHTML(c.name)}</span>
            <span class="category-count">${count} product${count === 1 ? '' : 's'} <i class="bi bi-arrow-right"></i></span>
          </span>
        </button>`;
    }).join('');
  }

  /** Category filter chips on the Shop page. */
  function renderCategoryChips(container, active = 'all') {
    const el = document.getElementById(container);
    if (!el) return;
    const chips = [{ id: 'all', name: 'All products' }].concat(CATEGORIES);
    el.innerHTML = chips
      .map((c) => `<button type="button" class="chip ${c.id === active ? 'active' : ''}" data-action="filter-category" data-category="${c.id}" aria-pressed="${c.id === active}">${U.escapeHTML(c.name)}</button>`)
      .join('');
  }

  function renderFeatured(container, limit = 8) {
    renderProducts(container, LISTED().filter((p) => p.featured).slice(0, limit));
  }

  function renderNewArrivals(container, limit = 4) {
    renderProducts(container, sortProducts(LISTED(), 'newest').slice(0, limit));
  }

  function renderRecentlyViewed(container, sectionId) {
    const items = getRecentlyViewed();
    const section = document.getElementById(sectionId);
    if (section) section.classList.toggle('d-none', items.length === 0);
    renderProducts(container, items.slice(0, 4));
  }

  /** Render the standalone product page (#product-<id>). Returns false if not found. */
  function renderProductDetails(id) {
    const p = getById(id);
    const page = document.getElementById('productPage');
    const crumbs = document.getElementById('productCrumbs');
    if (!p) {
      crumbs.innerHTML = '<a href="#home">Home</a><i class="bi bi-chevron-right"></i><a href="#shop">Shop</a>';
      page.innerHTML = `<div class="empty-state"><i class="bi bi-box"></i><h1 class="h4">Product not found</h1><p class="text-muted-bb">It may have been removed. Browse the shop for similar items.</p><a class="btn btn-primary-bb" href="#shop">Go to the shop</a></div>`;
      document.getElementById('relatedGrid').innerHTML = '';
      return false;
    }
    const e = U.escapeHTML;
    const cat = getCategory(p.category);
    const purchasable = isPurchasable(p);
    crumbs.innerHTML = `<a href="#home">Home</a><i class="bi bi-chevron-right"></i><a href="#shop">Shop</a><i class="bi bi-chevron-right"></i><button type="button" class="btn-plain" data-action="filter-category" data-category="${p.category}">${e(cat ? cat.name : '')}</button><i class="bi bi-chevron-right"></i><span>${e(p.name)}</span>`;
    page.innerHTML = `
      <div class="row g-4 g-lg-5 product-page">
        <div class="col-lg-6">
          <div class="detail-media ${p.image && p.imageFit === 'cover' ? 'is-photo' : ''}">${imgTag(p, 'detail-img')}</div>
        </div>
        <div class="col-lg-6">
          <p class="product-brand">${e(p.brand)} · ${e(p.subcategory)}</p>
          <h1 class="product-title" id="productTitle">${e(p.name)}</h1>
          <div class="d-flex align-items-center gap-3 mb-3 flex-wrap">
            <span class="product-price lg">${U.formatKES(p.price)}</span>
            ${availabilityBadge(p)}
          </div>
          <p class="text-muted-bb">${e(p.description)}</p>
          ${getVariants(p).length > 1 ? `<div class="size-picker" role="group" aria-label="Choose a size">
            <span class="form-label d-block">Size</span>
            <div class="size-options">${getVariants(p).map((v) => `<a class="size-option ${v.id === p.id ? 'active' : ''}" href="#product-${e(v.id)}" data-action="view-product" data-id="${e(v.id)}" aria-current="${v.id === p.id}"><strong>${e(v.size)}</strong><span>${e(v.sizeNote)}</span><em>${U.formatKES(v.price)}</em></a>`).join('')}</div>
          </div>` : ''}
          <div class="buy-box">
            <label class="form-label" for="detailQty">Quantity</label>
            <div class="d-flex flex-wrap gap-2 align-items-center">
              <div class="qty-selector" role="group" aria-label="Quantity">
                <button type="button" class="btn" data-action="detail-qty" data-step="-1" aria-label="Decrease quantity" ${purchasable ? '' : 'disabled'}><i class="bi bi-dash"></i></button>
                <input type="number" id="detailQty" min="1" max="${BB.Config.maxQuantity}" value="1" inputmode="numeric" ${purchasable ? '' : 'disabled'}>
                <button type="button" class="btn" data-action="detail-qty" data-step="1" aria-label="Increase quantity" ${purchasable ? '' : 'disabled'}><i class="bi bi-plus"></i></button>
              </div>
              <button type="button" class="btn btn-primary-bb btn-lg flex-fill" data-action="add-product-detail" data-id="${e(p.id)}" ${purchasable ? '' : 'disabled'}>
                <i class="bi bi-bag-plus"></i> ${purchasable ? 'Add to Cart' : 'Out of Stock'}
              </button>
            </div>
            <button type="button" class="btn btn-whatsapp w-100 mt-2" data-action="whatsapp-product-detail" data-id="${e(p.id)}">
              <i class="bi bi-whatsapp"></i> Enquire on WhatsApp
            </button>
            <ul class="buy-notes list-unstyled">
              <li><i class="bi bi-shop"></i> Collect at the shop in Kitisuru, or ask for delivery</li>
              <li><i class="bi bi-chat-dots"></i> Bytebit confirms availability on WhatsApp before you pay</li>
              ${p.category === 'security' ? '<li><i class="bi bi-tools"></i> Need it installed? <button type="button" class="btn-plain link-inline" data-action="request-service" data-id="cctv-installation">Get a CCTV installation quote</button></li>' : ''}
            </ul>
          </div>
          <h2 class="h6 mt-4">Features</h2>
          <ul class="feature-list">${p.features.map((f) => `<li><i class="bi bi-check2"></i>${e(f)}</li>`).join('')}</ul>
        </div>
      </div>`;
    const related = LISTED().filter((x) => x.id !== p.id && x.group !== (p.group || '#') && x.category === p.category)
      .concat(LISTED().filter((x) => x.id !== p.id && x.category !== p.category && x.featured))
      .slice(0, 4);
    renderProducts('relatedGrid', related);
    addRecentlyViewed(p.id);
    U.emit('bb:recently-viewed-changed');
    return true;
  }

  BB.Products = {
    CATEGORIES,
    AVAILABILITY,
    getAll,
    getById,
    getVariants,
    isListed,
    displayName,
    getCategory,
    getBrands,
    isPurchasable,
    isNew,
    imageSrc,
    searchProducts,
    filterProducts,
    sortProducts,
    renderProducts,
    renderCategories,
    renderCategoryChips,
    renderFeatured,
    renderNewArrivals,
    renderRecentlyViewed,
    renderProductDetails,
    getRecentlyViewed
  };
})(window.BB = window.BB || {});
