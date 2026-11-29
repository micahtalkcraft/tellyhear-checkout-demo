/* Version 1 demo: Micah's live product page, copied as it is. This file only changes what the buttons do:
   - the page opens on Both sides
   - Add to cart turns green with a tick ("Added to cart"), then becomes a black Checkout button.
     No cart drawer: nothing else has been chosen yet, so there's nothing to show in one.
   - Checkout (or the cart icon) opens the buy page with the same ear side and colour
   Nothing is sent anywhere. */
(() => {
  const COLOURS = { 'Beige': 'beige', 'White': 'white', 'Tech Black': 'black', 'Caramel': 'caramel', 'Chestnut': 'chestnut', 'Graphite Gray': 'graphite', 'Silver': 'silver' };
  const EARS = { 'Left side': 'left', 'Right side': 'right', 'Both sides': 'both' };
  const CART = 'thcart';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const buy = document.getElementById('pdp-buy');
  const $ = (id) => document.getElementById(id);

  // Only known values are ever read back.
  const getCart = () => {
    try {
      const c = JSON.parse(sessionStorage.getItem(CART) || 'null');
      return c && EARS[c.earLabel] && COLOURS[c.colourName] ? c : null;
    } catch (e) { return null; }
  };
  const setCart = (c) => { try { sessionStorage.setItem(CART, JSON.stringify(c)); } catch (e) {} };

  function picks() {
    const slug = (buy?.dataset.slug || 'omega-ai-24-ric-rt').toLowerCase();
    const m = slug.match(/(16|20|24)-(ric-rt|mric-r|ric-312)/);
    const earLabel = document.querySelector('.pdp-earpill.is-selected')?.dataset.ear || 'Both sides';
    const colourName = document.querySelector('.pdp-swatch.is-selected')?.dataset.name || 'Beige';
    return { level: m ? Number(m[1]) : 24, style: m ? m[2] : 'ric-rt', ears: EARS[earLabel] || 'both', colour: COLOURS[colourName] || 'beige', earLabel, colourName };
  }

  /* ---------- the button: Add to cart -> green tick -> black Checkout ---------- */
  const TICK = '<svg class="demo-tick" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const LOCK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
  function setButton(state) {
    const add = $('pdp-add-cart'), sticky = $('pdpStickyAdd');
    // the product bar's button (#plnAdd) copies the main button's words by itself; it takes the colours from here
    [add, sticky, $('plnAdd')].forEach((b) => { if (!b) return; b.classList.remove('demo-added', 'demo-checkout'); if (state) b.classList.add('demo-' + state); });
    if (add) add.innerHTML = state === 'added' ? `${TICK}<span class="pdp-addcart-label">Added to cart</span>`
      : state === 'checkout' ? `${LOCK}<span class="pdp-addcart-label">Checkout</span>` : add.innerHTML;
    if (sticky) sticky.textContent = state === 'added' ? 'Added ✓' : state === 'checkout' ? 'Checkout' : 'Add to cart';
  }
  function badge(pop) {
    document.querySelectorAll('.nav-icon-badge').forEach((b) => {
      b.textContent = '1'; b.style.display = getCart() ? '' : 'none';
      if (pop) { b.classList.remove('demo-pop'); void b.offsetWidth; b.classList.add('demo-pop'); }
    });
  }
  let busy = false;
  function addToCart() {
    if (busy) return;
    busy = true;
    setCart(picks());
    setButton('added'); badge(true);
    setTimeout(() => { setButton('checkout'); busy = false; }, REDUCED ? 300 : 1300);
  }
  function toCheckout() {
    const pick = picks();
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

  // Capture phase, so the page's own handlers (cart drawer, claim pop-ups) never run.
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('#pdp-add-cart, #pdpStickyAdd')) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (busy) return;
      if (getCart()) toCheckout(); else addToCart();
      return;
    }
    if (t.closest('[data-claim-open], .svx-card, [data-hsp-open], [data-hsp-claim-open], .pdp-hsp')) {
      e.preventDefault(); e.stopImmediatePropagation();
      toast('In this demo, $500 and HSP codes go in on the next page. Tap Add to cart.'); return;
    }
    if (t.closest('[data-open-cart]')) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (getCart()) toCheckout(); else toast('Your cart is empty. Tap Add to cart.');
    }
  }, true);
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
    if (c) setButton('checkout');
    badge(false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
