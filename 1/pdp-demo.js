/* Version 1 demo: Micah's live product page, copied as it is. This file only changes what the buttons do:
   - the page opens on Both sides
   - Add to cart puts the hearing aids in his real cart drawer (as on the live site) and the button turns into Checkout
   - Checkout (the button, or Secure checkout in the drawer) opens the buy page with the same choices
   Nothing is sent anywhere. */
(() => {
  const COLOURS = { 'Beige': 'beige', 'White': 'white', 'Tech Black': 'black', 'Caramel': 'caramel', 'Chestnut': 'chestnut', 'Graphite Gray': 'graphite', 'Silver': 'silver' };
  const EARS = { 'Left side': 'left', 'Right side': 'right', 'Both sides': 'both' };
  const CART = 'thcart';
  const AG_RE = /^AG-[A-Z0-9]{3,}$/, HSP_RE = /^HSP-[A-Z0-9]{3,}$/;
  const buy = document.getElementById('pdp-buy');
  const perAid = Number(buy?.dataset.price || 3200);
  const fullName = buy?.dataset.fullname || 'Starkey Omega AI 24 RIC RT Hearing Aid';
  const fmt = (n) => '$' + Math.round(n).toLocaleString('en-AU');

  // Only known values ever reach the drawer's markup.
  const getCart = () => {
    try {
      const c = JSON.parse(sessionStorage.getItem(CART) || 'null');
      if (!c || !EARS[c.earLabel] || !COLOURS[c.colourName] || !/^(ric-rt|mric-r|ric-312)$/.test(c.style)) return null;
      return { ...c, ears: EARS[c.earLabel], colour: COLOURS[c.colourName], ag: AG_RE.test(c.ag || '') ? c.ag : '', hsp: HSP_RE.test(c.hsp || '') ? c.hsp : '' };
    } catch (e) { return null; }
  };
  const setCart = (c) => { try { if (c) sessionStorage.setItem(CART, JSON.stringify(c)); else sessionStorage.removeItem(CART); } catch (e) {} };

  function picks() {
    const slug = (buy?.dataset.slug || 'omega-ai-24-ric-rt').toLowerCase();
    const m = slug.match(/(16|20|24)-(ric-rt|mric-r|ric-312)/);
    const earLabel = document.querySelector('.pdp-earpill.is-selected')?.dataset.ear || 'Both sides';
    const colourName = document.querySelector('.pdp-swatch.is-selected')?.dataset.name || 'Beige';
    return { level: m ? Number(m[1]) : 24, style: m ? m[2] : 'ric-rt', ears: EARS[earLabel] || 'both', colour: COLOURS[colourName] || 'beige', earLabel, colourName };
  }

  /* ---------- Micah's cart drawer, filled the way his cart script fills it ---------- */
  const drawer = document.getElementById('cartDrawer');
  const $ = (id) => document.getElementById(id);
  const trash = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M10 4h4a1 1 0 0 1 1 1v2H9V5a1 1 0 0 1 1-1z"/><path d="M6.5 7l.8 12.1a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4L17.5 7"/><path d="M10 11v6M14 11v6"/></svg>';
  const minus = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>';
  const plus = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';

  function renderDrawer() {
    const c = getCart();
    const line = c ? perAid * (c.ears === 'both' ? 2 : 1) : 0;
    if ($('cdrItems')) $('cdrItems').innerHTML = c ? `<div class="cdr-item" data-key="demo">
        <img class="cdr-item-img" src="../img/${c.style}/${c.colour}.webp" alt="">
        <div class="cdr-item-main">
          <p class="cdr-item-name">${fullName}</p>
          <p class="cdr-item-unitprice">${fmt(perAid)} <span>per aid</span></p>
          <dl class="cdr-specs">
            <div class="cdr-spec"><dt>Brand</dt><dd>Starkey</dd></div>
            <div class="cdr-spec"><dt>Sides</dt><dd>${c.earLabel}</dd></div>
            <div class="cdr-spec"><dt>Colour</dt><dd>${c.colourName}</dd></div>
          </dl>
        </div>
        <div class="cdr-item-bottom">
          <div class="cdr-item-controls">
            <div class="cdr-qty"><button type="button" class="cdr-qty-btn" data-step="-1" aria-label="Decrease quantity">${minus}</button><span class="cdr-qty-val">1</span><button type="button" class="cdr-qty-btn" data-step="1" aria-label="Increase quantity">${plus}</button></div>
            <button type="button" class="cdr-item-remove" data-remove aria-label="Remove item">${trash}</button>
          </div>
          <span class="cdr-item-price">${fmt(line)}</span>
        </div>
      </div>` : '';
    if ($('cdrEmpty')) $('cdrEmpty').hidden = !!c;
    if ($('cdrIncluded')) $('cdrIncluded').hidden = !c;
    if ($('cartSubtotal')) $('cartSubtotal').textContent = fmt(line);
    if ($('cdrCheckout')) $('cdrCheckout').disabled = !c;
    const code = c && (c.ag || c.hsp);
    if ($('cdrOfferForm')) $('cdrOfferForm').hidden = !!code;
    if ($('cdrOfferOn')) {
      $('cdrOfferOn').hidden = !code;
      const t = $('cdrOfferOn').querySelector('span');
      if (t && code) t.textContent = c.ag ? '✓ Audiogram discount: $250 off each hearing aid, applied at checkout.' : '✓ HSP subsidy applied at checkout.';
    }
  }
  function openDrawer() {
    if (!drawer) return;
    renderDrawer();
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(() => { drawer.hidden = true; }, 300);
  }

  // Once it's in the cart, Add to cart becomes Checkout (and the badge counts it).
  const inDemoBag = () => { try { return !!JSON.parse(sessionStorage.getItem('thdemo1') || '{}').inBag; } catch (e) { return false; } };
  function paint() {
    const has = !!getCart();
    const add = $('pdp-add-cart');
    if (add) {
      const lbl = add.querySelector('.pdp-addcart-label'); if (lbl) lbl.textContent = has ? 'Checkout' : 'Add to cart';
      add.classList.toggle('btn-primary', has); add.classList.toggle('btn-ghost', !has);
      add.classList.toggle('is-checkout', has);
    }
    const sticky = $('pdpStickyAdd'); if (sticky) sticky.textContent = has ? 'Checkout' : 'Add to cart';
    document.querySelectorAll('.nav-icon-badge').forEach((b) => { b.textContent = '1'; b.style.display = has || inDemoBag() ? '' : 'none'; });
  }

  function addToCart() {
    const prev = getCart() || {};
    setCart({ ...picks(), ag: prev.ag || '', hsp: prev.hsp || '' });
    paint(); openDrawer();
  }
  function toCheckout() {
    const prev = getCart() || {};
    const pick = { ...picks(), ag: prev.ag || '', hsp: prev.hsp || '' };
    setCart(pick);
    try { sessionStorage.setItem('thpick', JSON.stringify(pick)); } catch (e) {}
    location.href = 'buy.html#buy';
  }

  let toastT = 0;
  function toast(msg) {
    document.querySelector('.demo-toast')?.remove();
    const t = document.createElement('div');
    t.className = 'demo-toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t);
    clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 2800);
  }

  // Capture phase, so the page's own handlers (claim pop-ups and the like) never run.
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('#pdp-add-cart, #pdpStickyAdd')) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (getCart()) toCheckout(); else addToCart();
      return;
    }
    if (t.closest('#cdrCheckout')) { e.preventDefault(); e.stopImmediatePropagation(); toCheckout(); return; }
    if (t.closest('#cartClose, #cartOverlay')) { e.preventDefault(); e.stopImmediatePropagation(); closeDrawer(); return; }
    if (t.closest('[data-remove]') && t.closest('#cdrItems')) { e.preventDefault(); e.stopImmediatePropagation(); setCart(null); renderDrawer(); paint(); return; }
    if (t.closest('.cdr-qty-btn')) { e.preventDefault(); e.stopImmediatePropagation(); toast('Both sides is already a pair. Change it with the ear buttons on the page.'); return; }
    if (t.closest('#cdrOfferApply')) {
      e.preventDefault(); e.stopImmediatePropagation();
      const v = ($('cdrOfferInput')?.value || '').trim().toUpperCase();
      const c = getCart();
      if (c && AG_RE.test(v)) { c.ag = v; setCart(c); renderDrawer(); }
      else if (c && HSP_RE.test(v)) { c.hsp = v; setCart(c); renderDrawer(); }
      else if ($('cdrErr')) { $('cdrErr').hidden = false; $('cdrErr').textContent = 'Please check your audiogram discount code. Demo: AG-DEMO500'; }
      return;
    }
    if (t.closest('#cdrOfferRemove')) { e.preventDefault(); e.stopImmediatePropagation(); const c = getCart(); if (c) { c.ag = ''; c.hsp = ''; setCart(c); } renderDrawer(); return; }
    if (t.closest('[data-claim-open], .svx-card, [data-hsp-open], [data-hsp-claim-open], .pdp-hsp')) {
      e.preventDefault(); e.stopImmediatePropagation();
      toast('In this demo, $500 and HSP codes go in at checkout. Tap Add to cart.'); return;
    }
    if (t.closest('[data-open-cart]')) { e.preventDefault(); e.stopImmediatePropagation(); openDrawer(); }
  }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
  document.addEventListener('submit', (e) => { e.preventDefault(); e.stopImmediatePropagation(); toast('Demo: forms on this copy don’t send anything.'); }, true);

  // Micah's own scripts come after this one in the page, so wait for them, then open on Both sides
  // (or on whatever is already in the cart).
  function start() {
    const c = getCart();
    const ear = document.querySelector(`.pdp-earpill[data-ear="${c?.earLabel || 'Both sides'}"]`);
    if (ear && !ear.classList.contains('is-selected')) ear.click();
    if (c?.colourName) {
      const sw = document.querySelector(`.pdp-swatch[data-name="${c.colourName}"]`);
      if (sw && !sw.classList.contains('is-selected')) sw.click();
    }
    paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
