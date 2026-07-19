/* =================================================================
   Donate For No Reason — Frontend
   ================================================================= */
(() => {
  "use strict";

  /* ---------- Random subtitles (100+) ---------- */
  const SUBTITLES = [
    "My coffee is expensive.",
    "This button has no purpose.",
    "If you reached this page, destiny brought you here.",
    "Support absolutely nothing.",
    "Financial irresponsibility starts here.",
    "You made it this far...",
    "Maybe donate?",
    "I'm testing humanity.",
    "Nothing to see here.",
    "You found the weird side of the internet.",
    "This page exists because why not?",
    "I'm definitely not buying pizza.",
    "The internet needed this.",
    "Congratulations.",
    "You've discovered peak capitalism.",
    "Imagine explaining this purchase.",
    "Every refresh is another bad decision.",
    "I'm not asking. I'm just here.",
    "Your therapist will love this.",
    "Regret is free. Donations are not.",
    "You have money. I do not. That's the whole idea.",
    "This isn't a scam. It's just weird.",
    "Absurdity accepts all major credit cards.",
    "Small transactions, big questions.",
    "The economy called. It's confused.",
    "You're one click from a story.",
    "Charity, but make it chaos.",
    "The vibes are premium.",
    "Reasoning is overrated anyway.",
    "You could buy a coffee. Or this.",
    "History remembers the impulsive.",
    "I appreciate your poor judgment.",
    "Empty gestures, full transactions.",
    "You looked. That's already something.",
    "This is legally a website.",
    "Refunds available in the afterlife.",
    "Donate. The suspense is killing me.",
    "I'm doing this ironically. Are you?",
    "Zero value. Maximum vibe.",
    "Your money will fund a nap.",
    "Fun fact: this works.",
    "Curiosity is a form of consent.",
    "Every donation whispers 'why?'",
    "You against your wallet. Round one.",
    "You already read this far. Sunk cost.",
    "Donations are just tips for existing.",
    "This is what disposable income is for.",
    "You are the algorithm now.",
    "Send $1 or send thoughts. Same energy.",
    "Certified questionable behavior.",
    "There's no cause. That IS the cause.",
    "The button is right there.",
    "Do it. Nobody will know. Except you.",
    "For the plot.",
    "Peak internet moment.",
    "You are witnessing minimalism.",
    "Rich people call this 'micro-investing'.",
    "This is my Kickstarter. I have no goal.",
    "Money for nothing. The song was right.",
    "I'll spend it on more nothing.",
    "You'll feel something. Probably.",
    "Statistically, someone always donates.",
    "Confusion is a valid reason.",
    "This is my only source of income today.",
    "The Wi-Fi bill is not going to pay itself.",
    "Every dollar is a monument to boredom.",
    "You've seen worse websites. Reward me.",
    "The button doesn't bite.",
    "Fine art is subjective. So is this.",
    "The receipt will haunt you fondly.",
    "You will remember this at 3AM.",
    "This is your Roman Empire now.",
    "Impulse control is boring.",
    "The stock market lost more today.",
    "One dollar. Zero regrets. Maybe.",
    "You're not lost. You're chosen.",
    "This site pays for itself. Kind of.",
    "There's no catch. That's the catch.",
    "You could screenshot it instead.",
    "I accept your generosity in advance.",
    "Please. I'm asking politely.",
    "The universe is watching. Judgingly.",
    "Financial advisors hate this one trick.",
    "Donate now, rationalize later.",
    "This is what apps used to feel like.",
    "You are the main character today.",
    "Somewhere, a startup lost funding for this.",
    "Buy a memory instead of a thing.",
    "You will love telling this story.",
    "The internet was invented for this.",
    "Not clickbait. Just click.",
    "Free entertainment isn't free.",
    "Even the button is embarrassed.",
    "This is peak lore.",
    "Small acts. Weird energy.",
    "The vibe check is $1.",
    "Do it before you think about it.",
    "You have made stranger purchases.",
    "This is between you and the void.",
    "Feed the site. It's hungry.",
    "You'll walk away lighter. And poorer.",
    "Investors would call this 'brand-building'.",
    "You're not buying. You're joining.",
    "The purest form of e-commerce.",
    "Look how far you've scrolled emotionally.",
    "The button believes in you.",
    "Money is fake. But so is everything.",
    "This is a museum. Pay to enter.",
    "You looked good hesitating.",
    "You cannot escape the funnel.",
  ];

  /* ---------- DOM helpers ---------- */
  const $  = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  /* ---------- Loading screen ---------- */
  window.addEventListener("load", () => {
    setTimeout(() => $("#loading-screen")?.classList.add("hidden"), 300);
  });

  /* ---------- Year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Theme ---------- */
  const THEME_KEY = "dfnr-theme";
  const applyTheme = (t) => {
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem(THEME_KEY, t);
  };
  applyTheme(
    localStorage.getItem(THEME_KEY) ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  );
  $("#theme-toggle")?.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  /* ---------- Subtitle rotator ---------- */
  const subtitle = $("#subtitle");
  if (subtitle) {
    let last = -1;
    const rotate = () => {
      subtitle.classList.add("fading");
      setTimeout(() => {
        let idx;
        do { idx = Math.floor(Math.random() * SUBTITLES.length); } while (idx === last);
        last = idx;
        subtitle.textContent = SUBTITLES[idx];
        subtitle.classList.remove("fading");
      }, 500);
    };
    setInterval(rotate, 3000);
  }

  /* ---------- Toast system ---------- */
  const toastEl = $("#toasts");
  const toastQueue = [];
  let toastActive = 0;
  const MAX_TOASTS = 4;

  function toast(msg, opts = {}) {
    toastQueue.push({ msg, ...opts });
    drainToasts();
  }
  function drainToasts() {
    while (toastActive < MAX_TOASTS && toastQueue.length) {
      const { msg, big = false, duration = 3500 } = toastQueue.shift();
      const el = document.createElement("div");
      el.className = "toast" + (big ? " big" : "");
      el.textContent = msg;
      el.setAttribute("role", "status");
      toastEl.appendChild(el);
      toastActive++;
      setTimeout(() => {
        el.classList.add("leaving");
        setTimeout(() => {
          el.remove();
          toastActive--;
          drainToasts();
        }, 400);
      }, duration);
    }
  }

  /* ---------- Audio ---------- */
  const audio = {
    song: $("#audio-song"),
    click: $("#audio-click"),
    achievement: $("#audio-achievement"),
    applause: $("#audio-applause"),
  };
  let interacted = false;
  const markInteracted = () => {
    interacted = true;
    window.removeEventListener("pointerdown", markInteracted);
    window.removeEventListener("keydown", markInteracted);
  };
  window.addEventListener("pointerdown", markInteracted, { once: true });
  window.addEventListener("keydown", markInteracted, { once: true });

  const play = (a) => {
    if (!a || !a.src) return;
    try { a.currentTime = 0; a.play().catch(() => {}); } catch {}
  };

  /* ---------- Stats fetch + animation ---------- */
  const statEls = {
    donors: $('[data-stat="donors"]'),
    almostDonors: $('[data-stat="almostDonors"]'),
    totalMoney: $('[data-stat="totalMoney"]'),
    averageDonation: $('[data-stat="averageDonation"]'),
    largestDonation: $('[data-stat="largestDonation"]'),
    latestDonation: $('[data-stat="latestDonation"]'),
  };
  const currentStats = {};

  function animateNumber(el, from, to, isMoney) {
    const start = performance.now();
    const dur = 900;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = from + (to - from) * eased;
      el.textContent = isMoney ? `$${v.toFixed(2)}` : Math.round(v).toString();
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  async function refreshStats() {
    try {
      const r = await fetch("/api/stats");
      if (!r.ok) return;
      const s = await r.json();
      const set = (key, isMoney = false) => {
        const el = statEls[key];
        if (!el) return;
        const from = currentStats[key] ?? 0;
        animateNumber(el, from, s[key] || 0, isMoney);
        currentStats[key] = s[key] || 0;
      };
      set("donors");
      set("almostDonors");
      set("totalMoney", true);
      set("averageDonation", true);
      set("largestDonation", true);
      if (statEls.latestDonation) {
        statEls.latestDonation.textContent = s.latestDonation
          ? `${s.latestDonation.name} — $${s.latestDonation.amount}`
          : "—";
      }
    } catch {}
  }
  if (statEls.donors) {
    refreshStats();
    setInterval(refreshStats, 15000);
  }

  /* ---------- Achievement ---------- */
  const ACHIEVEMENT_KEY = "dfnr-first-donation";
  const achievement = $("#achievement");
  function showAchievement() {
    if (!achievement || localStorage.getItem(ACHIEVEMENT_KEY)) return;
    localStorage.setItem(ACHIEVEMENT_KEY, "1");
    achievement.hidden = false;
    requestAnimationFrame(() => achievement.classList.add("show"));
    play(audio.achievement);
    setTimeout(() => {
      achievement.classList.remove("show");
      setTimeout(() => (achievement.hidden = true), 700);
    }, 4500);
  }

  /* ---------- Confetti ---------- */
  const canvas = $("#confetti-canvas");
  const ctx = canvas?.getContext("2d");
  function sizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  sizeCanvas();
  window.addEventListener("resize", sizeCanvas);

  function confettiBurst() {
    if (!ctx) return;
    const colors = ["#111", "#666", "#999", "#000", "#333", "#eab308", "#ef4444", "#3b82f6"];
    const particles = Array.from({ length: 180 }, () => ({
      x: canvas.width / 2,
      y: canvas.height / 2,
      vx: (Math.random() - 0.5) * 18,
      vy: (Math.random() - 1) * 18,
      g: 0.4 + Math.random() * 0.2,
      s: 4 + Math.random() * 6,
      c: colors[Math.floor(Math.random() * colors.length)],
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      life: 0,
    }));
    const start = performance.now();
    const step = (now) => {
      const t = now - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.vy += p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.5);
        ctx.restore();
      });
      if (t < 4000) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Checkout ---------- */
  async function checkout(amount) {
    // remember chosen amount to trigger post-return effects
    sessionStorage.setItem("dfnr-pending-amount", String(amount));
    try {
      const r = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const data = await r.json();
      if (!r.ok || !data.url) {
        toast(data.error || "Couldn't start checkout. Try again.");
        return;
      }
      window.location.assign(data.url);
    } catch {
      toast("Network hiccup. The universe is protecting your wallet.");
    }
  }

  /* ---------- Buttons ---------- */
  const dollarBtns = $$(".btn[data-amount]");
  dollarBtns.forEach((btn) => {
    btn.addEventListener("click", async () => {
      play(audio.click);
      const amount = Number(btn.dataset.amount);

      if (amount === 1) {
        btn.classList.add("shake");
        setTimeout(() => btn.classList.remove("shake"), 500);
        toast("Generosity detected.");
        setTimeout(() => checkout(1), 700);
        return;
      }
      if (amount === 5) {
        checkout(5);
        return;
      }
      if (amount === 100) {
        openModal();
        return;
      }
    });
  });

  /* ---------- Custom amount ---------- */
  $("#btn-custom")?.addEventListener("click", () => {
    play(audio.click);
    const raw = prompt("Enter donation amount (USD):", "10");
    if (raw === null) return;
    const amt = Number(raw);
    if (!Number.isFinite(amt) || amt <= 0) {
      toast("That's not a number. Suspicious.");
      return;
    }
    if (amt > 1000) {
      alert("You should probably call your financial advisor first.");
    }
    checkout(amt);
  });

  /* ---------- Modal ---------- */
  const modal = $("#modal");
  function openModal() {
    if (!modal) return;
    modal.hidden = false;
    $("#modal-yes")?.focus();
  }
  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
  }
  $("#modal-yes")?.addEventListener("click", () => {
    closeModal();
    checkout(100);
  });
  $("#modal-no")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  /* ---------- Runaway 100$ button ---------- */
  const hundred = $("#btn-hundred");
  if (hundred) {
    let dodgeTimeout;
    const RADIUS = 120;
    hundred.addEventListener("mousemove", (e) => {
      const rect = hundred.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < RADIUS) {
        const push = (RADIUS - dist) / RADIUS;
        const angle = Math.atan2(dy, dx);
        const tx = -Math.cos(angle) * push * 40;
        const ty = -Math.sin(angle) * push * 40;
        hundred.style.transform = `translate(${tx}px, ${ty}px) scale(1.02)`;
        clearTimeout(dodgeTimeout);
        dodgeTimeout = setTimeout(() => (hundred.style.transform = ""), 400);
      }
    });
    hundred.addEventListener("mouseleave", () => (hundred.style.transform = ""));
  }

  /* ---------- Broke button ---------- */
  $("#broke-btn")?.addEventListener("click", () => {
    play(audio.click);
    toast("Same.");
  });

  /* ---------- ESC key ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (modal && !modal.hidden) { closeModal(); return; }
      toast("No escaping generosity.");
    }
    if (e.key === "1") document.querySelector('.btn[data-amount="1"]')?.click();
    if (e.key === "5") document.querySelector('.btn[data-amount="5"]')?.click();
  });

  /* ---------- beforeunload ---------- */
  let hasDonated = !!sessionStorage.getItem("dfnr-donated");
  window.addEventListener("beforeunload", (e) => {
    if (hasDonated) return;
    e.preventDefault();
    e.returnValue = "Leaving already? You didn't donate for no reason.";
    return e.returnValue;
  });

  /* ---------- Timed toasts + song ---------- */
  const startMusic = () => {
    if (!audio.song || !audio.song.src) return;
    if (!interacted) {
      const once = () => { play(audio.song); window.removeEventListener("pointerdown", once); };
      window.addEventListener("pointerdown", once, { once: true });
    } else {
      play(audio.song);
    }
  };

  setTimeout(() => {
    toast("Still thinking? It's literally for no reason.");
    startMusic();
  }, 60_000);
  setTimeout(() => toast("Bro... it's still for no reason."), 3 * 60_000);
  setTimeout(() => toast("At this point we're basically friends."), 5 * 60_000);
  setTimeout(() => {
    const customBtn = $("#btn-custom");
    if (customBtn) {
      customBtn.innerHTML = '<span class="btn-amount">Fine... $0.01</span>';
      customBtn.dataset.finalized = "1";
      customBtn.onclick = (e) => {
        e.stopImmediatePropagation();
        checkout(0.01);
      };
      // wire fresh listener
      const clone = customBtn.cloneNode(true);
      customBtn.parentNode.replaceChild(clone, customBtn);
      clone.addEventListener("click", () => {
        play(audio.click);
        checkout(0.01);
      });
      toast("Fine. One cent. That's all I ask.");
    }
  }, 10 * 60_000);

  /* ---------- Post-return effects (after Stripe redirect) ---------- */
  // If the user just came back from checkout success/cancel, index still loads;
  // effects live in success.html for full-page trigger. Here we also fire when
  // user returns to index with ?donated=... amount, if we choose to redirect there.
  const params = new URLSearchParams(location.search);
  const donatedAmt = Number(params.get("donated"));
  if (Number.isFinite(donatedAmt) && donatedAmt > 0) {
    sessionStorage.setItem("dfnr-donated", "1");
    hasDonated = true;
    showAchievement();
    if (donatedAmt >= 100) {
      confettiBurst();
      play(audio.applause);
      toast("YOU ACTUALLY DID IT.", { big: true, duration: 6000 });
    } else {
      toast(`Thank you for your $${donatedAmt}. For no reason.`);
    }
    // strip param
    history.replaceState({}, "", location.pathname);
  }
})();
