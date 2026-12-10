/**
 * BYTEBIT – Cyber service request system
 * --------------------------------------
 * Collects a service request, validates it, generates a unique reference,
 * saves it in LocalStorage (status: "Pending confirmation") and lets the
 * customer send it to Bytebit on WhatsApp.
 *
 * Privacy: the form never asks for passwords, PINs, OTPs or government
 * account credentials. Selected documents are NOT uploaded anywhere –
 * only their file names are listed so the customer can share them on
 * WhatsApp or in person.
 */
(function (BB) {
  'use strict';

  const U = BB.Utils;
  const S = BB.Storage;

  const MAX_FILES = 10;
  const MAX_FILE_MB = 25;
  let selectedFiles = []; // File name/size metadata only
  let lastRequest = null;

  /* ------------------------------------------------------------------ */
  /* Storage                                                             */
  /* ------------------------------------------------------------------ */
  function getRequests() {
    return S.loadData(S.KEYS.SERVICE_REQUESTS, [], 'local', Array.isArray).filter((r) => r && r.reference);
  }

  function getRequestByRef(ref) {
    return getRequests().find((r) => r.reference === ref) || null;
  }

  function saveServiceRequest(request) {
    const all = getRequests();
    all.unshift(request);
    const persisted = S.saveData(S.KEYS.SERVICE_REQUESTS, all);
    U.emit('bb:records-changed');
    return persisted;
  }

  function deleteRequest(ref) {
    S.saveData(S.KEYS.SERVICE_REQUESTS, getRequests().filter((r) => r.reference !== ref));
    U.emit('bb:records-changed');
  }

  /** Unique reference, e.g. BB-SR-261209-7KQ2P */
  function generateServiceReference() {
    const existing = new Set(getRequests().map((r) => r.reference));
    let ref;
    do {
      ref = `BB-SR-${U.dateStamp()}-${U.randomCode(5)}`;
    } while (existing.has(ref));
    return ref;
  }

  /* ------------------------------------------------------------------ */
  /* Form helpers                                                        */
  /* ------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);

  function populateServiceSelect(selectedId) {
    const select = $('srService');
    select.innerHTML =
      '<option value="">Choose a service…</option>' +
      BB.Services.SERVICE_CATEGORIES.map((c) => {
        const opts = BB.Services.getAll()
          .filter((s) => s.category === c.id)
          .map((s) => `<option value="${s.id}" ${s.id === selectedId ? 'selected' : ''}>${U.escapeHTML(s.name)}</option>`)
          .join('');
        return `<optgroup label="${U.escapeHTML(c.name)}">${opts}</optgroup>`;
      }).join('');
  }

  function updateServiceSummary() {
    const s = BB.Services.getById($('srService').value);
    const summary = $('serviceModalSummary');
    const qtyWrap = $('srQuantityWrap');
    const notice = $('srSensitiveNotice');
    if (!s) {
      summary.innerHTML = '<p class="mb-0 small text-body-secondary">Select the service you need below.</p>';
      qtyWrap.classList.add('d-none');
      notice.classList.add('d-none');
      return;
    }
    const fixed = BB.Services.hasFixedPrice(s);
    summary.innerHTML = `
      <div class="d-flex gap-3 align-items-start">
        <span class="service-icon service-icon-light"><i class="bi ${s.icon}"></i></span>
        <div>
          <span class="service-cat text-cyan-dark">${U.escapeHTML(BB.Services.getCategory(s.category).name)}</span>
          <h3 class="h5 fw-bold mb-1">${U.escapeHTML(s.name)}</h3>
          <p class="small text-body-secondary mb-1">${U.escapeHTML(s.description)}</p>
          <span class="badge ${fixed ? 'text-bg-primary' : 'bg-warning-subtle text-warning-emphasis'}">${fixed ? BB.Services.priceLabel(s) : 'Request a Quote'}</span>
        </div>
      </div>`;
    if (s.quantityLabel) {
      qtyWrap.classList.remove('d-none');
      $('srQuantityLabel').textContent = s.quantityLabel;
    } else {
      qtyWrap.classList.add('d-none');
      $('srQuantity').value = '';
    }
    notice.classList.toggle('d-none', !s.sensitive);
  }

  function renderFileList() {
    const list = $('srFileList');
    if (!selectedFiles.length) {
      list.innerHTML = '';
      return;
    }
    list.innerHTML = selectedFiles
      .map((f, i) => `
        <li class="file-chip">
          <i class="bi bi-file-earmark"></i>
          <span class="text-truncate">${U.escapeHTML(f.name)}</span>
          <small class="text-body-secondary">${(f.size / 1024 / 1024).toFixed(2)} MB</small>
          <button type="button" class="btn btn-link p-0 text-danger" data-action="sr-remove-file" data-index="${i}" aria-label="Remove ${U.escapeHTML(f.name)}"><i class="bi bi-x-lg"></i></button>
        </li>`)
      .join('');
  }

  function handleFileSelection(input) {
    const files = Array.from(input.files || []);
    let rejected = 0;
    files.forEach((f) => {
      if (selectedFiles.length >= MAX_FILES || f.size > MAX_FILE_MB * 1024 * 1024) {
        rejected++;
        return;
      }
      if (!selectedFiles.some((x) => x.name === f.name && x.size === f.size)) {
        selectedFiles.push({ name: f.name, size: f.size, type: f.type });
      }
    });
    input.value = '';
    if (rejected) BB.UI.toast(`${rejected} file(s) skipped (max ${MAX_FILES} files, ${MAX_FILE_MB} MB each).`, 'warning');
    renderFileList();
  }

  function removeFile(index) {
    selectedFiles.splice(Number(index), 1);
    renderFileList();
  }

  function readForm() {
    return {
      name: $('srName').value.trim(),
      phone: $('srPhone').value.trim(),
      serviceId: $('srService').value,
      description: $('srDescription').value.trim(),
      quantity: $('srQuantity').value.trim(),
      preferredDate: $('srDate').value,
      instructions: $('srInstructions').value.trim()
    };
  }

  function saveDraft() {
    const d = readForm();
    S.saveData(S.KEYS.SERVICE_REQUEST_DRAFT, { name: d.name, phone: d.phone, description: d.description, instructions: d.instructions }, 'session');
  }

  function restoreDraft() {
    const draft = S.loadData(S.KEYS.SERVICE_REQUEST_DRAFT, null, 'session', (v) => v && typeof v === 'object');
    const prefs = S.loadData(S.KEYS.CHECKOUT_PREFS, null, 'local', (v) => v && typeof v === 'object');
    $('srName').value = (draft && draft.name) || (prefs && prefs.name) || '';
    $('srPhone').value = (draft && draft.phone) || (prefs && prefs.phone) || '';
    $('srDescription').value = (draft && draft.description) || '';
    $('srInstructions').value = (draft && draft.instructions) || '';
  }

  /** Validate; returns { valid, errors, data } */
  function validateRequest(d) {
    const errors = {};
    if (d.name.length < 2) errors.srName = 'Please enter your full name.';
    if (!U.normalisePhone(d.phone)) errors.srPhone = 'Enter a valid Kenyan phone number, e.g. 0712 345 678.';
    const s = BB.Services.getById(d.serviceId);
    if (!s) errors.srService = 'Please choose a service.';
    if (d.description.length < 5) errors.srDescription = 'Briefly describe what you need (at least 5 characters).';
    if (s && s.quantityLabel && d.quantity !== '') {
      const q = parseInt(d.quantity, 10);
      if (!Number.isFinite(q) || q < 1 || q > 10000) errors.srQuantity = 'Enter a number between 1 and 10,000.';
    }
    if (d.preferredDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (new Date(d.preferredDate + 'T00:00:00') < today) errors.srDate = 'Choose today or a future date.';
    }
    // Guard against credentials being typed into free-text fields.
    const credentialPattern = /\b(password|passcode|pwd|otp|pin\s*(is|:)|my\s+pin)\b/i;
    if (credentialPattern.test(d.description)) errors.srDescription = 'Please do not include passwords, PINs or OTPs. Bytebit will never ask for them here.';
    if (credentialPattern.test(d.instructions)) errors.srInstructions = 'Please do not include passwords, PINs or OTPs. Bytebit will never ask for them here.';
    return { valid: Object.keys(errors).length === 0, errors };
  }

  /* ------------------------------------------------------------------ */
  /* Public flow                                                         */
  /* ------------------------------------------------------------------ */
  function showFormView() {
    $('serviceRequestForm').classList.remove('d-none');
    $('serviceRequestSuccess').classList.add('d-none');
    $('serviceModalFooter').classList.remove('d-none');
  }

  function openRequestForm(serviceId = '') {
    const form = $('serviceRequestForm');
    form.reset();
    BB.UI.clearErrors(form);
    selectedFiles = [];
    renderFileList();
    populateServiceSelect(serviceId);
    restoreDraft();
    $('srDate').min = new Date().toISOString().slice(0, 10);
    updateServiceSummary();
    showFormView();
    BB.UI.showModal('serviceModal');
  }

  function submitServiceRequest() {
    const form = $('serviceRequestForm');
    const data = readForm();
    const { valid, errors } = validateRequest(data);
    BB.UI.clearErrors(form);
    if (!valid) {
      BB.UI.showErrors(form, errors);
      BB.UI.toast('Please check the highlighted fields.', 'warning');
      return null;
    }
    const s = BB.Services.getById(data.serviceId);
    const fixed = BB.Services.hasFixedPrice(s);
    const qty = s.quantityLabel && data.quantity ? parseInt(data.quantity, 10) : 1;
    const request = {
      reference: generateServiceReference(),
      createdAt: new Date().toISOString(),
      status: 'Pending confirmation',
      customer: { name: data.name, phone: U.normalisePhone(data.phone) },
      serviceId: s.id,
      serviceName: s.name,
      serviceCategory: BB.Services.getCategory(s.category).name,
      description: data.description,
      quantity: qty,
      quantityLabel: s.quantityLabel || null,
      preferredDate: data.preferredDate || null,
      instructions: data.instructions || '',
      documents: selectedFiles.map((f) => f.name),
      pricing: fixed
        ? { type: 'fixed', unitPrice: s.price, unit: s.unit, estimatedTotal: s.price * qty }
        : { type: 'quote', status: 'Awaiting quotation' }
    };
    const persisted = saveServiceRequest(request);
    lastRequest = request;
    S.removeData(S.KEYS.SERVICE_REQUEST_DRAFT, 'session');
    renderSuccess(request, persisted);
    return request;
  }

  function renderSuccess(r, persisted) {
    const e = U.escapeHTML;
    $('serviceRequestForm').classList.add('d-none');
    $('serviceModalFooter').classList.add('d-none');
    const box = $('serviceRequestSuccess');
    box.classList.remove('d-none');
    box.innerHTML = `
      <div class="text-center py-2">
        <div class="success-icon"><i class="bi bi-check2-circle"></i></div>
        <h3 class="h4 fw-bold mt-3">Request saved</h3>
        <p class="mb-1">Your reference number is</p>
        <p class="ref-code">${e(r.reference)}</p>
        <span class="badge bg-warning-subtle text-warning-emphasis mb-3"><i class="bi bi-hourglass-split"></i> ${e(r.status)}</span>
      </div>
      <dl class="summary-list">
        <div><dt>Service</dt><dd>${e(r.serviceName)}</dd></div>
        <div><dt>Name</dt><dd>${e(r.customer.name)}</dd></div>
        <div><dt>Phone</dt><dd>${e(r.customer.phone)}</dd></div>
        ${r.quantityLabel ? `<div><dt>${e(r.quantityLabel)}</dt><dd>${r.quantity}</dd></div>` : ''}
        <div><dt>Price</dt><dd>${r.pricing.type === 'fixed' ? U.formatKES(r.pricing.estimatedTotal) + ' (estimate)' : 'Request a Quote'}</dd></div>
        ${r.preferredDate ? `<div><dt>Preferred date</dt><dd>${e(r.preferredDate)}</dd></div>` : ''}
        ${r.documents.length ? `<div><dt>Documents</dt><dd>${r.documents.map(e).join(', ')}</dd></div>` : ''}
      </dl>
      <div class="alert alert-info small d-flex gap-2">
        <i class="bi bi-info-circle-fill"></i>
        <div>This request is saved ${persisted ? 'on this device only' : 'for this visit only (browser storage is unavailable)'}. Bytebit has <strong>not</strong> received it yet – send it on WhatsApp so we can confirm.
        ${r.documents.length ? ' Your documents were not uploaded: attach them in the WhatsApp chat or bring them to the shop.' : ''}</div>
      </div>
      <div class="d-grid gap-2">
        <button type="button" class="btn btn-whatsapp btn-lg" data-action="whatsapp-request" data-ref="${e(r.reference)}"><i class="bi bi-whatsapp"></i> Send Request on WhatsApp</button>
        <div class="d-flex gap-2 flex-wrap">
          <button type="button" class="btn btn-outline-navy flex-fill" data-action="request-to-cart" data-ref="${e(r.reference)}"><i class="bi bi-cart-plus"></i> Add to Cart</button>
          <button type="button" class="btn btn-outline-secondary flex-fill" data-action="open-records" data-tab="requests"><i class="bi bi-clock-history"></i> My Requests</button>
        </div>
      </div>`;
    BB.UI.toast(`Service request <strong>${e(r.reference)}</strong> saved.`, 'success');
  }

  function bindForm() {
    const form = $('serviceRequestForm');
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      submitServiceRequest();
    });
    form.addEventListener('input', U.debounce(saveDraft, 300));
    $('srService').addEventListener('change', updateServiceSummary);
    $('srFiles').addEventListener('change', (ev) => handleFileSelection(ev.target));
  }

  BB.ServiceRequests = {
    openRequestForm,
    submitServiceRequest,
    saveServiceRequest,
    generateServiceReference,
    validateRequest,
    getRequests,
    getRequestByRef,
    deleteRequest,
    removeFile,
    bindForm,
    getLastRequest: () => lastRequest
  };
})(window.BB = window.BB || {});
