/* TellyHear checkout demo: the whole flow settled before payment (Apple-style).
   Static, no backend. Nothing is sent or charged. Screens are hash routes (#bag, #pay, ...). */
(() => {
  const app = document.getElementById('app');
  const DEV = /[?&]dev\b/.test(location.search);

  /* ---------- icons ---------- */
  const sv = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    x: sv('<path d="M6 6l12 12M18 6L6 18"/>', 2.2),
    lock: sv('<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'),
    chev: sv('<path d="M6 9l6 6 6-6"/>', 2.4),
    tick: '<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    tickCircle: sv('<circle cx="12" cy="12" r="9.5"/><path d="M7.8 12.3l2.9 2.9 5.5-5.7"/>', 2.2),
    truck: sv('<path d="M3 6.5h11v9H3zM14 9.5h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>', 1.9),
    shield: sv('<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12l2.2 2.2 4.2-4.4"/>', 1.9),
    undo: sv('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>', 2.1),
    video: sv('<rect x="3" y="6.5" width="12.5" height="11" rx="2.5"/><path d="M15.5 10.5l5-3v9l-5-3"/>', 1.9),
    box: sv('<path d="M3.5 8L12 4l8.5 4v8L12 20l-8.5-4z"/><path d="M3.5 8L12 12l8.5-4M12 12v8"/>', 1.8),
    phone: sv('<path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>', 1.9),
    cal: sv('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', 1.9),
    info: sv('<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5M12 7.6v.1"/>', 2),
    up: sv('<path d="M12 16V5M7 9.5L12 5l5 4.5M5 19h14"/>', 2),
    camera: sv('<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>', 1.9),
    bag: sv('<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>', 1.9),
    search: sv('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>', 2),
    user: sv('<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>', 2),
    star: '★★★★★',
  };

  /* ---------- product data (Starkey Omega AI, live site prices per aid) ---------- */
  const STYLES = [
    { id: 'ric-rt', name: 'RIC RT', desc: 'Our most popular style. Rechargeable, with a telecoil for hearing loops.', rechargeable: true },
    { id: 'mric-r', name: 'mRIC R', desc: 'The smallest rechargeable. Sits almost out of sight behind the ear.', rechargeable: true },
    { id: 'ric-312', name: 'RIC 312', desc: 'Runs on small batteries you change every few days. No charger to remember.', rechargeable: false },
  ];
  const LEVELS = [
    { id: 16, tier: 'Essential', desc: 'TV, family chats and one-on-one conversations.' },
    { id: 20, tier: 'Advanced', desc: 'Restaurants, groups and family gatherings with real background noise.' },
    { id: 24, tier: 'Elite', desc: 'The most natural sound everywhere, fully connected.' },
  ];
  const PRICE = {
    'ric-rt': { 16: 2490, 20: 2890, 24: 3200 },
    'mric-r': { 16: 2490, 20: 2890, 24: 3200 },
    'ric-312': { 16: 2380, 20: 2780, 24: 3150 },
  };
  const COLOURS = [
    ['beige', 'Beige', '#D4C4B0'], ['white', 'White', '#FFFFFF'], ['black', 'Tech Black', '#2C2C2C'],
    ['caramel', 'Caramel', '#C4A77D'], ['chestnut', 'Chestnut', '#8B7355'], ['graphite', 'Graphite Grey', '#4A4A4A'],
    ['silver', 'Silver', '#C0C0C0'],
  ];
  const EARS = [
    { id: 'both', t: 'Both ears', d: 'Two hearing aids, one for each ear.' },
    { id: 'left', t: 'Left ear only', d: 'One hearing aid.' },
    { id: 'right', t: 'Right ear only', d: 'One hearing aid.' },
  ];
  const TIMES = ['9:00 am', '9:45 am', '10:30 am', '11:15 am', '12:00 pm', '1:30 pm', '2:15 pm', '3:00 pm', '3:45 pm'];

  /* ---------- state (demo values pre-filled so you can tap straight through) ---------- */
  const DEFAULT = {
    style: 'ric-rt', level: 24, ears: 'both', colour: 'beige', fitting: 'lachlan', pay: 'full', inBag: false,
    mobile: '0412 345 678', first: 'Jane', last: 'Citizen', email: 'jane.citizen@example.com',
    test: 'audiogram', files: { a: false, l: false, r: false }, credit: false, checking: false,
    del: 0, fitDay: 0, fitTime: '10:30 am',
    street: '12 Sample Street', unit: '', suburb: 'Brunswick', st: 'VIC', pc: '3056', orderedAt: 0,
  };
  const KEY = 'thdemo2';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let S = (() => { try { return Object.assign(clone(DEFAULT), JSON.parse(sessionStorage.getItem(KEY) || '{}')); } catch (e) { return clone(DEFAULT); } })();
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const UP = {}; // rows mid-upload (not saved)
  const clean = (v) => String(v).replace(/[<>"&`]/g, ''); // typed values are shown in the page

  /* ---------- money + dates ---------- */
  const style = () => STYLES.find((s) => s.id === S.style);
  const level = () => LEVELS.find((l) => l.id === S.level);
  const colour = () => COLOURS.find((c) => c[0] === S.colour);
  const aids = () => (S.ears === 'both' ? 2 : 1);
  const unit = () => PRICE[S.style][S.level];
  const sub = () => unit() * aids();
  const credit = () => (S.credit ? 250 * Math.min(aids(), 2) : 0); // $250 per aid, $500 a pair
  const total = () => sub() - credit();
  const fmt = (n) => '$' + n.toLocaleString('en-AU', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const gst = (n) => '$' + (n / 11).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const prodName = () => `Omega AI ${S.level} ${style().name}`;
  const earsText = () => (S.ears === 'both' ? 'Both ears' : S.ears === 'left' ? 'Left ear' : 'Right ear');
  const img = () => `img/${S.style}/${S.colour}.webp`;

  const TODAY = new Date(); TODAY.setHours(12, 0, 0, 0);
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const addBiz = (d, n) => { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() % 6) n--; } return x; };
  const dayStr = (d) => `${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}`;
  const delDays = () => Array.from({ length: 5 }, (_, i) => addBiz(TODAY, 5 + i));
  const delDate = () => delDays()[S.del] || delDays()[0];
  const fitDays = () => Array.from({ length: 6 }, (_, i) => addBiz(delDate(), 1 + i));
  const fitDate = () => fitDays()[S.fitDay] || fitDays()[0];
  const programDate = () => { const d = addDays(TODAY, 2); return d.getDay() % 6 ? d : addBiz(d, 1); };
  const p4Dates = () => [0, 14, 28, 42].map((n) => addDays(TODAY, n));

  /* ---------- routes ---------- */
  const ROUTES = ['product', 'bag', 'signin', 'code', 'details', 'emailcode', 'test', 'delivery', 'fitting', 'address', 'pay', 'review', 'done'];
  const PROGRESS = ['bag', 'signin', 'code', 'details', 'emailcode', 'test', 'delivery', 'fitting', 'address', 'pay', 'review'];
  const TITLES = { product: 'Buy Omega AI', bag: 'Bag', signin: 'Sign in', code: 'Enter your code', details: 'Your details', emailcode: 'Check your email', test: 'Your hearing test', delivery: 'Delivery', fitting: 'Your fitting', address: 'Address', pay: 'Payment', review: 'Review your order', done: 'Order placed' };
  let current = null;
  let clockTimer = 0;

  const parse = () => {
    const [r, flag] = location.hash.replace(/^#\/?/, '').split('/');
    return { r: ROUTES.includes(r) ? r : 'product', flag: flag || '' };
  };
  const idx = (r) => ROUTES.indexOf(r);
  const go = (r) => { location.hash = r; };
  const nextRoute = (r) => {
    let n = ROUTES[idx(r) + 1];
    if (n === 'fitting' && S.fitting === 'self') n = 'address';
    return n;
  };
  const prevRoute = (r) => {
    let p = ROUTES[idx(r) - 1];
    if (p === 'fitting' && S.fitting === 'self') p = 'delivery';
    return p;
  };

  // Jumping straight to a later screen fills in what the earlier screens would have.
  function ensure(r, flag) {
    const i = idx(r);
    if (flag.includes('p4')) S.pay = 'p4';
    if (flag.includes('self')) S.fitting = 'self';
    if (i >= idx('bag')) S.inBag = true;
    if (r === 'test' && flag.includes('approved')) { S.files = { a: true, l: true, r: true }; S.credit = true; S.checking = false; }
    if (r === 'test' && flag.includes('fresh')) { S.files = { a: false, l: false, r: false }; S.credit = false; S.checking = false; }
    if (i > idx('test') && S.test !== 'later' && !S.credit) { S.files = { a: true, l: true, r: true }; S.credit = true; S.checking = false; }
    if (r === 'done' && !S.orderedAt) S.orderedAt = Date.now();
  }

  /* ---------- shared pieces ---------- */
  const lockup = () => `<a class="lockup" href="#product" aria-label="TellyHear home"><img src="img/mark.webp" alt=""><span><b>Telly<i>Hear</i></b><small>by Lachlan Smith</small></span></a>`;

  function siteHeader() {
    return `
    <div class="strip"><span>${I.phone.replace('<svg', '<svg width="16" height="16"')} 0477 965 027</span><span><b class="stars">${I.star}</b> 4.9 from 194 reviews</span><span class="hide-m">${I.tick} 45-day return period + 3-year warranty</span></div>
    <header class="sitenav">
      ${lockup()}
      <nav class="navlinks"><span>Shop</span><span>Brands</span><span>Pricing &amp; Funding</span><span>About</span></nav>
      <div class="navright">
        <span class="quote">Get a Quote Today</span>
        <span class="search">${I.search}</span><span class="acct">${I.user}</span>
        <button class="bagicon link" style="text-decoration:none;color:var(--navy-900)" data-a="go" data-v="bag">${I.bag}${S.inBag ? '<em>1</em>' : ''} Bag</button>
      </div>
    </header>`;
  }

  function ckHeader(r) {
    const pi = PROGRESS.indexOf(r);
    const pct = r === 'done' ? 100 : Math.max(4, Math.round((pi / (PROGRESS.length - 1)) * 100));
    const showTot = r !== 'bag' && r !== 'done';
    return `
    <div class="ck-top">
      <div class="ck-bar">
        ${lockup()}
        <div class="ck-right">
          <span class="ck-secure">${I.lock} Secure checkout</span>
          ${showTot ? `<button class="totbtn" data-a="tot" aria-expanded="false" aria-controls="drop">Total ${fmt(total())} ${I.chev}</button>` : ''}
          <button class="xbtn" data-a="close" aria-label="Leave checkout" title="Leave checkout">${I.x}</button>
        </div>
      </div>
      <div class="progress"><i style="width:${pct}%"></i></div>
      ${showTot ? `<div class="drop" id="drop">${summary()}</div>` : ''}
    </div>`;
  }

  function summary() {
    return `
    <aside class="side" aria-label="Order summary">
      <img src="${img()}" alt="">
      <h3>Starkey ${prodName()}</h3>
      <p class="meta">${colour()[1]} · ${earsText()} · ${S.fitting === 'lachlan' ? 'Fitted by Lachlan' : 'Set up yourself'}</p>
      <div class="row"><span>Hearing aids${aids() > 1 ? ` (2 × ${fmt(unit())})` : ''}</span><b>${fmt(sub())}</b></div>
      ${S.credit ? `<div class="row creditrow"><span>Hearing test credit</span><b>−${fmt(credit())}</b></div>` : ''}
      ${S.fitting === 'lachlan' ? `<div class="row"><span>Fitting with Lachlan</span><span class="inc">Included</span></div>` : ''}
      <div class="row"><span>Delivery</span><span class="inc">Free</span></div>
      <div class="row total"><span>Total</span><b>${fmt(total())}</b></div>
      ${S.pay === 'p4' ? `<p class="p4">Pay in 4: ${fmt(total() / 4)} every 2 weeks</p>` : ''}
      <div class="assure">
        <div>${I.tick}<span>Change your mind within 48 hours for a full refund</span></div>
        <div>${I.tick}<span>45-day money-back trial once they arrive</span></div>
      </div>
    </aside>`;
  }

  const step = (inner) => `<div class="steps"><div class="main">${inner}</div>${summary()}</div>`;
  const opt = (k, v, checked, inner, cls = '') => `<button type="button" class="opt ${cls}" role="radio" aria-checked="${checked}" data-a="set" data-k="${k}" data-v="${v}">${inner}</button>`;
  const field = (label, f, extra = '') => `<div class="field"><label for="f-${f}">${label}</label><input id="f-${f}" data-f="${f}" value="${(S[f] || '').replace(/"/g, '&quot;')}" ${extra}></div>`;
  const codeBoxes = () => `<div class="code" role="group" aria-label="6-digit code">${Array.from({ length: 6 }, (_, i) => `<input inputmode="numeric" ${i === 0 ? 'autocomplete="one-time-code"' : ''} aria-label="Digit ${i + 1}">`).join('')}</div>`;

  /* ---------- screens ---------- */
  const V = {};

  V.product = () => {
    const minFrom = Math.min(...Object.values(PRICE).flatMap((p) => Object.values(p)));
    const c = colour();
    return `
    <section class="buy-head">
      <div>
        <div class="eyebrow">Starkey</div>
        <h1>Buy Omega AI</h1>
        <p class="from">From ${fmt(minFrom)} per aid, or 4 interest-free payments of ${fmt(minFrom / 4)}.</p>
      </div>
      <div class="headchips">
        <span class="chip"><span class="stars">${I.star}</span> 4.9 from 194 Google reviews</span>
        <span class="chip">${I.truck.replace('<svg', '<svg width="18" height="18"')} Free delivery Australia-wide</span>
      </div>
    </section>
    <div class="buy-grid">
      <div class="gallery">
        <img src="${img()}" alt="Starkey ${prodName()} in ${c[1]}">
        <p class="cap">${prodName()} in ${c[1]}</p>
        <div class="perks"><span>${I.video} Fitted by Lachlan over video</span><span>${I.undo} 45-day money-back trial</span><span>${I.shield} 3-year warranty</span></div>
      </div>
      <div class="cfgcol">
        <section class="cfg">
          <h2>Style. <span>Which fit suits you?</span></h2>
          <div role="radiogroup">${STYLES.map((s) => opt('style', s.id, S.style === s.id, `<span><span class="t">${s.name}</span><span class="d">${s.desc}</span></span><span class="p">From<b>${fmt(PRICE[s.id][16])}</b>per aid</span>`)).join('')}</div>
        </section>
        <section class="cfg">
          <h2>Technology. <span>Where do you struggle most?</span></h2>
          <div role="radiogroup">${LEVELS.map((l) => opt('level', l.id, S.level === l.id, `<span><span class="t">Omega AI ${l.id} ${l.tier}</span><span class="d">${l.desc}</span></span><span class="p"><b>${fmt(PRICE[S.style][l.id])}</b>per aid</span>`)).join('')}</div>
          <div class="help"><img src="img/lachlan-160.webp" alt=""><div><b>Not sure which level?</b>Lachlan can help you choose. Call or text <span class="nw">0477 965 027</span>.</div></div>
        </section>
        <section class="cfg">
          <h2>Ears. <span>One or both?</span></h2>
          <div role="radiogroup">${EARS.map((e) => opt('ears', e.id, S.ears === e.id, `<span><span class="t">${e.t}</span><span class="d">${e.d}</span></span><span class="p"><b>${fmt(unit() * (e.id === 'both' ? 2 : 1))}</b>${e.id === 'both' ? 'for two' : 'for one'}</span>`)).join('')}</div>
        </section>
        <section class="cfg">
          <h2>Colour. <span>Pick one that blends in.</span></h2>
          <p class="swname">Colour: <b>${c[1]}</b></p>
          <div class="swatches" role="radiogroup">${COLOURS.map(([id, name, hex]) => `<button type="button" class="sw" role="radio" aria-label="${name}" aria-checked="${S.colour === id}" style="background:${hex}" data-a="set" data-k="colour" data-v="${id}"></button>`).join('')}</div>
        </section>
        <section class="cfg">
          <h2>Fitting. <span>How would you like them set up?</span></h2>
          <div role="radiogroup">
            ${opt('fitting', 'lachlan', S.fitting === 'lachlan', `<span class="opt-l"><img class="fitpic" src="img/lachlan-160.webp" alt=""><span><span class="t">Fitted by Lachlan <span class="incl-tag">Included</span></span><span class="d">A 45-minute video call. He programs them to your hearing test, then fine-tunes them with you.</span></span></span>`)}
            ${opt('fitting', 'self', S.fitting === 'self', `<span class="opt-l"><span class="fiticon">${I.box}</span><span><span class="t">I'll set them up myself</span><span class="d">Programmed to your hearing test and posted ready to wear. Book Lachlan any time if you want him.</span></span></span>`)}
          </div>
        </section>
        <section class="sum">
          <h3>Your Omega AI</h3>
          <ul class="sumlist">
            <li>${I.tick}<span><b>${prodName()}</b> in ${c[1]}</span></li>
            <li>${I.tick}<span>${S.ears === 'both' ? 'Both ears (2 hearing aids)' : earsText() + ' (1 hearing aid)'}</span></li>
            <li>${I.tick}<span>${S.fitting === 'lachlan' ? 'Video fitting with Lachlan, included' : 'Programmed and posted ready to wear'}</span></li>
            ${style().rechargeable ? `<li>${I.tick}<span>Charger and travel case</span></li>` : ''}
            <li>${I.tick}<span>Free delivery, arrives from ${dayStr(delDays()[0])}</span></li>
          </ul>
          <div class="bigprice">${fmt(sub())}</div>
          <div class="or4">or 4 interest-free payments of ${fmt(sub() / 4)}</div>
          <div class="gst">Includes GST of ${gst(sub())}.</div>
          <div class="credit-note"><b>Have a hearing test? Get $500 off a pair.</b>Upload it at checkout, or take our free online test there.</div>
          <button class="btn wide" data-a="addbag">Add to bag</button>
          <div class="decide"><b>Still deciding?</b>Save your choices for later, or send them to family.
            <div class="saveshare"><button class="link" data-a="toast" data-v="Saved. Your choices are kept for 30 days.">Save</button><button class="link" data-a="toast" data-v="Demo: this would open your phone's share sheet.">Share</button></div>
          </div>
        </section>
      </div>
    </div>`;
  };

  V.bag = () => {
    const n = sub();
    const rows = S.pay === 'full'
      ? `<h3>What's in your ${fmt(n)}</h3>
         <div class="row"><span>${aids()} × ${prodName()}, ${colour()[1]}</span><b>${fmt(n)}</b></div>
         ${S.fitting === 'lachlan' ? `<div class="row"><span>Video fitting with Lachlan</span><span class="inc">Included</span></div>` : `<div class="row"><span>Programmed to your hearing test</span><span class="inc">Included</span></div>`}
         ${style().rechargeable ? `<div class="row"><span>Charger and travel case</span><span class="inc">Included</span></div>` : ''}
         <div class="row"><span>Tracked delivery</span><span class="inc">Free</span></div>
         <div class="row total"><span>Total today</span><b>${fmt(n)}</b></div>
         <p class="fine">Includes GST of ${gst(n)}. 3-year manufacturer warranty.</p>`
      : `<h3>Your 4 payments</h3>
         ${p4Dates().map((d, i) => `<div class="row"><span>${i === 0 ? 'Today' : dayStr(d)}</span><b>${fmt(n / 4)}</b></div>`).join('')}
         <div class="row total"><span>Total</span><b>${fmt(n)}</b></div>
         <p class="fine">Same price as paying in full, with the fitting, ${style().rechargeable ? 'charger, ' : ''}delivery and GST included. No interest when you pay on time. Subject to approval at checkout.</p>`;
    return `
    <div class="bag">
      <div class="bag-hero">
        <h1>Your bag total is ${fmt(n)}.</h1>
        <p class="sub">Free delivery and a 45-day money-back trial on every order.</p>
        <div class="paytiles" role="radiogroup" aria-label="How you'd like to pay">
          ${opt('pay', 'full', S.pay === 'full', `<span class="k">Pay in full <span class="radio"></span></span><span class="v">${fmt(n)}</span><span class="w">today</span>`, 'paytile')}
          ${opt('pay', 'p4', S.pay === 'p4', `<span class="k">Pay in 4 <span class="radio"></span></span><span class="v">${fmt(n / 4)}</span><span class="w">every 2 weeks, interest free</span>`, 'paytile')}
        </div>
        <div class="incl" key="${S.pay}">${rows}</div>
        <div class="bag-cta"><button class="btn" data-a="go" data-v="signin">Check out</button></div>
      </div>
      <div class="bag-item">
        <img src="${img()}" alt="">
        <div>
          <h2>Starkey ${prodName()} in ${colour()[1]}</h2>
          <div class="meta">
            <span>${S.ears === 'both' ? 'Both ears, 2 hearing aids' : earsText() + ', 1 hearing aid'}</span>
            <span>${S.fitting === 'lachlan' ? 'Fitted by Lachlan over video, included' : 'Set up yourself, programmed to your hearing test'}</span>
            <span>Arrives from ${dayStr(delDays()[0])}, free</span>
          </div>
          <div class="acts"><button class="link" data-a="go" data-v="product">Edit</button><button class="link" data-a="toast" data-v="Demo: this would empty your bag.">Remove</button></div>
        </div>
        <div class="pr"><b>${fmt(n)}</b><span>or ${fmt(n / 4)} × 4</span></div>
      </div>
      <div class="bag-credit"><b>Get $500 off a pair with a hearing test.</b>Upload your audiogram or take our free online test during checkout. It takes about 3 minutes.</div>
    </div>`;
  };

  V.signin = () => step(`
    <h1>Sign in for a faster checkout.</h1>
    <p class="lede">Enter your mobile and we'll text you a code. No password to remember. New to TellyHear? This sets up your account too.</p>
    ${field('Mobile number', 'mobile', 'inputmode="tel" autocomplete="tel"')}
    <div class="actions"><button class="btn" data-a="next">Text me a code</button></div>
    <div class="why">
      <div>${I.shield}<span><b>One account for everything.</b> Your order, hearing test and fitting stay together, and private.</span></div>
      <div>${I.phone}<span><b>Why your mobile?</b> We text your tracking link and fitting reminders from <span class="nw">0477 965 027</span>.</span></div>
    </div>`);

  V.code = () => step(`
    <h1>Enter the code we texted you.</h1>
    <p class="lede">We sent a 6-digit code to <b>${S.mobile}</b>. <button class="link" data-a="go" data-v="signin">Change number</button></p>
    ${codeBoxes()}
    <div class="code-meta"><span>Didn't get it? You can send a new code in 0:30.</span></div>
    <div class="actions"><button class="btn" data-a="next">Continue</button></div>
    <p class="demo-hint">${I.info.replace('<svg', '<svg width="16" height="16"')} Demo: type any 6 digits, or <button class="link" data-a="fillcode">fill it for me</button>.</p>`);

  V.details = () => step(`
    <h1>Welcome to TellyHear.</h1>
    <p class="lede">Your mobile is checked. Now your name and email, for your receipt and your hearing results. Been here before? You skip this screen.</p>
    <div class="grid2">${field('First name', 'first', 'autocomplete="given-name"')}${field('Last name', 'last', 'autocomplete="family-name"')}</div>
    ${field('Email', 'email', 'type="email" autocomplete="email"')}
    <div class="actions"><button class="btn" data-a="next">Email me a code</button></div>
    <div class="why"><div>${I.shield}<span><b>Why check your email too?</b> We look after your health information, so we make sure this email is yours. It keeps your hearing results and orders private.</span></div></div>`);

  V.emailcode = () => step(`
    <h1>Check your email.</h1>
    <p class="lede">We sent a 6-digit code to <b>${S.email}</b>. It's a one-time check. Next time your mobile is all you need.</p>
    ${codeBoxes()}
    <div class="code-meta"><span>Not there? Check your junk folder, or send a new code in 0:30.</span></div>
    <div class="actions"><button class="btn" data-a="next">Continue</button></div>
    <p class="demo-hint">${I.info.replace('<svg', '<svg width="16" height="16"')} Demo: type any 6 digits, or <button class="link" data-a="fillcode">fill it for me</button>.</p>`);

  const upRow = (key, title, desc, btnLabel, icon) => {
    const right = S.files[key] ? `<span class="got">${I.tick} Received</span>`
      : UP[key] ? `<span class="spinner" aria-label="Uploading"></span>`
      : `<button class="btn2" data-a="upload" data-v="${key}">${icon} ${btnLabel}</button>`;
    return `<div class="uprow"><div><div class="t">${title}</div><div class="d">${desc}</div></div>${right}</div>`;
  };

  V.test = () => {
    const allIn = S.files.a && S.files.l && S.files.r;
    const panel = S.test === 'later'
      ? `<div class="later">No problem. Lachlan needs your hearing test before he programs your hearing aids, so we'll text you a link after you order.</div>`
      : `<div class="uprows">
          ${S.test === 'audiogram' ? upRow('a', 'Your audiogram', 'A photo or PDF of your hearing test results', 'Upload', I.up) : upRow('a', 'Online hearing test', 'About 10 minutes, right here, with headphones', 'Start test', I.info)}
          ${upRow('l', 'Your left ear', 'A clear photo, so Lachlan can check the fit', 'Add photo', I.camera)}
          ${upRow('r', 'Your right ear', 'Same again for the right side', 'Add photo', I.camera)}
          <div class="uplink">Easier on your phone? <button class="link" data-a="toast" data-v="Demo: we'd text a link to ${S.mobile} and tick these off live.">Text me a link</button></div>
        </div>`;
    const status = S.checking ? `<div class="checking"><span class="spinner"></span> Checking your hearing test</div>`
      : S.credit ? `<div class="approved">${I.tickCircle}<div><b>All good, ${S.first}. $500 off is on your order.</b><span>Your new total is ${fmt(total())}. Lachlan looks over everything again before he programs your hearing aids.</span></div></div>` : '';
    const canGo = S.test === 'later' || S.credit;
    return step(`
      <span class="chipline">$500 off a pair</span>
      <h1>Your hearing test.</h1>
      <p class="lede">Lachlan programs your hearing aids from your hearing test. Send it now and we take <b>$500 off</b> your order.</p>
      <div role="radiogroup">
        ${opt('test', 'audiogram', S.test === 'audiogram', `<span class="opt-l"><span class="radio"></span><span><span class="t">I have a hearing test from the last 2 years</span><span class="d">Upload your audiogram, plus a photo of each ear.</span></span></span>`)}
        ${S.test === 'audiogram' ? panel : ''}
        ${opt('test', 'online', S.test === 'online', `<span class="opt-l"><span class="radio"></span><span><span class="t">Take our free online hearing test</span><span class="d">About 10 minutes on this device. Counts for the $500 too.</span></span></span>`)}
        ${S.test === 'online' ? panel : ''}
        ${opt('test', 'later', S.test === 'later', `<span class="opt-l"><span class="radio"></span><span><span class="t">I'll send it later</span><span class="d">We'll text you a link after you order.</span></span></span>`)}
        ${S.test === 'later' ? panel : ''}
      </div>
      ${allIn || S.test === 'later' ? status : ''}
      <div class="actions"><button class="btn" data-a="next" ${canGo ? '' : 'disabled'}>Continue</button></div>
      <div class="hsp">${I.shield}<span><b>Pensioner or veteran?</b> If you qualify for the Hearing Services Program, you might get an extra discount. <button class="link" data-a="toast" data-v="Demo: this opens the HSP check we already have.">Check if you qualify</button></span></div>`);
  };

  V.delivery = () => step(`
    <h1>When should they arrive?</h1>
    <p class="lede">Delivery is free and tracked, Australia-wide. Lachlan programs your hearing aids once your 48-hour change-of-mind window ends, then we send them.</p>
    <div class="days" role="radiogroup">${delDays().map((d, i) => opt('del', i, S.del === i, `<span class="wd">${WD[d.getDay()]}</span><span class="dd">${d.getDate()} ${MO[d.getMonth()]}</span><span class="fr">Free</span>`, 'day')).join('')}</div>
    <div class="keep"><h3>Good to know</h3><ul>
      <li>We text you the tracking link as soon as they're on the way.</li>
      <li>Pick a day someone's home. The parcel may need a signature.</li>
    </ul></div>
    <div class="actions"><button class="btn" data-a="next">Continue</button></div>`);

  V.fitting = () => {
    const taken = [[1, 6], [0, 7], [3, 5], [2, 8], [1, 4], [0, 6]][S.fitDay % 6];
    return step(`
    <h1>Pick a time with Lachlan.</h1>
    <p class="lede">Your 45-minute video fitting, a few days after they arrive. We book it the moment you place your order.</p>
    <div class="lach"><img src="img/lachlan-160.webp" alt=""><div><b>Lachlan Smith, your audiologist</b><span>He'll help you put them in, then fine-tune the sound with you on the call. Join from your phone, tablet or computer.</span></div></div>
    <p class="subh">Choose a day</p>
    <div class="days six" role="radiogroup">${fitDays().map((d, i) => opt('fitDay', i, S.fitDay === i, `<span class="wd">${WD[d.getDay()]}</span><span class="dd">${d.getDate()} ${MO[d.getMonth()]}</span>`, 'day')).join('')}</div>
    <p class="subh">Choose a time <span>Melbourne time</span></p>
    <div class="times" role="radiogroup">${TIMES.map((t, i) => taken.includes(i)
      ? `<button type="button" class="opt time" disabled aria-label="${t}, taken">${t}</button>`
      : opt('fitTime', t, S.fitTime === t, t, 'time')).join('')}</div>
    <div class="booknote">${I.cal.replace('<svg', '<svg width="20" height="20" style="flex:none;color:var(--blue)"')}<span>Something comes up? You can move it later.</span></div>
    <div class="actions"><button class="btn" data-a="next">Continue</button></div>`);
  };

  V.address = () => step(`
    <h1>Where should we send your order?</h1>
    <p class="lede">Your hearing aids come tracked, to your door.</p>
    ${field('Street address', 'street', 'autocomplete="address-line1"')}
    ${field('Apartment, unit or level (optional)', 'unit', 'autocomplete="address-line2"')}
    <div class="grid3">
      ${field('Suburb', 'suburb', 'autocomplete="address-level2"')}
      <div class="field"><label for="f-st">State</label><select id="f-st" data-f="st">${['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'].map((s) => `<option${S.st === s ? ' selected' : ''}>${s}</option>`).join('')}</select></div>
      ${field('Postcode', 'pc', 'inputmode="numeric" autocomplete="postal-code"')}
    </div>
    <div class="contact">
      <h2>Your contact details</h2>
      <p>We text your tracking link and fitting reminders to your mobile, and email your receipt.</p>
      <div class="field"><label>Mobile</label><input value="${S.mobile}" readonly><span class="ok">${I.tick} Checked</span></div>
      <div class="field"><label>Email</label><input value="${S.email}" readonly><span class="ok">${I.tick} Checked</span></div>
    </div>
    <div class="actions"><button class="btn" data-a="next">Continue to payment</button></div>`);

  V.pay = () => step(`
    <h1>How do you want to pay?</h1>
    <p class="lede">Card, Apple Pay, Google Pay or pay over time. Choose what suits you.</p>
    ${S.pay === 'p4'
      ? `<div class="paynote"><span>You chose <b>Pay in 4</b>: ${fmt(total() / 4)} today, then 3 more every 2 weeks.</span><button class="link" data-a="set" data-k="pay" data-v="full" style="white-space:nowrap">Pay in full instead</button></div>`
      : `<div class="paynote"><span>You're paying <b>${fmt(total())}</b> in full today.</span><button class="link" data-a="set" data-k="pay" data-v="p4" style="white-space:nowrap">Pay in 4 instead</button></div>`}
    <div id="payment-element"></div>
    <div class="billing">
      <h3>Billing address</h3>
      <label class="check"><input type="checkbox" checked> Use my delivery address</label>
      <p class="addr">${S.first} ${S.last}<br>${S.unit ? S.unit + ', ' : ''}${S.street}<br>${S.suburb} ${S.st} ${S.pc}</p>
    </div>
    <div class="actions"><button class="btn" data-a="next">Review your order</button></div>
    <div class="demo-flag">${I.info}<span>Demo: this is Stripe's real payment box in test mode, so nothing can be charged. The real one uses our own Stripe account.</span></div>`);

  V.review = () => {
    const testLine = S.test === 'later' ? '<b>Sending it later</b><br>We\'ll text you a link after you order'
      : `<b>${S.test === 'audiogram' ? 'Audiogram' : 'Online hearing test'} and ear photos received</b><br>$500 off is applied`;
    return step(`
    <h1>Review your order.</h1>
    <p class="lede">Nothing is charged until you place it.</p>
    <div class="rv"><h3>Hearing aids</h3><div class="c rv-prod"><img src="${img()}" alt=""><div><b>Starkey ${prodName()}</b><br>${colour()[1]} · ${earsText()}</div></div><button class="link" data-a="go" data-v="product">Edit</button></div>
    <div class="rv"><h3>Hearing test</h3><div class="c">${testLine}</div><button class="link" data-a="go" data-v="test">Edit</button></div>
    <div class="rv"><h3>Delivery</h3><div class="c"><b>Arrives ${dayStr(delDate())}</b>, free and tracked<br>${S.first} ${S.last}, ${S.unit ? S.unit + ', ' : ''}${S.street}, ${S.suburb} ${S.st} ${S.pc}</div><button class="link" data-a="go" data-v="delivery">Edit</button></div>
    ${S.fitting === 'lachlan'
      ? `<div class="rv"><h3>Fitting with Lachlan</h3><div class="c"><b>${dayStr(fitDate())}, ${S.fitTime}</b><br>45-minute video call. The join link comes by text and email.</div><button class="link" data-a="go" data-v="fitting">Edit</button></div>`
      : `<div class="rv"><h3>Setting up</h3><div class="c"><b>Programmed and posted ready to wear</b><br>Book Lachlan any time from your account</div><button class="link" data-a="go" data-v="product">Edit</button></div>`}
    <div class="rv"><h3>Contact</h3><div class="c">${S.mobile}<br>${S.email}</div><button class="link" data-a="go" data-v="address">Edit</button></div>
    <div class="rv"><h3>Payment</h3><div class="c"><b>Visa ending in 4242</b><br>${S.pay === 'p4' ? `Pay in 4: ${fmt(total() / 4)} today, then every 2 weeks` : 'Paying in full'}</div><button class="link" data-a="go" data-v="pay">Edit</button></div>
    <div class="rv-totals">
      <div class="row"><span>Hearing aids${aids() > 1 ? ` (2 × ${fmt(unit())})` : ''}</span><b>${fmt(sub())}</b></div>
      ${S.credit ? `<div class="row creditrow"><span>Hearing test credit</span><b>−${fmt(credit())}</b></div>` : ''}
      ${S.fitting === 'lachlan' ? `<div class="row"><span>Fitting with Lachlan</span><span class="inc">Included</span></div>` : ''}
      <div class="row"><span>Delivery</span><span class="inc">Free</span></div>
      <div class="row total"><span>Total</span><b>${fmt(total())}</b></div>
      <p class="fine" style="font-size:13.5px;color:var(--ink-3);margin-top:4px">Includes GST of ${gst(total())}.</p>
    </div>
    <div class="place">
      <button class="btn" data-a="place">Place order</button>
      <div class="calm">${I.undo}<span><b>Change your mind within 48 hours?</b>Cancel for a full refund. No questions asked.</span></div>
    </div>
    <div class="calm-more">
      <div>${I.tick}<span>Picked the wrong colour or model? Swap it free within 48 hours.</span></div>
      <div>${I.tick}<span>Then a 45-day money-back trial once your hearing aids arrive.</span></div>
    </div>
    <p class="terms">By placing your order you agree to our terms and refund policy.</p>`);
  };

  V.done = () => `
    <div class="done">
      <div class="bigtick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <h1>Thank you, ${S.first}. Your order is in.</h1>
      <p class="lede">Order TH-48213. We've texted your receipt to ${S.mobile} and emailed it to ${S.email}.</p>
      <div class="oops">
        <div class="oops-top"><h2>Made a mistake? You have 48 hours.</h2><span class="clock" id="clock"></span></div>
        <p>Change the colour or model, or cancel for a full refund. Lachlan only programs your hearing aids after this window closes.</p>
        <div class="acts"><button class="btn2" data-a="toast" data-v="Demo: opens the colour and model picker for this order.">Change colour or model</button><button class="btn2" data-a="toast" data-v="Demo: cancels the order and refunds the card in full.">Cancel for a full refund</button></div>
      </div>
      <h2 class="next" style="margin-top:38px;font-size:20px;font-weight:800;color:var(--navy-900)">What happens next</h2>
      <ol class="next" style="margin-top:6px">
        <li><span class="n">1</span><div><div class="t">Lachlan programs your hearing aids</div><div class="d">From ${dayStr(programDate())}, using your ${S.test === 'online' ? 'online hearing test' : 'audiogram'}.</div></div></li>
        <li><span class="n">2</span><div><div class="t">They arrive ${dayStr(delDate())}</div><div class="d">Free tracked delivery. We text you the tracking link.</div></div></li>
        ${S.fitting === 'lachlan'
          ? `<li><span class="n">3</span><div><div class="t">Your video fitting, ${dayStr(fitDate())} at ${S.fitTime}</div><div class="d">The join link is in your texts and email. Join from your phone, tablet or computer.</div></div></li>`
          : `<li><span class="n">3</span><div><div class="t">Pop them in and you're set</div><div class="d">The guide in the box walks you through it. Want Lachlan's help? Book a video call any time.</div></div></li>`}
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

  /* ---------- Stripe (real Payment Element, Stripe's public docs test key, deferred mode) ---------- */
  let stripeP = null;
  const APPEAR = {
    theme: 'stripe', labels: 'above',
    variables: { colorPrimary: '#4376B3', colorText: '#0E253A', colorTextSecondary: '#44546A', colorBackground: '#ffffff', colorDanger: '#C2413A', fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', fontSizeBase: '16px', borderRadius: '12px', spacingUnit: '5px' },
    rules: {
      '.Label': { fontWeight: '600', color: '#20415C', marginBottom: '8px' },
      '.Input': { border: '1.5px solid #D2D7DE', boxShadow: 'none', padding: '14px' },
      '.Input:focus': { borderColor: '#4376B3', boxShadow: '0 0 0 4px #EAF1F9' },
      '.AccordionItem': { border: '1.5px solid #D2D7DE', boxShadow: 'none', padding: '18px 20px' },
      '.AccordionItem--selected': { borderColor: '#4376B3', boxShadow: '0 0 0 1px #4376B3' },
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
    if (el) el.innerHTML = `<div class="stripe-fallback"><b style="color:var(--navy-900)">Stripe payment box goes here.</b><br>Card, Apple Pay, Google Pay and pay over time, styled like the site.</div>`;
  }
  async function mountStripe() {
    const el = document.getElementById('payment-element'); if (!el) return;
    try {
      const stripe = await loadStripe();
      if (!document.body.contains(el)) return;
      const make = (types) => {
        const elements = stripe.elements({ mode: 'payment', amount: Math.round(total() * 100), currency: 'aud', paymentMethodTypes: types, appearance: APPEAR, fonts: [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap' }] });
        const pe = elements.create('payment', { layout: { type: 'accordion', defaultCollapsed: false, radios: true, spacedAccordionItems: true }, fields: { billingDetails: { address: 'never' } }, wallets: { link: 'never' } });
        pe.mount(el);
        return pe;
      };
      let pe = make(['card']);
      pe.on('loaderror', () => { try { pe.destroy(); } catch (e) {} stripeFallback(); });
    } catch (e) { stripeFallback(); }
  }

  /* ---------- render ---------- */
  function render(animate = true) {
    const { r, flag } = parse();
    ensure(r, flag); save();
    clearInterval(clockTimer);
    const back = animate && current && idx(r) < idx(current);
    const y = window.scrollY;
    const same = r === current;
    current = r;
    document.title = `${TITLES[r]} | TellyHear demo`;
    app.innerHTML = (r === 'product' ? siteHeader() : ckHeader(r))
      + `<main class="${animate && !same ? 'view' + (back ? ' back' : '') : ''}">${V[r]()}</main>`
      + (DEV ? devPanel(r) : '');
    if (animate && !same) window.scrollTo(0, 0); else window.scrollTo(0, y);
    if (AFTER[r]) AFTER[r]();
  }
  const refresh = () => render(false);

  function devPanel(r) {
    return `<div class="devpanel">Screen <select id="devjump">${ROUTES.map((x) => `<option value="${x}"${x === r ? ' selected' : ''}>${TITLES[x]}</option>`).join('')}</select><button class="link" data-a="restart">Start over</button></div>`;
  }

  let toastT = 0;
  function toast(msg) {
    document.querySelector('.toast')?.remove();
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
    clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 2800);
  }

  /* ---------- actions ---------- */
  const NUM = ['level', 'del', 'fitDay'];
  const A = {
    set(v, el) {
      const k = el.dataset.k;
      const val = NUM.includes(k) ? Number(v) : v;
      if (S[k] === val) return;
      S[k] = val;
      if (k === 'test') { S.files = { a: false, l: false, r: false }; S.credit = false; S.checking = false; }
      save(); refresh();
    },
    go(v) { go(v); },
    next() { go(nextRoute(current)); },
    close() { go('product'); },
    addbag() { S.inBag = true; save(); go('bag'); },
    toast(v) { toast(v); },
    tot(v, el) {
      const d = document.getElementById('drop'); if (!d) return;
      const open = !d.classList.contains('open');
      d.classList.toggle('open', open); el.setAttribute('aria-expanded', String(open));
    },
    fillcode() {
      const boxes = [...document.querySelectorAll('.code input')];
      '482913'.split('').forEach((c, i) => { boxes[i].value = c; });
      setTimeout(() => A.next(), 450);
    },
    upload(v) {
      UP[v] = true; refresh();
      setTimeout(() => {
        UP[v] = false; S.files[v] = true; save();
        const all = S.files.a && S.files.l && S.files.r;
        if (all) S.checking = true;
        if (current === 'test') refresh();
        if (all) setTimeout(() => { S.checking = false; S.credit = true; save(); if (current === 'test') refresh(); }, 1500);
      }, 800);
    },
    place() { S.orderedAt = Date.now(); save(); go('done'); },
    restart() { S = clone(DEFAULT); save(); if (location.hash === '#product' || !location.hash) render(); else go('product'); },
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]');
    if (!el || el.disabled) return;
    e.preventDefault();
    A[el.dataset.a] && A[el.dataset.a](el.dataset.v, el, e);
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    const group = t.closest('.code');
    if (group) {
      const boxes = [...group.querySelectorAll('input')];
      const digits = t.value.replace(/\D/g, '');
      if (digits.length > 1) { digits.slice(0, 6).split('').forEach((c, i) => { boxes[i].value = c; }); }
      else { t.value = digits; const i = boxes.indexOf(t); if (digits && i < 5) boxes[i + 1].focus(); }
      if (boxes.every((b) => b.value)) setTimeout(() => { if (current === 'code' || current === 'emailcode') A.next(); }, 350);
      return;
    }
    if (t.dataset.f) { S[t.dataset.f] = clean(t.value); save(); }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'devjump') go(e.target.value);
    else if (e.target.dataset.f) { S[e.target.dataset.f] = clean(e.target.value); save(); }
  });
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (e.key === 'Backspace' && t.closest('.code') && !t.value) {
      const boxes = [...t.closest('.code').querySelectorAll('input')];
      const i = boxes.indexOf(t); if (i > 0) boxes[i - 1].focus();
    }
    if (e.key === 'Escape') { const d = document.getElementById('drop'); if (d) d.classList.remove('open'); }
  });

  window.addEventListener('hashchange', () => render(true));
  render(true);
})();
