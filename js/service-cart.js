/**
 * BYTEBIT – Service cart helpers
 * ------------------------------
 * Bridges the cyber services catalogue and the shared cart:
 *  - Fixed-price services are added with their price and counted in totals.
 *  - Quote-based services are added as "Price to be confirmed" and
 *    excluded from totals (marked "awaiting quotation" in orders).
 */
(function (BB) {
  'use strict';

  /**
   * Add a service to the shared cart.
   * @param {string} serviceId
   * @param {{qty?:number, details?:string, silent?:boolean}} [opts]
   */
  function addServiceToCart(serviceId, opts = {}) {
    const s = BB.Services.getById(serviceId);
    if (!s) {
      BB.UI.toast('Sorry, that service could not be found.', 'danger');
      return false;
    }
    const ok = BB.Cart.addToCart('service', s.id, opts.qty || 1, opts.details || '');
    if (ok && !opts.silent) {
      const msg = BB.Services.hasFixedPrice(s)
        ? `<strong>${BB.Utils.escapeHTML(s.name)}</strong> added to your cart.`
        : `<strong>${BB.Utils.escapeHTML(s.name)}</strong> added – price to be confirmed by Bytebit.`;
      BB.UI.toast(msg, 'success', { action: { label: 'View cart', name: 'open-cart' } });
    }
    return ok;
  }

  /** Build a short details string from a service request for the cart line. */
  function detailsFromRequest(req) {
    const parts = [];
    if (req.reference) parts.push(`Ref ${req.reference}`);
    if (req.description) parts.push(req.description);
    return parts.join(' – ').slice(0, 300);
  }

  function addRequestToCart(request) {
    const s = BB.Services.getById(request.serviceId);
    if (!s) return false;
    return addServiceToCart(s.id, {
      qty: request.quantity || 1,
      details: detailsFromRequest(request)
    });
  }

  BB.ServiceCart = { addServiceToCart, addRequestToCart, detailsFromRequest };
})(window.BB = window.BB || {});
