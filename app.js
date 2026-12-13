const modelSize = document.getElementById("model-size");
const stage = document.getElementById("stage");
const samples = document.getElementById("samples");
const samplesVal = document.getElementById("samples-val");
const turnaround = document.getElementById("turnaround");
const estimate = document.getElementById("estimate");

function updateEstimate() {
  const sizeFactor = Number(modelSize.value);
  const stageMultiplier = Number(stage.value);
  const sampleCount = Number(samples.value);

  samplesVal.textContent = sampleCount.toLocaleString();

  const baseCost = 2200 + (sizeFactor * 110) + (sampleCount * 0.25);
  const totalCost = Math.round((baseCost * stageMultiplier) / 100) * 100;
  const weeks = (1 + (stageMultiplier * 0.8) + (sampleCount / 40000)).toFixed(1);

  estimate.textContent = `$${totalCost.toLocaleString()}`;
  turnaround.textContent = `${weeks} Weeks`;
}

[modelSize, stage, samples].forEach((el) => el.addEventListener("input", updateEstimate));
updateEstimate();