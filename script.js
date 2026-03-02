const form = document.getElementById("estimateForm");
const statusEl = document.getElementById("status");
const resultCard = document.getElementById("resultCard");

const ZONE_PRICE = {
  aile_avant_droite: { repairBase: 190, replacePart: 240 },
  aile_avant_gauche: { repairBase: 190, replacePart: 240 },
  pare_choc_avant: { repairBase: 230, replacePart: 320 },
  porte_avant_droite: { repairBase: 260, replacePart: 390 },
  porte_avant_gauche: { repairBase: 260, replacePart: 390 },
};

const SCRATCH_COEF = { legere: 1, moyenne: 1.2, profonde: 1.45 };

const API_BASE = window.localStorage.getItem("sebmycars_api_base") || "";

function estimateLocal(payload) {
  const zone = payload.zone || "aile_avant_droite";
  const zoneCfg = ZONE_PRICE[zone] || ZONE_PRICE.aile_avant_droite;
  const dent = Number(payload.dentCm || 0);
  const cracked = Boolean(payload.partCracked);
  const scratchCoef = SCRATCH_COEF[payload.scratchDepth] || 1;

  const shouldReplaceWing =
    zone.startsWith("aile") &&
    (cracked || dent > 6 || payload.scratchDepth === "profonde");

  const decision = shouldReplaceWing || cracked ? "Remplacement" : "Réparation";

  const laborHours = decision === "Remplacement" ? 5 + dent * 0.1 : 2.5 + dent * 0.15;
  const laborCost = laborHours * 68;
  const paintCost = 120 * scratchCoef;
  const partCost = decision === "Remplacement" ? zoneCfg.replacePart : 0;
  const baseRepair = decision === "Réparation" ? zoneCfg.repairBase : 0;

  const subtotal = laborCost + paintCost + partCost + baseRepair;
  const margin = subtotal * 0.22;
  const finalPrice = subtotal + margin;

  return {
    partDetected: zone.replaceAll("_", " "),
    decision,
    reason:
      decision === "Remplacement"
        ? "Pièce fissurée/cassée ou dommage important détecté sur la zone, remplacement recommandé."
        : "Dommage compatible avec réparation locale (tôlerie + peinture).",
    estimatedTime: `${Math.ceil(laborHours)} h`,
    customerPrice: `${finalPrice.toFixed(2)} € TTC`,
    costBreakdown: `MO ${laborCost.toFixed(0)}€ + Peinture ${paintCost.toFixed(0)}€ + Pièce ${partCost.toFixed(0)}€ + Base ${baseRepair.toFixed(0)}€ + Marge ${margin.toFixed(0)}€`,
  };
}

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
    const endpoint = `${API_BASE}/api/estimate`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    fillResult(json);
    statusEl.textContent = "Estimation générée via API.";
  } catch (error) {
    const localResult = estimateLocal(data);
    fillResult(localResult);
    statusEl.textContent =
      "API indisponible : estimation locale activée automatiquement (fonctionne sur GitHub/Netlify).";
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
