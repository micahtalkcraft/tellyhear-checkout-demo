/* TellyHear checkout demo, version 1.
   Micah's live product page (index.html, copied as it is) -> Add to cart -> this page:
   an Apple-style "Buy Omega AI" page, then a checkout settled before payment.
   Static, no backend. Nothing is sent or charged. Screens are hash routes (#buy, #bag, ...).
   Screens render once; choices update the page in place so reveals and prices animate. */
(() => {
  const app = document.getElementById('app');
  const DEV = /[?&]dev\b/.test(location.search);
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- icons ---------- */
  const sv = (d, w = 2, cls = '') => `<svg ${cls ? `class="${cls}" ` : ''}viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    x: sv('<path d="M6 6l12 12M18 6L6 18"/>', 2.2),
    lock: sv('<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'),
    chev: sv('<path d="M6 9l6 6 6-6"/>', 2.4),
    tick: sv('<path d="M20 6L9 17l-5-5"/>', 3, 'tick'),
    gtick: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6, 'gtick'),
    tickCircle: sv('<circle cx="12" cy="12" r="9.5"/><path d="M7.8 12.3l2.9 2.9 5.5-5.7"/>', 2),
    truck: sv('<path d="M3 6.5h11v9H3zM14 9.5h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>', 1.8),
    tag: sv('<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.2 6.2a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8" cy="8" r="1.4"/>', 1.8),
    shield: sv('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', 1.8),
    box: sv('<path d="M3.5 8L12 4l8.5 4v8L12 20l-8.5-4z"/><path d="M3.5 8L12 12l8.5-4M12 12v8"/>', 1.8),
    phone: sv('<path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>', 1.9),
    cal: sv('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', 1.9),
    info: sv('<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5M12 7.6v.1"/>', 2),
    camera: sv('<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>', 1.9),
    video: sv('<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3"/>', 1.9),
    undo: sv('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>', 1.9),
    plug: sv('<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>', 1.9),
    cart: sv('<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>', 2),
    search: sv('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>', 2),
    user: sv('<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>', 2),
    burger: sv('<path d="M4 7h16M4 12h16M4 17h16"/>', 2, 'burger'),
    battery: sv('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 2h2"/><path d="M12 8v5l2.5-2.5"/>', 2),
    mobile: sv('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>', 2),
    quiet: sv('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9 9 0 0 1 0 14"/>', 2),
    ear: sv('<path d="M6 9a6 6 0 0 1 12 0c0 3-2.5 3.5-2.5 6a3.5 3.5 0 0 1-6.9 0.8"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.3 1.4"/>', 2),
  };
  const STARS = '★★★★★';

  /* ---------- product data: Starkey Omega AI, live site prices per aid ---------- */
  const STYLES = [
    { id: 'ric-rt', name: 'RIC RT', desc: 'Our most popular style. Rechargeable, with a telecoil for hearing loops.', rechargeable: true },
    { id: 'mric-r', name: 'mRIC R', desc: 'The smallest rechargeable. Sits almost out of sight behind the ear.', rechargeable: true },
    { id: 'ric-312', name: 'RIC 312', desc: 'Runs on small batteries you change every few days. No charger to remember.', rechargeable: false },
  ];
  const LEVELS = [
    { id: 16, tier: 'Essential', desc: 'Clear speech for the TV, family chats and one-on-one conversations.' },
    { id: 20, tier: 'Advanced', desc: 'Stronger noise control for restaurants, groups and family gatherings.' },
    { id: 24, tier: 'Elite', desc: 'The most natural sound in every setting, with the strongest noise control.' },
  ];
  const PRICE = {
    'ric-rt': { 16: 2490, 20: 2890, 24: 3200 },
    'mric-r': { 16: 2490, 20: 2890, 24: 3200 },
    'ric-312': { 16: 2380, 20: 2780, 24: 3150 },
  };
  const COLOURS = [
    ['beige', 'Beige', '#D4C4B0'], ['white', 'White', '#FFFFFF'], ['black', 'Tech Black', '#2C2C2C'],
    ['caramel', 'Caramel', '#C4A77D'], ['chestnut', 'Chestnut', '#8B7355'], ['graphite', 'Graphite Gray', '#4A4A4A'],
    ['silver', 'Silver', '#C0C0C0'],
  ];
  const EARS = [
    { id: 'both', t: 'Both ears', d: 'Two hearing aids, one for each ear.' },
    { id: 'left', t: 'Left ear only', d: 'One hearing aid.' },
    { id: 'right', t: 'Right ear only', d: 'One hearing aid.' },
  ];
  const TIMES = ['9:00 am', '9:45 am', '10:30 am', '11:15 am', '12:00 pm', '1:30 pm', '2:15 pm', '3:00 pm', '3:45 pm'];
  const TAKEN = [[1, 6], [0, 7], [3, 5], [2, 8], [1, 4], [0, 6]];
  const HSP_PER_AID = 560.2; // standard (behind-the-ear) HSP subsidy per aid, from _shared/hsp.ts
  const APP = { name: 'My Starkey', icon: '../img/my-starkey.webp', ios: 'https://apps.apple.com/au/app/my-starkey/id1549559068', android: 'https://play.google.com/store/apps/details?id=com.starkey.mystarkey.release' };

  /* ---------- state (demo values pre-filled so you can tap straight through) ---------- */
  const DEFAULT = {
    style: 'ric-rt', level: 24, ears: 'both', colour: 'beige', fitting: 'lachlan', inBag: false,
    codeInput: '', ag: '', hsp: '', codeErr: false, showIncl: false,
    mobile: '0412 345 678', codeSent: false, verified: false, first: 'Jane', last: 'Citizen', email: 'jane.citizen@example.com',
    credit: false, fitDay: 0, fitTime: '10:30 am',
    street: '12 Sample Street', unit: '', suburb: 'Brunswick', st: 'VIC', pc: '3056',
    payWith: 'card', orderedAt: 0,
  };
  const KEY = 'thdemo1';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let S = (() => { try { return Object.assign(clone(DEFAULT), JSON.parse(sessionStorage.getItem(KEY) || '{}')); } catch (e) { return clone(DEFAULT); } })();
  // Choices made on Micah's product page come across as they are, so nobody picks twice.
  try {
    const pick = JSON.parse(sessionStorage.getItem('thpick') || 'null');
    if (pick) {
      if (STYLES.some((s) => s.id === pick.style)) S.style = pick.style;
      if (LEVELS.some((l) => l.id === pick.level)) S.level = pick.level;
      if (EARS.some((e) => e.id === pick.ears)) S.ears = pick.ears;
      if (COLOURS.some((c) => c[0] === pick.colour)) S.colour = pick.colour;
      sessionStorage.removeItem('thpick');
    }
  } catch (e) {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const clean = (v) => String(v).replace(/[<>"&`]/g, ''); // typed values are shown in the page

  /* ---------- money + dates ---------- */
  const style = () => STYLES.find((s) => s.id === S.style);
  const level = () => LEVELS.find((l) => l.id === S.level);
  const colour = () => COLOURS.find((c) => c[0] === S.colour);
  const aids = () => (S.ears === 'both' ? 2 : 1);
  const unit = () => PRICE[S.style][S.level];
  const sub = () => unit() * aids();
  const hspOff = () => (S.hsp ? Math.round(HSP_PER_AID * aids() * 100) / 100 : 0);
  const agOff = () => (S.ag || S.credit ? 250 * Math.min(aids(), 2) : 0); // $250 per aid, $500 a pair
  const total = () => Math.round((sub() - hspOff() - agOff()) * 100) / 100;
  const fmt = (n) => '$' + n.toLocaleString('en-AU', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const gst = (n) => '$' + (n / 11).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const model = () => `Omega AI ${S.level} ${style().name}`;
  const earsText = () => (S.ears === 'both' ? 'both ears' : S.ears === 'left' ? 'left ear' : 'right ear');
  const img = (st = S.style, c = S.colour) => `../img/${st}/${c}.webp`;

  const TODAY = new Date(); TODAY.setHours(12, 0, 0, 0);
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MOL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const addBiz = (d, n) => { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() % 6) n--; } return x; };
  const dayStr = (d) => `${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}`;
  const longDay = (d) => `${WDL[d.getDay()]} ${d.getDate()} ${MOL[d.getMonth()]}`;
  const arrival = () => addBiz(TODAY, 5); // programmed after the 48-hour window, then sent tracked
  const fitDays = () => Array.from({ length: 6 }, (_, i) => addBiz(arrival(), 1 + i));
  const fitDate = () => fitDays()[S.fitDay] || fitDays()[0];
  const programDate = () => { const d = addDays(TODAY, 2); return d.getDay() % 6 ? d : addBiz(d, 1); };
  const p4Dates = () => [0, 14, 28, 42].map((n) => addDays(TODAY, n));

  /* ---------- routes ---------- */
  const ROUTES = ['buy', 'bag', 'signin', 'test', 'fitting', 'address', 'pay', 'review', 'done'];
  const PROGRESS = ['bag', 'signin', 'test', 'fitting', 'address', 'pay', 'review'];
  const TITLES = { buy: 'Buy Omega AI', bag: 'Bag', signin: 'Sign in', test: 'Hearing test', fitting: 'Book your fitting', address: 'Address', pay: 'Payment', review: 'Review your order', done: 'Order confirmed' };
  const skip = (r) => (r === 'test' && S.ag) || (r === 'fitting' && S.fitting === 'self');
  const idx = (r) => ROUTES.indexOf(r);
  const parse = () => {
    const [r, flag] = location.hash.replace(/^#\/?/, '').split('/');
    return { r: ROUTES.includes(r) ? r : 'buy', flag: flag || '' };
  };
  const go = (r) => { location.hash = r; };
  const nextRoute = (r) => { let i = idx(r) + 1; while (skip(ROUTES[i])) i++; return ROUTES[i]; };
  let current = null;
  let clockTimer = 0;

  // Opening a later screen directly (a shared link, the screen jumper) fills in the earlier screens.
  function ensure(r, flag, initial) {
    const i = idx(r);
    if (i >= idx('bag')) S.inBag = true;
    if (flag.includes('p4')) S.payWith = 'p4';
    if (flag.includes('self')) S.fitting = 'self';
    if (flag.includes('code')) S.ag = 'AG-DEMO500';
    if (flag.includes('hsp')) S.hsp = 'HSP-DEMO';
    if (flag.includes('sent')) { S.codeSent = true; S.verified = false; }
    if (flag.includes('verified')) { S.codeSent = true; S.verified = true; }
    if (flag.includes('approved')) S.credit = true;
    if (flag.includes('fresh')) S.credit = false;
    if (initial && i > idx('signin')) { S.codeSent = true; S.verified = true; }
    if (initial && i > idx('test') && !S.ag && !flag.includes('fresh')) S.credit = true;
    if (r === 'done' && !S.orderedAt) S.orderedAt = Date.now();
  }

  /* ---------- live bindings: what each piece of the page shows ---------- */
  const TEXT = {
    model: () => model(),
    full: () => `Starkey ${model()}`,
    caption: () => `${model()} in ${colour()[1]}`,
    colourName: () => colour()[1],
    variant: () => `${colour()[1]}, ${earsText()}`,
    qty: () => String(aids()),
    earsLine: () => (S.ears === 'both' ? 'Both ears, 2 hearing aids' : `${S.ears === 'left' ? 'Left' : 'Right'} ear, 1 hearing aid`),
    earsTick: () => (S.ears === 'both' ? 'Both ears, 2 hearing aids' : `${S.ears === 'left' ? 'Left' : 'Right'} ear only, 1 hearing aid`),
    styp: (id) => fmt(PRICE[id][S.level]),
    lvlp: (lv) => { const base = PRICE[S.style][16], v = PRICE[S.style][lv]; return v === base ? fmt(v) : `+ ${fmt(v - base)}`; },
    earp: (id) => fmt(unit() * (id === 'both' ? 2 : 1)),
    sub: () => fmt(sub()),
    sub4: () => fmt(sub() / 4),
    total: () => fmt(total()),
    totalDot: () => `${fmt(total())}.`,
    p4: () => fmt(total() / 4),
    p4Dot: () => `${fmt(total() / 4)}.`,
    gst: () => gst(total()),
    hspOff: () => `−${fmt(hspOff())}`,
    agOff: () => `−${fmt(agOff())}`,
    ag: () => S.ag, hsp: () => S.hsp,
    totbtn: () => fmt(total()),
    arrive: () => dayStr(arrival()),
    mobile: () => S.mobile, first: () => S.first, email: () => S.email,
    fullname: () => `${S.first} ${S.last}`,
    addr: () => `${S.unit ? S.unit + ', ' : ''}${S.street}, ${S.suburb} ${S.st} ${S.pc}`,
    fitWhen: () => `${dayStr(fitDate())}, ${S.fitTime}`,
    fitLong: () => longDay(fitDate()),
    fitTime: () => `${S.fitTime}, Melbourne time`,
    payLine: () => (S.payWith === 'p4' ? `Pay in 4: ${fmt(total() / 4)} today, then every 2 weeks` : 'Visa ending in 4242, paid in full'),
  };
  const PRED = {
    discount: () => hspOff() + agOff() > 0,
    agOn: () => agOff() > 0, hspOn: () => hspOff() > 0,
    hasAg: () => !!S.ag, hasHsp: () => !!S.hsp,
    codeErr: () => S.codeErr,
    fitLachlan: () => S.fitting === 'lachlan', fitSelf: () => S.fitting === 'self',
    rechargeable: () => style().rechargeable,
    showIncl: () => S.showIncl,
    sendBtn: () => !S.codeSent, codeStage: () => S.codeSent && !S.verified, verified: () => S.verified,
    credit: () => S.credit, noCredit: () => !S.credit,
    payCard: () => S.payWith === 'card', payP4: () => S.payWith === 'p4',
  };

  function ticker(el, v) {
    if (REDUCED || !el.animate) { el.textContent = v; return; }
    const out = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-30%)' }], { duration: 130, easing: 'ease-in' });
    out.onfinish = () => { el.textContent = v; el.animate([{ opacity: 0, transform: 'translateY(30%)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  }
  function swapImg(el, src) {
    if (REDUCED || !el.animate) { el.src = src; return; }
    const out = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120 });
    out.onfinish = () => { el.src = src; el.animate([{ opacity: 0, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  }

  function sync() {
    if (TAKEN[S.fitDay % 6].includes(TIMES.indexOf(S.fitTime))) S.fitTime = TIMES.find((t, i) => !TAKEN[S.fitDay % 6].includes(i));
    document.querySelectorAll('[data-show]').forEach((el) => {
      const on = PRED[el.dataset.show]();
      el.classList.toggle('open', on);
      if (on) el.removeAttribute('inert'); else el.setAttribute('inert', '');
    });
    document.querySelectorAll('[data-if]').forEach((el) => { el.hidden = !PRED[el.dataset.if](); });
    document.querySelectorAll('[data-text]').forEach((el) => {
      const [k, p] = el.dataset.text.split(':');
      const v = TEXT[k](p);
      if (el.textContent !== v) { if (el.classList.contains('tk') && el.textContent) ticker(el, v); else el.textContent = v; }
    });
    document.querySelectorAll('[role="radio"][data-k]').forEach((el) => el.setAttribute('aria-checked', String(String(S[el.dataset.k]) === el.dataset.v)));
    document.querySelectorAll('[data-src]').forEach((el) => {
      const v = img();
      if (el.getAttribute('src') !== v) { if (el.dataset.src === 'fade') swapImg(el, v); else el.src = v; }
    });
    document.querySelectorAll('[data-expanded]').forEach((el) => el.setAttribute('aria-expanded', String(PRED[el.dataset.expanded]())));
    document.querySelectorAll('[data-lock]').forEach((el) => { el.readOnly = S.verified; });
    document.querySelectorAll('[data-ti]').forEach((el) => { el.disabled = TAKEN[S.fitDay % 6].includes(+el.dataset.ti); });
    const badge = document.querySelector('.cartlink em'); if (badge) badge.hidden = !S.inBag;
    const bar = document.querySelector('.progress i');
    if (bar) { const pi = PROGRESS.indexOf(current); bar.style.width = (current === 'done' ? 100 : Math.max(4, Math.round((pi / (PROGRESS.length - 1)) * 100))) + '%'; }
    save();
  }

  /* ---------- shared pieces ---------- */
  const T = (k) => `<span data-text="${k}"></span>`;
  const TK = (k) => `<span class="tk" data-text="${k}"></span>`;
  const xp = (pred, inner) => `<div class="xp" data-show="${pred}"><div class="xpi">${inner}</div></div>`;
  const radio = (k, v, cls, inner, tag = 'button') => `<${tag} ${tag === 'button' ? 'type="button" ' : ''}class="card ${cls}" role="radio" data-a="set" data-k="${k}" data-v="${v}" aria-checked="false">${inner}</${tag}>`;
  const field = (label, f, extra = '') => `<div class="field"><label for="f-${f}">${label}</label><input id="f-${f}" data-f="${f}" value="${(S[f] || '').replace(/"/g, '&quot;')}" ${extra}></div>`;
  const lockup = () => `<a class="lockup" href="index.html" aria-label="TellyHear home"><img src="../img/mark.webp" alt=""><span><b>Telly<i>Hear</i></b><small>by Lachlan Smith</small></span></a>`;
  const codeBoxes = () => `<div class="code" role="group" aria-label="6-digit code">${Array.from({ length: 6 }, (_, i) => `<input inputmode="numeric" ${i === 0 ? 'autocomplete="one-time-code"' : ''} aria-label="Digit ${i + 1}">`).join('')}</div>`;
  const tile = (cls = '') => `<span class="tile ${cls}"><img data-src="${cls.includes('big') ? 'fade' : 'img'}" src="${img()}" alt=""></span>`;

  function siteHeader() {
    return `
    <div class="strip"><span>${I.phone} 0477 965 027</span><span class="hide-m"><b class="stars">${STARS}</b> 4.9 from 194 reviews</span><span class="hide-m">${I.tick} 45-day return period + 3-year warranty</span></div>
    <header class="sitenav">
      ${I.burger}
      ${lockup()}
      <nav class="navlinks"><span>Shop ${I.chev}</span><span>Brands ${I.chev}</span><span>Pricing &amp; Funding ${I.chev}</span><span>About ${I.chev}</span></nav>
      <div class="navright">
        <span class="quote">Get a Quote Today</span>
        <span class="search">${I.search}</span><span class="acct">${I.user}</span>
        <button class="cartlink" data-a="cart" aria-label="Bag">${I.cart}<em hidden>1</em><span class="lbl-txt">Cart</span></button>
      </div>
    </header>`;
  }

  function ckHeader(r) {
    const showTot = r !== 'bag' && r !== 'done';
    return `
    <div class="ck-top">
      <div class="ck-bar">
        ${lockup()}
        <div class="ck-right">
          <span class="secure">${I.lock} Secure checkout</span>
          ${showTot ? `<button class="totbtn" data-a="tot" aria-expanded="false">Total <span data-text="totbtn"></span> ${I.chev}</button>` : ''}
          <button class="xbtn" data-a="close" aria-label="Leave checkout" title="Leave checkout">${I.x}</button>
        </div>
      </div>
      <div class="progress"><i style="width:4%"></i></div>
      ${showTot ? `<div class="drop" id="drop"><div>${summary(false)}</div></div>` : ''}
    </div>`;
  }

  const ckFoot = () => `<footer class="ck-foot"><div><p>Need more help? Call or text <a href="tel:0477965027" class="nw">0477 965 027</a>.</p><span>${I.lock} Payments secured by Stripe</span></div></footer>`;

  // The order summary on every checkout step. On Review it carries Place order.
  function summary(place) {
    return `
    <aside class="side${place ? ' place' : ''}" aria-label="Order summary">
      <div class="side-h"><h2>Your order</h2>${place ? '' : '<button class="link quiet" data-a="go" data-v="buy">Edit</button>'}</div>
      <div class="li">
        <span class="th">${tile()}<em data-text="qty"></em></span>
        <span class="nm"><small>Starkey</small><b data-text="model"></b><span data-text="variant"></span></span>
        <b class="lp" data-text="sub"></b>
      </div>
      <ul class="incl">
        <li data-if="fitLachlan"><img src="../img/lachlan-avatar.jpg" alt=""><span>Fitting with Lachlan</span><em>Included</em></li>
        <li data-if="fitSelf">${I.box}<span>Programmed, ready to wear</span><em>Included</em></li>
        <li data-if="rechargeable">${I.plug}<span>Charger and travel case</span><em>Included</em></li>
        <li>${I.truck}<span>Tracked shipping, arrives <span data-text="arrive"></span></span><em>Free</em></li>
      </ul>
      <div class="rows">
        <div class="row"><span>Subtotal</span><b data-text="sub"></b></div>
        <div class="row save" data-if="agOn"><span>Hearing test discount</span><b data-text="agOff"></b></div>
        <div class="row save" data-if="hspOn"><span>HSP subsidy</span><b data-text="hspOff"></b></div>
      </div>
      <div class="tot"><span>Total</span><b>${TK('total')}</b></div>
      <p class="gstl">Includes GST of <span data-text="gst"></span></p>
      <p class="p4s" data-if="payP4">Pay in 4: ${TK('p4')} today, then 3 more every 2 weeks</p>
      ${place ? `
      <button class="btn wide placebtn" data-a="place">Place order</button>
      <p class="calm"><b>Change your mind within 48 hours?</b>Cancel for a full refund, no questions asked.</p>` : `
      <p class="trust">${I.shield}<span>45-day money-back trial and a 3-year manufacturer warranty.</span></p>`}
    </aside>`;
  }
  const step = (inner, cls = '') => `<div class="steps ${cls}"><div class="main cascade">${inner}</div>${summary(cls === 'review')}</div>`;

  /* ---------- screens ---------- */
  const V = {};

  V.buy = () => {
    const minFrom = Math.min(...Object.values(PRICE).flatMap((p) => Object.values(p)));
    return `
    <section class="buy-head cascade">
      <div>
        <p class="brandline">Starkey</p>
        <h1>Buy Omega AI</h1>
        <p class="from">From ${fmt(minFrom)} per aid, or 4 interest free payments of ${fmt(minFrom / 4)}.</p>
      </div>
      <div class="headchips">
        <span class="chip"><b class="stars">${STARS}</b> 4.9 from 194 Google reviews</span>
        <span class="chip">${I.truck} Free delivery Australia-wide</span>
      </div>
    </section>
    <div class="buy-grid">
      <div class="gallery">
        ${tile('big')}
        <p class="cap" data-text="caption"></p>
        <div class="perks"><span>${I.video} Fitted by Lachlan over video</span><span>${I.undo} 45-day money-back trial</span><span>${I.shield} 3-year warranty</span></div>
      </div>
      <div class="cfgcol">
        <section class="cfg">
          <h2>Style. <span>Which fit suits you?</span></h2>
          <div class="opts" role="radiogroup">${STYLES.map((s) => radio('style', s.id, 'opt', `<span class="ot"><span class="t">${s.name}</span><span class="d">${s.desc}</span></span><span class="op"><b data-text="styp:${s.id}"></b>per aid</span>`)).join('')}</div>
        </section>
        <section class="cfg">
          <h2>Technology. <span>Where do you struggle most?</span></h2>
          <div class="opts" role="radiogroup">${LEVELS.map((l) => radio('level', l.id, 'opt', `<span class="ot"><span class="t">Omega AI ${l.id} ${l.tier}</span><span class="d">${l.desc}</span></span><span class="op"><b data-text="lvlp:${l.id}"></b>per aid</span>`)).join('')}</div>
          <div class="help"><img src="../img/lachlan-avatar.jpg" alt=""><p><b>Not sure which level?</b> Lachlan can help you choose. Call or text <a href="tel:0477965027" class="nw">0477 965 027</a>.</p></div>
        </section>
        <section class="cfg">
          <h2>Ears. <span>One or both?</span></h2>
          <div class="opts" role="radiogroup">${EARS.map((e) => radio('ears', e.id, 'opt', `<span class="ot"><span class="t">${e.t}</span><span class="d">${e.d}</span></span><span class="op"><b data-text="earp:${e.id}"></b>${e.id === 'both' ? 'for two' : 'for one'}</span>`)).join('')}</div>
        </section>
        <section class="cfg">
          <h2>Colour. <span>Pick one that blends in.</span></h2>
          <p class="swname">Colour: <b data-text="colourName"></b></p>
          <div class="swatches" role="radiogroup">${COLOURS.map(([id, name, hex]) => `<button type="button" class="sw" role="radio" aria-label="${name}" style="background:${hex}" data-a="set" data-k="colour" data-v="${id}"></button>`).join('')}</div>
        </section>
        <section class="cfg">
          <h2>Fitting. <span>How would you like them set up?</span></h2>
          <div class="opts" role="radiogroup">
            ${radio('fitting', 'lachlan', 'opt fit', `<img class="av" src="../img/lachlan-avatar.jpg" alt=""><span class="ot"><span class="t">Fitted by Lachlan <span class="free">Included free</span></span><span class="d">A 45-minute video call once they arrive. He programs them to your hearing test, then fine-tunes the sound with you.</span></span>`)}
            ${radio('fitting', 'self', 'opt fit', `<span class="av ic">${I.box}</span><span class="ot"><span class="t">I'll set them up myself</span><span class="d">Programmed to your hearing test and posted ready to wear. Book Lachlan any time if you want him.</span></span>`)}
          </div>
        </section>
        <section class="cfg">
          <h2>Discount. <span>Have a $500 or HSP code?</span></h2>
          <div class="codebox">
            <div class="field"><input id="f-code" data-f="codeInput" placeholder="Enter your code" autocomplete="off" aria-label="Discount code"></div>
            <button type="button" class="pillbtn" data-a="applyCode">Apply</button>
          </div>
          ${xp('codeErr', `<p class="codeerr">That code doesn't look right. $500 codes start with AG- and HSP codes with HSP-.</p>`)}
          ${xp('hasAg', `<div class="applied"><span>${I.gtick}<span><b data-text="ag"></b> $500 off a pair</span></span><button class="link" data-a="removeCode" data-v="ag">Remove</button></div>`)}
          ${xp('hasHsp', `<div class="applied"><span>${I.gtick}<span><b data-text="hsp"></b> HSP subsidy applied</span></span><button class="link" data-a="removeCode" data-v="hsp">Remove</button></div>`)}
          <p class="democodes">No code? Get one with a hearing test during checkout. Demo codes: <button class="link" data-a="demoCode" data-v="AG-DEMO500">AG-DEMO500</button> or <button class="link" data-a="demoCode" data-v="HSP-DEMO">HSP-DEMO</button></p>
        </section>
        <section class="sum">
          <h3>Your Omega AI</h3>
          <ul class="sumlist">
            <li>${I.tick}<span><b data-text="model"></b> in <span data-text="colourName"></span></span></li>
            <li>${I.tick}<span data-text="earsTick"></span></li>
            <li data-if="fitLachlan">${I.tick}<span>Video fitting with Lachlan, included free</span></li>
            <li data-if="fitSelf">${I.tick}<span>Programmed and posted ready to wear</span></li>
            <li data-if="rechargeable">${I.tick}<span>Charger and travel case</span></li>
            <li>${I.tick}<span>Free delivery, arrives from <span data-text="arrive"></span></span></li>
          </ul>
          <div class="pricebox">
            <span class="was" data-if="discount" data-text="sub"></span>
            <span class="big">${TK('total')}</span>
            <span class="or4">or 4 interest free payments of ${TK('p4')}</span>
            <span class="gstl">Includes GST of <span data-text="gst"></span>.</span>
          </div>
          <button class="btn wide" data-a="addbag">Add to bag</button>
          <p class="decide"><b>Still deciding?</b> Save your choices for later, or send them to family. <button class="link" data-a="toast" data-v="Saved. Your choices are kept for 30 days.">Save</button> <button class="link" data-a="toast" data-v="Demo: this would open your phone's share sheet.">Share</button></p>
        </section>
      </div>
    </div>`;
  };

  V.bag = () => `
    <div class="bag">
      <div class="bag-hero cascade">
        <h1><span>Your bag total is ${TK('totalDot')}</span><span>Or 4 fortnightly payments of ${TK('p4Dot')}</span></h1>
        <p>Free shipping on every order, and a 45-day money-back trial.</p>
        <div><button class="btn hero-btn" data-a="go" data-v="signin">Continue</button></div>
      </div>
      <div class="bag-line">
        <div class="item">
          ${tile('item-tile')}
          <div>
            <div class="item-head">
              <div><h2>Starkey ${T('model')} in ${T('colourName')}</h2><p class="meta" data-text="earsLine"></p></div>
              <div class="pr"><b data-text="sub"></b><span>or <span data-text="sub4"></span> × 4</span></div>
            </div>
            <div class="acts"><button class="detail-btn" data-a="toggle" data-k="showIncl" data-expanded="showIncl">Show what's included ${I.chev}</button><button class="link" data-a="go" data-v="buy">Edit</button></div>
            ${xp('showIncl', `<ul class="incl-list">${['Charger and travel case', 'Free tracked shipping', '45-day money-back guarantee', '3-year manufacturer warranty', '24/7 hearing aid support'].map((t) => `<li>${I.tick}<span>${t}</span></li>`).join('')}</ul>`)}
            <div class="subrows">
              <div class="subrow" data-if="fitLachlan"><img src="../img/lachlan-avatar.jpg" alt=""><div><b>Fitted by Lachlan, included free.</b> A 45-minute video fitting once your hearing aids arrive. You pick the time in a moment.</div></div>
              <div class="subrow" data-if="fitSelf">${I.box}<div><b>Set up yourself.</b> Programmed to your hearing test and posted ready to wear.</div></div>
              <div class="subrow">${I.truck}<div><b>In stock.</b> Arrives <b data-text="arrive"></b> with free tracked shipping.</div></div>
              <div class="subrow" data-if="hasAg">${I.tag}<div><b data-text="ag"></b> applied: $500 off a pair.</div></div>
              <div class="subrow" data-if="hasHsp">${I.tag}<div><b data-text="hsp"></b> applied: your HSP subsidy is taken off.</div></div>
            </div>
          </div>
        </div>
        <div class="sums">
          <div class="row"><span>Subtotal</span><b data-text="sub"></b></div>
          <div class="row save" data-if="agOn"><span>Hearing test discount</span><b data-text="agOff"></b></div>
          <div class="row save" data-if="hspOn"><span>HSP subsidy</span><b data-text="hspOff"></b></div>
          <div class="row" data-if="fitLachlan"><span>Fitting with Lachlan</span><b>Included</b></div>
          <div class="row"><span>Shipping</span><b>FREE</b></div>
          <div class="row tot"><span>Total</span><b>${TK('total')}</b></div>
          <p class="gst">Includes GST of <span data-text="gst"></span></p>
          <div class="sums-cta"><button class="btn" data-a="go" data-v="signin">Continue</button></div>
        </div>
      </div>
    </div>`;

  V.signin = () => step(`
    <h1>Sign in for a faster checkout.</h1>
    <p class="lede">Enter your mobile and we'll text you a 6-digit code. No password needed.</p>
    <div class="field"><label for="f-mobile">Mobile number</label><input id="f-mobile" data-f="mobile" data-lock value="${S.mobile}" inputmode="tel" autocomplete="tel"><span class="verified" data-if="verified">${I.gtick} Verified</span></div>
    ${xp('sendBtn', `<div class="actions"><button class="btn" data-a="sendCode">Text me a code</button></div>`)}
    ${xp('codeStage', `<div class="codewrap"><p>Enter the code we sent to <b data-text="mobile"></b>. <button class="link" data-a="changeNum">Change number</button></p>${codeBoxes()}<div class="code-meta"><span>Didn't get it? Send a new code in 0:30.</span><span>Demo: any 6 digits, or <button class="link" data-a="fillcode">fill it for me</button>.</span></div></div>`)}
    ${xp('verified', `<div class="welcome"><h2>Welcome to TellyHear.</h2><p>Where should we send your receipt and updates?</p><div class="fields"><div class="grid2">${field('First name', 'first', 'autocomplete="given-name"')}${field('Last name', 'last', 'autocomplete="family-name"')}</div>${field('Email', 'email', 'type="email" autocomplete="email"')}</div><div class="actions"><button class="btn" data-a="next">Continue</button></div></div>`)}`);

  V.test = () => step(`
    <h1>Got a hearing test? Get $500 off.</h1>
    <p class="lede">Lachlan programs your hearing aids from your hearing test. Send yours now and we'll take $500 off this order.</p>
    ${xp('noCredit', `<button type="button" class="card upload" data-a="qr"><span class="ic">${I.camera}</span><span class="ut"><span class="t">Upload my audiogram</span><span class="x">From the last 2 years. Snap it on your phone, plus a photo of each ear.</span></span><span class="pillbtn">Take the photos</span></button>`)}
    ${xp('credit', `<div class="approved">${I.tickCircle}<div><p class="at">$500 off is on your order.</p><p class="ax">Your new total is ${TK('total')}. Lachlan checks everything again before he programs your hearing aids.</p></div></div>`)}
    <div class="actions"><button class="btn" data-a="next">Continue</button></div>`);

  V.fitting = () => step(`
    <h1>Book your fitting with Lachlan.</h1>
    <p class="lede">Your hearing aids arrive <b data-text="arrive"></b>. Pick a time after that for your 45-minute video fitting.</p>
    <div class="lach"><img src="../img/lachlan-avatar.jpg" alt=""><div><b>Lachlan Smith, audiologist</b><span>He'll help you put them in, then fine-tune the sound with you on the call. Join from your phone, tablet or computer.</span></div></div>
    <p class="subh">Choose a day</p>
    <div class="days" role="radiogroup">${fitDays().map((d, i) => radio('fitDay', i, 'day', `<span class="wd">${WD[d.getDay()]}</span><span class="dd">${d.getDate()} ${MO[d.getMonth()]}</span>`)).join('')}</div>
    <p class="subh">Choose a time <span>Melbourne time</span></p>
    <div class="times" role="radiogroup">${TIMES.map((t, i) => `<button type="button" class="card time" role="radio" data-a="set" data-k="fitTime" data-v="${t}" data-ti="${i}">${t}</button>`).join('')}</div>
    <div class="actions"><button class="btn" data-a="next">Continue</button><p class="note">${I.cal}<span>Something comes up? You can move it later.</span></p></div>`);

  V.address = () => step(`
    <h1>Where should we send your order?</h1>
    <p class="lede">Free tracked shipping. Your hearing aids arrive <b data-text="arrive"></b>.</p>
    <div class="fields">
      ${field('Street address', 'street', 'autocomplete="address-line1"')}
      ${field('Apartment, unit or level (optional)', 'unit', 'autocomplete="address-line2"')}
      <div class="grid3">
        ${field('Suburb', 'suburb', 'autocomplete="address-level2"')}
        <div class="field"><label for="f-st">State</label><select id="f-st" data-f="st">${['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'].map((s) => `<option${S.st === s ? ' selected' : ''}>${s}</option>`).join('')}</select></div>
        ${field('Postcode', 'pc', 'inputmode="numeric" autocomplete="postal-code"')}
      </div>
    </div>
    <div class="actions"><button class="btn" data-a="next">Continue to payment</button></div>`);

  V.pay = () => step(`
    <h1>How do you want to pay?</h1>
    <p class="lede">Nothing is charged until you review and place your order.</p>
    <div class="methods" role="radiogroup">
      <div class="card method" role="radio" data-k="payWith" data-v="card" aria-checked="false">
        <button type="button" class="method-h" data-a="set" data-k="payWith" data-v="card"><span class="dot"></span><span class="t">Card, Apple Pay or Google Pay</span><span class="logos"><svg viewBox="0 0 40 14" width="34" height="12"><text x="20" y="11.5" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-style="italic" font-weight="800" font-size="13" fill="#1A1F71">VISA</text></svg><svg viewBox="0 0 30 18" width="26" height="16"><circle cx="11" cy="9" r="8" fill="#EB001B"/><circle cx="19" cy="9" r="8" fill="#F79E1B" fill-opacity=".9"/></svg></span></button>
        ${xp('payCard', `<div><div id="payment-element"></div><label class="check"><input type="checkbox" checked> Billing address same as delivery</label><p class="addr"><span data-text="fullname"></span><br><span data-text="addr"></span></p></div>`)}
      </div>
      <p class="overtime">Pay over time.</p>
      <div class="card method" role="radio" data-k="payWith" data-v="p4" aria-checked="false">
        <button type="button" class="method-h" data-a="set" data-k="payWith" data-v="p4"><span class="dot"></span><span class="t">Pay in 4, interest free</span><span class="r">${TK('p4')} every 2 weeks</span></button>
        ${xp('payP4', `<div><div class="p4rows">${p4Dates().map((d, i) => `<div class="row"><span>${i === 0 ? 'Today' : dayStr(d)}</span><b>${TK('p4')}</b></div>`).join('')}</div><p class="p4note">No interest when you pay on time. You confirm the plan with our payment partner after you place your order. Subject to approval.</p></div>`)}
      </div>
    </div>
    <div class="actions"><button class="btn" data-a="next">Review your order</button></div>
    <p class="demo-flag">${I.info}<span>Demo: the card box is Stripe's real one in test mode, so nothing can be charged.</span></p>`);

  V.review = () => step(`
    <h1>Review your order.</h1>
    <p class="lede">Nothing is charged until you place it.</p>
    <div class="rv"><h3>Hearing aids</h3><div class="c"><b>Starkey <span data-text="model"></span></b><br><span data-text="variant"></span>, <span data-text="qty"></span> × <span data-text="earp:left"></span></div><button class="link" data-a="go" data-v="buy">Edit</button></div>
    <div class="rv" data-if="fitLachlan"><h3>Fitting</h3><div class="c"><b data-text="fitWhen"></b><br>45-minute video call with Lachlan. The join link comes by text and email.</div><button class="link" data-a="go" data-v="fitting">Edit</button></div>
    <div class="rv" data-if="fitSelf"><h3>Setting up</h3><div class="c"><b>Programmed and posted ready to wear</b><br>Book Lachlan any time from your account.</div><button class="link" data-a="go" data-v="buy">Edit</button></div>
    <div class="rv"><h3>Delivery</h3><div class="c"><b>Arrives <span data-text="arrive"></span></b>, free tracked shipping<br><span data-text="fullname"></span>, <span data-text="addr"></span></div><button class="link" data-a="go" data-v="address">Edit</button></div>
    <div class="rv"><h3>Payment</h3><div class="c"><b data-text="payLine"></b></div><button class="link" data-a="go" data-v="pay">Edit</button></div>
    <div class="rv"><h3>Contact</h3><div class="c"><span data-text="mobile"></span><br><span data-text="email"></span></div><span class="lock">${I.gtick} Verified</span></div>`, 'review');

  V.done = () => `
    <div class="done cascade">
      <section class="conf">
        <span class="bigtick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
        <h1>Your order is confirmed.</h1>
        <p>Thanks, <span data-text="first"></span>. Order TH-48213 is in. Your receipt is on its way to <span class="nw" data-text="mobile"></span> and <span data-text="email"></span>.</p>
      </section>

      <section class="appt" data-if="fitLachlan">
        <img src="../img/lachlan-avatar.jpg" alt="">
        <div class="appt-when"><p class="al">Your fitting with Lachlan Smith</p><p class="ad" data-text="fitLong"></p><p class="at" data-text="fitTime"></p></div>
        <div class="appt-cal">
          <button class="calbtn" data-a="toast" data-v="Demo: adds the fitting to Google Calendar."><img src="../img/google-calendar.svg" alt="">Add to Google Calendar</button>
          <button class="calbtn" data-a="toast" data-v="Demo: downloads the calendar file."><img src="../img/apple-calendar.webp" alt="">Add to Apple Calendar</button>
        </div>
      </section>

      <ol class="track" aria-label="Your order">
        <li class="on"><span class="c">${I.tick}</span><span class="l">Order confirmed</span><span class="w">Today</span></li>
        <li><span class="c">2</span><span class="l">Programmed</span><span class="w">${dayStr(programDate())}</span></li>
        <li><span class="c">3</span><span class="l">They arrive</span><span class="w" data-text="arrive"></span></li>
        <li data-if="fitLachlan"><span class="c">4</span><span class="l">Your fitting</span><span class="w">${dayStr(fitDate())}</span></li>
      </ol>

      <section class="rd">
        <div class="rd-h"><span class="n">1</span><div><h2>Download your app</h2><p>Get the ${APP.name} app ready now. Lachlan uses it to connect and fine-tune your hearing aids on your fitting call, and you can use it every day for volume and settings.</p></div></div>
        <div class="appcard">
          <div class="app-top"><img src="${APP.icon}" alt="${APP.name} app icon"><div><p class="an">${APP.name}</p><p class="ad">Used during your fitting for setup and adjustments.</p></div></div>
          <p class="afor">For your Starkey <span data-text="model"></span></p>
          <div class="stores"><a href="${APP.ios}" target="_blank" rel="noopener noreferrer"><img src="../img/app-store-badge.webp" alt="Download on the App Store"></a><a href="${APP.android}" target="_blank" rel="noopener noreferrer"><img src="../img/google-play-badge.png" alt="Get it on Google Play"></a></div>
          <p class="ahelp">Need help downloading it? Lachlan will guide you during your fitting.</p>
        </div>
      </section>

      <section class="rd">
        <div class="rd-h"><span class="n">2</span><div><h2 data-if="fitLachlan">Before your fitting</h2><h2 data-if="fitSelf">When they arrive</h2><p>A few minutes on this list makes the day go smoothly.</p></div></div>
        <ul class="prep">
          <li>${I.battery}<span>Charge your hearing aids</span></li>
          <li>${I.mobile}<span>Keep your phone nearby</span></li>
          <li>${I.quiet}<span>Find somewhere quiet</span></li>
          <li>${I.ear}<span>Have your hearing aids ready</span></li>
        </ul>
      </section>

      <section class="oops">
        <div class="oops-top"><h2>Made a mistake? You have 48 hours.</h2><span class="clock" id="clock"></span></div>
        <p>Change the colour or model, or cancel for a full refund. Lachlan only programs your hearing aids after this window closes.</p>
        <div class="acts"><button class="pillbtn" data-a="toast" data-v="Demo: opens the colour and model picker for this order.">Change colour or model</button><button class="pillbtn" data-a="toast" data-v="Demo: cancels the order and refunds the card in full.">Cancel for a full refund</button></div>
      </section>

      <div class="actions center"><button class="btn" data-a="restart">Back to TellyHear</button></div>
    </div>`;

  /* ---------- after-render hooks ---------- */
  const AFTER = {
    pay: mountStripe,
    done: () => {
      const tickClock = () => {
        const el = document.getElementById('clock'); if (!el) return;
        const left = Math.max(0, S.orderedAt + 48 * 3600e3 - Date.now());
        const h = Math.floor(left / 3600e3), m = Math.floor((left % 3600e3) / 60e3), s = Math.floor((left % 60e3) / 1e3);
        el.textContent = `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} left`;
      };
      tickClock(); clockTimer = setInterval(tickClock, 1000);
    },
  };

  /* ---------- Stripe: real Payment Element, Stripe's public docs test key, deferred mode ---------- */
  let stripeP = null;
  const APPEAR = {
    theme: 'stripe', labels: 'above',
    variables: { colorPrimary: '#4376B3', colorText: '#0E253A', colorTextSecondary: '#44546A', colorBackground: '#ffffff', colorDanger: '#B42318', fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSizeBase: '15px', borderRadius: '12px', spacingUnit: '4px' },
    rules: {
      '.Label': { fontWeight: '600', color: '#44546A', fontSize: '13px', marginBottom: '6px' },
      '.Input': { border: '1px solid #D2D7DE', boxShadow: 'none', padding: '14px 14px' },
      '.Input:focus': { borderColor: '#4376B3', boxShadow: '0 0 0 3px #EAF1F9' },
      '.Tab': { border: '1px solid #D2D7DE', boxShadow: 'none' },
    },
  };
  function loadStripe() {
    return stripeP || (stripeP = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://js.stripe.com/v3/';
      s.onload = () => res(window.Stripe('pk_test_TYooMQauvdEDq54NiTphI7jx'));
      s.onerror = rej;
      document.head.appendChild(s);
    }));
  }
  function stripeFallback() {
    const el = document.getElementById('payment-element');
    if (el) el.innerHTML = '<p class="demo-flag">Stripe card box goes here.</p>';
  }
  async function mountStripe() {
    const el = document.getElementById('payment-element'); if (!el) return;
    try {
      const stripe = await loadStripe();
      if (!document.body.contains(el)) return;
      const elements = stripe.elements({ mode: 'payment', amount: Math.round(total() * 100), currency: 'aud', paymentMethodTypes: ['card'], appearance: APPEAR, fonts: [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap' }] });
      const pe = elements.create('payment', { layout: { type: 'tabs' }, fields: { billingDetails: { address: 'never' } }, wallets: { link: 'never' } });
      pe.mount(el);
      pe.on('loaderror', () => { try { pe.destroy(); } catch (e) {} stripeFallback(); });
    } catch (e) { stripeFallback(); }
  }

  /* ---------- modal: phone camera hand-off (like the live $500 claim) ---------- */
  let modalTimers = [];
  function openModal(html) {
    closeModal(true);
    const m = document.createElement('div');
    m.className = 'modal'; m.id = 'modal';
    m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><button class="xbtn" data-a="closeModal" aria-label="Close">${I.x}</button>${html}</div>`;
    m.addEventListener('click', (e) => { if (e.target === m) closeModal(); });
    document.body.appendChild(m);
  }
  function closeModal(instant) {
    modalTimers.forEach(clearTimeout); modalTimers = [];
    const m = document.getElementById('modal'); if (!m) return;
    if (instant || REDUCED) { m.remove(); return; }
    m.classList.add('closing'); setTimeout(() => m.remove(), 200);
  }
  const later = (ms, fn) => modalTimers.push(setTimeout(fn, ms));
  function approveFromModal() {
    const st = document.getElementById('mstatus');
    if (st) st.innerHTML = '<div class="checking"><span class="spinner"></span>Checking your hearing test</div>';
    later(1500, () => {
      closeModal(); S.credit = true; sync();
      const svg = document.querySelector('.approved svg'); // replay the tick drawing now it's visible
      if (svg) svg.replaceWith(svg.cloneNode(true));
    });
  }
  function openQR() {
    const onPhone = matchMedia('(max-width: 860px)').matches;
    const steps = [['phone', onPhone ? 'Camera ready' : 'Phone connected'], ['a', 'Your audiogram'], ['l', 'Photo of your left ear'], ['r', 'Photo of your right ear']];
    const list = `<ul class="live">${steps.map(([k, t]) => `<li data-step="${k}"><span class="st"><span class="ring"></span></span>${t}</li>`).join('')}</ul>`;
    openModal(onPhone ? `
      <h2>Take the photos now</h2>
      <p>We'll open your camera for your audiogram, then a photo of each ear. Each one ticks off here.</p>
      ${list}
      <div id="mstatus"></div>
      <div class="sheet-foot"><button class="link" data-a="toast" data-v="Demo: opens your photo library for the audiogram.">Choose from my photos instead</button></div>` : `
      <h2>Use your phone's camera</h2>
      <p>Scan this with your phone. It opens a page where you snap your audiogram, then a photo of each ear. This list ticks off as they arrive.</p>
      <div class="qrgrid"><img class="qr" src="../img/qr.svg" alt="QR code">${list}</div>
      <div id="mstatus"></div>
      <div class="sheet-foot"><span>No phone handy? <button class="link" data-a="toast" data-v="Demo: opens a file picker for the PDF.">Upload a PDF from this computer</button></span><button class="link" data-a="toast" data-v="Demo: we'd text the link to ${S.mobile}.">Text me the link instead</button></div>`);
    steps.forEach(([k], i) => {
      later(900 + i * 1100, () => { const li = document.querySelector(`[data-step="${k}"] .st`); if (li) li.innerHTML = '<span class="spinner"></span>'; });
      later(1500 + i * 1100, () => { const li = document.querySelector(`[data-step="${k}"]`); if (li) { li.classList.add('done'); li.querySelector('.st').innerHTML = sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6, 'gtick gt'); } });
    });
    later(1500 + steps.length * 1100, approveFromModal);
  }

  /* ---------- render ---------- */
  function render(initial) {
    const { r, flag } = parse();
    ensure(r, flag, initial);
    clearInterval(clockTimer); closeModal(true);
    current = r;
    document.title = `${TITLES[r]} | TellyHear demo`;
    const body = V[r]();
    app.innerHTML = (r === 'buy' ? siteHeader() : ckHeader(r))
      + `<main class="enter r-${r}">${body}</main>`
      + (r === 'buy' ? '' : ckFoot())
      + (DEV ? devPanel(r) : '');
    window.scrollTo(0, 0);
    sync();
    const m = app.querySelector('main'); setTimeout(() => m && m.classList.remove('enter'), 800);
    if (AFTER[r]) AFTER[r]();
  }
  function navigate() {
    const m = app.querySelector('main');
    if (m && !REDUCED) { m.classList.add('leaving'); setTimeout(() => render(false), 160); }
    else render(false);
  }

  function devPanel(r) {
    return `<div class="devpanel">Screen <select id="devjump">${ROUTES.map((x) => `<option value="${x}"${x === r ? ' selected' : ''}>${TITLES[x]}</option>`).join('')}</select><button class="link" data-a="restart">Start over</button></div>`;
  }

  let toastT = 0;
  function toast(msg) {
    document.querySelector('.toast')?.remove();
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t);
    clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 2800);
  }

  function verifyCode() {
    const g = document.querySelector('.code'); if (!g || g.classList.contains('ok')) return;
    g.classList.add('ok');
    setTimeout(() => { S.verified = true; sync(); }, 550);
  }

  /* ---------- actions ---------- */
  const NUM = ['level', 'fitDay'];
  const A = {
    set(v, el) {
      const k = el.dataset.k;
      const val = NUM.includes(k) ? Number(v) : v;
      if (S[k] === val) return;
      S[k] = val; sync();
    },
    toggle(v, el) { S[el.dataset.k] = !S[el.dataset.k]; sync(); },
    go(v) { go(v); },
    next() { go(nextRoute(current)); },
    close() { location.href = 'index.html'; },
    cart() { if (S.inBag) go('bag'); else toast('Your bag is empty. Tap Add to bag.'); },
    addbag() { S.inBag = true; save(); go('bag'); },
    toast(v) { toast(v); },
    applyCode() {
      const inp = document.getElementById('f-code');
      const code = clean(inp ? inp.value : S.codeInput).trim().toUpperCase();
      if (!code) return;
      if (/^AG-[A-Z0-9]{3,}$/.test(code)) { S.ag = code; S.codeErr = false; }
      else if (/^HSP-[A-Z0-9]{3,}$/.test(code)) { S.hsp = code; S.codeErr = false; }
      else { S.codeErr = true; sync(); return; }
      S.codeInput = ''; if (inp) inp.value = ''; sync();
    },
    demoCode(v) { const inp = document.getElementById('f-code'); if (inp) inp.value = v; A.applyCode(); },
    removeCode(v) { S[v] = ''; sync(); },
    tot(v, el) { const d = document.getElementById('drop'); if (!d) return; const open = !d.classList.contains('open'); d.classList.toggle('open', open); el.setAttribute('aria-expanded', String(open)); },
    sendCode() { S.codeSent = true; sync(); setTimeout(() => { const b = document.querySelector('.code input'); if (b) b.focus({ preventScroll: true }); }, 420); },
    changeNum() { S.codeSent = false; S.verified = false; document.querySelectorAll('.code input').forEach((b) => { b.value = ''; }); document.querySelector('.code')?.classList.remove('ok'); sync(); },
    fillcode() { const boxes = [...document.querySelectorAll('.code input')]; '482913'.split('').forEach((c, i) => { if (boxes[i]) boxes[i].value = c; }); verifyCode(); },
    qr() { openQR(); },
    closeModal() { closeModal(); },
    place(v, el) {
      document.querySelectorAll('.placebtn').forEach((b) => { b.disabled = true; b.innerHTML = '<span class="spinner"></span> Placing your order'; });
      setTimeout(() => { S.orderedAt = Date.now(); save(); go('done'); }, 1300);
    },
    restart() { S = clone(DEFAULT); save(); location.href = 'index.html'; },
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]');
    if (!el || el.disabled) return;
    if (el.closest('[inert]')) return;
    e.preventDefault();
    if (A[el.dataset.a]) A[el.dataset.a](el.dataset.v, el, e);
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    const group = t.closest('.code');
    if (group) {
      const boxes = [...group.querySelectorAll('input')];
      const digits = t.value.replace(/\D/g, '');
      if (digits.length > 1) digits.slice(0, 6).split('').forEach((c, i) => { boxes[i].value = c; });
      else { t.value = digits; const i = boxes.indexOf(t); if (digits && i < 5) boxes[i + 1].focus(); }
      if (boxes.every((b) => b.value)) verifyCode();
      return;
    }
    if (t.dataset.f) {
      S[t.dataset.f] = clean(t.value);
      if (t.dataset.f === 'codeInput' && S.codeErr) S.codeErr = false;
      sync();
    }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'devjump') go(e.target.value);
    else if (e.target.dataset.f) { S[e.target.dataset.f] = clean(e.target.value); sync(); }
  });
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (e.key === 'Enter' && t.id === 'f-code') { e.preventDefault(); A.applyCode(); }
    if (e.key === 'Backspace' && t.closest('.code') && !t.value) {
      const boxes = [...t.closest('.code').querySelectorAll('input')];
      const i = boxes.indexOf(t); if (i > 0) boxes[i - 1].focus();
    }
    if (e.key === 'Escape') { closeModal(); document.getElementById('drop')?.classList.remove('open'); }
  });

  window.addEventListener('hashchange', navigate);
  render(true);
})();
