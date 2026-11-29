/* TellyHear checkout demo v2: Micah's product page + an Apple-style checkout settled before payment.
   Static, no backend. Nothing is sent or charged. Screens are hash routes (#bag, #pay, ...).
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
    left: sv('<path d="M15 6l-6 6 6 6"/>', 2.4),
    right: sv('<path d="M9 6l6 6-6 6"/>', 2.4),
    arrow: sv('<path d="M5 12h14M13 6l6 6-6 6"/>', 2.4),
    tick: sv('<path d="M20 6L9 17l-5-5"/>', 3.2, 'tick'),
    gtick: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6, 'gtick'),
    tickCircle: sv('<circle cx="12" cy="12" r="9.5"/><path d="M7.8 12.3l2.9 2.9 5.5-5.7"/>', 2.2),
    truck: sv('<path d="M3 6.5h11v9H3zM14 9.5h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>', 1.8),
    tag: sv('<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.2 6.2a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8" cy="8" r="1.4"/>', 1.8),
    shield: sv('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', 2),
    box: sv('<path d="M3.5 8L12 4l8.5 4v8L12 20l-8.5-4z"/><path d="M3.5 8L12 12l8.5-4M12 12v8"/>', 1.8),
    phone: sv('<path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>', 1.9),
    cal: sv('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', 1.9),
    info: sv('<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5M12 7.6v.1"/>', 2),
    camera: sv('<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>', 1.9),
    headphones: sv('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.8"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.8"/>', 1.9),
    cart: sv('<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>', 2),
    search: sv('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>', 2),
    user: sv('<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>', 2),
    burger: sv('<path d="M4 7h16M4 12h16M4 17h16"/>', 2, 'burger'),
    expand: sv('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', 2),
    heart: sv('<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>', 2),
    share: sv('<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4"/>', 2),
  };
  const STARS = '★★★★★';

  /* ---------- product data: Starkey Omega AI, live site prices per aid ---------- */
  const STYLES = [
    { id: 'ric-rt', name: 'RIC RT', short: 'Rechargeable', desc: 'our most popular style. Rechargeable, with a telecoil for hearing loops.', rechargeable: true },
    { id: 'mric-r', name: 'mRIC R', short: 'Smallest', desc: 'the smallest rechargeable. Sits almost out of sight behind the ear.', rechargeable: true },
    { id: 'ric-312', name: 'RIC 312', short: 'Batteries', desc: 'runs on small batteries you change every few days. No charger to remember.', rechargeable: false },
  ];
  const LEVELS = [
    { id: 16, tier: 'Essential', desc: 'clear speech for the TV, family chats and one-on-one conversations.', blurb: 'The Starkey Omega AI 16 is the entry point to the Omega AI range. It lifts voices forward in quieter places, so the TV and one-on-one chats feel close again.' },
    { id: 20, tier: 'Advanced', desc: 'stronger noise control for restaurants, groups and family gatherings.', blurb: 'The Starkey Omega AI 20 adds stronger noise control for busy rooms, so restaurants, groups and family gatherings stop being hard work.' },
    { id: 24, tier: 'Elite', desc: 'the most natural sound in every setting, fully connected.', blurb: 'The Starkey Omega AI 24 has best-in-class noise control and adaptive directional microphones. Twin-processor AI separates speech from noise across 24 channels, the clearest result we can fit.' },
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
  const EARS = [['left', 'Left side'], ['right', 'Right side'], ['both', 'Both sides']];
  const TIMES = ['9:00 am', '9:45 am', '10:30 am', '11:15 am', '12:00 pm', '1:30 pm', '2:15 pm', '3:00 pm', '3:45 pm'];
  const TAKEN = [[1, 6], [0, 7], [3, 5], [2, 8], [1, 4], [0, 6]];
  const HSP_PER_AID = 560.2; // standard (behind-the-ear) HSP subsidy per aid, from _shared/hsp.ts

  /* ---------- state (demo values pre-filled so you can tap straight through) ---------- */
  const DEFAULT = {
    style: 'ric-rt', level: 24, ears: 'both', colour: 'beige', fitting: 'lachlan', inBag: false,
    codeInput: '', ag: '', hsp: '', codeErr: false, showIncl: false,
    mobile: '0412 345 678', codeSent: false, verified: false, first: 'Jane', last: 'Citizen', email: 'jane.citizen@example.com',
    credit: false, fitDay: 0, fitTime: '10:30 am',
    street: '12 Sample Street', unit: '', suburb: 'Brunswick', st: 'VIC', pc: '3056',
    payWith: 'card', orderedAt: 0,
  };
  const KEY = 'thdemo3';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let S = (() => { try { return Object.assign(clone(DEFAULT), JSON.parse(sessionStorage.getItem(KEY) || '{}')); } catch (e) { return clone(DEFAULT); } })();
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
  const prod = () => `Starkey Omega AI ${S.level} ${style().name}`;
  const earsLine = () => (S.ears === 'both' ? 'Both sides, 2 hearing aids' : `${S.ears === 'left' ? 'Left' : 'Right'} side, 1 hearing aid`);
  const img = (st = S.style, c = S.colour) => `../img/${st}/${c}.webp`;

  const TODAY = new Date(); TODAY.setHours(12, 0, 0, 0);
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const addBiz = (d, n) => { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() % 6) n--; } return x; };
  const dayStr = (d) => `${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}`;
  const arrival = () => addBiz(TODAY, 5); // programmed after the 48-hour window, then sent tracked
  const fitDays = () => Array.from({ length: 6 }, (_, i) => addBiz(arrival(), 1 + i));
  const fitDate = () => fitDays()[S.fitDay] || fitDays()[0];
  const programDate = () => { const d = addDays(TODAY, 2); return d.getDay() % 6 ? d : addBiz(d, 1); };
  const p4Dates = () => [0, 14, 28, 42].map((n) => addDays(TODAY, n));

  /* ---------- routes ---------- */
  const ROUTES = ['product', 'bag', 'signin', 'test', 'fitting', 'address', 'pay', 'review', 'done'];
  const PROGRESS = ['bag', 'signin', 'test', 'fitting', 'address', 'pay', 'review'];
  const TITLES = { product: 'Starkey Omega AI', bag: 'Bag', signin: 'Sign in', test: 'Hearing test', fitting: 'Book your fitting', address: 'Address', pay: 'Payment', review: 'Review your order', done: 'Order placed' };
  const skip = (r) => (r === 'test' && S.ag) || (r === 'fitting' && S.fitting === 'self');
  const idx = (r) => ROUTES.indexOf(r);
  const parse = () => {
    const [r, flag] = location.hash.replace(/^#\/?/, '').split('/');
    return { r: ROUTES.includes(r) ? r : 'product', flag: flag || '' };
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
  const minAt = (lvl) => Math.min(...STYLES.map((s) => PRICE[s.id][lvl]));
  const TEXT = {
    unit: () => fmt(unit()),
    fullName: () => `${prod()} Hearing Aid`,
    prod: () => prod(),
    prodColour: () => `${prod()} in ${colour()[1]}`,
    colourName: () => colour()[1],
    tierName: () => `${level().tier}:`, tierDesc: () => level().desc,
    styleName: () => `${style().name}:`, styleDesc: () => style().desc,
    dlevel: (p) => { const base = PRICE[S.style][16], v = PRICE[S.style][p]; return v === base ? fmt(v) : `+ ${fmt(v - base)}`; },
    dstyle: (p) => { const base = minAt(S.level), v = PRICE[p][S.level]; return v === base ? fmt(v) : `+ ${fmt(v - base)}`; },
    blurb: () => level().blurb,
    earsLine: () => earsLine(),
    totalSub: () => `${earsLine()} · ${S.fitting === 'lachlan' ? 'Fitting included free' : 'Set up yourself'}`,
    meta: () => `${colour()[1]} · ${S.ears === 'both' ? 'Both sides' : S.ears === 'left' ? 'Left side' : 'Right side'} · ${S.fitting === 'lachlan' ? 'Fitted by Lachlan' : 'Set up yourself'}`,
    sub: () => fmt(sub()),
    sub4: () => fmt(sub() / 4),
    subLabel: () => (aids() > 1 ? `Hearing aids (2 × ${fmt(unit())})` : 'Hearing aid'),
    total: () => fmt(total()),
    p4: () => fmt(total() / 4),
    gst: () => gst(total()),
    hspOff: () => `−${fmt(hspOff())}`,
    agOff: () => `−${fmt(agOff())}`,
    ag: () => S.ag, hsp: () => S.hsp,
    agLabel: () => 'Hearing test discount',
    hspLabel: () => 'HSP subsidy',
    totbtn: () => `Total ${fmt(total())}`,
    arrive: () => dayStr(arrival()),
    mobile: () => S.mobile, first: () => S.first, email: () => S.email,
    fullname: () => `${S.first} ${S.last}`,
    addr: () => `${S.unit ? S.unit + ', ' : ''}${S.street}, ${S.suburb} ${S.st} ${S.pc}`,
    fitWhen: () => `${dayStr(fitDate())}, ${S.fitTime}`,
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
    const out = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-35%)' }], { duration: 130, easing: 'ease-in' });
    out.onfinish = () => { el.textContent = v; el.animate([{ opacity: 0, transform: 'translateY(35%)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  }
  function swapImg(el, src) {
    if (REDUCED || !el.animate) { el.src = src; return; }
    const out = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120 });
    out.onfinish = () => { el.src = src; el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); };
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
      const [k, c] = el.dataset.src.split(':');
      const v = k === 'thumb' ? img(S.style, c) : img();
      if (el.getAttribute('src') !== v) { if (k === 'thumb') el.src = v; else swapImg(el, v); }
    });
    document.querySelectorAll('[data-expanded]').forEach((el) => el.setAttribute('aria-expanded', String(PRED[el.dataset.expanded]())));
    document.querySelectorAll('[data-lock]').forEach((el) => { el.readOnly = S.verified; });
    document.querySelectorAll('[data-ti]').forEach((el) => { el.disabled = TAKEN[S.fitDay % 6].includes(+el.dataset.ti); });
    const bar = document.querySelector('.progress i');
    if (bar) { const pi = PROGRESS.indexOf(current); bar.style.width = (current === 'done' ? 100 : Math.max(4, Math.round((pi / (PROGRESS.length - 1)) * 100))) + '%'; }
    save();
  }

  /* ---------- shared pieces ---------- */
  const T = (k, cls = '') => `<span class="${cls}" data-text="${k}"></span>`;
  const TK = (k) => `<span class="tk" data-text="${k}"></span>`;
  const xp = (pred, inner) => `<div class="xp" data-show="${pred}"><div class="xpi">${inner}</div></div>`;
  const radio = (k, v, cls, inner, tag = 'button') => `<${tag} ${tag === 'button' ? 'type="button" ' : ''}class="card ${cls}" role="radio" data-a="set" data-k="${k}" data-v="${v}" aria-checked="false">${inner}</${tag}>`;
  const field = (label, f, extra = '') => `<div class="field"><label for="f-${f}">${label}</label><input id="f-${f}" data-f="${f}" value="${(S[f] || '').replace(/"/g, '&quot;')}" ${extra}></div>`;
  const lockup = (light) => `<a class="lockup" href="#product" aria-label="TellyHear home"><img src="../img/mark.webp" alt=""><span><b>Telly<i>Hear</i></b><small>by Lachlan Smith</small></span></a>`;
  const codeBoxes = () => `<div class="code" role="group" aria-label="6-digit code">${Array.from({ length: 6 }, (_, i) => `<input inputmode="numeric" ${i === 0 ? 'autocomplete="one-time-code"' : ''} aria-label="Digit ${i + 1}">`).join('')}</div>`;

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
        <button class="cartlink" data-a="go" data-v="bag" aria-label="Bag">${I.cart}${S.inBag ? '<em>1</em>' : ''}<span class="lbl-txt">Bag</span></button>
      </div>
    </header>
    <nav class="crumbs">Home<span>/</span>Hearing Aids<span>/</span>Starkey<span>/</span><b data-text="prod"></b></nav>`;
  }

  function ckHeader(r) {
    const showTot = r !== 'bag' && r !== 'done';
    return `
    <div class="ck-top">
      <div class="ck-bar">
        ${lockup()}
        <div class="ck-right">
          <span class="secure">${I.lock} Secure checkout</span>
          ${showTot ? `<button class="totbtn" data-a="tot" aria-expanded="false"><span data-text="totbtn"></span> ${I.chev}</button>` : ''}
          <button class="xbtn" data-a="close" aria-label="Leave checkout" title="Leave checkout">${I.x}</button>
        </div>
      </div>
      <div class="progress"><i style="width:4%"></i></div>
      ${showTot ? `<div class="drop" id="drop"><div>${summary()}</div></div>` : ''}
    </div>`;
  }

  const ckFoot = () => `<footer class="ck-foot"><div><p>Need more help? Call or text <a href="tel:0477965027" class="nw">0477 965 027</a>.</p><span>${I.lock} Payments secured by Stripe</span></div></footer>`;

  function summary() {
    return `
    <aside class="side" aria-label="Order summary">
      <img data-src="img" src="${img()}" alt="">
      <h3 data-text="prod"></h3>
      <p class="meta" data-text="meta"></p>
      <div class="row"><span data-text="subLabel"></span><b data-text="sub"></b></div>
      <div class="row save" data-if="hspOn"><span>HSP subsidy</span><b data-text="hspOff"></b></div>
      <div class="row save" data-if="agOn"><span>Hearing test discount</span><b data-text="agOff"></b></div>
      <div class="row" data-if="fitLachlan"><span>Fitting with Lachlan</span><span class="inc">Included free</span></div>
      <div class="row"><span>Shipping</span><span class="inc">Free</span></div>
      <div class="row tot"><span>Total</span><b>${TK('total')}</b></div>
      <p class="p4s" data-if="payP4">Pay in 4: ${TK('p4')} every 2 weeks</p>
      <div class="assure">${I.tick}<span>Change your mind within 48 hours for a full refund</span></div>
    </aside>`;
  }
  const step = (inner) => `<div class="steps"><div class="main cascade">${inner}</div>${summary()}</div>`;

  /* ---------- screens ---------- */
  const V = {};

  V.product = () => `
    <div class="pdp">
      <div class="gal">
        <div class="gal-main">
          <div class="gal-tools">${I.expand}${I.heart}${I.share}</div>
          <button class="gal-arrow l" data-a="colourStep" data-v="-1" aria-label="Previous colour">${I.left}</button>
          <img data-src="img" src="${img()}" alt="Starkey Omega AI hearing aid">
          <button class="gal-arrow r" data-a="colourStep" data-v="1" aria-label="Next colour">${I.right}</button>
        </div>
        <div class="thumbs" role="radiogroup" aria-label="Colour">${COLOURS.map(([id, name]) => `<button type="button" class="thumb" role="radio" data-a="set" data-k="colour" data-v="${id}" aria-label="${name}"><img data-src="thumb:${id}" src="${img(S.style, id)}" alt=""></button>`).join('')}</div>
      </div>
      <div class="copy cascade">
        <p class="brand">Starkey</p>
        <h1 data-text="fullName"></h1>
        <div>
          <p class="price">From ${TK('unit')} <small>per aid</small></p>
          <div class="paylogos"><svg viewBox="0 0 40 14" width="38" height="13" aria-label="Visa"><text x="20" y="11.5" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-style="italic" font-weight="800" font-size="13" fill="#1A1F71">VISA</text></svg><svg viewBox="0 0 30 18" width="28" height="17" aria-label="Mastercard"><circle cx="11" cy="9" r="8" fill="#EB001B"/><circle cx="19" cy="9" r="8" fill="#F79E1B" fill-opacity=".9"/></svg><img src="../img/afterpay-crop-168.webp" alt="Afterpay"><img src="../img/humm-logo.svg" alt="humm"></div>
          <p class="paynote">Interest-free payments available · 100% secure checkout · Free shipping Australia-wide</p>
        </div>

        <div class="grp">
          <p class="lbl">Technology level:</p>
          <div class="opts3" role="radiogroup">${LEVELS.map((l) => radio('level', l.id, 'opt3', `<span class="n">Omega AI ${l.id}</span><span class="s">${l.tier}</span><span class="d" data-text="dlevel:${l.id}"></span>`)).join('')}</div>
          <p class="help-line"><b data-text="tierName"></b> <span data-text="tierDesc"></span></p>
        </div>

        <div class="grp">
          <p class="lbl">Style:</p>
          <div class="opts3" role="radiogroup">${STYLES.map((s) => radio('style', s.id, 'opt3', `<span class="n">${s.name}</span><span class="s">${s.short}</span><span class="d" data-text="dstyle:${s.id}"></span>`)).join('')}</div>
          <p class="help-line"><b data-text="styleName"></b> <span data-text="styleDesc"></span></p>
        </div>

        <div class="grp">
          <p class="lbl">Ear Side:</p>
          <div class="pills" role="radiogroup">${EARS.map(([id, t]) => `<button type="button" class="pill" role="radio" data-a="set" data-k="ears" data-v="${id}">${t}</button>`).join('')}</div>
        </div>

        <div class="grp">
          <p class="lbl">Color: <b data-text="colourName"></b></p>
          <div class="swatches" role="radiogroup">${COLOURS.map(([id, name, hex]) => `<button type="button" class="sw" role="radio" aria-label="${name}" style="background:${hex}" data-a="set" data-k="colour" data-v="${id}"></button>`).join('')}</div>
        </div>

        <p class="blurb" data-text="blurb"></p>

        <div>
          <button type="button" class="svx" data-a="toast" data-v="Opens the $500 claim pop-up that's live on the site now.">
            <span><span class="svx-t">$500 off a pair</span><span class="svx-x">Upload your audiogram and claim your discount.</span></span>
            <span class="svx-b">Claim $500</span>
          </button>
          <button type="button" class="hspl" data-a="toast" data-v="Opens the HSP check that's live on the site now.">${I.shield}<span><b>Pensioner or veteran?</b> If you qualify for the Hearing Services Program, you might get an extra discount. <u>Check if you qualify</u></span></button>
        </div>

        <div class="grp">
          <p class="lbl">Support Package:</p>
          <div class="support" role="radiogroup">
            ${radio('fitting', 'lachlan', 'sup', `<span class="dot"></span><span class="body">
              <span class="top"><img class="av" src="../img/lachlan-avatar.jpg" alt=""><span class="t">Fitted by Lachlan</span><span class="free">Included free</span></span>
              ${xp('fitLachlan', `<ul>${['Fitting by audiologist Lachlan Smith, remote or in person', 'Free shipping Australia-wide', '45-day money-back guarantee', '3-year manufacturer warranty', '24/7 hearing aid support', 'Private health rebates', 'Interest-free finance'].map((t) => `<li>${I.tick}<span>${t}</span></li>`).join('')}</ul>`)}
            </span>`, 'div')}
            ${radio('fitting', 'self', 'sup', `<span class="dot"></span><span class="body">
              <span class="top"><span class="t">I'll set them up myself</span></span>
              <span class="sub">Programmed to your hearing test and posted ready to wear.</span>
              ${xp('fitSelf', `<ul>${['Book a video fitting with Lachlan any time', 'Free shipping Australia-wide', '45-day money-back guarantee', '3-year manufacturer warranty'].map((t) => `<li>${I.tick}<span>${t}</span></li>`).join('')}</ul>`)}
            </span>`, 'div')}
          </div>
        </div>

        <div class="grp">
          <p class="lbl">Have a $500 or HSP code?</p>
          <div class="codebox">
            <div class="field"><input id="f-code" data-f="codeInput" placeholder="Enter your code" autocomplete="off" aria-label="Discount code"></div>
            <button type="button" class="pillbtn" data-a="applyCode">Apply</button>
          </div>
          ${xp('codeErr', `<p class="codeerr">That code doesn't look right. $500 codes start with AG- and HSP codes with HSP-.</p>`)}
          ${xp('hasAg', `<div class="applied"><span>${I.gtick}<span><b data-text="ag"></b> · $500 off a pair</span></span><button class="link" data-a="removeCode" data-v="ag">Remove</button></div>`)}
          ${xp('hasHsp', `<div class="applied"><span>${I.gtick}<span><b data-text="hsp"></b> · HSP subsidy applied</span></span><button class="link" data-a="removeCode" data-v="hsp">Remove</button></div>`)}
          <p class="democodes">Demo codes: <button class="link" data-a="demoCode" data-v="AG-DEMO500">AG-DEMO500</button> or <button class="link" data-a="demoCode" data-v="HSP-DEMO">HSP-DEMO</button></p>
        </div>

        <div class="total">
          <div class="l">Your total<small data-text="totalSub"></small></div>
          <div class="r">
            <span class="was" data-if="discount" data-text="sub"></span>
            <span class="now">${TK('total')}</span>
            <p class="p4">or 4 interest-free payments of ${TK('p4')}</p>
          </div>
        </div>
        <button class="btn addbag" data-a="addbag">${I.cart} Add to bag</button>

        <div class="pdp-help"><p class="t">Not sure if the Omega AI is right for you?</p><p class="x">Our audiologist will help you choose the right fit for your hearing and budget, including what pensioners and veterans can claim.</p><span class="b">Get help choosing <i>${I.arrow}</i></span></div>
        <a class="whatlink" href="#bag" data-a="toast" data-v="Links to Micah's how-it-works page.">What happens when I order</a>
        <div class="fitby"><img src="../img/lachlan-smith-256.webp" alt="Lachlan Smith, audiologist"><h2>Fitted By A <em>Real Australian Audiologist</em></h2><p>Every TellyHear hearing aid is fitted and fine-tuned by Lachlan Smith, an Australian audiologist with 15 years' experience.</p><p>By delivering expert care remotely, we keep our prices lower while still giving you professional fitting, adjustments and ongoing support wherever you are in Australia.</p></div>
      </div>
    </div>
    <iframe class="below" id="below" src="below.html" title="Product details, specifications and footer" scrolling="no"></iframe>`;

  V.bag = () => `
    <div class="bag">
      <div class="bag-hero cascade">
        <h1><span>Your bag total is ${TK('total')}.</span><span>Or 4 interest-free payments of ${TK('p4')}.</span></h1>
        <p>Free shipping on every order, and a 45-day money-back trial.</p>
        <div><button class="btn" data-a="go" data-v="signin">Check out</button></div>
      </div>
      <div class="bag-line">
        <div class="item">
          <img data-src="img" src="${img()}" alt="">
          <div>
            <div class="item-head">
              <div><h2 data-text="prodColour"></h2><p class="meta" data-text="earsLine"></p></div>
              <div class="pr"><b data-text="sub"></b><span>or <span data-text="sub4"></span> × 4</span></div>
            </div>
            <div class="acts"><button class="detail-btn" data-a="toggle" data-k="showIncl" data-expanded="showIncl">Show what's included ${I.chev}</button><button class="link" data-a="go" data-v="product">Edit</button></div>
            ${xp('showIncl', `<ul class="incl-list">${['Fitting by audiologist Lachlan Smith, remote or in person', 'Charger and travel case', 'Free tracked shipping', '45-day money-back guarantee', '3-year manufacturer warranty', '24/7 hearing aid support'].map((t) => `<li>${I.tick}<span>${t}</span></li>`).join('')}</ul>`)}
            <div class="subrows">
              <div class="subrow" data-if="fitLachlan"><img src="../img/lachlan-avatar.jpg" alt=""><div><b>Fitted by Lachlan, included free.</b> A 45-minute video fitting once your hearing aids arrive. You'll pick the time at checkout.</div></div>
              <div class="subrow" data-if="fitSelf">${I.box}<div><b>Set up yourself.</b> Programmed to your hearing test and posted ready to wear.</div></div>
              <div class="subrow">${I.truck}<div><b>In stock.</b> Arrives <b data-text="arrive"></b> with free tracked shipping.</div></div>
              <div class="subrow" data-if="hasAg">${I.tag}<div><b data-text="ag"></b> applied: $500 off a pair.</div></div>
              <div class="subrow" data-if="hasHsp">${I.tag}<div><b data-text="hsp"></b> applied: your HSP subsidy is taken off.</div></div>
            </div>
          </div>
        </div>
        <div class="sums">
          <div class="row"><span>Subtotal</span><b data-text="sub"></b></div>
          <div class="row save" data-if="hspOn"><span data-text="hspLabel"></span><b data-text="hspOff"></b></div>
          <div class="row save" data-if="agOn"><span data-text="agLabel"></span><b data-text="agOff"></b></div>
          <div class="row" data-if="fitLachlan"><span>Fitting with Lachlan</span><b>Included free</b></div>
          <div class="row"><span>Shipping</span><b>FREE</b></div>
          <div class="row tot"><span>Total</span><b>${TK('total')}</b></div>
          <p class="gst">Includes GST of <span data-text="gst"></span></p>
          <button class="btn" data-a="go" data-v="signin">Check out</button>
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
    <span class="chipline">$500 off a pair</span>
    <h1>Got a hearing test? Get $500 off.</h1>
    <p class="lede">Lachlan programs your hearing aids from your hearing test. Send yours now and we'll take $500 off this order.</p>
    ${xp('noCredit', `<div class="ways2">
      <button type="button" class="card way" data-a="qr"><span class="ic">${I.camera}</span><span class="t">Upload my audiogram</span><span class="x">From the last 2 years. Snap it on your phone, plus a photo of each ear.</span><span class="go">Take the photos ${I.arrow}</span></button>
      <button type="button" class="card way" data-a="onlinetest"><span class="ic">${I.headphones}</span><span class="t">Take the free online test</span><span class="x">About 10 minutes on this device, with headphones. It counts for the $500 too.</span><span class="go">Start the test ${I.arrow}</span></button>
    </div>`)}
    ${xp('credit', `<div class="approved">${I.tickCircle}<div><b>All good, <span data-text="first"></span>. $500 off is on your order.</b><span>Your new total is ${TK('total')}. Lachlan checks everything again before he programs your hearing aids.</span></div></div>`)}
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
    <div class="rv"><h3>Hearing aids</h3><div class="c rv-prod"><img data-src="img" src="${img()}" alt=""><div><b data-text="prod"></b><br><span data-text="meta"></span></div></div><button class="link" data-a="go" data-v="product">Edit</button></div>
    <div class="rv" data-if="fitLachlan"><h3>Fitting</h3><div class="c"><b data-text="fitWhen"></b><br>45-minute video call with Lachlan. The join link comes by text and email.</div><button class="link" data-a="go" data-v="fitting">Edit</button></div>
    <div class="rv" data-if="fitSelf"><h3>Setting up</h3><div class="c"><b>Programmed and posted ready to wear</b><br>Book Lachlan any time from your account.</div><button class="link" data-a="go" data-v="product">Edit</button></div>
    <div class="rv"><h3>Delivery</h3><div class="c"><b>Arrives <span data-text="arrive"></span></b>, free tracked shipping<br><span data-text="fullname"></span>, <span data-text="addr"></span></div><button class="link" data-a="go" data-v="address">Edit</button></div>
    <div class="rv"><h3>Payment</h3><div class="c"><b data-text="payLine"></b></div><button class="link" data-a="go" data-v="pay">Edit</button></div>
    <div class="rv"><h3>Contact</h3><div class="c"><span data-text="mobile"></span><br><span data-text="email"></span></div><span class="lock">${I.gtick} Verified</span></div>
    <div class="rv-sums">
      <div class="row"><span data-text="subLabel"></span><b data-text="sub"></b></div>
      <div class="row save" data-if="hspOn"><span data-text="hspLabel"></span><b data-text="hspOff"></b></div>
      <div class="row save" data-if="agOn"><span data-text="agLabel"></span><b data-text="agOff"></b></div>
      <div class="row" data-if="fitLachlan"><span>Fitting with Lachlan</span><b>Included free</b></div>
      <div class="row"><span>Shipping</span><b>Free</b></div>
    </div>
    <div class="place">
      <div class="tl">Total<b>${TK('total')}</b><small>Includes GST of <span data-text="gst"></span></small></div>
      <div class="pr">
        <button class="btn" data-a="place" id="placebtn">Place order</button>
        <p class="calm"><b>Change your mind within 48 hours?</b>Cancel for a full refund, no questions asked.</p>
      </div>
    </div>`);

  V.done = () => `
    <div class="done cascade">
      <div class="bigtick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <h1>Thank you, <span data-text="first"></span>. Your order is in.</h1>
      <p class="lede">Order TH-48213. We've texted your receipt to <span data-text="mobile"></span> and emailed it to <span data-text="email"></span>.</p>
      <div class="oops">
        <div class="oops-top"><h2>Made a mistake? You have 48 hours.</h2><span class="clock" id="clock"></span></div>
        <p>Change the colour or model, or cancel for a full refund. Lachlan only programs your hearing aids after this window closes.</p>
        <div class="acts"><button class="pillbtn" data-a="toast" data-v="Demo: opens the colour and model picker for this order.">Change colour or model</button><button class="pillbtn" data-a="toast" data-v="Demo: cancels the order and refunds the card in full.">Cancel for a full refund</button></div>
      </div>
      <h2 class="nexth">What happens next</h2>
      <ol class="next">
        <li><span class="n">1</span><div><div class="t">Lachlan programs your hearing aids</div><div class="d">From ${dayStr(programDate())}, once your 48 hours are up.</div></div></li>
        <li><span class="n">2</span><div><div class="t">They arrive <span data-text="arrive"></span></div><div class="d">Free tracked shipping. We text you the tracking link.</div></div></li>
        <li data-if="fitLachlan"><span class="n">3</span><div><div class="t">Your video fitting, <span data-text="fitWhen"></span></div><div class="d">The join link is in your texts and email. Join from your phone, tablet or computer.</div></div></li>
        <li data-if="fitSelf"><span class="n">3</span><div><div class="t">Pop them in and you're set</div><div class="d">The guide in the box walks you through it. Want Lachlan's help? Book a video call any time.</div></div></li>
      </ol>
      <div class="actions"><button class="btn" data-a="restart">Back to TellyHear</button></div>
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

  /* ---------- modals: phone QR hand-off + online test ---------- */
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
    const steps = [['phone', 'Phone connected'], ['a', 'Your audiogram'], ['l', 'Photo of your left ear'], ['r', 'Photo of your right ear']];
    const onPhone = matchMedia('(max-width: 860px)').matches;
    const list = `<ul class="live">${steps.map(([k, t]) => `<li data-step="${k}"><span class="st"><span class="ring"></span></span>${t}</li>`).join('')}</ul>`;
    openModal(onPhone ? `
      <h2>Take the photos now</h2>
      <p>We'll open your camera for your audiogram, then a photo of each ear. Each one ticks off here.</p>
      ${list.replace('<li data-step="phone"><span class="st"><span class="ring"></span></span>Phone connected</li>', '<li data-step="phone"><span class="st"><span class="ring"></span></span>Camera ready</li>')}
      <div id="mstatus"></div>
      <div class="sheet-foot"><button class="link" data-a="toast" data-v="Demo: opens your photo library for the audiogram.">Choose from my photos instead</button></div>` : `
      <h2>Use your phone's camera</h2>
      <p>Scan this with your phone. It opens a page where you snap your audiogram, then a photo of each ear. This list ticks off as they arrive.</p>
      <div class="qrgrid"><img class="qr" src="../img/qr.svg" alt="QR code">${list}</div>
      <div id="mstatus"></div>
      <div class="sheet-foot"><span>No phone handy? <button class="link" data-a="toast" data-v="Demo: opens a file picker for the PDF.">Upload a PDF from this computer</button></span><button class="link" data-a="toast" data-v="Demo: we'd text the link to ${S.mobile}.">Text me the link instead</button></div>`);
    // demo: pretend the phone sends each piece
    steps.forEach(([k], i) => {
      later(900 + i * 1100, () => { const li = document.querySelector(`[data-step="${k}"] .st`); if (li) li.innerHTML = '<span class="spinner"></span>'; });
      later(1500 + i * 1100, () => { const li = document.querySelector(`[data-step="${k}"]`); if (li) { li.classList.add('done'); li.querySelector('.st').innerHTML = sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6, 'gtick gt'); } });
    });
    later(1500 + steps.length * 1100, approveFromModal);
  }
  function openTest() {
    openModal(`
      <h2>Online hearing test</h2>
      <p>Our hearing check opens right here, the same one as check.tellyhear.com.au. When it's done, we ask for a photo of each ear.</p>
      <div class="testbox">${I.headphones}<div><b>Grab your headphones</b><span>About 10 minutes. Find a quiet spot.</span></div></div>
      <div id="mstatus"></div>
      <div class="actions"><button class="btn" data-a="simTest">Start the test</button></div>
      <p class="demo-flag">${I.info}<span>Demo: Start skips straight to the end.</span></p>`);
  }

  /* ---------- render ---------- */
  function render(initial) {
    const { r, flag } = parse();
    ensure(r, flag, initial);
    clearInterval(clockTimer); closeModal(true);
    current = r;
    document.title = `${TITLES[r]} | TellyHear demo`;
    const body = V[r]();
    app.innerHTML = (r === 'product' ? siteHeader() : ckHeader(r))
      + `<main class="enter">${body}</main>`
      + (r === 'product' ? '' : ckFoot())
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
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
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
    close() { go('product'); },
    addbag() { S.inBag = true; save(); go('bag'); },
    toast(v) { toast(v); },
    colourStep(v) { const i = COLOURS.findIndex((c) => c[0] === S.colour); S.colour = COLOURS[(i + Number(v) + COLOURS.length) % COLOURS.length][0]; sync(); },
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
    onlinetest() { openTest(); },
    simTest(v, el) { el.disabled = true; approveFromModal(); },
    closeModal() { closeModal(); },
    place(v, el) {
      el.disabled = true; el.innerHTML = '<span class="spinner"></span> Placing your order';
      setTimeout(() => { S.orderedAt = Date.now(); save(); go('done'); }, 1300);
    },
    restart() { S = clone(DEFAULT); save(); if (parse().r === 'product' && location.hash) render(false); else go('product'); },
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

  // Micah's own below-the-fold sections + footer live in an iframe (his CSS, untouched); it reports its height.
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data || typeof e.data.belowH !== 'number') return;
    const f = document.getElementById('below'); if (f) f.style.height = Math.ceil(e.data.belowH) + 'px';
  });

  window.addEventListener('hashchange', navigate);
  render(true);
})();
