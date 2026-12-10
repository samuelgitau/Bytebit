/**
 * BYTEBIT – Cyber services catalogue & rendering
 * ----------------------------------------------
 * EDIT SERVICES HERE. To add a service, copy an object and give it a
 * unique `id` and an existing `category`.
 *
 * Pricing:
 *   price: null         → shows "Request a Quote"; in the cart it shows
 *                         "Price to be confirmed" and is NOT added to totals.
 *   price: 10 (number)  → fixed price in KES per `unit`; it is added to the
 *                         cart total like a product.
 * All prices are null by default – set your real prices before going live.
 *
 * quantityLabel: label for the pages/copies field (null = not applicable).
 * sensitive: true shows the "we never ask for passwords/PINs/OTPs" notice.
 */
(function (BB) {
  'use strict';

  const U = BB.Utils;

  // `photo` images are local illustrations/scenes so they always load; swap for your own shop photos any time.
  const SERVICE_CATEGORIES = [
    { id: 'government', name: 'Government & Online Services', short: 'Government', icon: 'bi-bank',
      photo: 'assets/images/services/board-government.svg', tagline: 'KRA, eCitizen, NTSA, HELB, KUCCPS & more – done right the first time.' },
    { id: 'installation', name: 'CCTV & Security Installation', short: 'CCTV Installation', icon: 'bi-camera-video',
      photo: 'assets/images/services/board-installation.svg', tagline: 'CCTV and smart camera installation for homes, shops and offices – set up, connected to your phone and tested.' },
    { id: 'printing', name: 'Printing Services', short: 'Printing', icon: 'bi-printer',
      photo: 'assets/images/services/board-printing.svg', tagline: 'Crisp black & white and vibrant colour prints, passport photos and certificates.' },
    { id: 'documents', name: 'Document Services', short: 'Documents', icon: 'bi-file-earmark-text',
      photo: 'assets/images/services/board-documents.svg', tagline: 'Photocopying, scanning, typing, CVs and PDF work while you wait.' },
    { id: 'finishing', name: 'Finishing Services', short: 'Finishing', icon: 'bi-journal-bookmark',
      photo: 'assets/images/services/board-finishing.svg', tagline: 'Binding and lamination that make your documents last.' },
    { id: 'digital', name: 'Additional Digital Services', short: 'Digital', icon: 'bi-globe2',
      photo: 'assets/images/services/board-digital.svg', tagline: 'Online applications, registrations, email set-up and computer help.' }
  ];
  const ALL_SERVICES_PHOTO = 'assets/images/services/cyber-board.svg';

  const SERVICES = [
    // A. Government & online services
    { id: 'kra-pin', category: 'government', name: 'KRA PIN Registration', icon: 'bi-person-vcard', price: null, unit: 'per application', quantityLabel: null, popular: true, sensitive: true,
      description: 'New KRA PIN registration for individuals, done for you with your documents.' },
    { id: 'kra-returns', category: 'government', name: 'KRA Tax Returns Filing', icon: 'bi-receipt', price: null, unit: 'per filing', quantityLabel: null, popular: true, sensitive: true,
      description: 'Filing of individual KRA tax returns, including nil returns, on iTax.' },
    { id: 'kra-compliance', category: 'government', name: 'KRA Compliance Certificate', icon: 'bi-patch-check', price: null, unit: 'per application', quantityLabel: null, popular: false, sensitive: true,
      description: 'Assistance applying for your KRA Tax Compliance Certificate.' },
    { id: 'ecitizen', category: 'government', name: 'eCitizen Applications', icon: 'bi-globe', price: null, unit: 'per application', quantityLabel: null, popular: true, sensitive: true,
      description: 'Help with eCitizen account services and government applications.' },
    { id: 'ntsa', category: 'government', name: 'NTSA Services', icon: 'bi-car-front', price: null, unit: 'per service', quantityLabel: null, popular: false, sensitive: true,
      description: 'NTSA online services such as driving licence and vehicle-related applications.' },
    { id: 'helb', category: 'government', name: 'HELB Applications & Services', icon: 'bi-mortarboard', price: null, unit: 'per application', quantityLabel: null, popular: true, sensitive: true,
      description: 'HELB loan applications and related online services for students.' },
    { id: 'kuccps', category: 'government', name: 'KUCCPS Applications', icon: 'bi-building', price: null, unit: 'per application', quantityLabel: null, popular: false, sensitive: true,
      description: 'KUCCPS course and institution applications and revisions.' },
    { id: 'passport', category: 'government', name: 'Passport Application Assistance', icon: 'bi-passport', price: null, unit: 'per application', quantityLabel: null, popular: false, sensitive: true,
      description: 'Guidance and form filling for your passport application on eCitizen.' },
    { id: 'good-conduct', category: 'government', name: 'Good Conduct Application', icon: 'bi-shield-check', price: null, unit: 'per application', quantityLabel: null, popular: false, sensitive: true,
      description: 'Assistance applying for a Police Clearance (Certificate of Good Conduct).' },
    { id: 'other-government', category: 'government', name: 'Other Government Online Services', icon: 'bi-three-dots', price: null, unit: 'per service', quantityLabel: null, popular: false, sensitive: true,
      description: 'Any other government online service – tell us what you need.' },

    // B. CCTV & security installation (priced per site – always quoted)
    { id: 'cctv-installation', category: 'installation', name: 'CCTV Camera Installation', icon: 'bi-camera-video', price: null, unit: 'per camera', quantityLabel: 'Number of cameras', popular: true,
      description: 'Professional installation of CCTV and smart security cameras at your home, shop or office.' },
    { id: 'camera-setup', category: 'installation', name: 'Smart Camera Setup & Phone Viewing', icon: 'bi-phone', price: null, unit: 'per camera', quantityLabel: 'Number of cameras', popular: false,
      description: 'Set up Wi-Fi cameras, connect them to the app and configure live view on your phone.' },
    { id: 'cctv-site-survey', category: 'installation', name: 'Security Site Survey & Quotation', icon: 'bi-clipboard-check', price: null, unit: 'per site', quantityLabel: null, popular: false,
      description: 'We assess your premises and recommend camera positions, equipment and a written quote.' },
    { id: 'cctv-maintenance', category: 'installation', name: 'CCTV Maintenance & Repair', icon: 'bi-tools', price: null, unit: 'per visit', quantityLabel: 'Number of cameras', popular: false,
      description: 'Fix offline cameras, replace memory cards, re-angle cameras and check recordings.' },

    // B. Printing
    { id: 'print-bw', category: 'printing', name: 'Black & White Printing', icon: 'bi-printer', price: null, unit: 'per page', quantityLabel: 'Number of pages', popular: true,
      description: 'Sharp black and white printing for documents, assignments and forms.' },
    { id: 'print-colour', category: 'printing', name: 'Colour Printing', icon: 'bi-palette', price: null, unit: 'per page', quantityLabel: 'Number of pages', popular: true,
      description: 'Vibrant colour printing for documents, posters and presentations.' },
    { id: 'print-documents', category: 'printing', name: 'Document Printing', icon: 'bi-file-earmark-richtext', price: null, unit: 'per page', quantityLabel: 'Number of pages', popular: false,
      description: 'Bulk and multi-page document printing, ready when you need it.' },
    { id: 'passport-photos', category: 'printing', name: 'Passport Photo Printing', icon: 'bi-person-square', price: null, unit: 'per set', quantityLabel: 'Number of copies', popular: true,
      description: 'Passport-size photos printed for applications and IDs.' },
    { id: 'certificate-printing', category: 'printing', name: 'Certificate Printing', icon: 'bi-award', price: null, unit: 'per certificate', quantityLabel: 'Number of copies', popular: false,
      description: 'Certificate printing on quality paper.' },
    { id: 'photo-printing', category: 'printing', name: 'Photo Printing', icon: 'bi-image', price: null, unit: 'per photo', quantityLabel: 'Number of photos', popular: false,
      description: 'Print your favourite photos in standard sizes.' },

    // C. Documents
    { id: 'photocopying', category: 'documents', name: 'Photocopying', icon: 'bi-files', price: null, unit: 'per page', quantityLabel: 'Number of copies', popular: true,
      description: 'Fast, clear photocopies of documents, IDs and certificates.' },
    { id: 'scanning', category: 'documents', name: 'Document Scanning', icon: 'bi-upc-scan', price: null, unit: 'per page', quantityLabel: 'Number of pages', popular: false,
      description: 'Scan documents to PDF or image and receive them by email or WhatsApp.' },
    { id: 'typing', category: 'documents', name: 'Typing & Typesetting', icon: 'bi-keyboard', price: null, unit: 'per page', quantityLabel: 'Number of pages', popular: false,
      description: 'Professional typing and typesetting of handwritten or printed documents.' },
    { id: 'cv-writing', category: 'documents', name: 'CV Writing & Formatting', icon: 'bi-person-lines-fill', price: null, unit: 'per CV', quantityLabel: null, popular: true,
      description: 'A clean, professional CV written or reformatted for your job applications.' },
    { id: 'editing', category: 'documents', name: 'Document Editing', icon: 'bi-pencil-square', price: null, unit: 'per document', quantityLabel: 'Number of pages', popular: false,
      description: 'Editing and formatting of letters, reports and other documents.' },
    { id: 'pdf-conversion', category: 'documents', name: 'PDF Conversion', icon: 'bi-filetype-pdf', price: null, unit: 'per document', quantityLabel: 'Number of documents', popular: false,
      description: 'Convert Word, images and other files to PDF (and back).' },
    { id: 'pdf-merge-split', category: 'documents', name: 'PDF Merging & Splitting', icon: 'bi-intersect', price: null, unit: 'per document', quantityLabel: 'Number of documents', popular: false,
      description: 'Combine several PDFs into one, or split a PDF into separate files.' },

    // D. Finishing
    { id: 'binding', category: 'finishing', name: 'Document Binding', icon: 'bi-journal-bookmark', price: null, unit: 'per document', quantityLabel: 'Number of documents', popular: true,
      description: 'Neat binding for reports, proposals, projects and manuals.' },
    { id: 'lamination', category: 'finishing', name: 'Lamination', icon: 'bi-layers', price: null, unit: 'per item', quantityLabel: 'Number of items', popular: false,
      description: 'Protect documents, cards and photos with durable lamination.' },
    { id: 'certificate-lamination', category: 'finishing', name: 'Certificate Lamination', icon: 'bi-award-fill', price: null, unit: 'per certificate', quantityLabel: 'Number of certificates', popular: false,
      description: 'Keep your certificates safe from water, folds and wear.' },
    { id: 'document-preparation', category: 'finishing', name: 'Document Preparation', icon: 'bi-folder-check', price: null, unit: 'per job', quantityLabel: null, popular: false,
      description: 'Complete document packs – printed, arranged and ready to submit.' },

    // E. Additional digital services
    { id: 'online-application', category: 'digital', name: 'Online Application Assistance', icon: 'bi-ui-checks', price: null, unit: 'per application', quantityLabel: null, popular: true,
      description: 'Help with job, school, scholarship and other online applications.' },
    { id: 'email-creation', category: 'digital', name: 'Email Creation Assistance', icon: 'bi-envelope-at', price: null, unit: 'per account', quantityLabel: null, popular: false,
      description: 'Set up a new email account. You choose and keep your own password.' },
    { id: 'online-registration', category: 'digital', name: 'Online Registrations', icon: 'bi-clipboard-check', price: null, unit: 'per registration', quantityLabel: null, popular: false,
      description: 'Registration for online portals, exams, events and services.' },
    { id: 'general-internet', category: 'digital', name: 'General Internet & Computer Services', icon: 'bi-pc-display', price: null, unit: 'per session', quantityLabel: null, popular: false,
      description: 'Browsing, downloads, printing from email and general computer help.' }
  ];

  /* ------------------------------------------------------------------ */
  /* Data access                                                         */
  /* ------------------------------------------------------------------ */
  const getAll = () => SERVICES.slice();
  const getById = (id) => SERVICES.find((s) => s.id === id) || null;
  const getCategory = (id) => SERVICE_CATEGORIES.find((c) => c.id === id) || null;
  const hasFixedPrice = (s) => !!s && typeof s.price === 'number' && Number.isFinite(s.price) && s.price >= 0;

  function priceLabel(s) {
    return hasFixedPrice(s) ? `${U.formatKES(s.price)} <small>${U.escapeHTML(s.unit || '')}</small>` : 'Request a Quote';
  }

  function searchServices(query, list = SERVICES) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return list.slice();
    const terms = q.split(/\s+/);
    return list.filter((s) => {
      const cat = getCategory(s.category);
      const haystack = [s.name, s.description, cat ? cat.name : ''].join(' ').toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */
  function serviceCardHTML(s, i = 0) {
    const e = U.escapeHTML;
    const fixed = hasFixedPrice(s);
    return `
      <div class="col" style="--i:${i % 9}">
        <article class="service-card h-100" data-service-id="${e(s.id)}">
          <div class="d-flex align-items-start gap-3 mb-2">
            <span class="service-icon" data-cat="${e(s.category)}"><i class="bi ${e(s.icon)}"></i></span>
            <div>
              <span class="service-cat">${e(getCategory(s.category).short)}</span>
              <h3 class="service-name">${e(s.name)}</h3>
            </div>
          </div>
          <p class="service-desc">${e(s.description)}</p>
          <div class="service-price ${fixed ? '' : 'is-quote'}">
            <i class="bi ${fixed ? 'bi-tag' : 'bi-chat-square-quote'}"></i> ${priceLabel(s)}
          </div>
          <div class="service-actions mt-auto">
            <button type="button" class="btn btn-primary-bb btn-sm service-main" data-action="request-service" data-id="${e(s.id)}">
              <i class="bi bi-send"></i> Request Service
            </button>
            <button type="button" class="btn btn-outline-bb btn-sm" data-action="add-service" data-id="${e(s.id)}" title="${fixed ? 'Add to cart' : 'Add to cart – price to be confirmed'}" aria-label="Add ${e(s.name)} to cart">
              <i class="bi bi-cart-plus"></i>
            </button>
            <button type="button" class="btn btn-whatsapp btn-sm" data-action="whatsapp-service" data-id="${e(s.id)}" title="Enquire on WhatsApp" aria-label="Enquire about ${e(s.name)} on WhatsApp">
              <i class="bi bi-whatsapp"></i>
            </button>
          </div>
        </article>
      </div>`;
  }

  /** Filter services by category / popularity (pure, reusable). */
  function filterServices({ category = 'all', popularOnly = false, list = SERVICES } = {}) {
    let out = list;
    if (category && category !== 'all') out = out.filter((s) => s.category === category);
    if (popularOnly) out = out.filter((s) => s.popular);
    return out;
  }

  /**
   * Render services into a container.
   * opts: list, category, popularOnly, limit, offset, append.
   * Returns the total number of matching services (for "Load more").
   */
  function renderServices(container, options = {}) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return 0;
    const all = filterServices(options);
    const offset = options.offset || 0;
    const slice = options.limit ? all.slice(offset, offset + options.limit) : all.slice(offset);
    const html = slice.map((s, i) => serviceCardHTML(s, i)).join('');
    if (options.append) el.insertAdjacentHTML('beforeend', html);
    else el.innerHTML = html || '<div class="col-12"><p class="text-center opacity-75 py-4">No services found.</p></div>';
    return all.length;
  }

  /** Compact list rows used on the home page preview. */
  function renderServiceRows(container, list) {
    const el = document.getElementById(container);
    if (!el) return;
    el.innerHTML = list.map((s) => `
      <li class="service-row">
        <span class="row-icon" data-cat="${U.escapeHTML(s.category)}"><i class="bi ${U.escapeHTML(s.icon)}"></i></span>
        <span class="row-text"><strong>${U.escapeHTML(s.name)}</strong><small>${U.escapeHTML(getCategory(s.category).short)} · ${hasFixedPrice(s) ? U.formatKES(s.price) + ' ' + U.escapeHTML(s.unit) : 'Request a Quote'}</small></span>
        <button type="button" class="btn btn-sm btn-row" data-action="request-service" data-id="${U.escapeHTML(s.id)}">Request <i class="bi bi-arrow-right"></i></button>
      </li>`).join('');
  }

  /** Photo banner describing the selected service category. */
  function renderServiceShowcase(container, category = 'all') {
    const el = document.getElementById(container);
    if (!el) return;
    const c = getCategory(category);
    const count = filterServices({ category }).length;
    const title = c ? c.name : 'Every cyber service under one roof';
    const text = c ? c.tagline : 'Printing, photocopying, government online services, documents and more – fast, affordable and handled with care.';
    el.innerHTML = `
      <div class="showcase-media" data-scene="${c ? c.id : 'all'}">
        <img class="bb-img fit-cover" src="${U.escapeHTML(c ? c.photo : ALL_SERVICES_PHOTO)}" data-fallback="assets/images/photo-placeholder.svg" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="900" height="600">
      </div>
      <div class="showcase-body">
        <span class="showcase-icon"${c ? ` data-cat="${c.id}"` : ''}><i class="bi ${c ? c.icon : 'bi-grid-3x3-gap'}"></i></span>
        <h3>${U.escapeHTML(title)}</h3>
        <p>${U.escapeHTML(text)}</p>
        <div class="showcase-meta"><span><strong>${count}</strong> services</span><span><i class="bi bi-whatsapp"></i> Confirmed on WhatsApp</span><span><i class="bi bi-shield-lock"></i> No passwords needed</span></div>
      </div>`;
  }

  function renderServiceTabs(container, active = 'all') {
    const el = document.getElementById(container);
    if (!el) return;
    const tabs = [{ id: 'all', short: 'All Services', icon: 'bi-grid' }].concat(SERVICE_CATEGORIES);
    el.innerHTML = tabs
      .map((c) => {
        const count = c.id === 'all' ? SERVICES.length : SERVICES.filter((s) => s.category === c.id).length;
        return `<button type="button" class="service-tab ${c.id === active ? 'active' : ''}" data-action="service-tab" data-category="${c.id}" aria-pressed="${c.id === active}">
          <i class="bi ${c.icon}"></i> ${U.escapeHTML(c.short)} <span class="count">${count}</span></button>`;
      })
      .join('');
  }

  /**
   * Show a service's details in the request modal, with the request form
   * pre-selected to this service.
   */
  function renderServiceDetails(id) {
    const s = getById(id);
    if (!s) {
      BB.UI.toast('Sorry, that service could not be found.', 'danger');
      return;
    }
    BB.ServiceRequests.openRequestForm(s.id);
  }

  BB.Services = {
    SERVICE_CATEGORIES,
    getAll,
    getById,
    getCategory,
    hasFixedPrice,
    priceLabel,
    searchServices,
    filterServices,
    renderServices,
    renderServiceShowcase,
    renderServiceRows,
    renderServiceTabs,
    renderServiceDetails
  };
})(window.BB = window.BB || {});
