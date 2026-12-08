(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const kes = n => "KES " + Math.round(n).toLocaleString("en-KE");
  const FREE_SHIP = 3000;
  const SUB_OFF = 0.15;

  $("#year").textContent = new Date().getFullYear();

  /* ---------- nav ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 10);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  $("#burger").addEventListener("click", () => $(".nav__links").classList.toggle("is-open"));
  $$(".nav__links a").forEach(a => a.addEventListener("click", () => $(".nav__links").classList.remove("is-open")));

  // highlight current section in nav
  const navLinks = $$(".nav__links a");
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["shop", "subscribe", "brew", "roastery"].forEach(id => spy.observe(document.getElementById(id)));

  // loop the announcement bar on small screens
  if (innerWidth < 860) {
    const t = $(".announce__track");
    t.innerHTML += t.innerHTML;
  }

  /* ---------- next-roast countdown (roast every Mon & Thu, 6am) ---------- */
  const nextRoast = () => {
    const now = new Date();
    for (let d = 0; d < 8; d++) {
      const c = new Date(now); c.setDate(now.getDate() + d); c.setHours(6, 0, 0, 0);
      if ((c.getDay() === 1 || c.getDay() === 4) && c > now) return c;
    }
  };
  const target = nextRoast();
  const tick = () => {
    let s = Math.max(0, Math.floor((target - new Date()) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    const pad = n => String(n).padStart(2, "0");
    $$("#roastCountdown").forEach(el => el.textContent = (d ? d + "d " : "") + `${pad(h)}h ${pad(m)}m ${pad(s)}s`);
  };
  tick(); setInterval(tick, 1000);

  /* ---------- reveal on scroll ---------- */
  const rev = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); rev.unobserve(e.target); }
  }), { threshold: .15 });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 3) * 90 + "ms"; rev.observe(el); });

  /* ---------- brew guide ---------- */
  const recipes = {
    pour:     { coffee: "18 g", water: "300 ml", temp: "94°C", time: "3:00", head: "3 minutes.", tip: "Bloom with 50 ml for 30 seconds, then pour slowly in circles." },
    espresso: { coffee: "18 g", water: "36 ml",  temp: "93°C", time: "0:28", head: "28 seconds.", tip: "Fine grind, 1:2 ratio. Aim for a steady honey-like stream." },
    press:    { coffee: "30 g", water: "500 ml", temp: "95°C", time: "4:00", head: "4 minutes.", tip: "Coarse grind. Stir at 1 minute, plunge slowly at 4." },
    cold:     { coffee: "80 g", water: "1 L",    temp: "Cold", time: "16h",  head: "one night.", tip: "Coarse grind, steep in the fridge overnight, strain and dilute 1:1." }
  };
  $$(".tab").forEach(tab => tab.addEventListener("click", () => {
    $$(".tab").forEach(t => t.classList.toggle("is-active", t === tab));
    const r = recipes[tab.dataset.brew];
    const fields = { "r-coffee": r.coffee, "r-water": r.water, "r-temp": r.temp, "r-time": r.time };
    Object.keys(fields).forEach(id => {
      const el = document.getElementById(id);
      el.classList.add("swap");
      setTimeout(() => { el.textContent = fields[id]; el.classList.remove("swap"); }, 200);
    });
    $("#brewTime").textContent = r.head;
    $("#brewTip").textContent = r.tip;
  }));

  /* ---------- product configurator ---------- */
  const state = { grind: "Whole bean", size: "340 g", base: 1550, plan: "sub", freq: "2 weeks", qty: 1 };
  const unitPrice = () => state.plan === "sub" ? state.base * (1 - SUB_OFF) : state.base;

  const render = () => {
    const u = unitPrice();
    $("#subWas").textContent = kes(state.base);
    $("#subPrice").textContent = kes(state.base * (1 - SUB_OFF));
    $("#oncePrice").textContent = kes(state.base);
    $("#ctaPrice").textContent = kes(u * state.qty);
    $("#stickyPrice").textContent = kes(u);
    $("#stickyMeta").textContent = `${state.size} · ${state.plan === "sub" ? "Subscribe" : "One-time"}`;
    $("#qty").textContent = state.qty;
  };

  $$(".seg").forEach(seg => seg.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("button", seg).forEach(x => x.classList.toggle("is-active", x === b));
    state[seg.dataset.opt] = b.dataset.val;
    if (b.dataset.price) state.base = +b.dataset.price;
    render();
  }));
  $$('input[name="plan"]').forEach(r => r.addEventListener("change", () => {
    state.plan = r.value;
    $$(".plan").forEach(p => p.classList.toggle("is-active", $("input", p).checked));
    render();
  }));
  $("#freq").addEventListener("change", e => state.freq = e.target.value);
  $("#qtyMinus").addEventListener("click", () => { state.qty = Math.max(1, state.qty - 1); render(); });
  $("#qtyPlus").addEventListener("click", () => { state.qty = Math.min(10, state.qty + 1); render(); });
  $("[data-pick-sub]").addEventListener("click", () => {
    const r = $('input[name="plan"][value="sub"]'); r.checked = true; r.dispatchEvent(new Event("change"));
  });

  // gallery
  $$(".thumb").forEach(t => t.addEventListener("click", () => {
    $$(".thumb").forEach(x => x.classList.toggle("is-active", x === t));
    const img = $("#galleryImg"), bag = $("#galleryBag");
    if (t.dataset.view === "img") { img.src = t.dataset.src; img.hidden = false; bag.style.display = "none"; }
    else { img.hidden = true; bag.style.display = ""; }
  }));

  // fake-but-steady stock number for this week's roast
  const stock = 14 + (Math.floor(Date.now() / 36e5) % 17);
  $("#stockLeft").textContent = stock;

  /* ---------- cart ---------- */
  let cart = JSON.parse(localStorage.getItem("mlima-cart") || "[]");
  const save = () => localStorage.setItem("mlima-cart", JSON.stringify(cart));
  const drawer = $("#drawer"), overlay = $("#overlay");
  const openCart = () => { drawer.classList.add("is-open"); overlay.classList.add("is-open"); };
  const closeCart = () => { drawer.classList.remove("is-open"); overlay.classList.remove("is-open"); };
  $("#openCart").addEventListener("click", openCart);
  $("#closeCart").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);
  addEventListener("keydown", e => { if (e.key === "Escape") { closeCart(); closeQuiz(); closeCheckout(); } });

  const addItem = item => {
    const key = [item.name, item.size, item.grind, item.plan].join("|");
    const found = cart.find(i => i.key === key);
    if (found) found.qty += item.qty; else cart.push({ ...item, key });
    save(); renderCart();
    const btn = $("#openCart"); btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
  };

  const renderCart = () => {
    const count = cart.reduce((a, i) => a + i.qty, 0);
    const total = cart.reduce((a, i) => a + i.price * i.qty, 0);
    $("#cartCount").textContent = count;
    $("#cartTotal").textContent = kes(total);
    const left = FREE_SHIP - total;
    const hasSub = cart.some(i => i.plan === "sub");
    $("#shipMsg").innerHTML = hasSub || left <= 0
      ? "🎉 <b>You've unlocked free delivery.</b>"
      : `You're <b>${kes(left)}</b> away from free delivery.`;
    $("#shipFill").style.width = (hasSub ? 100 : Math.min(100, total / FREE_SHIP * 100)) + "%";
    $("#upsell").style.display = cart.length && !cart.some(i => i.name === "Ridge Dark Roast") ? "" : "none";
    $("#checkout").disabled = !cart.length;
    $("#checkout").style.opacity = cart.length ? 1 : .5;

    const list = $("#cartItems");
    if (!cart.length) {
      list.innerHTML = `<div class="empty"><svg viewBox="0 0 220 320"><use href="#bag"/></svg><p>Your cart is empty.<br/>Fresh beans are one click away.</p></div>`;
      return;
    }
    list.innerHTML = cart.map((i, idx) => `
      <div class="item">
        <svg viewBox="0 0 220 320" style="--bag:${i.color}"><use href="#bag"/></svg>
        <div class="item__info">
          <b>${i.name}</b>
          <small>${i.size} · ${i.grind}</small>
          <small>${i.plan === "sub" ? "Every " + i.freq + " · 15% off" : "One-time purchase"}</small>
          <div class="qty"><button data-dec="${idx}" aria-label="Less"><svg><use href="#i-minus"/></svg></button><span>${i.qty}</span><button data-inc="${idx}" aria-label="More"><svg><use href="#i-plus"/></svg></button></div>
        </div>
        <span class="item__price">${kes(i.price * i.qty)}</span>
      </div>`).join("");
  };

  $("#cartItems").addEventListener("click", e => {
    const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
    if (inc) cart[+inc.dataset.inc].qty++;
    if (dec) { const i = +dec.dataset.dec; cart[i].qty--; if (cart[i].qty < 1) cart.splice(i, 1); }
    if (inc || dec) { save(); renderCart(); }
  });

  const addCurrent = () => {
    addItem({ name: "Sunrise Blend", size: state.size, grind: state.grind, plan: state.plan, freq: state.freq, qty: state.qty, price: unitPrice(), color: "#d9623b" });
    toast(`Added ${state.qty} × Sunrise Blend to your cart`);
    setTimeout(openCart, 350);
  };
  $("#addToCart").addEventListener("click", addCurrent);
  $("#stickyAdd").addEventListener("click", addCurrent);
  $("#addUpsell").addEventListener("click", () => {
    addItem({ name: "Ridge Dark Roast", size: "250 g", grind: "Whole bean", plan: "once", freq: "", qty: 1, price: 1200, color: "#2f4f3e" });
  });
  $("#checkout").addEventListener("click", () => openCheckout());

  /* ---------- checkout (demo: no real payment is taken) ---------- */
  const co = $("#checkoutModal");
  const fDel = $("#coDelivery"), fPay = $("#coPayment");
  const NEAR = ["Kiambu", "Machakos", "Kajiado"];
  const PHONE_RE = /^(?:\+?254|0)?[17]\d{8}$/;
  const cleanPhone = v => v.replace(/[\s-]/g, "");
  let snapshot = [], pin = null, finished = false;

  const subtotalOf = items => items.reduce((a, i) => a + i.price * i.qty, 0);
  const deliveryFee = (items, county, speed) => {
    if (speed === "express") return 450;
    if (items.some(i => i.plan === "sub") || subtotalOf(items) >= FREE_SHIP) return 0;
    if (county === "Nairobi" || !county) return 250;
    return NEAR.includes(county) ? 300 : 400;
  };
  const current = () => {
    const d = Object.fromEntries(new FormData(fDel));
    return { ...d, fee: deliveryFee(snapshot, d.county, d.speed) };
  };
  const totalNow = () => Math.round(subtotalOf(snapshot) + current().fee);

  function setStep(n) {
    $$("#stepsBar li").forEach((li, i) => {
      li.classList.toggle("is-on", i === n);
      li.classList.toggle("is-past", i < n);
    });
  }
  function show(id) {
    ["coDelivery", "coPayment", "coWait", "coDone"].forEach(s => document.getElementById(s).hidden = s !== id);
    $(".checkout__box").scrollIntoView({ block: "start" });
    co.scrollTop = 0;
  }

  function renderSummary() {
    const d = current();
    $("#coItems").innerHTML = snapshot.map(i => `
      <div class="co-item">
        ${i.name === "Sunrise Blend" ? `<img src="images/mlima-bag.jpg" alt="" />` : `<svg viewBox="0 0 220 320" style="--bag:${i.color};width:46px;height:60px;flex:none"><use href="#bag"/></svg>`}
        <div><b>${i.qty} × ${i.name}</b><small>${i.size} · ${i.grind}</small><small>${i.plan === "sub" ? "Every " + i.freq + " · 15% off" : "One-time"}</small></div>
        <strong>${kes(i.price * i.qty)}</strong>
      </div>`).join("");
    $("#coSub").textContent = kes(subtotalOf(snapshot));
    $("#coShip").innerHTML = d.fee ? kes(d.fee) : `<span class="co-free">Free</span>`;
    $("#coTotal").textContent = kes(totalNow());

    // delivery options depend on county
    const std = deliveryFee(snapshot, d.county, "standard");
    $("#stdFee").innerHTML = std ? kes(std) : `<span class="co-free">Free</span>`;
    $("#stdEta").textContent = !d.county || d.county === "Nairobi" ? "Within 24 hours" : "24–48 hours";
    const nbo = !d.county || d.county === "Nairobi";
    $("#expressOpt").classList.toggle("is-disabled", !nbo);
    if (!nbo && d.speed === "express") { $('input[name="speed"][value="standard"]').checked = true; syncRadios(); renderSummary(); }
    updatePayBtn();
  }

  function syncRadios() {
    $$(".ship-opt").forEach(o => o.classList.toggle("is-active", $("input", o).checked));
    $$(".pay-opt").forEach(o => o.classList.toggle("is-active", $("input", o).checked));
    const mpesa = $('input[name="pay"]:checked').value === "mpesa";
    $("#mpesaField").hidden = !mpesa;
    updatePayBtn();
  }
  function updatePayBtn() {
    const mpesa = $('input[name="pay"]:checked').value === "mpesa";
    $("#payBtn").textContent = mpesa ? `Pay ${kes(totalNow())} with M-Pesa` : `Place order · ${kes(totalNow())}`;
  }

  function openCheckout() {
    if (!cart.length) return;
    snapshot = cart.map(i => ({ ...i }));
    finished = false;
    closeCart();
    // prefill a returning customer's address
    const saved = JSON.parse(localStorage.getItem("mlima-address") || "null");
    if (saved) Object.entries(saved).forEach(([k, v]) => { const el = fDel.elements[k]; if (el && !el.value && k !== "speed") el.value = v; });
    $$(".field", co).forEach(f => f.classList.remove("is-bad"));
    setStep(0); show("coDelivery"); syncRadios(); renderSummary();
    $("#coSummary").hidden = false;
    co.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(() => fDel.elements.name.focus(), 50);
  }
  function closeCheckout() {
    if (co.hidden) return;
    co.hidden = true;
    document.body.style.overflow = "";
    if (finished) $("#confetti").innerHTML = "";
  }
  $$("[data-close-checkout]").forEach(b => b.addEventListener("click", closeCheckout));
  co.addEventListener("click", e => { if (e.target === co) closeCheckout(); });

  fDel.addEventListener("input", renderSummary);
  fDel.addEventListener("change", () => { syncRadios(); renderSummary(); });
  fPay.addEventListener("change", syncRadios);
  fDel.addEventListener("input", e => e.target.closest(".field")?.classList.remove("is-bad"));
  fPay.addEventListener("input", e => e.target.closest(".field")?.classList.remove("is-bad"));

  // "use my location": pin the rider's map
  $("#useLocation").addEventListener("click", () => {
    const btn = $("#useLocation"), msg = $("#locateMsg");
    if (!navigator.geolocation) { msg.textContent = "Location isn't available on this device. Please type your address."; return; }
    btn.classList.add("is-busy"); msg.textContent = "Finding you…";
    navigator.geolocation.getCurrentPosition(p => {
      const { latitude: la, longitude: lo } = p.coords;
      pin = { lat: la.toFixed(5), lng: lo.toFixed(5) };
      btn.classList.remove("is-busy"); btn.classList.add("is-set");
      msg.textContent = `Pinned at ${pin.lat}, ${pin.lng}. Add your building details below.`;
      $("#mapFrame").src = `https://www.openstreetmap.org/export/embed.html?bbox=${lo - .006},${la - .004},${lo + .006},${la + .004}&layer=mapnik&marker=${la},${lo}`;
      $("#mapBox").hidden = false;
    }, () => {
      btn.classList.remove("is-busy");
      msg.textContent = "We couldn't get your location. Please type your address below.";
    }, { enableHighAccuracy: true, timeout: 10000 });
  });

  function flag(form, name, msg) {
    const f = form.elements[name].closest(".field");
    f.classList.add("is-bad");
    if (msg) f.dataset.msg = msg; else delete f.dataset.msg;
    return f;
  }

  fDel.addEventListener("submit", e => {
    e.preventDefault();
    const d = current(); let bad = [];
    ["name", "phone", "county", "area", "address"].forEach(k => { if (!String(d[k] || "").trim()) bad.push(flag(fDel, k)); });
    if (d.phone && !PHONE_RE.test(cleanPhone(d.phone))) bad.push(flag(fDel, "phone", "enter a valid Kenyan number"));
    if (bad.length) { bad[0].querySelector("input,select").focus(); return; }
    localStorage.setItem("mlima-address", JSON.stringify(d));
    if (!fPay.elements.mpesa.value) fPay.elements.mpesa.value = d.phone;
    $("#deliverTo").innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9.5" r="2.5" fill="currentColor"/></svg>
      <div><b>${esc(d.name)} · ${esc(d.phone)}</b><small>${esc(d.address)}, ${esc(d.area)}, ${esc(d.county)}${d.notes ? " · " + esc(d.notes) : ""}</small>
      <small>${d.speed === "express" ? "Express, same day" : "Standard delivery"}${pin ? " · map pin attached" : ""}</small></div>`;
    setStep(1); show("coPayment"); syncRadios();
  });
  $("[data-back]").addEventListener("click", () => { setStep(0); show("coDelivery"); });

  fPay.addEventListener("submit", e => {
    e.preventDefault();
    const method = $('input[name="pay"]:checked').value;
    const num = cleanPhone(fPay.elements.mpesa.value);
    if (method === "mpesa" && !PHONE_RE.test(num)) { flag(fPay, "mpesa", "enter a valid M-Pesa number").querySelector("input").focus(); return; }

    const total = totalNow();
    show("coWait"); $("#coSummary").hidden = true;
    const loader = $(".loader"); loader.classList.remove("is-run"); void loader.offsetWidth; loader.classList.add("is-run");
    $(".phone-anim").hidden = method !== "mpesa";
    if (method === "mpesa") {
      $("#stkText").textContent = `Pay ${kes(total)} to MLIMA COFFEE?`;
      $("#waitTitle").textContent = "Check your phone";
      $("#waitMsg").textContent = `We've sent an M-Pesa prompt to ${num}. Enter your PIN to pay.`;
      setTimeout(() => { $("#waitTitle").textContent = "Confirming payment…"; $("#waitMsg").textContent = "Payment received. Confirming with M-Pesa."; }, 2600);
    } else {
      $("#waitTitle").textContent = "Placing your order…";
      $("#waitMsg").textContent = "Booking your roast slot and a rider.";
    }
    setTimeout(() => complete(method, num, total), method === "mpesa" ? 4400 : 2400);
  });

  function complete(method, num, total) {
    const d = current();
    const orderNo = "MLM-" + Math.floor(10000 + Math.random() * 90000);
    const code = "S" + Array.from({ length: 9 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789"[Math.floor(Math.random() * 34)]).join("");
    const day = n => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("en-KE", { weekday: "short", day: "numeric", month: "short" }); };
    const express = d.speed === "express", nbo = d.county === "Nairobi";
    const eta = express ? "Today, by 7pm" : nbo ? day(1) + ", by 6pm" : day(2) + ", by 6pm";
    const first = d.name.trim().split(/\s+/)[0];

    $("#doneName").textContent = first;
    $("#doneMsg").textContent = method === "mpesa"
      ? `Payment received. We've sent a confirmation SMS to ${d.phone}.`
      : `Please have ${kes(total)} ready for the rider (M-Pesa or cash). We've sent a confirmation SMS to ${d.phone}.`;
    $("#receipt").innerHTML = [
      ["Order number", orderNo],
      method === "mpesa" ? ["M-Pesa receipt", code] : ["Payment", "Pay on delivery"],
      [method === "mpesa" ? "Amount paid" : "Amount due", kes(total)],
      ["Delivering to", `${esc(d.address)}, ${esc(d.area)}, ${esc(d.county)}`],
      ["Rider will call", esc(d.phone)],
      ["Expected delivery", eta]
    ].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("");
    $("#roastWhen").textContent = express ? "Within 2 hours" : "Today";
    $("#outWhen").textContent = express ? "Today, 3pm" : nbo ? day(1) + ", morning" : day(1);
    $("#doorWhen").textContent = eta;

    const orders = JSON.parse(localStorage.getItem("mlima-orders") || "[]");
    orders.push({ orderNo, code: method === "mpesa" ? code : null, method, total, items: snapshot, delivery: d, pin, date: new Date().toISOString() });
    localStorage.setItem("mlima-orders", JSON.stringify(orders));

    cart = []; save(); renderCart();
    finished = true;
    setStep(2); show("coDone");
    $("#coSummary").hidden = false;
    confetti();
  }

  function confetti() {
    const box = $("#confetti"); box.innerHTML = "";
    const colors = ["#e0633a", "#f0b83a", "#2f4f3e", "#4a2a17", "#fffaf1"];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement("i");
      c.style.left = Math.random() * 100 + "%";
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = 2 + Math.random() * 2.5 + "s";
      c.style.animationDelay = Math.random() * .6 + "s";
      c.style.transform = `rotate(${Math.random() * 360}deg)`;
      box.appendChild(c);
    }
    setTimeout(() => box.innerHTML = "", 5500);
  }

  function esc(s) { return String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  // sticky mobile bar: show after hero, hide while product section is on screen
  const sticky = $("#stickyBuy");
  let pastHero = false, onProduct = false;
  const upd = () => sticky.classList.toggle("is-visible", pastHero && !onProduct);
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; upd(); }).observe($(".hero"));
  new IntersectionObserver(([e]) => { onProduct = e.isIntersecting; upd(); }, { threshold: .2 }).observe($("#shop"));

  /* ---------- toast ---------- */
  let tt;
  function toast(msg) {
    const t = $("#toast");
    t.innerHTML = `<svg><use href="#i-check"/></svg>${msg}`;
    t.classList.add("is-on"); clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove("is-on"), 2600);
  }

  /* ---------- newsletter ---------- */
  $("#newsletter").addEventListener("submit", e => {
    e.preventDefault(); e.target.reset();
    toast("You're in. Your 15% code is on its way.");
  });

  /* ---------- taste quiz ---------- */
  const quiz = $("#quiz");
  const questions = [
    { q: "How do you take your coffee?", a: [["☕", "Black, no sugar", "black"], ["🥛", "With milk", "milk"], ["🧊", "Iced or cold brew", "cold"]] },
    { q: "Pick a flavour you love.", a: [["🍫", "Chocolate & nuts", "choc"], ["🍓", "Berries & citrus", "fruit"], ["🍯", "Caramel & toffee", "caramel"]] },
    { q: "How do you brew at home?", a: [["⚙️", "Espresso machine", "Espresso"], ["🫖", "Pour-over or drip", "Filter"], ["🍶", "French press", "French press"], ["🤷", "I'm not sure yet", "Whole bean"]] }
  ];
  let step = 0, answers = [];
  const openQuiz = () => { step = 0; answers = []; quiz.hidden = false; drawQuiz(); };
  function closeQuiz() { quiz.hidden = true; }
  const drawQuiz = () => {
    $("#quizBar").style.width = (step / questions.length) * 100 + "%";
    if (step < questions.length) {
      const { q, a } = questions[step];
      $("#quizBody").innerHTML = `<div class="quiz__step"><small>Question ${step + 1} of ${questions.length}</small><h3>${q}</h3>
        <div class="quiz__opts">${a.map(([e, t, v]) => `<button data-v="${v}"><span>${e}</span>${t}</button>`).join("")}</div></div>`;
      return;
    }
    const grind = answers[2];
    const fruity = answers[1] === "fruit";
    const name = fruity ? "Sunrise Blend, lighter side" : "Sunrise Blend";
    $("#quizBody").innerHTML = `<div class="quiz__result">
      <svg viewBox="0 0 220 320"><use href="#bag"/></svg>
      <small class="tag tag--mustard">Your match</small>
      <h3 style="font-size:2.2rem;margin-top:14px">${name}</h3>
      <p>${fruity ? "Bright orange-zest notes with a smooth cocoa base." : "Cocoa, caramel and a smooth finish."} ${grind === "Whole bean" ? "We'll send it as <b>whole beans</b> so it stays fresh longest" : `We'll grind it for <b>${grind.toLowerCase()}</b>`}${answers[0] === "milk" ? ", and it shines with milk" : ""}.</p>
      <button class="btn btn--orange btn--block" id="quizBuy">Get it for ${kes(1550 * (1 - SUB_OFF))} with subscribe &amp; save</button></div>`;
    $("#quizBar").style.width = "100%";
    $("#quizBuy").addEventListener("click", () => {
      const g = $(`.seg[data-opt="grind"] button[data-val="${grind}"]`); g && g.click();
      closeQuiz();
      document.getElementById("shop").scrollIntoView();
      toast("We've set up your perfect bag below");
    });
  };
  $("#quizBody").addEventListener("click", e => {
    const b = e.target.closest("[data-v]"); if (!b) return;
    answers.push(b.dataset.v); step++; drawQuiz();
  });
  $$("[data-open-quiz]").forEach(b => b.addEventListener("click", openQuiz));
  $$("[data-close-quiz]").forEach(b => b.addEventListener("click", closeQuiz));
  quiz.addEventListener("click", e => { if (e.target === quiz) closeQuiz(); });

  render(); renderCart();
})();
