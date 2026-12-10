/**
 * BYTEBIT – WhatsApp integration
 * ------------------------------
 * Builds readable order / enquiry messages and opens WhatsApp's
 * click-to-chat link (https://wa.me/<number>?text=<encoded message>).
 *
 * Messages are NEVER sent automatically: the customer always sees an
 * editable preview first, and WhatsApp itself requires them to press Send.
 */
(function (BB) {
  'use strict';

  const U = BB.Utils;
  const LINE = '------------------------------';

  function buildLink(message) {
    return `https://wa.me/${BB.Config.business.whatsappIntl}?text=${encodeURIComponent(message)}`;
  }

  /* ------------------------------------------------------------------ */
  /* Message generators                                                  */
  /* ------------------------------------------------------------------ */
  function generateGeneralMessage() {
    return [
      `Hello ${BB.Config.business.shortName}! 👋`,
      '',
      'I found you through your website and would like some help with:',
      '',
      '(type your question here)'
    ].join('\n');
  }

  function generateProductMessage(product, qty = 1) {
    const q = U.clampQty(qty);
    return [
      `Hello ${BB.Config.business.shortName}! 👋`,
      '',
      'I would like to enquire about this product:',
      '',
      `🛒 *${product.brand} ${product.name}*`,
      `Category: ${product.subcategory}`,
      `Unit price: ${U.formatKES(product.price)}`,
      `Quantity: ${q}`,
      `Subtotal: ${U.formatKES(product.price * q)}`,
      '',
      'Is it available? Please share delivery/collection options.',
      '',
      'Name: ',
      'Phone: '
    ].join('\n');
  }

  function generateServiceMessage(service, request) {
    const fixed = BB.Services.hasFixedPrice(service);
    const lines = [`Hello ${BB.Config.business.shortName}! 👋`, ''];
    if (!request) {
      lines.push(
        'I would like to enquire about this cyber service:',
        '',
        `🖨️ *${service.name}*`,
        `Category: ${BB.Services.getCategory(service.category).name}`,
        `Price: ${fixed ? U.formatKES(service.price) + ' ' + service.unit : 'Please send me a quote'}`,
        '',
        'My requirements: ',
        '',
        'Name: ',
        'Phone: '
      );
      return lines.join('\n');
    }
    lines.push(
      '*CYBER SERVICE REQUEST*',
      `Reference: *${request.reference}*`,
      `Status: ${request.status}`,
      LINE,
      `Service: *${request.serviceName}*`,
      `Category: ${request.serviceCategory}`
    );
    if (request.quantityLabel) lines.push(`${request.quantityLabel}: ${request.quantity}`);
    lines.push(
      request.pricing.type === 'fixed'
        ? `Unit price: ${U.formatKES(request.pricing.unitPrice)} ${request.pricing.unit}\nEstimated total: ${U.formatKES(request.pricing.estimatedTotal)}`
        : 'Price: Awaiting quotation'
    );
    lines.push('', '*Requirements:*', request.description);
    if (request.preferredDate) lines.push('', `Preferred completion date: ${request.preferredDate}`);
    if (request.instructions) lines.push('', `Additional instructions: ${request.instructions}`);
    if (request.documents && request.documents.length) {
      lines.push('', `Documents to share (${request.documents.length}): ${request.documents.join(', ')}`, '(I will attach them in this chat.)');
    }
    lines.push(LINE, `Name: ${request.customer.name}`, `Phone: ${request.customer.phone}`, '', 'Please confirm. Thank you!');
    return lines.join('\n');
  }

  function itemLine(i, idx) {
    const price = i.unitPrice == null ? 'Price to be confirmed' : `${U.formatKES(i.unitPrice)} each = ${U.formatKES(i.subtotal)}`;
    const brand = i.brand ? `${i.brand} ` : '';
    let s = `${idx + 1}. ${brand}${i.name} × ${i.quantity}\n   ${price}`;
    if (i.details) s += `\n   Details: ${i.details}`;
    return s;
  }

  /**
   * Cart / order message. Pass a saved order for the full version with
   * customer details; with no order, the current cart is summarised and
   * the customer fills in their details in the preview.
   */
  function generateCartMessage(order) {
    let products, services, totals, quoteItems;
    if (order) {
      ({ products, services, totals, quoteItems } = order);
    } else {
      const lines = BB.Cart.getCartLines();
      const t = BB.Cart.calculateCartTotal(lines);
      const toItem = (l) => ({ name: l.name, brand: l.brand, quantity: l.qty, unitPrice: l.unitPrice, subtotal: l.subtotal, details: l.details });
      products = lines.filter((l) => l.type === 'product').map(toItem);
      services = lines.filter((l) => l.type === 'service').map(toItem);
      quoteItems = lines.filter((l) => l.quote).map((l) => l.name);
      totals = { productsSubtotal: t.productsSubtotal, servicesSubtotal: t.servicesSubtotal, deliveryFee: 0, grandTotal: t.total, excludesQuotes: t.quoteCount > 0, excludesDelivery: false };
    }

    const out = [`Hello ${BB.Config.business.shortName}! 👋`, '', order ? '*NEW ORDER*' : '*ORDER REQUEST*'];
    if (order) out.push(`Reference: *${order.reference}*`, `Status: ${order.status}`);
    out.push(LINE);
    if (products.length) out.push('*Physical products*', ...products.map(itemLine), '');
    if (services.length) out.push('*Cyber services*', ...services.map(itemLine), '');
    out.push(`Products subtotal: ${U.formatKES(totals.productsSubtotal)}`, `Services subtotal: ${U.formatKES(totals.servicesSubtotal)}`);
    if (order && order.fulfilment.method === 'delivery') {
      out.push(`Delivery fee: ${order.fulfilment.deliveryFee == null ? 'To be confirmed' : U.formatKES(order.fulfilment.deliveryFee)}`);
    }
    out.push(`*Grand total: ${U.formatKES(totals.grandTotal)}*`);
    if (quoteItems.length) out.push(`Awaiting quotation (not in total): ${quoteItems.join(', ')}`);
    out.push(LINE);

    if (order) {
      out.push(`Name: ${order.customer.name}`, `Phone: ${order.customer.phone}`);
      if (order.customer.email) out.push(`Email: ${order.customer.email}`);
      out.push(order.fulfilment.method === 'delivery' ? `Delivery to: ${order.fulfilment.location}` : 'Fulfilment: Collect at the shop');
      out.push(`Payment option: ${order.paymentMethod}`);
      if (order.instructions) out.push(`Instructions: ${order.instructions}`);
    } else {
      out.push('Name: ', 'Phone: ', 'Delivery location / Collection: ');
    }
    out.push('', 'Please confirm availability and payment details. Thank you!');
    return out.join('\n');
  }

  /* ------------------------------------------------------------------ */
  /* Preview + open                                                      */
  /* ------------------------------------------------------------------ */
  /**
   * Show the editable preview. WhatsApp opens only when the customer
   * clicks "Open WhatsApp".
   */
  function openWhatsApp(message, title = 'Review your WhatsApp message') {
    const ta = document.getElementById('waMessage');
    document.getElementById('waModalLabel').textContent = title;
    ta.value = message;
    updateCount();
    BB.UI.showModal('waModal', { returnToPrevious: true });
    return buildLink(message);
  }

  function updateCount() {
    const ta = document.getElementById('waMessage');
    document.getElementById('waCharCount').textContent = `${ta.value.length} characters`;
  }

  function launch() {
    const text = document.getElementById('waMessage').value.trim();
    if (!text) {
      BB.UI.toast('Your message is empty.', 'warning');
      return null;
    }
    const url = buildLink(text);
    // Note: passing 'noopener' makes window.open return null in modern browsers,
    // so we detach the opener manually instead.
    const win = window.open(url, '_blank');
    if (win) {
      try { win.opener = null; } catch (e) { /* ignore */ }
    }
    if (!win) {
      // Pop-up blocked (or sandboxed preview): fall back to same-tab navigation link.
      const a = document.getElementById('waFallbackLink');
      a.href = url;
      a.classList.remove('d-none');
      BB.UI.toast('Your browser blocked the new tab. Tap the link below the message to open WhatsApp.', 'warning');
    } else {
      BB.UI.hideModal('waModal');
    }
    return url;
  }

  async function copyMessage() {
    const text = document.getElementById('waMessage').value;
    try {
      await navigator.clipboard.writeText(text);
      BB.UI.toast('Message copied.', 'success');
    } catch (e) {
      const ta = document.getElementById('waMessage');
      ta.select();
      document.execCommand && document.execCommand('copy');
      BB.UI.toast('Message selected – press Ctrl/Cmd + C to copy.', 'info');
    }
  }

  function bind() {
    document.getElementById('waMessage').addEventListener('input', updateCount);
    document.getElementById('waModal').addEventListener('show.bs.modal', () => {
      document.getElementById('waFallbackLink').classList.add('d-none');
    });
  }

  BB.WhatsApp = {
    buildLink,
    generateGeneralMessage,
    generateProductMessage,
    generateServiceMessage,
    generateCartMessage,
    openWhatsApp,
    launch,
    copyMessage,
    bind
  };
})(window.BB = window.BB || {});
