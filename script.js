const form = document.getElementById("estimateForm");
const statusEl = document.getElementById("status");
const resultCard = document.getElementById("resultCard");

function fillResult(data) {
  resultCard.classList.remove("hidden");
  ["partDetected", "decision", "reason", "estimatedTime", "customerPrice", "costBreakdown"].forEach((k) => {
    const el = document.querySelector(`[data-r="${k}"]`);
    if (el) el.textContent = data[k] ?? "—";
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusEl.textContent = "Analyse en cours...";

  const data = Object.fromEntries(new FormData(form).entries());
  data.dentCm = Number(data.dentCm || 0);
  data.partCracked = data.partCracked === "oui";

  try {
    const res = await fetch("/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    fillResult(json);
    statusEl.textContent = "Estimation générée.";
  } catch (error) {
    statusEl.textContent = "API indisponible, impossible de calculer.";
  }
});

let currentTrack = null;
let startedAt = null;

function setTrack(key, value) {
  const el = document.querySelector(`[data-t="${key}"]`);
  if (el) el.textContent = value;
}

document.getElementById("btnCreate").addEventListener("click", () => {
  currentTrack = `SMC-${Math.floor(100000 + Math.random() * 900000)}`;
  startedAt = null;
  setTrack("id", currentTrack);
  setTrack("status", "Créé");
  setTrack("owner", "Chef atelier");
  setTrack("elapsed", "0 min");
});

document.getElementById("btnStart").addEventListener("click", () => {
  if (!currentTrack) return alert("Créez d'abord un suivi.");
  startedAt = Date.now();
  setTrack("status", "En cours");
  setTrack("owner", "Carrossier principal");
});

document.getElementById("btnDone").addEventListener("click", () => {
  if (!currentTrack) return alert("Créez d'abord un suivi.");
  const mins = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 60000)) : 0;
  setTrack("status", "Clôturé");
  setTrack("elapsed", `${mins} min`);
});
