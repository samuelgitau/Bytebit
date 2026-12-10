/**
 * BYTEBIT – Guest checkout & local order management
 * -------------------------------------------------
 * No accounts. The customer fills in contact and delivery details,
 * chooses a (demonstration) payment option and confirms. The order is
 * saved in LocalStorage with status "Pending confirmation" and can be
 * sent to Bytebit on WhatsApp. No payment is processed online.
 *
 * Future backend: replace saveOrder()/getOrders() with API calls; the
 * order object below is already shaped for a REST endpoint.
 */
(function (BB) {
  'use strict';

  const U = BB.Utils;
  const S = BB.Storage;
  const $ = (id) => document.getElementById(id);
  let lastOrder = null;

  /* ------------------------------------------------------------------ */
  /* Storage                                                             */
  /* ------------------------------------------------------------------ */
  function getOrders() {
    return S.loadData(S.KEYS.ORDERS, [], 'local', Array.isArray).filter((o) => o && o.reference);
  }

  function getOrderByRef(ref) {
    return getOrders().find((o) => o.reference === ref) || null;
  }

  function saveOrder(order) {
    const all = getOrders();
    all.unshift(order);
    const persisted = S.saveData(S.KEYS.ORDERS, all);
    U.emit('bb:records-changed');
    return persisted;
  }

  function deleteOrder(ref) {
    S.saveData(S.KEYS.ORDERS, getOrders().filter((o) => o.reference !== ref));
    U.emit('bb:records-changed');
  }

  /** Unique reference, e.g. BB-ORD-261209-X4TM7 */
  function generateOrderReference() {
    const existing = new Set(getOrders().map((o) => o.reference));
    let ref;
    do {
      ref = `BB-ORD-${U.dateStamp()}-${U.randomCode(5)}`;
    } while (existing.has(ref));
    return ref;
  }

  /* ------------------------------------------------------------------ */
  /* Form                                                                */
  /* ------------------------------------------------------------------ */
  function readForm() {
    const fulfilment = (document.querySelector('input[name="coFulfilment"]:checked') || {}).value || 'collection';
    const payment = (document.querySelector('input[name="coPayment"]:checked') || {}).value || '';
    return {
      name: $('coName').value.trim(),
      phone: $('coPhone').value.trim(),
      email: $('coEmail').value.trim(),
      fulfilment,
      location: $('coLocation').value.trim(),
      payment,
      instructions: $('coInstructions').value.trim(),
      remember: $('coRemember').checked
    };
  }

  function validateCheckout(d = readForm()) {
    const errors = {};
    if (d.name.length < 2) errors.coName = 'Please enter your full name.';
    if (!U.normalisePhone(d.phone)) errors.coPhone = 'Enter a valid Kenyan phone number, e.g. 0712 345 678.';
    if (d.email && !U.isValidEmail(d.email)) errors.coEmail = 'Enter a valid email address or leave it blank.';
    if (d.fulfilment === 'delivery' && d.location.length < 3) errors.coLocation = 'Enter your delivery location (estate, street or landmark).';
    if (!BB.Config.paymentMethods.some((m) => m.id === d.payment)) errors.coPaymentGroup = 'Choose a payment option.';
    if (/\b(password|otp|pin\s*(is|:)|my\s+pin)\b/i.test(d.instructions)) errors.coInstructions = 'Please do not include passwords, PINs or OTPs.';
    return { valid: Object.keys(errors).length === 0, errors };
  }

  function saveDraft() {
    const d = readForm();
    delete d.remember;
    S.saveData(S.KEYS.CHECKOUT_DRAFT, d, 'session');
  }

  function restoreForm() {
    const draft = S.loadData(S.KEYS.CHECKOUT_DRAFT, null, 'session', (v) => v && typeof v === 'object');
    const prefs = S.loadData(S.KEYS.CHECKOUT_PREFS, null, 'local', (v) => v && typeof v === 'object');
    const src = draft || prefs || {};
    $('coName').value = src.name || '';
    $('coPhone').value = src.phone || '';
    $('coEmail').value = src.email || '';
    $('coLocation').value = src.location || '';
    $('coInstructions').value = (draft && draft.instructions) || '';
    $('coRemember').checked = !!prefs;
    const f = document.querySelector(`input[name="coFulfilment"][value="${src.fulfilment === 'delivery' ? 'delivery' : 'collection'}"]`);
    if (f) f.checked = true;
    const p = src.payment && document.querySelector(`input[name="coPayment"][value="${src.payment}"]`);
    document.querySelectorAll('input[name="coPayment"]').forEach((r) => (r.checked = false));
    if (p) p.checked = true;
    updateFulfilmentUI();
    updatePaymentNote();
  }

  function updateFulfilmentUI() {
    const delivery = readForm().fulfilment === 'delivery';
    $('coLocationWrap').classList.toggle('d-none', !delivery);
    if (!$('checkoutModal').classList.contains('show')) return;
    renderCheckoutSummary();
  }

  function updatePaymentNote() {
    const m = BB.Config.paymentMethods.find((x) => x.id === readForm().payment);
    $('coPaymentNote').textContent = m ? m.note : '';
  }

  /* ------------------------------------------------------------------ */
  /* Summary                                                             */
  /* ------------------------------------------------------------------ */
  function computeDelivery(fulfilment) {
    if (fulfilment !== 'delivery') return { applicable: false, fee: 0, label: 'Collection – free' };
    if (typeof BB.Config.deliveryFee === 'number') return { applicable: true, fee: BB.Config.deliveryFee, label: U.formatKES(BB.Config.deliveryFee) };
    return { applicable: true, fee: null, label: 'To be confirmed' };
  }

  function summaryHTML(lines, totals, delivery) {
    const e = U.escapeHTML;
    const products = lines.filter((l) => l.type === 'product');
    const services = lines.filter((l) => l.type === 'service');
    const row = (l) => `
      <li class="summary-line">
        <div class="min-w-0">
          <div class="fw-semibold text-truncate">${e(l.name)}</div>
          <div class="small text-body-secondary">${l.qty} × ${l.quote ? 'Price to be confirmed' : U.formatKES(l.unitPrice)}${l.details ? ' · ' + e(l.details) : ''}</div>
        </div>
        <div class="text-end fw-semibold">${l.quote ? '<span class="quote-badge">Quote</span>' : U.formatKES(l.subtotal)}</div>
      </li>`;
    const grand = totals.total + (typeof delivery.fee === 'number' ? delivery.fee : 0);
    return `
      ${products.length ? `<h4 class="summary-group"><i class="bi bi-box-seam"></i> Physical products</h4><ul class="list-unstyled mb-3">${products.map(row).join('')}</ul>` : ''}
      ${services.length ? `<h4 class="summary-group"><i class="bi bi-pc-display-horizontal"></i> Cyber services</h4><ul class="list-unstyled mb-3">${services.map(row).join('')}</ul>` : ''}
      <dl class="totals">
        <div><dt>Products subtotal</dt><dd>${U.formatKES(totals.productsSubtotal)}</dd></div>
        <div><dt>Services subtotal</dt><dd>${U.formatKES(totals.servicesSubtotal)}</dd></div>
        <div><dt>${delivery.applicable ? 'Delivery fee' : 'Fulfilment'}</dt><dd>${e(delivery.label)}</dd></div>
        <div class="grand"><dt>Grand total</dt><dd>${U.formatKES(grand)}</dd></div>
      </dl>
      ${totals.quoteCount || delivery.fee === null ? `
        <div class="alert alert-warning small mb-0 d-flex gap-2"><i class="bi bi-hourglass-split"></i>
          <div>${totals.quoteCount ? `<strong>${totals.quoteCount}</strong> item${totals.quoteCount === 1 ? '' : 's'} awaiting quotation. ` : ''}${delivery.fee === null ? 'Delivery fee will be confirmed by Bytebit. ' : ''}These are not included in the grand total.</div>
        </div>` : ''}`;
  }

  function renderCheckoutSummary() {
    const lines = BB.Cart.getCartLines();
    const totals = BB.Cart.calculateCartTotal(lines);
    const delivery = computeDelivery(readForm().fulfilment);
    $('checkoutSummary').innerHTML = summaryHTML(lines, totals, delivery);
  }

  /** Open the checkout modal with the current cart. */
  function renderCheckout() {
    if (BB.Cart.isEmpty()) {
      BB.UI.toast('Your cart is empty. Add a product or service first.', 'warning');
      return;
    }
    BB.UI.clearErrors($('checkoutForm'));
    restoreForm();
    renderCheckoutSummary();
    BB.UI.showModal('checkoutModal');
  }

  /* ------------------------------------------------------------------ */
  /* Order creation                                                      */
  /* ------------------------------------------------------------------ */
  function buildOrder(d) {
    const lines = BB.Cart.getCartLines();
    const totals = BB.Cart.calculateCartTotal(lines);
    const delivery = computeDelivery(d.fulfilment);
    const method = BB.Config.paymentMethods.find((m) => m.id === d.payment);
    const toItem = (l) => ({
      id: l.id,
      name: l.name,
      ...(l.type === 'product' ? { brand: l.brand } : { category: l.category, details: l.details || '' }),
      quantity: l.qty,
      unitPrice: l.unitPrice,
      subtotal: l.subtotal,
      pricing: l.quote ? 'Awaiting quotation' : 'Fixed'
    });
    return {
      reference: generateOrderReference(),
      createdAt: new Date().toISOString(),
      status: 'Pending confirmation',
      paymentStatus: 'Not paid – demonstration payment option',
      customer: {
        name: d.name,
        phone: U.normalisePhone(d.phone),
        email: d.email || null
      },
      fulfilment: {
        method: d.fulfilment,
        location: d.fulfilment === 'delivery' ? d.location : 'Collect at ' + BB.Config.business.location,
        deliveryFee: delivery.fee,
        deliveryFeeStatus: delivery.applicable ? (delivery.fee === null ? 'To be confirmed' : 'Fixed') : 'Not applicable'
      },
      paymentMethod: method ? method.label : '',
      instructions: d.instructions || '',
      products: lines.filter((l) => l.type === 'product').map(toItem),
      services: lines.filter((l) => l.type === 'service').map(toItem),
      quoteItems: lines.filter((l) => l.quote).map((l) => l.name),
      totals: {
        productsSubtotal: totals.productsSubtotal,
        servicesSubtotal: totals.servicesSubtotal,
        deliveryFee: typeof delivery.fee === 'number' ? delivery.fee : 0,
        grandTotal: totals.total + (typeof delivery.fee === 'number' ? delivery.fee : 0),
        excludesQuotes: totals.quoteCount > 0,
        excludesDelivery: delivery.fee === null
      }
    };
  }

  function processCheckout() {
    const form = $('checkoutForm');
    BB.UI.clearErrors(form);
    if (BB.Cart.isEmpty()) {
      BB.UI.toast('Your cart is empty.', 'warning');
      return null;
    }
    const d = readForm();
    const { valid, errors } = validateCheckout(d);
    if (!valid) {
      BB.UI.showErrors(form, errors);
      BB.UI.toast('Please check the highlighted fields.', 'warning');
      return null;
    }

    const btn = $('placeOrderBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Saving order…';

    const order = buildOrder(d);
    const persisted = saveOrder(order);

    // Consent-based storage of contact details for next time.
    if (d.remember) {
      S.saveData(S.KEYS.CHECKOUT_PREFS, { name: d.name, phone: order.customer.phone, email: d.email, fulfilment: d.fulfilment, location: d.location, payment: d.payment });
    } else {
      S.removeData(S.KEYS.CHECKOUT_PREFS);
    }
    S.removeData(S.KEYS.CHECKOUT_DRAFT, 'session');

    BB.Cart.clearCart();
    lastOrder = order;

    // Brief delay gives clear feedback that something happened.
    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = '<i class="bi bi-bag-check"></i> Confirm Order';
      renderOrderConfirmation(order, persisted);
    }, 450);
    return order;
  }

  function renderOrderConfirmation(order, persisted = true) {
    const e = U.escapeHTML;
    const itemRow = (i) => `
      <li class="summary-line">
        <div class="min-w-0"><div class="fw-semibold">${e(i.name)}</div>
        <div class="small text-body-secondary">${i.quantity} × ${i.unitPrice == null ? 'Price to be confirmed' : U.formatKES(i.unitPrice)}</div></div>
        <div class="fw-semibold">${i.subtotal == null ? '<span class="quote-badge">Quote</span>' : U.formatKES(i.subtotal)}</div>
      </li>`;
    $('orderModalBody').innerHTML = `
      <div class="text-center">
        <div class="success-icon"><i class="bi bi-bag-check"></i></div>
        <h2 class="h3 fw-bold mt-3" id="orderModalLabel">Thank you, ${e(order.customer.name.split(' ')[0])}!</h2>
        <p class="mb-1">Your order has been created. Reference:</p>
        <p class="ref-code">${e(order.reference)}</p>
        <span class="badge bg-warning-subtle text-warning-emphasis"><i class="bi bi-hourglass-split"></i> ${e(order.status)}</span>
      </div>
      <div class="alert alert-info small d-flex gap-2 mt-4">
        <i class="bi bi-info-circle-fill fs-5"></i>
        <div>Your order is saved <strong>${persisted ? 'on this device only' : 'for this visit only'}</strong> and has <strong>not</strong> been sent to Bytebit yet. No payment has been taken. Tap <strong>Send Order on WhatsApp</strong> so Bytebit can confirm availability, ${order.quoteItems.length ? 'quote prices, ' : ''}${order.totals.excludesDelivery ? 'the delivery fee, ' : ''}and share ${e(order.paymentMethod)} payment details.</div>
      </div>
      <div class="row g-3">
        <div class="col-md-6">
          <h3 class="h6 fw-bold">Order details</h3>
          ${order.products.length ? `<h4 class="summary-group">Physical products</h4><ul class="list-unstyled">${order.products.map(itemRow).join('')}</ul>` : ''}
          ${order.services.length ? `<h4 class="summary-group">Cyber services</h4><ul class="list-unstyled">${order.services.map(itemRow).join('')}</ul>` : ''}
          <dl class="totals">
            <div><dt>Products</dt><dd>${U.formatKES(order.totals.productsSubtotal)}</dd></div>
            <div><dt>Services</dt><dd>${U.formatKES(order.totals.servicesSubtotal)}</dd></div>
            <div><dt>Delivery</dt><dd>${order.fulfilment.method === 'delivery' ? (order.fulfilment.deliveryFee == null ? 'To be confirmed' : U.formatKES(order.fulfilment.deliveryFee)) : 'Collection'}</dd></div>
            <div class="grand"><dt>Grand total</dt><dd>${U.formatKES(order.totals.grandTotal)}</dd></div>
          </dl>
        </div>
        <div class="col-md-6">
          <h3 class="h6 fw-bold">Customer</h3>
          <dl class="summary-list">
            <div><dt>Name</dt><dd>${e(order.customer.name)}</dd></div>
            <div><dt>Phone</dt><dd>${e(order.customer.phone)}</dd></div>
            ${order.customer.email ? `<div><dt>Email</dt><dd>${e(order.customer.email)}</dd></div>` : ''}
            <div><dt>${order.fulfilment.method === 'delivery' ? 'Deliver to' : 'Collection'}</dt><dd>${e(order.fulfilment.location)}</dd></div>
            <div><dt>Payment</dt><dd>${e(order.paymentMethod)}</dd></div>
            <div><dt>Date</dt><dd>${e(U.formatDateTime(order.createdAt))}</dd></div>
          </dl>
        </div>
      </div>
      <div class="d-grid gap-2 mt-2">
        <button type="button" class="btn btn-whatsapp btn-lg" data-action="whatsapp-order" data-ref="${e(order.reference)}"><i class="bi bi-whatsapp"></i> Send Order on WhatsApp</button>
        <div class="d-flex gap-2 flex-wrap">
          <button type="button" class="btn btn-outline-navy flex-fill" data-action="open-records" data-tab="orders"><i class="bi bi-clock-history"></i> My Orders</button>
          <button type="button" class="btn btn-accent flex-fill" data-action="goto" data-target="shop" data-bs-dismiss="modal">Continue Shopping</button>
        </div>
      </div>`;
    BB.UI.showModal('orderModal');
  }

  function renderPaymentOptions() {
    $('coPaymentOptions').innerHTML = BB.Config.paymentMethods
      .map((m) => `
        <div class="col-sm-4">
          <input type="radio" class="btn-check" name="coPayment" id="pay-${m.id}" value="${m.id}" autocomplete="off">
          <label class="btn option-tile w-100" for="pay-${m.id}"><i class="bi ${m.icon}"></i><span>${U.escapeHTML(m.label)}</span></label>
        </div>`)
      .join('');
  }

  function bindForm() {
    renderPaymentOptions();
    const form = $('checkoutForm');
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      processCheckout();
    });
    form.addEventListener('input', U.debounce(saveDraft, 300));
    form.addEventListener('change', (ev) => {
      if (ev.target.name === 'coFulfilment') updateFulfilmentUI();
      if (ev.target.name === 'coPayment') updatePaymentNote();
      saveDraft();
    });
  }

  BB.Checkout = {
    renderCheckout,
    renderCheckoutSummary,
    validateCheckout,
    processCheckout,
    generateOrderReference,
    saveOrder,
    getOrders,
    getOrderByRef,
    deleteOrder,
    renderOrderConfirmation,
    computeDelivery,
    bindForm,
    getLastOrder: () => lastOrder
  };
})(window.BB = window.BB || {});
