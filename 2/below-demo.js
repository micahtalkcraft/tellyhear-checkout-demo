/* Version 2 demo: Micah's below-the-fold sections and footer, shown under the demo's buy box.
   Tells the page how tall it is, and keeps the newsletter form from sending anything. */
(() => {
  const report = () => {
    const f = document.querySelector('footer');
    const h = f ? f.getBoundingClientRect().bottom + window.scrollY : document.body.scrollHeight;
    parent.postMessage({ belowH: h }, location.origin);
  };
  new ResizeObserver(report).observe(document.body);
  window.addEventListener('load', report);
  report();
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const s = e.target.querySelector('[role="status"]');
    if (s) s.textContent = 'Demo: this copy doesn’t send anything.';
  }, true);
})();
