/* CodeEvals Framework page: phase tabs + complexity calculator */
(() => {
  /* ---------- Phase tabs ---------- */
  const tabs = [...document.querySelectorAll(".fw-tab")];
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) {
        panel.hidden = !on;
        panel.classList.toggle("active", on);
      }
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") select(tabs[(i + 1) % tabs.length], true);
      if (e.key === "ArrowLeft") select(tabs[(i - 1 + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- Complexity calculator ---------- */
  const cx = document.getElementById("cx");
  if (!cx) return;
  const totalEl = document.getElementById("cx-total");
  const levelEl = document.getElementById("cx-level");
  const egEl = document.getElementById("cx-eg");
  const ladder = [...document.querySelectorAll(".fw-ladder i")];

  const levels = [
    { max: 6, n: 1, name: "L1 · Foundational", eg: "e.g. Fix a parsing defect" },
    { max: 8, n: 2, name: "L2 · Component", eg: "e.g. Add a REST endpoint" },
    { max: 10, n: 3, name: "L3 · System", eg: "e.g. Connect ingestion to persistence" },
    { max: 13, n: 4, name: "L4 · Advanced", eg: "e.g. Handle replay and ordering" },
    { max: 15, n: 5, name: "L5 · Expert", eg: "e.g. Redesign a low-latency trading pipeline" },
  ];

  const update = () => {
    let total = 0;
    cx.querySelectorAll(".fw-seg").forEach((seg) => {
      const on = seg.querySelector("button.on");
      total += on ? Number(on.dataset.v) : 1;
    });
    const lvl = levels.find((l) => total <= l.max);
    totalEl.textContent = total;
    levelEl.textContent = lvl.name;
    levelEl.dataset.level = lvl.n;
    egEl.textContent = lvl.eg;
    ladder.forEach((bar) => bar.classList.toggle("on", Number(bar.dataset.l) <= lvl.n));
  };

  cx.querySelectorAll(".fw-seg").forEach((seg) => {
    seg.querySelectorAll("button").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.classList.contains("on")));
      btn.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((b) => {
          b.classList.toggle("on", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        update();
      });
    });
  });
  update();
})();
