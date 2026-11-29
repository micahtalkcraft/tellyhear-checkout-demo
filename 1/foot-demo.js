/* Version 1 demo: Micah's real site footer, shown under every buy and checkout screen.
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
