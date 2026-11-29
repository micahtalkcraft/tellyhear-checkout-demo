/* Version 1 demo: Micah's live product page, copied as it is. This file only changes where the
   buttons go: Add to cart opens the buy page with the same choices; nothing is sent anywhere. */
(() => {
  const COLOURS = { 'Beige': 'beige', 'White': 'white', 'Tech Black': 'black', 'Caramel': 'caramel', 'Chestnut': 'chestnut', 'Graphite Gray': 'graphite', 'Silver': 'silver' };
  const EARS = { 'Left side': 'left', 'Right side': 'right', 'Both sides': 'both' };

  function picks() {
    const slug = (document.getElementById('pdp-buy')?.dataset.slug || 'omega-ai-24-ric-rt').toLowerCase();
    const m = slug.match(/(16|20|24)-(ric-rt|mric-r|ric-312)/);
    const ear = document.querySelector('.pdp-earpill.is-selected')?.dataset.ear || 'Left side';
    const col = document.querySelector('.pdp-swatch.is-selected')?.dataset.name || 'Beige';
    return { level: m ? Number(m[1]) : 24, style: m ? m[2] : 'ric-rt', ears: EARS[ear] || 'left', colour: COLOURS[col] || 'beige' };
  }

  // The live cart badge counts the real cart (its script is gone here): show the demo bag instead.
  const inDemoBag = () => { try { return !!JSON.parse(sessionStorage.getItem('thdemo1') || '{}').inBag; } catch (e) { return false; } };
  document.querySelectorAll('.nav-icon-badge').forEach((b) => { b.textContent = '1'; b.style.display = inDemoBag() ? '' : 'none'; });

  function toBuy() {
    try { sessionStorage.setItem('thpick', JSON.stringify(picks())); } catch (e) {}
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
    if (t.closest('#pdp-add-cart, #pdpStickyAdd, .pdp-sticky .btn, .pdp-sticky button')) {
      e.preventDefault(); e.stopImmediatePropagation(); toBuy(); return;
    }
    if (t.closest('[data-claim-open], .svx-card')) {
      e.preventDefault(); e.stopImmediatePropagation();
      toast('In this demo, $500 and HSP codes go in on the next page. Tap Add to cart.'); return;
    }
    if (t.closest('[data-hsp-open], [data-hsp-claim-open], .pdp-hsp')) {
      e.preventDefault(); e.stopImmediatePropagation();
      toast('In this demo, $500 and HSP codes go in on the next page. Tap Add to cart.'); return;
    }
    if (t.closest('[data-open-cart]')) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (inDemoBag()) location.href = 'buy.html#bag'; else toast('Your bag is empty. Tap Add to cart.');
    }
  }, true);

  document.addEventListener('submit', (e) => { e.preventDefault(); e.stopImmediatePropagation(); toast('Demo: forms on this copy don’t send anything.'); }, true);
})();
