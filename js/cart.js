/**
 * BYTEBIT – Shared shopping cart (products + cyber services)
 * ----------------------------------------------------------
 * One cart per browser, persisted in LocalStorage. The cart stores only
 * references (type, id, quantity, details); names and prices are read
 * from the catalogue files so price edits apply immediately.
 *
 * Quote-based services are kept in the cart as "Price to be confirmed"
 * and are excluded from the grand total.
 */
(function (BB) {
  'use strict';

  const U = BB.Utils;
  const S = BB.Storage;

  /** @type {{key:string,type:'product'|'service',id:string,qty:number,details:string,addedAt:string}[]} */
  let items = [];

  /* ------------------------------------------------------------------ */
  /* Persistence                                                         */
  /* ------------------------------------------------------------------ */
  function isValidItem(it) {
    if (!it || typeof it !== 'object') return false;
    if (it.type !== 'product' && it.type !== 'service') return false;
    if (typeof it.id !== 'string' || typeof it.key !== 'string') return false;
    const exists = it.type === 'product' ? BB.Products.getById(it.id) : BB.Services.getById(it.id);
    return !!exists;
  }

  function loadCart() {
    const raw = S.loadData(S.KEYS.CART, [], 'local', Array.isArray);
    items = raw.filter(isValidItem).map((it) => ({
      key: it.key,
      type: it.type,
      id: it.id,
      qty: U.clampQty(it.qty),
      details: typeof it.details === 'string' ? it.details.slice(0, 500) : '',
      addedAt: it.addedAt || new Date().toISOString()
    }));
    // Drop products that have since gone out of stock.
    items = items.filter((it) => it.type !== 'product' || BB.Products.isPurchasable(BB.Products.getById(it.id)));
    return items;
  }

  function saveCart() {
    S.saveData(S.KEYS.CART, items);
    U.emit('bb:cart-changed', { count: getItemCount() });
  }

  /* ------------------------------------------------------------------ */
  /* Mutations                                                           */
  /* ------------------------------------------------------------------ */
  function makeKey(type, id, details) {
    if (!details) return `${type}:${id}`;
    // Simple stable hash so the same service with different requirements
    // becomes a separate cart line.
    let h = 0;
    for (let i = 0; i < details.length; i++) h = (h * 31 + details.charCodeAt(i)) | 0;
    return `${type}:${id}:${(h >>> 0).toString(36)}`;
  }

  /**
   * Add a product or service to the cart.
   * @returns {boolean} success
   */
  function addToCart(type, id, qty = 1, details = '') {
    const ref = type === 'product' ? BB.Products.getById(id) : BB.Services.getById(id);
    if (!ref) return false;
    if (type === 'product' && !BB.Products.isPurchasable(ref)) return false;
    const cleanDetails = String(details || '').trim().slice(0, 500);
    const key = makeKey(type, id, cleanDetails);
    const existing = items.find((it) => it.key === key);
    if (existing) {
      existing.qty = U.clampQty(existing.qty + U.clampQty(qty));
    } else {
      items.push({ key, type, id, qty: U.clampQty(qty), details: cleanDetails, addedAt: new Date().toISOString() });
    }
    saveCart();
    return true;
  }

  function removeFromCart(key) {
    const before = items.length;
    items = items.filter((it) => it.key !== key);
    if (items.length !== before) saveCart();
  }

  function updateCartQuantity(key, qty) {
    const it = items.find((x) => x.key === key);
    if (!it) return;
    const n = parseInt(qty, 10);
    if (!Number.isFinite(n) || n < 1) {
      removeFromCart(key);
      return;
    }
    it.qty = U.clampQty(n);
    saveCart();
  }

  function clearCart() {
    items = [];
    saveCart();
  }

  /* ------------------------------------------------------------------ */
  /* Calculations                                                        */
  /* ------------------------------------------------------------------ */
  /** Resolve cart items into display/order lines with live prices. */
  function getCartLines() {
    return items.map((it) => {
      if (it.type === 'product') {
        const p = BB.Products.getById(it.id);
        return {
          key: it.key, type: 'product', id: p.id, qty: it.qty, name: p.name, brand: p.brand,
          image: BB.Products.imageSrc(p), fallback: p.fallback, details: it.details,
          unitPrice: p.price, subtotal: p.price * it.qty, quote: false
        };
      }
      const s = BB.Services.getById(it.id);
      const fixed = BB.Services.hasFixedPrice(s);
      return {
        key: it.key, type: 'service', id: s.id, qty: it.qty, name: s.name, icon: s.icon,
        category: BB.Services.getCategory(s.category).short, unit: s.unit, quantityLabel: s.quantityLabel,
        details: it.details, unitPrice: fixed ? s.price : null, subtotal: fixed ? s.price * it.qty : null, quote: !fixed
      };
    });
  }

  function calculateCartTotal(lines = getCartLines()) {
    let productsSubtotal = 0;
    let servicesSubtotal = 0;
    let quoteCount = 0;
    lines.forEach((l) => {
      if (l.quote) quoteCount++;
      else if (l.type === 'product') productsSubtotal += l.subtotal;
      else servicesSubtotal += l.subtotal;
    });
    return {
      productsSubtotal,
      servicesSubtotal,
      total: productsSubtotal + servicesSubtotal,
      quoteCount,
      lineCount: lines.length,
      itemCount: lines.reduce((n, l) => n + l.qty, 0)
    };
  }

  const getItemCount = () => items.reduce((n, it) => n + it.qty, 0);
  const isEmpty = () => items.length === 0;
  const hasPhysicalProducts = () => items.some((it) => it.type === 'product');

  /* ------------------------------------------------------------------ */
  /* Rendering (cart offcanvas)                                          */
  /* ------------------------------------------------------------------ */
  function qtyControl(l) {
    return `
      <div class="qty-selector qty-sm" role="group" aria-label="Quantity for ${U.escapeHTML(l.name)}">
        <button type="button" class="btn" data-action="cart-dec" data-key="${U.escapeHTML(l.key)}" aria-label="Decrease"><i class="bi bi-dash"></i></button>
        <input type="number" min="1" max="${BB.Config.maxQuantity}" value="${l.qty}" data-action="cart-qty-input" data-key="${U.escapeHTML(l.key)}" aria-label="Quantity" inputmode="numeric">
        <button type="button" class="btn" data-action="cart-inc" data-key="${U.escapeHTML(l.key)}" aria-label="Increase"><i class="bi bi-plus"></i></button>
      </div>`;
  }

  function productLineHTML(l) {
    const e = U.escapeHTML;
    return `
      <li class="cart-line">
        <img src="${e(l.image)}" data-fallback="${e(l.fallback)}" alt="${e(l.name)}" class="cart-thumb" width="64" height="64" referrerpolicy="no-referrer">
        <div class="flex-grow-1 min-w-0">
          <div class="d-flex justify-content-between gap-2">
            <div class="min-w-0">
              <div class="cart-name">${e(l.name)}</div>
              <div class="cart-meta">${e(l.brand)} · ${U.formatKES(l.unitPrice)} each</div>
            </div>
            <button type="button" class="btn btn-link text-danger p-0 cart-remove" data-action="cart-remove" data-key="${e(l.key)}" aria-label="Remove ${e(l.name)}"><i class="bi bi-trash3"></i></button>
          </div>
          <div class="d-flex justify-content-between align-items-center mt-2">
            ${qtyControl(l)}
            <span class="cart-subtotal">${U.formatKES(l.subtotal)}</span>
          </div>
        </div>
      </li>`;
  }

  function serviceLineHTML(l) {
    const e = U.escapeHTML;
    const price = l.quote
      ? '<span class="quote-badge"><i class="bi bi-hourglass-split"></i> Price to be confirmed</span>'
      : `<span class="cart-subtotal">${U.formatKES(l.subtotal)}</span>`;
    return `
      <li class="cart-line">
        <span class="cart-service-icon"><i class="bi ${e(l.icon)}"></i></span>
        <div class="flex-grow-1 min-w-0">
          <div class="d-flex justify-content-between gap-2">
            <div class="min-w-0">
              <div class="cart-name">${e(l.name)}</div>
              <div class="cart-meta">${e(l.category)} · ${l.quote ? 'Awaiting quotation' : U.formatKES(l.unitPrice) + ' ' + e(l.unit)}</div>
              ${l.details ? `<div class="cart-details"><i class="bi bi-card-text"></i> ${e(l.details)}</div>` : ''}
            </div>
            <button type="button" class="btn btn-link text-danger p-0 cart-remove" data-action="cart-remove" data-key="${e(l.key)}" aria-label="Remove ${e(l.name)}"><i class="bi bi-trash3"></i></button>
          </div>
          <div class="d-flex justify-content-between align-items-center mt-2 gap-2">
            <div class="d-flex align-items-center gap-2">
              ${qtyControl(l)}
              <span class="cart-meta d-none d-sm-inline">${e(l.quantityLabel ? l.quantityLabel.replace('Number of ', '') : 'qty')}</span>
            </div>
            ${price}
          </div>
        </div>
      </li>`;
  }

  function renderCart() {
    const body = document.getElementById('cartBody');
    const footer = document.getElementById('cartFooter');
    if (!body || !footer) return;
    const lines = getCartLines();

    if (!lines.length) {
      body.innerHTML = `
        <div class="empty-cart text-center">
          <img src="assets/images/empty-cart.svg" alt="" width="180" height="150" class="mb-3">
          <h3 class="h5 fw-bold">Your cart is empty</h3>
          <p class="text-body-secondary small mb-4">Browse our technology accessories or add a cyber service to get started.</p>
          <div class="d-grid gap-2">
            <button type="button" class="btn btn-accent" data-action="goto" data-target="shop" data-bs-dismiss="offcanvas">Shop Products</button>
            <button type="button" class="btn btn-outline-navy" data-action="goto" data-target="services" data-bs-dismiss="offcanvas">Explore Cyber Services</button>
          </div>
        </div>`;
      footer.classList.add('d-none');
      return;
    }

    const products = lines.filter((l) => l.type === 'product');
    const services = lines.filter((l) => l.type === 'service');
    const totals = calculateCartTotal(lines);

    body.innerHTML = `
      ${products.length ? `
        <h3 class="cart-group-title"><i class="bi bi-box-seam"></i> Physical Products <span>${products.length}</span></h3>
        <ul class="list-unstyled cart-list">${products.map(productLineHTML).join('')}</ul>` : ''}
      ${services.length ? `
        <h3 class="cart-group-title"><i class="bi bi-pc-display-horizontal"></i> Cyber Services <span>${services.length}</span></h3>
        <ul class="list-unstyled cart-list">${services.map(serviceLineHTML).join('')}</ul>` : ''}
      <button type="button" class="btn btn-sm btn-outline-danger mt-1" data-action="cart-clear"><i class="bi bi-x-circle"></i> Clear cart</button>`;

    footer.classList.remove('d-none');
    footer.querySelector('[data-cart="products"]').textContent = U.formatKES(totals.productsSubtotal);
    footer.querySelector('[data-cart="services"]').textContent = U.formatKES(totals.servicesSubtotal);
    footer.querySelector('[data-cart="total"]').textContent = U.formatKES(totals.total);
    const quoteRow = footer.querySelector('[data-cart="quote-row"]');
    quoteRow.classList.toggle('d-none', totals.quoteCount === 0);
    footer.querySelector('[data-cart="quotes"]').textContent =
      `${totals.quoteCount} item${totals.quoteCount === 1 ? '' : 's'} awaiting quotation (not included in total)`;
  }

  BB.Cart = {
    loadCart,
    saveCart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    getCartLines,
    calculateCartTotal,
    getItemCount,
    isEmpty,
    hasPhysicalProducts,
    renderCart
  };
})(window.BB = window.BB || {});
