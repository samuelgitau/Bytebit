/**
 * BYTEBIT – Application controller
 * --------------------------------
 * Wires the UI together: shared UI helpers (toasts, modals, confirm
 * dialogs, form errors), shop browsing state, search & suggestions,
 * navigation, local order/request history and one delegated click handler.
 */
(function (BB) {
  'use strict';

  const U = BB.Utils;
  const S = BB.Storage;
  const $ = (id) => document.getElementById(id);

  /* ================================================================== */
  /* UI helpers                                                          */
  /* ================================================================== */
  const UI = {};
  let previousModalId = null;

  UI.toast = function (html, variant = 'info', opts = {}) {
    const icons = { success: 'bi-check-circle-fill', danger: 'bi-x-octagon-fill', warning: 'bi-exclamation-triangle-fill', info: 'bi-info-circle-fill' };
    const el = document.createElement('div');
    el.className = `toast bb-toast toast-${variant}`;
    el.setAttribute('role', variant === 'danger' ? 'alert' : 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = `
      <div class="d-flex align-items-center gap-2 p-3">
        <i class="bi ${icons[variant] || icons.info} fs-5"></i>
        <div class="flex-grow-1 small">${html}</div>
        ${opts.action ? `<button type="button" class="btn btn-sm btn-light fw-semibold" data-action="${opts.action.name}">${U.escapeHTML(opts.action.label)}</button>` : ''}
        <button type="button" class="btn-close btn-close-white ms-1" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>`;
    $('toastContainer').appendChild(el);
    const t = bootstrap.Toast.getOrCreateInstance(el, { delay: opts.delay || 3500 });
    el.addEventListener('hidden.bs.toast', () => el.remove());
    t.show();
  };

  function openModalEl() {
    return document.querySelector('.modal.show');
  }

  /**
   * Show a modal, closing any open modal/offcanvas first (Bootstrap does
   * not support stacked modals). With returnToPrevious, the closed modal
   * re-opens when this one is dismissed.
   */
  UI.showModal = function (id, opts = {}) {
    const target = $(id);
    const show = () => bootstrap.Modal.getOrCreateInstance(target).show();
    const offcanvas = document.querySelector('.offcanvas.show');
    if (offcanvas) bootstrap.Offcanvas.getOrCreateInstance(offcanvas).hide();

    const current = openModalEl();
    if (current && current.id !== id) {
      previousModalId = opts.returnToPrevious ? current.id : null;
      current.addEventListener('hidden.bs.modal', show, { once: true });
      bootstrap.Modal.getOrCreateInstance(current).hide();
    } else {
      if (!current) previousModalId = opts.returnToPrevious ? previousModalId : null;
      show();
    }
  };

  UI.hideModal = function (id) {
    const el = $(id);
    if (el) bootstrap.Modal.getOrCreateInstance(el).hide();
  };

  function bindModalReturn() {
    ['waModal', 'confirmModal'].forEach((id) => {
      $(id).addEventListener('hidden.bs.modal', () => {
        if (previousModalId && !openModalEl()) {
          const prev = previousModalId;
          previousModalId = null;
          bootstrap.Modal.getOrCreateInstance($(prev)).show();
        }
      });
    });
  }

  /** Promise-based confirmation dialog. */
  UI.confirm = function (message, { title = 'Please confirm', okLabel = 'Confirm', danger = true } = {}) {
    return new Promise((resolve) => {
      $('confirmModalLabel').textContent = title;
      $('confirmMessage').innerHTML = message;
      const ok = $('confirmOk');
      ok.textContent = okLabel;
      ok.className = `btn ${danger ? 'btn-danger' : 'btn-accent'}`;
      let result = false;
      const onOk = () => {
        result = true;
        UI.hideModal('confirmModal');
      };
      ok.addEventListener('click', onOk, { once: true });
      $('confirmModal').addEventListener(
        'hidden.bs.modal',
        () => {
          ok.removeEventListener('click', onOk);
          resolve(result);
        },
        { once: true }
      );
      UI.showModal('confirmModal', { returnToPrevious: true });
    });
  };

  UI.clearErrors = function (form) {
    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    form.querySelectorAll('[data-error-for]').forEach((el) => (el.textContent = ''));
  };

  UI.showErrors = function (form, errors) {
    let first = null;
    Object.entries(errors).forEach(([field, msg]) => {
      const input = $(field);
      if (input) {
        input.classList.add('is-invalid');
        first = first || input;
      }
      const fb = form.querySelector(`[data-error-for="${field}"]`);
      if (fb) fb.textContent = msg;
    });
    if (first && first.focus) first.focus({ preventScroll: false });
  };

  BB.UI = UI;

  /* ================================================================== */
  /* Shop state (SessionStorage) + product preferences (LocalStorage)    */
  /* ================================================================== */
  const DEFAULT_STATE = { query: '', brand: 'all', category: 'all', availability: 'all', minPrice: '', maxPrice: '', sort: 'featured', serviceTab: 'all' };
  let state = { ...DEFAULT_STATE };

  function loadState() {
    const saved = S.loadData(S.KEYS.BROWSE_STATE, null, 'session', (v) => v && typeof v === 'object');
    const prefs = S.loadData(S.KEYS.PRODUCT_PREFS, {}, 'local', (v) => v && typeof v === 'object');
    state = { ...DEFAULT_STATE, sort: prefs.sort || DEFAULT_STATE.sort, ...(saved || {}) };
  }

  function saveState() {
    S.saveData(S.KEYS.BROWSE_STATE, state, 'session');
    S.saveData(S.KEYS.PRODUCT_PREFS, { sort: state.sort });
  }

  function syncControls() {
    $('shopSearch').value = state.query;
    $('filterBrand').value = state.brand;
    $('filterCategory').value = state.category;
    $('filterAvailability').value = state.availability;
    $('filterMin').value = state.minPrice;
    $('filterMax').value = state.maxPrice;
    $('sortSelect').value = state.sort;
  }

  function populateFilterOptions() {
    $('filterBrand').innerHTML = '<option value="all">All brands</option>' + BB.Products.getBrands().map((b) => `<option value="${U.escapeHTML(b)}">${U.escapeHTML(b)}</option>`).join('');
    $('filterCategory').innerHTML = '<option value="all">All categories</option>' + BB.Products.CATEGORIES.map((c) => `<option value="${c.id}">${U.escapeHTML(c.name)}</option>`).join('');
    $('navCategoryMenu').innerHTML =
      BB.Products.CATEGORIES.map((c) => `<li><button type="button" class="dropdown-item" data-action="filter-category" data-category="${c.id}"><i class="bi ${c.icon}"></i> ${U.escapeHTML(c.name)}</button></li>`).join('') +
      '<li><hr class="dropdown-divider"></li><li><button type="button" class="dropdown-item" data-action="goto" data-target="services"><i class="bi bi-pc-display-horizontal"></i> Cyber Services</button></li>';
  }

  /* ---------------- Products: filter + "Load more" pagination ---------------- */
  let shopList = [];
  let productsShown = 0;

  function updateLoadMore(prefix, shown, total) {
    const wrap = $(prefix + 'MoreWrap');
    if (!wrap) return;
    wrap.classList.toggle('d-none', total === 0);
    $(prefix + 'Count').textContent = `Showing ${Math.min(shown, total)} of ${total}`;
    $(prefix + 'Bar').style.width = total ? `${(Math.min(shown, total) / total) * 100}%` : '0%';
    const btn = $(prefix + 'More');
    const done = shown >= total;
    btn.classList.toggle('d-none', done);
  }

  /** Apply search + filters + sort and render the first page of the shop grid. */
  function renderShop() {
    let list = BB.Products.searchProducts(state.query);
    list = BB.Products.filterProducts(list, state);
    shopList = BB.Products.sortProducts(list, state.sort);
    productsShown = Math.min(BB.Config.pageSize.products, shopList.length);
    BB.Products.renderProducts('productGrid', shopList.slice(0, productsShown));
    $('resultCount').textContent = `${shopList.length} product${shopList.length === 1 ? '' : 's'} found`;
    $('shopEmpty').classList.toggle('d-none', shopList.length > 0);
    updateLoadMore('products', productsShown, shopList.length);
    renderActiveFilters();
    BB.Products.renderCategoryChips('categoryChips', state.category);

    // Matching services for the search term.
    const wrap = $('serviceMatchesWrap');
    if (state.query) {
      const matches = BB.Services.searchServices(state.query);
      wrap.classList.toggle('d-none', matches.length === 0);
      $('serviceMatchesTitle').textContent = `Cyber services matching “${state.query}”`;
      BB.Services.renderServices('serviceMatchesGrid', { list: matches, limit: 6 });
    } else {
      wrap.classList.add('d-none');
    }
    saveState();
  }

  function loadMoreProducts() {
    const next = shopList.slice(productsShown, productsShown + BB.Config.pageSize.products);
    if (!next.length) return;
    BB.Products.renderProducts('productGrid', next, { append: true });
    productsShown += next.length;
    updateLoadMore('products', productsShown, shopList.length);
  }

  /* ---------------- Services: tabs + "Load more" ---------------- */
  let servicesShown = 0;
  let servicesTotal = 0;

  function renderServicesCatalogue() {
    const size = BB.Config.pageSize.services;
    BB.Services.renderServiceTabs('serviceTabs', state.serviceTab);
    BB.Services.renderServiceShowcase('serviceShowcase', state.serviceTab);
    servicesTotal = BB.Services.renderServices('servicesGrid', { category: state.serviceTab, limit: size });
    servicesShown = Math.min(size, servicesTotal);
    updateLoadMore('services', servicesShown, servicesTotal);
  }

  function loadMoreServices() {
    const size = BB.Config.pageSize.services;
    BB.Services.renderServices('servicesGrid', { category: state.serviceTab, limit: size, offset: servicesShown, append: true });
    servicesShown = Math.min(servicesShown + size, servicesTotal);
    updateLoadMore('services', servicesShown, servicesTotal);
  }

  /* ---------------- Animations ---------------- */
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initReveal() {
    const els = document.querySelectorAll('[data-reveal]');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            revealObserver.unobserve(en.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    els.forEach((el) => revealObserver.observe(el));
  }

  function scrollRail(id, dir) {
    const rail = $(id);
    if (!rail) return;
    rail.scrollBy({ left: dir * Math.max(rail.clientWidth * 0.85, 260), behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function renderActiveFilters() {
    const chips = [];
    const chip = (key, label) => `<button type="button" class="filter-chip" data-action="remove-filter" data-key="${key}">${U.escapeHTML(label)} <i class="bi bi-x"></i></button>`;
    if (state.query) chips.push(chip('query', `Search: ${state.query}`));
    if (state.brand !== 'all') chips.push(chip('brand', state.brand));
    if (state.category !== 'all') chips.push(chip('category', BB.Products.getCategory(state.category).name));
    if (state.availability !== 'all') chips.push(chip('availability', $('filterAvailability').selectedOptions[0].textContent));
    if (state.minPrice !== '') chips.push(chip('minPrice', `From ${U.formatKES(state.minPrice)}`));
    if (state.maxPrice !== '') chips.push(chip('maxPrice', `Up to ${U.formatKES(state.maxPrice)}`));
    $('activeFilters').innerHTML = chips.length ? chips.join('') + '<button type="button" class="btn btn-link btn-sm p-0 ms-1" data-action="reset-filters">Clear all</button>' : '';
  }

  function bindShopControls() {
    $('shopSearch').addEventListener('input', U.debounce((e) => { state.query = e.target.value.trim(); renderShop(); }, 250));
    $('shopSearchForm').addEventListener('submit', (e) => e.preventDefault());
    [['filterBrand', 'brand'], ['filterCategory', 'category'], ['filterAvailability', 'availability'], ['sortSelect', 'sort']].forEach(([id, key]) => {
      $(id).addEventListener('change', (e) => { state[key] = e.target.value; renderShop(); });
    });
    const priceHandler = U.debounce(() => {
      const min = $('filterMin').value;
      const max = $('filterMax').value;
      state.minPrice = min === '' ? '' : Math.max(0, Number(min));
      state.maxPrice = max === '' ? '' : Math.max(0, Number(max));
      renderShop();
    }, 350);
    $('filterMin').addEventListener('input', priceHandler);
    $('filterMax').addEventListener('input', priceHandler);
  }

  /* ================================================================== */
  /* Global search & suggestions                                         */
  /* ================================================================== */
  function renderSuggestions(query) {
    const box = $('searchSuggestions');
    const q = query.trim();
    if (q.length < 2) {
      box.classList.add('d-none');
      box.innerHTML = '';
      return;
    }
    const products = BB.Products.searchProducts(q).slice(0, 5);
    const services = BB.Services.searchServices(q).slice(0, 4);
    if (!products.length && !services.length) {
      box.innerHTML = `<div class="suggest-empty">No matches for “${U.escapeHTML(q)}”</div>`;
    } else {
      box.innerHTML = `
        ${products.length ? '<div class="suggest-head">Products</div>' : ''}
        ${products.map((p) => `
          <button type="button" class="suggest-item" data-action="view-product" data-id="${p.id}" role="option">
            <img src="${U.escapeHTML(BB.Products.imageSrc(p))}" data-fallback="${U.escapeHTML(p.fallback)}" alt="" width="36" height="36" referrerpolicy="no-referrer">
            <span class="flex-grow-1 text-start"><strong>${U.escapeHTML(p.name)}</strong><small>${U.escapeHTML(p.brand)} · ${U.escapeHTML(p.subcategory)}</small></span>
            <span class="suggest-price">${U.formatKES(p.price)}</span>
          </button>`).join('')}
        ${services.length ? '<div class="suggest-head">Cyber services</div>' : ''}
        ${services.map((s) => `
          <button type="button" class="suggest-item" data-action="request-service" data-id="${s.id}" role="option">
            <span class="suggest-icon"><i class="bi ${s.icon}"></i></span>
            <span class="flex-grow-1 text-start"><strong>${U.escapeHTML(s.name)}</strong><small>${U.escapeHTML(BB.Services.getCategory(s.category).short)}</small></span>
          </button>`).join('')}
        <button type="button" class="suggest-all" data-action="search-all">See all results for “${U.escapeHTML(q)}” <i class="bi bi-arrow-right"></i></button>`;
    }
    box.classList.remove('d-none');
  }

  function runGlobalSearch() {
    const q = $('navSearch').value.trim();
    hideSuggestions();
    state = { ...state, query: q, brand: 'all', category: 'all', availability: 'all', minPrice: '', maxPrice: '' };
    syncControls();
    renderShop();
    navigate('shop');
  }

  function hideSuggestions() {
    $('searchSuggestions').classList.add('d-none');
  }

  function bindSearch() {
    const input = $('navSearch');
    input.addEventListener('input', U.debounce(() => renderSuggestions(input.value), 150));
    input.addEventListener('focus', () => renderSuggestions(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hideSuggestions();
      if (e.key === 'ArrowDown') {
        const first = $('searchSuggestions').querySelector('button');
        if (first) { e.preventDefault(); first.focus(); }
      }
    });
    $('searchSuggestions').addEventListener('keydown', (e) => {
      const items = Array.from($('searchSuggestions').querySelectorAll('button'));
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' && i < items.length - 1) { e.preventDefault(); items[i + 1].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? items[i - 1] : input).focus(); }
      if (e.key === 'Escape') { hideSuggestions(); input.focus(); }
    });
    $('navSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      runGlobalSearch();
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#navSearchForm')) hideSuggestions();
    });
  }

  /* ================================================================== */
  /* Router – each page is a standalone "view" addressed by the URL hash  */
  /*   #home  #services  #shop  #about  #contact  #product-<id>           */
  /* ================================================================== */
  const VIEW_TITLES = {
    home: 'BYTEBIT DIGITAL SOLUTIONS – Technology Accessories & Cyber Services, Kitisuru',
    services: 'Cyber Services – Bytebit Digital Solutions',
    shop: 'Shop – Bytebit Digital Solutions',
    about: 'About Us – Bytebit Digital Solutions',
    contact: 'Contact – Bytebit Digital Solutions',
    cctv: 'CCTV & Security Installation – Bytebit Digital Solutions',
    product: 'Product – Bytebit Digital Solutions'
  };
  const LEGACY_ROUTES = { 'all-services': 'services', categories: 'shop', featured: 'shop' };
  let currentView = null;

  function parseRoute(hash) {
    let h = decodeURIComponent(String(hash || '').replace(/^#/, '')) || 'home';
    if (LEGACY_ROUTES[h]) h = LEGACY_ROUTES[h];
    if (h.startsWith('product-')) return { view: 'product', id: h.slice(8) };
    if (VIEW_TITLES[h] && h !== 'product') return { view: h };
    return { view: 'home' };
  }

  function closeMobileNav() {
    const nav = $('mainNav');
    if (nav.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(nav).hide();
  }

  /** Show the view for the current hash, like loading a new page. */
  function renderRoute() {
    if (location.hash === '#main') return; // skip link
    const route = parseRoute(location.hash);
    hideSuggestions();
    closeMobileNav();

    if (route.view === 'product') {
      const found = BB.Products.renderProductDetails(route.id);
      const p = found && BB.Products.getById(route.id);
      document.title = p ? `${p.brand} ${p.name} – Bytebit Digital Solutions` : VIEW_TITLES.product;
    } else {
      document.title = VIEW_TITLES[route.view];
    }
    if (route.view === 'shop') BB.Products.renderRecentlyViewed('recentGrid', 'recentlyViewed');

    document.querySelectorAll('.view').forEach((v) => {
      const on = v.dataset.view === route.view;
      v.hidden = !on;
      if (on) {
        v.classList.remove('view-enter');
        void v.offsetWidth;
        v.classList.add('view-enter');
      }
    });
    document.querySelectorAll('#mainNav [data-route]').forEach((l) => {
      const on = l.dataset.route === route.view || (route.view === 'product' && l.dataset.route === 'shop');
      l.classList.toggle('active', on);
      if (on) l.setAttribute('aria-current', 'page');
      else l.removeAttribute('aria-current');
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    currentView = route.view;
    // Move focus to the page for screen-reader users (not on first load).
    if (document.body.dataset.ready) {
      const heading = document.querySelector(`.view[data-view="${route.view}"] h1`);
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }
  }

  /** Open a page. Re-renders even when the hash is unchanged. */
  function navigate(route) {
    if (location.hash === '#' + route) renderRoute();
    else location.hash = route;
  }

  function bindNavigation() {
    window.addEventListener('hashchange', renderRoute);

    // Back to top + header shadow.
    const btt = $('backToTop');
    const onScroll = () => {
      const y = window.scrollY;
      btt.classList.toggle('show', y > 600);
      $('siteHeader').classList.toggle('scrolled', y > 10);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /** Contact page form → WhatsApp preview (nothing stored or sent). */
  function bindContactForm() {
    const form = $('contactForm');
    if (!form) return;
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      UI.clearErrors(form);
      const name = $('ctName').value.trim();
      const phoneRaw = $('ctPhone').value.trim();
      const message = $('ctMessage').value.trim();
      const errors = {};
      if (name.length < 2) errors.ctName = 'Please enter your name.';
      if (phoneRaw && !U.normalisePhone(phoneRaw)) errors.ctPhone = 'Enter a valid Kenyan number or leave it blank.';
      if (message.length < 5) errors.ctMessage = 'Please write a short message (at least 5 characters).';
      if (Object.keys(errors).length) {
        UI.showErrors(form, errors);
        return;
      }
      const text = [
        `Hello ${BB.Config.business.shortName}! 👋`,
        '',
        `*${$('ctTopic').value}*`,
        message,
        '',
        `Name: ${name}`,
        phoneRaw ? `Phone: ${U.normalisePhone(phoneRaw)}` : null
      ].filter((l) => l !== null).join('\n');
      BB.WhatsApp.openWhatsApp(text, 'Message Bytebit');
    });
  }

  /* ================================================================== */
  /* Business info (from config)                                         */
  /* ================================================================== */
  function renderBusinessInfo() {
    const b = BB.Config.business;
    document.querySelectorAll('[data-biz]').forEach((el) => {
      const key = el.getAttribute('data-biz');
      if (b[key] != null) el.textContent = b[key];
    });
    document.querySelectorAll('[data-biz-tel]').forEach((el) => (el.href = 'tel:' + b.phone));
    document.querySelectorAll('[data-biz-wa]').forEach((el) => (el.href = 'https://wa.me/' + b.whatsappIntl));
    $('year').textContent = new Date().getFullYear();

    // Footer quick links
    $('footerShopLinks').innerHTML = BB.Products.CATEGORIES.map((c) => `<li><button type="button" class="footer-link" data-action="filter-category" data-category="${c.id}">${U.escapeHTML(c.name)}</button></li>`).join('');
    $('footerServiceLinks').innerHTML = BB.Services.SERVICE_CATEGORIES.map((c) => `<li><button type="button" class="footer-link" data-action="service-tab" data-category="${c.id}" data-scroll-to="services">${U.escapeHTML(c.short)} services</button></li>`).join('');

    // Social placeholders
    const socials = [['facebook', 'bi-facebook', 'Facebook'], ['instagram', 'bi-instagram', 'Instagram'], ['tiktok', 'bi-tiktok', 'TikTok'], ['x', 'bi-twitter-x', 'X']];
    $('socialLinks').innerHTML = socials
      .map(([k, icon, label]) => {
        const url = BB.Config.social[k];
        return url
          ? `<a href="${U.escapeHTML(url)}" target="_blank" rel="noopener" class="social-btn" aria-label="${label}"><i class="bi ${icon}"></i></a>`
          : `<button type="button" class="social-btn" data-action="social" data-label="${label}" aria-label="${label} (coming soon)"><i class="bi ${icon}"></i></button>`;
      })
      .join('');

    // Open / closed indicator (Mon–Sat 09:00–20:30, always in Nairobi time).
    let day, mins;
    try {
      const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      const get = (t) => (parts.find((p) => p.type === t) || {}).value;
      day = get('weekday');
      mins = parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10);
    } catch (e) {
      const now = new Date();
      day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][now.getDay()];
      mins = now.getHours() * 60 + now.getMinutes();
    }
    const open = day !== 'Sun' && mins >= 540 && mins < 1230;
    document.querySelectorAll('[data-open-status]').forEach((el) => {
      el.className = `open-status ${open ? 'is-open' : 'is-closed'}`;
      el.innerHTML = `<span class="dot"></span> ${open ? 'Open now' : 'Closed now'}`;
    });

    if (!S.isPersistent()) {
      $('storageWarning').classList.remove('d-none');
    }
  }

  /* ================================================================== */
  /* Local orders & requests ("My Orders")                               */
  /* ================================================================== */
  function renderRecords() {
    const e = U.escapeHTML;
    const orders = BB.Checkout.getOrders();
    const requests = BB.ServiceRequests.getRequests();
    $('ordersCount').textContent = orders.length;
    $('requestsCount').textContent = requests.length;

    $('recordsOrders').innerHTML = orders.length
      ? orders.map((o) => `
        <article class="record-card">
          <div class="d-flex justify-content-between flex-wrap gap-2">
            <div><span class="ref-code-sm">${e(o.reference)}</span><div class="small text-body-secondary">${e(U.formatDateTime(o.createdAt))}</div></div>
            <span class="badge bg-warning-subtle text-warning-emphasis align-self-start">${e(o.status)}</span>
          </div>
          <div class="small mt-2">${o.products.length} product line(s) · ${o.services.length} service line(s)${o.quoteItems.length ? ` · ${o.quoteItems.length} awaiting quote` : ''}</div>
          <div class="d-flex justify-content-between align-items-center mt-2 flex-wrap gap-2">
            <strong>${U.formatKES(o.totals.grandTotal)}</strong>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-sm btn-whatsapp" data-action="whatsapp-order" data-ref="${e(o.reference)}"><i class="bi bi-whatsapp"></i> Send</button>
              <button type="button" class="btn btn-sm btn-outline-navy" data-action="view-order" data-ref="${e(o.reference)}">View</button>
              <button type="button" class="btn btn-sm btn-outline-danger" data-action="delete-order" data-ref="${e(o.reference)}" aria-label="Delete order ${e(o.reference)}"><i class="bi bi-trash3"></i></button>
            </div>
          </div>
        </article>`).join('')
      : '<p class="text-center text-body-secondary py-4 mb-0"><i class="bi bi-bag fs-2 d-block mb-2"></i>No orders on this device yet.</p>';

    $('recordsRequests').innerHTML = requests.length
      ? requests.map((r) => `
        <article class="record-card">
          <div class="d-flex justify-content-between flex-wrap gap-2">
            <div><span class="ref-code-sm">${e(r.reference)}</span><div class="small text-body-secondary">${e(U.formatDateTime(r.createdAt))}</div></div>
            <span class="badge bg-warning-subtle text-warning-emphasis align-self-start">${e(r.status)}</span>
          </div>
          <div class="fw-semibold mt-2">${e(r.serviceName)}${r.quantityLabel ? ` · ${r.quantity} ${e(r.quantityLabel.replace('Number of ', ''))}` : ''}</div>
          <div class="small text-body-secondary text-truncate">${e(r.description)}</div>
          <div class="d-flex justify-content-end gap-2 mt-2 flex-wrap">
            <button type="button" class="btn btn-sm btn-whatsapp" data-action="whatsapp-request" data-ref="${e(r.reference)}"><i class="bi bi-whatsapp"></i> Send</button>
            <button type="button" class="btn btn-sm btn-outline-navy" data-action="request-to-cart" data-ref="${e(r.reference)}"><i class="bi bi-cart-plus"></i> Add to cart</button>
            <button type="button" class="btn btn-sm btn-outline-danger" data-action="delete-request" data-ref="${e(r.reference)}" aria-label="Delete request ${e(r.reference)}"><i class="bi bi-trash3"></i></button>
          </div>
        </article>`).join('')
      : '<p class="text-center text-body-secondary py-4 mb-0"><i class="bi bi-clipboard fs-2 d-block mb-2"></i>No service requests on this device yet.</p>';
  }

  function openRecords(tab = 'orders') {
    renderRecords();
    const btn = $(tab === 'requests' ? 'tab-requests' : 'tab-orders');
    bootstrap.Tab.getOrCreateInstance(btn).show();
    UI.showModal('recordsModal');
  }

  /* ================================================================== */
  /* Cart badge                                                          */
  /* ================================================================== */
  function updateCartBadges() {
    const count = BB.Cart.getItemCount();
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      el.textContent = count > 99 ? '99+' : count;
      el.classList.toggle('d-none', count === 0);
    });
    BB.Cart.renderCart();
  }

  function bump() {
    document.querySelectorAll('.cart-trigger').forEach((b) => {
      b.classList.remove('bump');
      void b.offsetWidth;
      b.classList.add('bump');
    });
  }

  /* ================================================================== */
  /* Delegated actions                                                   */
  /* ================================================================== */
  function productAdded(p, qty) {
    bump();
    UI.toast(`<strong>${U.escapeHTML(p.name)}</strong>${qty > 1 ? ` × ${qty}` : ''} added to your cart.`, 'success', { action: { label: 'View cart', name: 'open-cart' } });
  }

  const actions = {
    'view-product': (el) => { hideSuggestions(); navigate('product-' + el.dataset.id); },
    'add-product': (el) => {
      const p = BB.Products.getById(el.dataset.id);
      if (BB.Cart.addToCart('product', el.dataset.id, 1)) productAdded(p, 1);
      else UI.toast('This product is currently unavailable.', 'warning');
    },
    'add-product-detail': (el) => {
      const qty = U.clampQty($('detailQty').value);
      const p = BB.Products.getById(el.dataset.id);
      if (BB.Cart.addToCart('product', el.dataset.id, qty)) {
        productAdded(p, qty);
      }
    },
    'detail-qty': (el) => {
      const input = $('detailQty');
      input.value = U.clampQty((parseInt(input.value, 10) || 1) + Number(el.dataset.step));
    },
    'whatsapp-product': (el) => {
      const p = BB.Products.getById(el.dataset.id);
      BB.WhatsApp.openWhatsApp(BB.WhatsApp.generateProductMessage(p, 1), 'Product enquiry');
    },
    'whatsapp-product-detail': (el) => {
      const p = BB.Products.getById(el.dataset.id);
      BB.WhatsApp.openWhatsApp(BB.WhatsApp.generateProductMessage(p, $('detailQty').value), 'Product enquiry');
    },
    'filter-category': (el) => {
      state = { ...state, query: '', brand: 'all', availability: 'all', minPrice: '', maxPrice: '', category: el.dataset.category };
      syncControls();
      renderShop();
      navigate('shop');
    },
    goto: (el) => {
      const target = el.dataset.target;
      // Wait for any dismissing modal/offcanvas to release the scroll lock.
      setTimeout(() => navigate(target), document.querySelector('.modal.show, .offcanvas.show') ? 350 : 0);
    },
    'request-service': (el) => { hideSuggestions(); BB.Services.renderServiceDetails(el.dataset.id); },
    'add-service': (el) => { if (BB.ServiceCart.addServiceToCart(el.dataset.id)) bump(); },
    'whatsapp-service': (el) => {
      const s = BB.Services.getById(el.dataset.id);
      BB.WhatsApp.openWhatsApp(BB.WhatsApp.generateServiceMessage(s), 'Service enquiry');
    },
    'service-tab': (el) => {
      state.serviceTab = el.dataset.category;
      renderServicesCatalogue();
      saveState();
      if (el.dataset.scrollTo) navigate(el.dataset.scrollTo);
    },
    'open-cart': () => {
      const current = document.querySelector('.modal.show');
      const open = () => bootstrap.Offcanvas.getOrCreateInstance($('cartOffcanvas')).show();
      if (current) {
        current.addEventListener('hidden.bs.modal', open, { once: true });
        bootstrap.Modal.getOrCreateInstance(current).hide();
      } else open();
    },
    'cart-inc': (el) => {
      const l = BB.Cart.getCartLines().find((x) => x.key === el.dataset.key);
      if (l) BB.Cart.updateCartQuantity(l.key, l.qty + 1);
    },
    'cart-dec': async (el) => {
      const l = BB.Cart.getCartLines().find((x) => x.key === el.dataset.key);
      if (!l) return;
      if (l.qty <= 1) {
        actions['cart-remove'](el);
        return;
      }
      BB.Cart.updateCartQuantity(l.key, l.qty - 1);
    },
    'cart-remove': (el) => {
      const l = BB.Cart.getCartLines().find((x) => x.key === el.dataset.key);
      BB.Cart.removeFromCart(el.dataset.key);
      if (l) UI.toast(`${U.escapeHTML(l.name)} removed from cart.`, 'info');
    },
    'cart-clear': async () => {
      const offcanvas = bootstrap.Offcanvas.getOrCreateInstance($('cartOffcanvas'));
      offcanvas.hide();
      const ok = await UI.confirm('Remove <strong>all items</strong> from your cart? This cannot be undone.', { title: 'Clear cart?', okLabel: 'Clear cart' });
      if (ok) {
        BB.Cart.clearCart();
        UI.toast('Your cart has been cleared.', 'info');
      }
      offcanvas.show();
    },
    checkout: () => BB.Checkout.renderCheckout(),
    'whatsapp-cart': () => {
      if (BB.Cart.isEmpty()) return UI.toast('Your cart is empty.', 'warning');
      BB.WhatsApp.openWhatsApp(BB.WhatsApp.generateCartMessage(null), 'Order via WhatsApp');
    },
    'whatsapp-order': (el) => {
      const o = BB.Checkout.getOrderByRef(el.dataset.ref) || BB.Checkout.getLastOrder();
      if (!o) return UI.toast('Order not found on this device.', 'danger');
      BB.WhatsApp.openWhatsApp(BB.WhatsApp.generateCartMessage(o), `Send order ${o.reference}`);
    },
    'view-order': (el) => {
      const o = BB.Checkout.getOrderByRef(el.dataset.ref);
      if (o) BB.Checkout.renderOrderConfirmation(o);
    },
    'whatsapp-request': (el) => {
      const r = BB.ServiceRequests.getRequestByRef(el.dataset.ref) || BB.ServiceRequests.getLastRequest();
      if (!r) return UI.toast('Request not found on this device.', 'danger');
      const s = BB.Services.getById(r.serviceId) || { name: r.serviceName, category: 'digital' };
      BB.WhatsApp.openWhatsApp(BB.WhatsApp.generateServiceMessage(s, r), `Send request ${r.reference}`);
    },
    'request-to-cart': (el) => {
      const r = BB.ServiceRequests.getRequestByRef(el.dataset.ref) || BB.ServiceRequests.getLastRequest();
      if (r && BB.ServiceCart.addRequestToCart(r)) bump();
    },
    'open-records': (el) => openRecords(el.dataset.tab),
    'delete-order': async (el) => {
      const ok = await UI.confirm(`Delete order <strong>${U.escapeHTML(el.dataset.ref)}</strong> from this device? If you already sent it on WhatsApp, Bytebit still has the message.`, { title: 'Delete order?', okLabel: 'Delete' });
      if (ok) { BB.Checkout.deleteOrder(el.dataset.ref); UI.toast('Order deleted from this device.', 'info'); }
    },
    'delete-request': async (el) => {
      const ok = await UI.confirm(`Delete service request <strong>${U.escapeHTML(el.dataset.ref)}</strong> from this device?`, { title: 'Delete request?', okLabel: 'Delete' });
      if (ok) { BB.ServiceRequests.deleteRequest(el.dataset.ref); UI.toast('Request deleted from this device.', 'info'); }
    },
    'sr-remove-file': (el) => BB.ServiceRequests.removeFile(el.dataset.index),
    'wa-launch': () => BB.WhatsApp.launch(),
    'wa-copy': () => BB.WhatsApp.copyMessage(),
    'whatsapp-general': () => BB.WhatsApp.openWhatsApp(BB.WhatsApp.generateGeneralMessage(), 'Chat with Bytebit'),
    social: (el) => UI.toast(`Our ${U.escapeHTML(el.dataset.label)} page is coming soon. Chat with us on WhatsApp meanwhile!`, 'info'),
    'back-to-top': () => window.scrollTo({ top: 0, behavior: 'smooth' }),
    'reset-filters': () => {
      state = { ...DEFAULT_STATE, sort: state.sort, serviceTab: state.serviceTab };
      syncControls();
      renderShop();
    },
    'remove-filter': (el) => {
      const k = el.dataset.key;
      state[k] = DEFAULT_STATE[k];
      syncControls();
      renderShop();
    },
    'search-all': () => runGlobalSearch(),
    'new-request': () => BB.ServiceRequests.openRequestForm(''),
    'products-more': () => loadMoreProducts(),
    'products-all': () => navigate('shop'),
    'services-all': () => navigate('services'),
    'services-more': () => loadMoreServices(),
    rail: (el) => scrollRail(el.dataset.rail, Number(el.dataset.dir)),
    'featured-tab': (el) => {
      const isNew = el.dataset.tab === 'new';
      document.querySelectorAll('[data-action="featured-tab"]').forEach((b) => {
        const on = b === el;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on);
      });
      $('featuredGrid').classList.toggle('d-none', isNew);
      $('newArrivalsGrid').classList.toggle('d-none', !isNew);
      $('featuredRail').scrollTo({ left: 0 });
    }
  };

  /** Swap a broken photo for its local illustration. */
  function applyImageFallback(img) {
    if (!img.dataset.fallback) {
      img.classList.add('img-failed'); // e.g. carousel photos: the gradient slide shows instead
      return;
    }
    if (img.src.endsWith(img.dataset.fallback)) return;
    img.classList.add('is-fallback');
    img.classList.remove('fit-cover');
    img.classList.add('fit-contain');
    img.src = img.dataset.fallback;
  }

  function bindDelegation() {
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-action]');
      if (!el || el.tagName === 'INPUT') return;
      const fn = actions[el.dataset.action];
      if (fn) {
        e.preventDefault();
        fn(el, e);
      }
    });
    // Direct quantity typing in the cart.
    document.addEventListener('change', (e) => {
      const el = e.target.closest('[data-action="cart-qty-input"]');
      if (el) BB.Cart.updateCartQuantity(el.dataset.key, el.value);
      if (e.target.id === 'detailQty') e.target.value = U.clampQty(e.target.value);
    });
    // Fade images in once loaded (shimmer shows until then).
    document.addEventListener(
      'load',
      (e) => {
        if (e.target.tagName === 'IMG' && e.target.classList.contains('bb-img')) e.target.classList.add('loaded');
      },
      true
    );
    // Image fallback for missing/broken product photos.
    document.addEventListener(
      'error',
      (e) => {
        if (e.target.tagName === 'IMG') applyImageFallback(e.target);
      },
      true
    );
  }

  /* ================================================================== */
  /* Init                                                                */
  /* ================================================================== */
  function init() {
    try {
      loadState();
      BB.Cart.loadCart();

      populateFilterOptions();
      BB.Products.renderCategories('categoryGrid');
      BB.Products.renderFeatured('featuredGrid', 4);
      BB.Products.renderNewArrivals('newArrivalsGrid', 4);
      BB.Products.renderRecentlyViewed('recentGrid', 'recentlyViewed');
      BB.Services.renderServiceRows('popularServicesGrid', BB.Services.filterServices({ popularOnly: true })
        .sort((a, b) => (b.id === 'cctv-installation') - (a.id === 'cctv-installation')).slice(0, 6));
      renderServicesCatalogue();
      BB.Services.renderServices('cctvServicesGrid', { category: 'installation' });
      BB.Products.renderProducts('cctvProductsGrid', BB.Products.getAll().filter((p) => p.category === 'security'));
      syncControls();
      renderShop();
      renderBusinessInfo();
      updateCartBadges();

      bindDelegation();
      // Handle images that finished (or failed) before the listeners were attached.
      document.querySelectorAll('img[data-fallback], img.bb-img').forEach((img) => {
        if (!img.complete) return;
        if (img.naturalWidth) img.classList.add('loaded');
        else applyImageFallback(img);
      });
      bindShopControls();
      bindSearch();
      bindNavigation();
      bindModalReturn();
      BB.ServiceRequests.bindForm();
      BB.Checkout.bindForm();
      BB.WhatsApp.bind();
      bindContactForm();
      renderRoute();
      initReveal();

      document.addEventListener('bb:cart-changed', updateCartBadges);
      document.addEventListener('bb:recently-viewed-changed', () => BB.Products.renderRecentlyViewed('recentGrid', 'recentlyViewed'));
      document.addEventListener('bb:records-changed', () => {
        if ($('recordsModal').classList.contains('show') || previousModalId === 'recordsModal') renderRecords();
      });
      $('cartOffcanvas').addEventListener('show.bs.offcanvas', () => BB.Cart.renderCart());
      // Keep the cart in sync across tabs.
      window.addEventListener('storage', (e) => {
        if (e.key && e.key.endsWith(S.KEYS.CART)) {
          BB.Cart.loadCart();
          updateCartBadges();
        }
      });
    } catch (err) {
      console.error('[Bytebit] Initialisation error', err);
      UI.toast('Something went wrong loading the shop. Please refresh the page.', 'danger', { delay: 8000 });
    } finally {
      const loader = $('pageLoader');
      loader.classList.add('hide');
      setTimeout(() => loader.remove(), 400);
      document.body.classList.remove('is-loading');
      document.body.dataset.ready = '1';
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window.BB = window.BB || {});
