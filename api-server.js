import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const PORT = process.env.PORT || 4173;
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "application/javascript", ".svg": "image/svg+xml", ".json": "application/json" };

const ZONE_PRICE = {
  aile_avant_droite: { repairBase: 190, replacePart: 240 },
  aile_avant_gauche: { repairBase: 190, replacePart: 240 },
  pare_choc_avant: { repairBase: 230, replacePart: 320 },
  porte_avant_droite: { repairBase: 260, replacePart: 390 },
  porte_avant_gauche: { repairBase: 260, replacePart: 390 },
};

const SCRATCH_COEF = { legere: 1, moyenne: 1.2, profonde: 1.45 };

function estimate(payload) {
  const zone = payload.zone || "aile_avant_droite";
  const zoneCfg = ZONE_PRICE[zone] || ZONE_PRICE.aile_avant_droite;
  const dent = Number(payload.dentCm || 0);
  const cracked = Boolean(payload.partCracked);
  const scratchCoef = SCRATCH_COEF[payload.scratchDepth] || 1;

  const shouldReplaceWing = zone.startsWith("aile") && (cracked || dent > 6 || payload.scratchDepth === "profonde");
  const decision = shouldReplaceWing || cracked ? "Remplacement" : "Réparation";

  const laborHours = decision === "Remplacement" ? 5 + dent * 0.1 : 2.5 + dent * 0.15;
  const laborCost = laborHours * 68;
  const paintCost = 120 * scratchCoef;
  const partCost = decision === "Remplacement" ? zoneCfg.replacePart : 0;
  const baseRepair = decision === "Réparation" ? zoneCfg.repairBase : 0;

  const subtotal = laborCost + paintCost + partCost + baseRepair;
  const margin = subtotal * 0.22;
  const finalPrice = subtotal + margin;

  const reason = decision === "Remplacement"
    ? "Pièce fissurée/cassée ou dommage important détecté sur la zone, remplacement recommandé."
    : "Dommage compatible avec réparation locale (tôlerie + peinture).";

  return {
    partDetected: zone.replaceAll("_", " "),
    decision,
    reason,
    estimatedTime: `${Math.ceil(laborHours)} h`,
    customerPrice: `${finalPrice.toFixed(2)} € TTC`,
    costBreakdown: `MO ${laborCost.toFixed(0)}€ + Peinture ${paintCost.toFixed(0)}€ + Pièce ${partCost.toFixed(0)}€ + Base ${baseRepair.toFixed(0)}€ + Marge ${margin.toFixed(0)}€`,
  };
}

async function parseBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8") || "{}";
  return JSON.parse(raw);
}

createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/api/estimate") {
    try {
      const payload = await parseBody(req);
      const result = estimate(payload);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(result));
    } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Payload invalide" }));
    }
  }

  const path = req.url === "/" ? "/index.html" : req.url;
  try {
    const filePath = join(process.cwd(), path);
    const ext = extname(filePath);
    const data = await readFile(filePath);
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
  }
}).listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
