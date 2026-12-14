/* CodeEvals v1 — interactions */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Sticky nav, dropdowns + mobile menu ---------- */
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav-toggle");
  if (nav) {
    const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const items = [...nav.querySelectorAll(".nav-item")];
    const closeAll = (except) => items.forEach((it) => {
      if (it === except) return;
      it.classList.remove("open");
      const t = it.querySelector(".nav-trigger");
      if (t) t.setAttribute("aria-expanded", "false");
    });
    items.forEach((it) => {
      const trigger = it.querySelector(".nav-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = !it.classList.contains("open");
        closeAll(it);
        it.classList.toggle("open", open);
        trigger.setAttribute("aria-expanded", String(open));
      });
    });
    document.addEventListener("click", (e) => { if (!nav.contains(e.target)) closeAll(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAll();
        nav.classList.remove("open");
        document.body.classList.remove("menu-open");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
      }
    });
    if (toggle) {
      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(open));
        document.body.classList.toggle("menu-open", open);
        if (!open) closeAll();
      });
    }
    nav.querySelectorAll(".nav-menu a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        document.body.classList.remove("menu-open");
        closeAll();
        if (toggle) toggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  /* ---------- Reveal on scroll ---------- */
  const revealTargets = document.querySelectorAll(".reveal, .pipeline, .report");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealTargets.forEach((el, i) => {
      // small stagger for siblings in grids
      const siblings = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains("reveal")) : [];
      const idx = siblings.indexOf(el);
      if (idx > 0) el.style.transitionDelay = `${Math.min(idx * 70, 420)}ms`;
      io.observe(el);
    });
  } else {
    revealTargets.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Count-up stats ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const runCounter = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const start = performance.now();
    const dur = 1400;
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + (p === 1 ? suffix : "");
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => cio.observe(c));
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- Spotlight follow on cards ---------- */
  document.querySelectorAll(".spot").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Dual agent simulation ---------- */
  // Each line: [cssClass, text, delayAfterMs]. "$" lines are typed character by character.
  const scripts = {
    a: [
      ["c-dim", "$ codeevals run --task kafka-decoupling --agent A", 400],
      ["", "", 100],
      ["c-cyan", "▸ Loading task spec .......... ok", 380],
      ["c-cyan", "▸ Provisioning repo .......... ok  (412 tests)", 520],
      ["c-vio", "▸ Exploring repository ....... 38 files", 620],
      ["c-vio", "▸ Plan: Kafka producer + consumer", 520],
      ["c-vio", "▸ Implementing (turn 1/3) .... 6 files", 900],
      ["c-vio", "▸ Implementing (turn 3/3) .... done", 700],
      ["", "  agent: \"All tests passing ✔\"", 650],
      ["c-warn", "▸ Independent verifier ...", 900],
      ["c-ok", "  ✔ build", 300],
      ["c-ok", "  ✔ regression suite 412/412", 450],
      ["c-bad", "  ✖ consumer restart: 37 msgs lost", 450],
      ["c-bad", "  ✖ offset committed before processing", 500],
      ["c-bad", "✖ FAIL · claim not supported", 0],
    ],
    b: [
      ["c-dim", "$ codeevals run --task kafka-decoupling --agent B", 400],
      ["", "", 100],
      ["c-cyan", "▸ Loading task spec .......... ok", 450],
      ["c-cyan", "▸ Provisioning repo .......... ok  (412 tests)", 480],
      ["c-vio", "▸ Exploring repository ....... 52 files", 900],
      ["c-vio", "▸ Plan: idempotent consumer, manual commits", 700],
      ["c-vio", "▸ Implementing (turn 1/3) .... 9 files", 1000],
      ["c-vio", "▸ Adding tests ............... +14", 750],
      ["", "  agent: \"All tests passing ✔\"", 600],
      ["c-warn", "▸ Independent verifier ...", 900],
      ["c-ok", "  ✔ build", 300],
      ["c-ok", "  ✔ regression suite 426/426", 450],
      ["c-ok", "  ✔ consumer restart: 0 msgs lost", 450],
      ["c-ok", "  ✔ duplicate delivery handled", 500],
      ["c-ok", "✔ PASS · claims verified", 0],
    ],
  };
  const outcome = { a: "fail", b: "pass" };

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const verdict = document.getElementById("verdict");

  const makeTerm = (key) => {
    const body = document.querySelector(`[data-term="${key}"]`);
    if (!body) return null;
    const box = body.closest(".terminal");
    const status = box.querySelector("[data-status]");
    const render = (done, partial, cursor = true) => {
      const fmt = ([cls, txt]) => (cls ? `<span class="${cls}">${esc(txt)}</span>` : esc(txt));
      const html = done.map(fmt).join("\n");
      const cur = partial ? fmt(partial) : "";
      body.innerHTML = html + (done.length && partial ? "\n" : "") + cur + (cursor ? '<span class="cursor"></span>' : "");
    };
    const setStatus = (state) => {
      status.className = "status " + state;
      status.textContent = state === "running" ? "running" : state;
      box.classList.remove("done-pass", "done-fail");
      if (state !== "running") box.classList.add("done-" + state);
    };
    const run = async () => {
      setStatus("running");
      const done = [];
      for (const [cls, txt, wait] of scripts[key]) {
        if (txt.startsWith("$")) {
          for (let i = 1; i <= txt.length; i++) {
            render(done, [cls, txt.slice(0, i)]);
            await sleep(22 + Math.random() * 18);
          }
        }
        done.push([cls, txt]);
        render(done, null);
        // jitter so the two agents never move in lockstep
        await sleep(wait * (0.85 + Math.random() * 0.3));
      }
      setStatus(outcome[key]);
    };
    const showFinal = () => { render(scripts[key].map(([c, t]) => [c, t]), null, false); setStatus(outcome[key]); };
    return { run, showFinal };
  };

  const terms = ["a", "b"].map(makeTerm).filter(Boolean);
  if (!terms.length) return;

  if (reduceMotion) {
    terms.forEach((t) => t.showFinal());
    if (verdict) verdict.classList.add("show");
    return;
  }

  const loop = async () => {
    while (true) {
      if (verdict) verdict.classList.remove("show");
      await Promise.all(terms.map((t) => t.run()));
      await sleep(500);
      if (verdict) verdict.classList.add("show");
      await sleep(6500);
    }
  };
  loop();
})();
