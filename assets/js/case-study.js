/* Case study page: build the per-criterion points bars for the illustrative agents */
(() => {
  const weights = [8, 12, 12, 8, 12, 13, 15, 8, 7, 5];
  document.querySelectorAll(".cs-crit-grid").forEach((grid) => {
    const scores = grid.dataset.scores.split(",").map(Number);
    grid.innerHTML = weights
      .map((w, i) => {
        const earned = scores[i] === w;
        return `<div class="cs-seg ${earned ? "on" : "off"}" style="flex:${w}" title="R${i + 1}: ${scores[i]} / ${w}">
          <i></i><span>R${i + 1}</span>
        </div>`;
      })
      .join("");
  });
})();
