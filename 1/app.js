/* TellyHear checkout demo, version 1.
   Micah's live product page (index.html, copied as it is) -> Add to cart opens his cart and the
   button turns into Checkout -> this page: an Apple-style "Buy Omega AI" page, then a checkout
   settled before payment. Static, no backend. Nothing is sent or charged.
   Screens are hash routes (#buy, #bag, ...). Screens render once; choices update the page in place
   so reveals and prices animate. Like Apple, every screen keeps the site header and footer. */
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
    clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>', 1.9),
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
  const DONE_TICK = () => sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.8, 'gt');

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
  const FAQ = [
    ['What if they don’t suit me?', 'You have a 45-day money-back trial from the day they arrive. If they’re not right for you, send them back for a refund.'],
    ['How does the fitting work?', 'Once your hearing aids arrive, you join Lachlan on a 45-minute video call from your phone, tablet or computer. He helps you put them in, then fine-tunes the sound with you.'],
    ['When will they arrive?', 'We program them for your hearing, then send them with free tracked shipping. You’ll see the arrival date before you pay.'],
    ['Why do you need photos of my ears?', 'They show Lachlan the size and shape of your ears, so he can pick the right fit before your hearing aids ship. Send them and we take $500 off a pair.'],
    ['Is paying online safe?', 'Payments are handled by Stripe, so your card details never touch our servers. Nothing is charged until you place your order.'],
  ];

  /* ---------- state (demo values pre-filled so you can tap straight through) ---------- */
  const DEFAULT = {
    style: 'ric-rt', level: 24, ears: 'both', colour: 'beige', fitting: 'lachlan', inBag: false,
    codeInput: '', ag: '', hsp: '', codeErr: false, showIncl: false,
    mobile: '0412 345 678', codeSent: false, verified: false, first: 'Jane', last: 'Citizen', email: 'jane.citizen@example.com',
    credit: false, snap: 0, snapN: 0, fitDay: 0, fitTime: '10:30 am',
    street: '12 Sample Street', unit: '', suburb: 'Brunswick', st: 'VIC', pc: '3056',
    payWith: 'card', orderedAt: 0,
  };
  const KEY = 'thdemo1';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let S = (() => { try { return Object.assign(clone(DEFAULT), JSON.parse(sessionStorage.getItem(KEY) || '{}')); } catch (e) { return clone(DEFAULT); } })();
  if (S.snap === 1) { S.snap = 0; S.snapN = 0; } // a photo hand-off cut short by a reload starts again
  const AG_RE = /^AG-[A-Z0-9]{3,}$/, HSP_RE = /^HSP-[A-Z0-9]{3,}$/;
  // Choices made on Micah's product page (and a code typed in his cart) come across as they are.
  try {
    const pick = JSON.parse(sessionStorage.getItem('thpick') || 'null');
    if (pick) {
      if (STYLES.some((s) => s.id === pick.style)) S.style = pick.style;
      if (LEVELS.some((l) => l.id === pick.level)) S.level = pick.level;
      if (EARS.some((e) => e.id === pick.ears)) S.ears = pick.ears;
      if (COLOURS.some((c) => c[0] === pick.colour)) S.colour = pick.colour;
      if (AG_RE.test(pick.ag || '')) S.ag = pick.ag;
      if (HSP_RE.test(pick.hsp || '')) S.hsp = pick.hsp;
      S.inBag = true; // it's already in their cart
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
  const creditAmt = () => 250 * Math.min(aids(), 2); // $250 per aid, $500 a pair
  const hspOff = () => (S.hsp ? Math.round(HSP_PER_AID * aids() * 100) / 100 : 0);
  const agOff = () => (S.ag || S.credit ? creditAmt() : 0);
  const total = () => Math.round((sub() - hspOff() - agOff()) * 100) / 100;
  const fmt = (n) => '$' + n.toLocaleString('en-AU', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const gst = (n) => '$' + (n / 11).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const model = () => `Omega AI ${S.level} ${style().name}`;
  const earsText = () => (S.ears === 'both' ? 'both ears' : S.ears === 'left' ? 'left ear' : 'right ear');
  const img = (st = S.style, c = S.colour) => `../img/${st}/${c}.webp`;
  // Apple-style prices: the chosen option is the baseline, every other option shows the difference.
  const rel = (v, cur, chosen) => (chosen ? fmt(v) : v === cur ? 'Same price' : `${v > cur ? '+' : '−'} ${fmt(Math.abs(v - cur))}`);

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
  const CK = ['signin', 'test', 'fitting', 'address', 'pay', 'review']; // the checkout proper
  const TITLES = { buy: 'Buy Omega AI', bag: 'Bag', signin: 'Mobile number', test: 'Photos of your ears', fitting: 'Book your fitting', address: 'Delivery address', pay: 'Payment', review: 'Review your order', done: 'Order confirmed' };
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
  const isDue = () => current === 'pay' || current === 'review'; // from here the summary shows what's charged today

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
    if (flag.includes('approved')) { S.credit = true; S.snap = 2; S.snapN = 4; }
    if (flag.includes('fresh')) { S.credit = false; S.snap = 0; S.snapN = 0; }
    if (initial && i > idx('signin')) { S.codeSent = true; S.verified = true; }
    if (initial && i > idx('test') && !S.ag && !flag.includes('fresh')) { S.credit = true; S.snap = 2; S.snapN = 4; }
    if (S.snap === 1) { S.snap = 0; S.snapN = 0; }
    if (r === 'done' && !S.orderedAt) S.orderedAt = Date.now();
  }

  /* ---------- live bindings: what each piece of the page shows ---------- */
  const TEXT = {
    model: () => model(),
    caption: () => `${model()} in ${colour()[1]}`,
    colourName: () => colour()[1],
    variant: () => `${colour()[1]}, ${earsText()}`,
    qty: () => String(aids()),
    earsLine: () => (S.ears === 'both' ? 'Both ears, 2 hearing aids' : `${S.ears === 'left' ? 'Left' : 'Right'} ear, 1 hearing aid`),
    earsTick: () => (S.ears === 'both' ? 'Both ears, 2 hearing aids' : `${S.ears === 'left' ? 'Left' : 'Right'} ear only, 1 hearing aid`),
    styp: (id) => rel(PRICE[id][S.level], unit(), id === S.style),
    lvlp: (lv) => rel(PRICE[S.style][lv], unit(), Number(lv) === S.level),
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
    agLabel: () => (S.ag ? `Discount code ${S.ag}` : 'Ear photos discount'),
    saving: () => `You save ${fmt(hspOff() + agOff())}`,
    discLine: () => (agOff() && hspOff() ? `${fmt(agOff())} off and your HSP subsidy are on your order. You save ${fmt(agOff() + hspOff())}.`
      : agOff() ? `${fmt(agOff())} off is on your order.` : `Your HSP subsidy is on your order. You save ${fmt(hspOff())}.`),
    creditAmt: () => fmt(creditAmt()),
    ag: () => S.ag, hsp: () => S.hsp,
    totbtn: () => fmt(isDue() && S.payWith === 'p4' ? total() / 4 : total()),
    totLabel: () => (isDue() ? 'Payment due today' : 'Total'),
    arrive: () => dayStr(arrival()),
    arriveLong: () => longDay(arrival()),
    mobile: () => S.mobile, first: () => S.first, email: () => S.email,
    fullname: () => `${S.first} ${S.last}`,
    addr: () => `${S.unit ? S.unit + ', ' : ''}${S.street}, ${S.suburb} ${S.st} ${S.pc}`,
    fitWhen: () => `${dayStr(fitDate())}, ${S.fitTime}`,
    fitLong: () => longDay(fitDate()),
    fitLongTime: () => `${longDay(fitDate())} at ${S.fitTime}`,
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
    snapWait: () => S.snap === 0 && !S.credit,
    checking: () => S.snap === 1 && S.snapN >= 4,
    payCard: () => S.payWith === 'card', payP4: () => S.payWith === 'p4',
    dueP4: () => isDue() && S.payWith === 'p4', notDueP4: () => !(isDue() && S.payWith === 'p4'),
  };

  function ticker(el, v) {
    if (REDUCED || !el.animate) { el.textContent = v; return; }
    const out = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-30%)' }], { duration: 120, easing: 'ease-in' });
    out.onfinish = () => { el.textContent = v; el.animate([{ opacity: 0, transform: 'translateY(30%)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  }

  // The four photo steps: done ones tick, the one being waited on spins.
  function paintSnap() {
    document.querySelectorAll('.snap-steps li').forEach((li, i) => {
      const state = i < S.snapN ? 'done' : S.snap === 1 && i === S.snapN ? 'busy' : 'wait';
      if (li.dataset.state === state) return;
      li.dataset.state = state;
      li.querySelector('.st').innerHTML = state === 'done' ? DONE_TICK() : state === 'busy' ? '<span class="spinner"></span>' : '<span class="ring"></span>';
    });
  }

  function sync() {
    if (TAKEN[S.fitDay % 6].includes(TIMES.indexOf(S.fitTime))) S.fitTime = TIMES.find((t, i) => !TAKEN[S.fitDay % 6].includes(i));
    document.querySelectorAll('[data-show]').forEach((el) => {
      const on = PRED[el.dataset.show]();
      el.classList.toggle('open', on);
      if (on) el.removeAttribute('inert'); else el.setAttribute('inert', '');
    });
    document.querySelectorAll('[data-if]').forEach((el) => { el.hidden = !PRED[el.dataset.if](); });
    document.querySelectorAll('[data-need]').forEach((el) => { el.disabled = !PRED[el.dataset.need](); });
    document.querySelectorAll('[data-text]').forEach((el) => {
      const [k, p] = el.dataset.text.split(':');
      const v = TEXT[k](p);
      if (el.textContent !== v) { if (el.classList.contains('tk') && el.textContent) ticker(el, v); else el.textContent = v; }
    });
    document.querySelectorAll('[role="radio"][data-k]').forEach((el) => el.setAttribute('aria-checked', String(String(S[el.dataset.k]) === el.dataset.v)));
    // Every colour and style is preloaded, so the photo swaps the moment you tap.
    document.querySelectorAll('[data-src]').forEach((el) => { const v = img(); if (el.getAttribute('src') !== v) el.src = v; });
    document.querySelectorAll('[data-expanded]').forEach((el) => el.setAttribute('aria-expanded', String(PRED[el.dataset.expanded]())));
    document.querySelectorAll('[data-lock]').forEach((el) => { el.readOnly = S.verified; });
    document.querySelectorAll('[data-ti]').forEach((el) => { el.disabled = TAKEN[S.fitDay % 6].includes(+el.dataset.ti); });
    const badge = document.querySelector('.cartlink em'); if (badge) badge.hidden = !S.inBag;
    paintSnap();
    const bar = document.querySelector('.progress i');
    if (bar) { const pi = CK.indexOf(current); bar.style.width = Math.round(((pi + 1) / CK.length) * 100) + '%'; }
    save();
  }

  function preloadPhotos() {
    const order = [S.style, ...STYLES.map((s) => s.id).filter((s) => s !== S.style)];
    order.forEach((st) => COLOURS.forEach(([c]) => { const im = new Image(); im.decoding = 'async'; im.src = img(st, c); }));
  }

  /* ---------- shared pieces ---------- */
  const T = (k) => `<span data-text="${k}"></span>`;
  const TK = (k) => `<span class="tk" data-text="${k}"></span>`;
  const xp = (pred, inner) => `<div class="xp" data-show="${pred}"><div class="xpi">${inner}</div></div>`;
  const radio = (k, v, cls, inner, tag = 'button') => `<${tag} ${tag === 'button' ? 'type="button" ' : ''}class="card ${cls}" role="radio" data-a="set" data-k="${k}" data-v="${v}" aria-checked="false">${inner}</${tag}>`;
  // Apple-style fields: the label sits inside the box and floats up once there's something in it.
  const field = (label, f, extra = '') => `<div class="field"><input id="f-${f}" data-f="${f}" value="${(S[f] || '').replace(/"/g, '&quot;')}" placeholder=" " ${extra}><label for="f-${f}">${label}</label></div>`;
  const lockup = () => `<a class="lockup" href="index.html" aria-label="TellyHear home"><img src="../img/mark.webp" alt=""><span><b>Telly<i>Hear</i></b><small>by Lachlan Smith</small></span></a>`;
  const codeBoxes = () => `<div class="code" role="group" aria-label="6-digit code">${Array.from({ length: 6 }, (_, i) => `<input inputmode="numeric" ${i === 0 ? 'autocomplete="one-time-code"' : ''} aria-label="Digit ${i + 1}">`).join('')}</div>`;
  const tile = (cls = '') => `<span class="tile ${cls}"><img data-src src="${img()}" alt=""></span>`;
  const price2 = (now) => `<span class="tv"><s data-if="discount" data-text="sub"></s><b>${TK(now)}</b></span>`;

  // Once they're buying, the site header shrinks to a thin bar like Apple's: logo, small links, cart.
  // No "Get a Quote Today" button competing with the buy buttons; no cart icon inside checkout itself.
  function siteHeader(r) {
    return `
    <header class="mininav${CK.includes(r) ? ' in-ck' : ''}">
      <div class="mn-in">
        ${I.burger}
        ${lockup()}
        <nav class="minilinks"><span>Shop</span><span>Brands</span><span>Pricing &amp; Funding</span><span>About</span><span>Reviews</span></nav>
        <div class="miniright">
          <span class="search">${I.search}</span>
          <button class="cartlink" data-a="cart" aria-label="Bag">${I.cart}<em hidden>1</em></button>
        </div>
      </div>
    </header>`;
  }

  // Under it, only Apple's "Checkout" bar (with the order total on phones, where the summary isn't beside you).
  const ckBar = () => `
    <div class="ck-top">
      <div class="ck-bar">
        <p class="ck-title">Checkout</p>
        <div class="ck-right">
          <button class="totbtn" data-a="tot" aria-expanded="false">Order summary: <b data-text="totbtn"></b> ${I.chev}</button>
        </div>
      </div>
      <div class="progress"><i style="width:0"></i></div>
      <div class="drop" id="drop"><div>${summary()}</div></div>
    </div>`;

  const helpLine = () => `<div class="helpline"><div><p>Need more help? Call or text <a href="tel:0477965027" class="nw">0477 965 027</a>.</p><span>${I.lock} Payments secured by Stripe</span></div></div>`;
  const faq = () => `<section class="faq"><div><h2>Questions about buying</h2>${FAQ.map(([q, a]) => `<details><summary>${q}${I.chev}</summary><p>${a}</p></details>`).join('')}</div></section>`;

  // The order summary on every checkout step (and in the phone drop-down).
  function summary() {
    return `
    <aside class="side" aria-label="Order summary">
      <div class="side-h"><h2>Your order</h2><button class="link quiet" data-a="go" data-v="buy">Edit</button></div>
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
        <li>${I.undo}<span>45-day money-back trial</span><em>Included</em></li>
        <li>${I.shield}<span>3-year warranty</span><em>Included</em></li>
      </ul>
      <div class="rows">
        <div class="row"><span>Subtotal</span><b data-text="sub"></b></div>
        <div class="row save" data-if="agOn"><span data-text="agLabel"></span><b data-text="agOff"></b></div>
        <div class="row save" data-if="hspOn"><span>HSP subsidy</span><b data-text="hspOff"></b></div>
        <div class="row"><span>Shipping</span><b>Free</b></div>
        <div class="row" data-if="dueP4"><span>Total</span><b data-text="total"></b></div>
      </div>
      <div class="tot" data-if="notDueP4"><span data-text="totLabel"></span>${price2('total')}</div>
      <div class="tot" data-if="dueP4"><span>Due today</span><span class="tv"><b>${TK('p4')}</b></span></div>
      <p class="p4s" data-if="dueP4">Then 3 payments of <span data-text="p4"></span>, every 2 weeks</p>
      <p class="gstl">Includes GST of <span data-text="gst"></span></p>
      <p class="side-help"><img src="../img/lachlan-avatar.jpg" alt=""><span>Questions? Call or text <a href="tel:0477965027" class="nw">0477 965 027</a>.</span></p>
    </aside>`;
  }
  // Review: Place order sits under the summary, outside the box, with the 48-hour line under it.
  const placeBlock = () => `
    <div class="placewrap">
      <button class="btn wide placebtn" data-a="place">Place order</button>
      <p class="calm">${I.undo}<span><b>Change your mind within 48 hours?</b>Cancel for a full refund, no questions asked.</span></p>
    </div>`;
  // Every checkout step can go back one step (older buyers don't always think of the browser's back button).
  const backLink = () => `<button class="back" data-a="back">${sv('<path d="M15 6l-6 6 6 6"/>', 2.4)}Back</button>`;
  const step = (inner, cls = '') => `<div class="steps ${cls}"><div class="main cascade">${backLink()}${inner}</div><div class="sidecol">${summary()}${cls === 'review' ? placeBlock() : ''}</div></div>`;

  /* ---------- screens ---------- */
  const V = {};

  // Apple-style product bar: appears once "Buy Omega AI" scrolls away. Model, jump links, live total, Add to bag.
  const BUYLINKS = ['Style', 'Technology', 'Ears', 'Colour', 'Fitting', 'Discount'];
  const buyBar = () => `
    <div class="pbar" id="pbar" aria-hidden="true" inert>
      <div class="pbar-in">
        <button class="pbar-name" data-a="jump" data-v="top" data-text="model"></button>
        <nav class="pbar-links" aria-label="On this page">${BUYLINKS.map((l, i) => `<button data-a="jump" data-v="${i}">${l}</button>`).join('')}</nav>
        <div class="pbar-buy"><span class="tv"><s data-if="discount" data-text="sub"></s><b>${TK('total')}</b></span><button class="pbar-btn" data-a="addbag">Add to bag</button></div>
      </div>
    </div>`;

  V.buy = () => {
    const minFrom = Math.min(...Object.values(PRICE).flatMap((p) => Object.values(p)));
    return `
    ${buyBar()}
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
          <div class="opts" role="radiogroup">${STYLES.map((s) => radio('style', s.id, 'opt', `<span class="ot"><span class="t">${s.name}</span><span class="d">${s.desc}</span></span><span class="op"><b class="tk" data-text="styp:${s.id}"></b>per aid</span>`)).join('')}</div>
        </section>
        <section class="cfg">
          <h2>Technology. <span>Where do you struggle most?</span></h2>
          <div class="opts" role="radiogroup">${LEVELS.map((l) => radio('level', l.id, 'opt', `<span class="ot"><span class="t">Omega AI ${l.id} ${l.tier}</span><span class="d">${l.desc}</span></span><span class="op"><b class="tk" data-text="lvlp:${l.id}"></b>per aid</span>`)).join('')}</div>
          <div class="help"><img src="../img/lachlan-avatar.jpg" alt=""><p><b>Not sure which level?</b> Lachlan can help you choose. Call or text <a href="tel:0477965027" class="nw">0477 965 027</a>.</p></div>
        </section>
        <section class="cfg">
          <h2>Ears. <span>One or both?</span></h2>
          <div class="opts" role="radiogroup">${EARS.map((e) => radio('ears', e.id, 'opt', `<span class="ot"><span class="t">${e.t}</span><span class="d">${e.d}</span></span><span class="op"><b class="tk" data-text="earp:${e.id}"></b>${e.id === 'both' ? 'for two' : 'for one'}</span>`)).join('')}</div>
        </section>
        <section class="cfg">
          <h2>Colour. <span>Pick one that blends in.</span></h2>
          <p class="swname">Colour: <b data-text="colourName"></b></p>
          <div class="swatches" role="radiogroup">${COLOURS.map(([id, name, hex]) => `<button type="button" class="sw" role="radio" aria-label="${name}" style="background:${hex}" data-a="set" data-k="colour" data-v="${id}"></button>`).join('')}</div>
        </section>
        <section class="cfg">
          <h2>Fitting. <span>How would you like them set up?</span></h2>
          <div class="opts" role="radiogroup">
            ${radio('fitting', 'lachlan', 'opt fit', `<img class="av" src="../img/lachlan-avatar.jpg" alt=""><span class="ot"><span class="t">Fitted by Lachlan <span class="free">Included free</span></span><span class="d">A 45-minute video call once they arrive. He programs them for your hearing, then fine-tunes the sound with you.</span></span>`)}
            ${radio('fitting', 'self', 'opt fit', `<span class="av ic">${I.box}</span><span class="ot"><span class="t">I'll set them up myself</span><span class="d">Programmed for your hearing and posted ready to wear. Book Lachlan any time if you want him.</span></span>`)}
          </div>
        </section>
        <section class="cfg">
          <h2>Discount. <span>Have a $500 or HSP code?</span></h2>
          <div class="codebox">
            <div class="field"><input id="f-code" data-f="codeInput" placeholder="Enter your code" autocomplete="off" aria-label="Discount code"></div>
            <button type="button" class="pillbtn" data-a="applyCode">Apply</button>
          </div>
          ${xp('codeErr', `<p class="codeerr">That code doesn't look right. $500 codes start with AG- and HSP codes with HSP-.</p>`)}
          ${xp('hasAg', `<div class="applied">${I.tickCircle}<div class="ap-t"><p class="at"><span data-text="creditAmt"></span> off is on your order.</p><p class="ax">Code <b data-text="ag"></b> applied. <button class="link" data-a="removeCode" data-v="ag">Remove</button></p></div><b class="amt" data-text="agOff"></b></div>`)}
          ${xp('hasHsp', `<div class="applied">${I.tickCircle}<div class="ap-t"><p class="at">Your HSP subsidy is on your order.</p><p class="ax">Code <b data-text="hsp"></b> applied. <button class="link" data-a="removeCode" data-v="hsp">Remove</button></p></div><b class="amt" data-text="hspOff"></b></div>`)}
          <p class="democodes">No code? You can save $500 with photos of your ears during checkout. Demo codes: <button class="link" data-a="demoCode" data-v="AG-DEMO500">AG-DEMO500</button> or <button class="link" data-a="demoCode" data-v="HSP-DEMO">HSP-DEMO</button></p>
        </section>
        <section class="sum">
          <h3>Your Omega AI</h3>
          <p class="stock"><i></i><span><b>In stock.</b> Arrives <span data-text="arriveLong"></span>.</span></p>
          <ul class="sumlist">
            <li>${I.tick}<span><b data-text="model"></b> in <span data-text="colourName"></span></span></li>
            <li>${I.tick}<span data-text="earsTick"></span></li>
            <li data-if="fitLachlan">${I.tick}<span>Video fitting with Lachlan, included free</span></li>
            <li data-if="fitSelf">${I.tick}<span>Programmed and posted ready to wear</span></li>
            <li data-if="rechargeable">${I.tick}<span>Charger and travel case</span></li>
            <li>${I.tick}<span>Free tracked shipping</span></li>
          </ul>
          <div class="pricebox">
            <div class="pb"><span class="big">${TK('total')}</span><s class="was" data-if="discount" data-text="sub"></s></div>
            <span class="saving" data-if="discount" data-text="saving"></span>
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
        <p class="okline" data-if="discount">${I.gtick}<span data-text="discLine"></span></p>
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
            ${xp('showIncl', `<ul class="incl-list">${['Charger and travel case', 'Free tracked shipping', '45-day money-back trial', '3-year manufacturer warranty', 'Ongoing aftercare and adjustments'].map((t) => `<li>${I.tick}<span>${t}</span></li>`).join('')}</ul>`)}
            <div class="subrows">
              <div class="subrow" data-if="fitLachlan"><img src="../img/lachlan-avatar.jpg" alt=""><div><b>Fitted by Lachlan, included free.</b> A 45-minute video fitting once your hearing aids arrive. You pick the time in a moment.</div></div>
              <div class="subrow" data-if="fitSelf">${I.box}<div><b>Set up yourself.</b> Programmed for your hearing and posted ready to wear.</div></div>
              <div class="subrow">${I.truck}<div><b>In stock and ready to ship.</b> Arrives <b data-text="arrive"></b> with free tracked shipping.</div></div>
              <div class="subrow" data-if="hasAg">${I.tag}<div><b data-text="ag"></b> applied</div><b class="amt" data-text="agOff"></b></div>
              <div class="subrow" data-if="hasHsp">${I.tag}<div><b data-text="hsp"></b> HSP subsidy applied</div><b class="amt" data-text="hspOff"></b></div>
            </div>
          </div>
        </div>
        <div class="sums">
          <div class="row"><span>Subtotal</span><b data-text="sub"></b></div>
          <div class="row save" data-if="agOn"><span data-text="agLabel"></span><b data-text="agOff"></b></div>
          <div class="row save" data-if="hspOn"><span>HSP subsidy</span><b data-text="hspOff"></b></div>
          <div class="row" data-if="fitLachlan"><span>Fitting with Lachlan</span><b>Included</b></div>
          <div class="row"><span>Shipping</span><b>Free</b></div>
          <div class="row tot"><span>Total</span>${price2('total')}</div>
          <p class="gst">Includes GST of <span data-text="gst"></span></p>
          <div class="sums-cta"><button class="btn" data-a="go" data-v="signin">Continue</button></div>
        </div>
      </div>
    </div>`;

  V.signin = () => step(`
    <h1>Enter your mobile to check out.</h1>
    <p class="lede">We'll text you a 6-digit code to confirm it's you. No password needed.</p>
    <div class="field"><input id="f-mobile" data-f="mobile" data-lock value="${S.mobile}" placeholder=" " inputmode="tel" autocomplete="tel"><label for="f-mobile">Mobile number</label><span class="verified" data-if="verified">${I.gtick} Verified</span></div>
    ${xp('sendBtn', `<div class="actions"><button class="btn" data-a="sendCode">Text me a code</button></div>`)}
    ${xp('codeStage', `<div class="codewrap"><p>Enter the code we sent to <b data-text="mobile"></b>. <button class="link" data-a="changeNum">Change number</button></p>${codeBoxes()}<div class="code-meta"><span>Didn't get it? Send a new code in 0:30.</span><span>Demo: any 6 digits, or <button class="link" data-a="fillcode">fill it for me</button>.</span></div></div>`)}
    ${xp('verified', `<div class="welcome"><h2>Welcome to TellyHear.</h2><p>Where should we send your receipt and updates?</p><div class="fields"><div class="grid2">${field('First name', 'first', 'autocomplete="given-name"')}${field('Last name', 'last', 'autocomplete="family-name"')}</div>${field('Email', 'email', 'type="email" autocomplete="email"')}</div><div class="actions"><button class="btn" data-a="next">Continue</button></div></div>`)}`);

  // Photos of their ears: enough to buy, and it takes $500 off. The QR is on the page itself and
  // turns into the four steps as the photos arrive. A hearing test is optional.
  V.test = () => step(`
    <h1>Get ${fmt(creditAmt())} off with photos of your ears.</h1>
    <p class="lede">Lachlan uses them to choose the right fit for your ears before your hearing aids ship. It takes about 2 minutes on your phone.</p>
    <div class="snap">
      ${xp('snapWait', `<div class="snap-start">
        <button type="button" class="qrbtn" data-a="scan" aria-label="Demo: pretend you scanned the code"><img src="../img/qr.svg" alt="QR code"></button>
        <div class="snap-copy">
          <h3>Scan this with your phone's camera.</h3>
          <p>It opens a page that takes the photos. Each one ticks off here as it arrives.</p>
          <button class="link" data-a="textLink">Text me the link instead</button>
          <p class="demo-hint">${I.info}<span>Demo: click the code to pretend you scanned it.</span></p>
        </div>
        <div class="snap-phone"><button class="btn wide" data-a="scan">${I.camera} Take the photos</button><p>Your camera opens right here on your phone.</p></div>
      </div>`)}
      <ol class="snap-steps">
        <li><span class="st"></span><span class="sl"><span class="on-desk">Open the page on your phone</span><span class="on-phone">Allow your camera</span></span></li>
        <li><span class="st"></span><span class="sl">Photo of your left ear</span></li>
        <li><span class="st"></span><span class="sl">Photo of your right ear</span></li>
        <li><span class="st"></span><span class="sl">Your hearing test, if you have one<small>Optional. It helps Lachlan prepare for your fitting.</small></span></li>
      </ol>
      ${xp('checking', `<div class="checking"><span class="spinner"></span>Checking your photos</div>`)}
      ${xp('credit', `<div class="approved">${I.tickCircle}<div><p class="at">${TK('creditAmt')} off is on your order.</p><p class="ax">Your new total is ${TK('total')}. Lachlan looks at your photos again before he programs your hearing aids.</p></div></div>`)}
    </div>
    <div class="actions">
      <button class="btn" data-a="next" data-need="credit">Continue</button>
      <button class="link skip" data-a="skipPhotos" data-if="noCredit">I don't want to save ${fmt(creditAmt())}</button>
    </div>`);

  V.fitting = () => step(`
    <h1>Book your fitting with Lachlan.</h1>
    <p class="lede">Your hearing aids arrive <b data-text="arriveLong"></b>. Choose a day and time after that.</p>
    <p class="subh">Choose a day</p>
    <div class="days" role="radiogroup">${fitDays().map((d, i) => radio('fitDay', i, 'day', `<span class="wd">${WD[d.getDay()]}</span><span class="dd">${d.getDate()}</span><span class="mo">${MO[d.getMonth()]}</span>`)).join('')}</div>
    <p class="subh">Choose a time <span>Melbourne time</span></p>
    <div class="times" role="radiogroup">${TIMES.map((t, i) => `<button type="button" class="card time" role="radio" data-a="set" data-k="fitTime" data-v="${t}" data-ti="${i}">${t}</button>`).join('')}</div>
    <div class="booking">
      <img src="../img/lachlan-avatar.jpg" alt="">
      <div>
        <p class="bk-l">Your fitting</p>
        <p class="bk-when">${TK('fitLongTime')}</p>
        <p class="bk-what"><span class="dur">${I.clock} 45 minutes</span><span class="dur">${I.video} Video call</span></p>
        <p class="bk-who">With Lachlan Smith, audiologist. Join from your phone, tablet or computer.</p>
      </div>
    </div>
    <div class="actions"><button class="btn" data-a="next">Continue</button><p class="note">${I.cal}<span>Something comes up? You can move it later.</span></p></div>`);

  V.address = () => step(`
    <h1>Where should we send your order?</h1>
    <div class="shipopt">${I.truck}<div><b>Free tracked shipping</b><span>Arrives <span data-text="arriveLong"></span></span></div><em>Free</em></div>
    <h2 class="formh">Enter your name and address:</h2>
    <div class="fields">
      <div class="grid2">${field('First name', 'first', 'autocomplete="given-name"')}${field('Last name', 'last', 'autocomplete="family-name"')}</div>
      ${field('Street address', 'street', 'autocomplete="address-line1"')}
      ${field('Apartment, unit or level (optional)', 'unit', 'autocomplete="address-line2"')}
      <div class="grid3">
        ${field('Suburb', 'suburb', 'autocomplete="address-level2"')}
        <div class="field"><select id="f-st" data-f="st">${['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'].map((s) => `<option${S.st === s ? ' selected' : ''}>${s}</option>`).join('')}</select><label for="f-st">State</label></div>
        ${field('Postcode', 'pc', 'inputmode="numeric" autocomplete="postal-code"')}
      </div>
      <div class="field"><input id="f-country" value="Australia" placeholder=" " readonly><label for="f-country">Country</label></div>
    </div>
    <div class="actions"><button class="btn" data-a="next">Continue to payment</button></div>`);

  V.pay = () => step(`
    <h1>How do you want to pay?</h1>
    <p class="lede">Nothing is charged until you review and place your order.</p>
    <div class="methods" role="radiogroup">
      <div class="card method" role="radio" data-k="payWith" data-v="card" aria-checked="false">
        <button type="button" class="method-h" data-a="set" data-k="payWith" data-v="card"><span class="dot"></span><span class="t">Pay in full</span><span class="logos"><svg viewBox="0 0 40 14" width="34" height="12"><text x="20" y="11.5" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-style="italic" font-weight="800" font-size="13" fill="#1A1F71">VISA</text></svg><svg viewBox="0 0 30 18" width="26" height="16"><circle cx="11" cy="9" r="8" fill="#EB001B"/><circle cx="19" cy="9" r="8" fill="#F79E1B" fill-opacity=".9"/></svg></span></button>
        ${xp('payCard', `<div><p class="mnote">Card, Apple Pay or Google Pay. <b data-text="total"></b> today.</p><div id="payment-element"></div><label class="check"><input type="checkbox" checked> Billing address same as delivery</label><p class="addr"><span data-text="fullname"></span><br><span data-text="addr"></span></p></div>`)}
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

  /* ---------- the phone photo hand-off (simulated: the real one is the live $500 claim's) ---------- */
  let timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  function runScan() {
    if (S.snap) return;
    S.snap = 1; S.snapN = 0; sync();
    let t = 0;
    [700, 1500, 1400, 1500].forEach((ms, i) => { t += ms; later(t, () => { S.snapN = i + 1; sync(); }); });
    later(t + 1500, () => {
      S.snap = 2; S.credit = true; sync();
      const svg = document.querySelector('.approved svg'); // replay the tick drawing now it's visible
      if (svg) svg.replaceWith(svg.cloneNode(true));
    });
  }

  /* ---------- render ---------- */
  function render(initial) {
    const { r, flag } = parse();
    ensure(r, flag, initial);
    clearInterval(clockTimer); timers.forEach(clearTimeout); timers = [];
    current = r;
    document.title = `${TITLES[r]} | TellyHear demo`;
    const body = V[r]();
    // Questions only on the bag (before checkout starts); the help line always sits right above the footer.
    app.innerHTML = siteHeader(r)
      + (CK.includes(r) ? ckBar() : '')
      + `<main class="enter r-${r}">${body}</main>`
      + (r === 'bag' ? faq() : '')
      + (r === 'buy' ? '' : helpLine())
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
    jump(v) {
      const bar = document.getElementById('pbar');
      const t = v === 'top' ? null : document.querySelectorAll('.cfg')[+v];
      const top = t ? t.getBoundingClientRect().top + scrollY - (bar ? bar.offsetHeight : 0) + 6 : 0;
      window.scrollTo({ top, behavior: REDUCED ? 'auto' : 'smooth' });
    },
    back() { let i = idx(current) - 1; while (i > 0 && skip(ROUTES[i])) i--; go(ROUTES[Math.max(i, 0)]); },
    cart() { if (S.inBag) go('bag'); else toast('Your bag is empty. Tap Add to bag.'); },
    addbag() { S.inBag = true; save(); go('bag'); },
    toast(v) { toast(v); },
    applyCode() {
      const inp = document.getElementById('f-code');
      const code = clean(inp ? inp.value : S.codeInput).trim().toUpperCase();
      if (!code) return;
      if (AG_RE.test(code)) { S.ag = code; S.codeErr = false; }
      else if (HSP_RE.test(code)) { S.hsp = code; S.codeErr = false; }
      else { S.codeErr = true; sync(); return; }
      S.codeInput = ''; if (inp) inp.value = ''; sync();
      // replay the tick now the confirmation is opening
      document.querySelectorAll('.applied svg').forEach((svg) => svg.replaceWith(svg.cloneNode(true)));
    },
    demoCode(v) { const inp = document.getElementById('f-code'); if (inp) inp.value = v; A.applyCode(); },
    removeCode(v) { S[v] = ''; sync(); },
    tot(v, el) { const d = document.getElementById('drop'); if (!d) return; const open = !d.classList.contains('open'); d.classList.toggle('open', open); el.setAttribute('aria-expanded', String(open)); },
    sendCode() { S.codeSent = true; sync(); setTimeout(() => { const b = document.querySelector('.code input'); if (b) b.focus({ preventScroll: true }); }, 420); },
    changeNum() { S.codeSent = false; S.verified = false; document.querySelectorAll('.code input').forEach((b) => { b.value = ''; }); document.querySelector('.code')?.classList.remove('ok'); sync(); },
    fillcode() { const boxes = [...document.querySelectorAll('.code input')]; '482913'.split('').forEach((c, i) => { if (boxes[i]) boxes[i].value = c; }); verifyCode(); },
    scan() { runScan(); },
    textLink() { toast(`Demo: we'd text the link to ${S.mobile}.`); },
    skipPhotos() { S.credit = false; S.snap = 0; S.snapN = 0; go(nextRoute(current)); },
    place() {
      document.querySelectorAll('.placebtn').forEach((b) => { b.disabled = true; b.innerHTML = '<span class="spinner"></span> Placing your order'; });
      setTimeout(() => { S.orderedAt = Date.now(); save(); go('done'); }, 1300);
    },
    restart() { S = clone(DEFAULT); save(); try { sessionStorage.removeItem('thcart'); } catch (e) {} location.href = 'index.html'; },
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
    if (e.key === 'Escape') document.getElementById('drop')?.classList.remove('open');
  });

  // Micah's real footer runs in a frame under every screen and says how tall it is.
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data || typeof e.data.belowH !== 'number') return;
    const f = document.getElementById('sitefoot'); if (f) f.style.height = Math.ceil(e.data.belowH) + 'px';
  });

  // The Buy page's product bar: on once the heading has gone, underlining the section you're in.
  let barTick = false;
  function barUpdate() {
    barTick = false;
    const bar = document.getElementById('pbar'); if (!bar) return;
    const h = document.querySelector('.buy-head h1');
    const on = !!h && h.getBoundingClientRect().bottom < 0;
    if (bar.classList.contains('is-on') !== on) {
      bar.classList.toggle('is-on', on); bar.setAttribute('aria-hidden', String(!on));
      if (on) bar.removeAttribute('inert'); else bar.setAttribute('inert', '');
    }
    const line = bar.offsetHeight + 80;
    let cur = -1;
    document.querySelectorAll('.cfg').forEach((c, i) => { if (c.getBoundingClientRect().top <= line) cur = i; });
    bar.querySelectorAll('.pbar-links button').forEach((b, i) => b.classList.toggle('is-current', i === cur));
  }
  window.addEventListener('scroll', () => { if (!barTick) { barTick = true; requestAnimationFrame(barUpdate); } }, { passive: true });

  window.addEventListener('hashchange', navigate);
  render(true);
  (window.requestIdleCallback || ((fn) => setTimeout(fn, 400)))(preloadPhotos);
})();
