import { Router } from "express";
import { db } from "@workspace/db";
import { compoundsTable } from "@workspace/db";
import { eq, ilike, gte, desc, or } from "drizzle-orm";

const router = Router();

// Simple molecular weight parser for SMILES (approximate, for screener)
function estimateMolecularWeight(smiles: string): number {
  const atomWeights: Record<string, number> = {
    C: 12.011, N: 14.007, O: 15.999, S: 32.06,
    F: 18.998, Cl: 35.45, Br: 79.904, I: 126.904,
    P: 30.974, H: 1.008,
  };
  let mw = 0;
  let i = 0;
  while (i < smiles.length) {
    const two = smiles.slice(i, i + 2);
    if (two === "Cl" || two === "Br") {
      mw += atomWeights[two === "Cl" ? "Cl" : "Br"];
      i += 2;
    } else {
      const ch = smiles[i].toUpperCase();
      if (atomWeights[ch]) mw += atomWeights[ch];
      i++;
    }
  }
  // Add implicit hydrogens (rough approximation)
  mw += (smiles.match(/[A-Z]/g) || []).length * 0.8;
  return Math.round(mw * 10) / 10;
}

function countAtom(smiles: string, atom: string): number {
  if (atom === "H") return 0; // implicit
  const regex = new RegExp(atom === "Cl" || atom === "Br" ? atom : `(?<![a-z])${atom}`, "g");
  return (smiles.match(regex) || []).length;
}

function estimateLogP(smiles: string): number {
  // Rough Crippen-like estimation
  const aromatic = (smiles.match(/c|n|o|s/g) || []).length;
  const oxygen = countAtom(smiles, "O");
  const nitrogen = countAtom(smiles, "N");
  const hbondDonors = (smiles.match(/O|N/g) || []).length;
  return Math.round((aromatic * 0.13 - oxygen * 0.67 - nitrogen * 0.56 + 1.5) * 10) / 10;
}

function countHBondDonors(smiles: string): number {
  // OH and NH groups (simplified)
  return (smiles.match(/O(?=[^=C]|$)|N(?=H|[^=C(])/g) || []).length;
}

function countHBondAcceptors(smiles: string): number {
  return (smiles.match(/O|N/g) || []).length;
}

function countRotatableBonds(smiles: string): number {
  return (smiles.match(/-(?!ring)/g) || smiles.match(/[A-Z][a-z]?[^=:\(]/g) || []).length;
}

function scoreGlp1(smiles: string): { score: number; verdict: string; notes: string } {
  const mw = estimateMolecularWeight(smiles);
  const logP = estimateLogP(smiles);
  const donors = countHBondDonors(smiles);
  const acceptors = countHBondAcceptors(smiles);
  const aromatic = (smiles.match(/c|n|o|s/g) || []).length;
  const rings = (smiles.match(/[0-9]/g) || []).length / 2;

  let score = 50; // baseline
  
  // Lipinski compliance boosts score (oral bioavailability)
  if (mw < 500) score += 10;
  if (mw < 350) score += 5;
  if (logP < 5 && logP > 0) score += 8;
  if (donors <= 5) score += 5;
  if (acceptors <= 10) score += 5;
  
  // GLP-1 pharmacophore features (flavonoid-like)
  if (aromatic > 6) score += 12; // aromatic systems correlate with GLP-1 binding
  if (rings >= 2) score += 8;
  if (rings >= 3) score += 5;
  
  // Penalties
  if (mw > 700) score -= 15;
  if (mw > 900) score -= 20;
  if (logP > 5) score -= 10;
  if (donors > 10) score -= 8;

  score = Math.max(10, Math.min(95, score));
  const rounded = Math.round(score);

  let verdict: string;
  let notes: string;
  if (rounded >= 70) {
    verdict = "promising";
    notes = "High GLP-1 binding potential. Oral bioavailability profile is favorable. Consider further in-vitro validation.";
  } else if (rounded >= 50) {
    verdict = "moderate";
    notes = "Moderate GLP-1 potential. May benefit from structural optimization for improved receptor affinity.";
  } else {
    verdict = "weak";
    notes = "Limited GLP-1 binding characteristics detected. Compound may require significant modification.";
  }

  return { score: rounded, verdict, notes };
}

// GET /api/compounds
router.get("/", async (req, res) => {
  try {
    const { search, mechanism, minScore, limit } = req.query as Record<string, string>;

    let query = db.select().from(compoundsTable).$dynamic();

    const conditions = [];
    if (search) {
      conditions.push(
        or(
          ilike(compoundsTable.name, `%${search}%`),
          ilike(compoundsTable.sourcePlant, `%${search}%`),
        )
      );
    }
    if (mechanism && ["receptor_agonist", "dpp4_inhibitor", "both", "unknown"].includes(mechanism)) {
      conditions.push(eq(compoundsTable.mechanism, mechanism as any));
    }
    if (minScore) {
      conditions.push(gte(compoundsTable.glp1Score, parseFloat(minScore)));
    }

    if (conditions.length > 0) {
      const { and } = await import("drizzle-orm");
      query = query.where(and(...conditions));
    }

    query = query.orderBy(desc(compoundsTable.glp1Score));

    if (limit) {
      query = query.limit(parseInt(limit));
    }

    const compounds = await query;
    res.json(compounds.map(mapCompound));
  } catch (err) {
    req.log.error({ err }, "Failed to list compounds");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/compounds/top
router.get("/top", async (req, res) => {
  try {
    const limit = parseInt((req.query.limit as string) || "5");
    const top = await db
      .select()
      .from(compoundsTable)
      .orderBy(desc(compoundsTable.glp1Score))
      .limit(limit);
    res.json(top.map(mapCompound));
  } catch (err) {
    req.log.error({ err }, "Failed to get top compounds");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/compounds/screen
router.post("/screen", async (req, res) => {
  try {
    const { smiles, name } = req.body as { smiles?: string; name?: string };
    if (!smiles || typeof smiles !== "string") {
      return res.status(400).json({ error: "smiles is required" });
    }

    const mw = estimateMolecularWeight(smiles);
    const logP = estimateLogP(smiles);
    const hBondDonors = countHBondDonors(smiles);
    const hBondAcceptors = countHBondAcceptors(smiles);
    const rotatableBonds = countRotatableBonds(smiles);
    const lipinskiCompliant = mw <= 500 && logP <= 5 && hBondDonors <= 5 && hBondAcceptors <= 10;
    const { score, verdict, notes } = scoreGlp1(smiles);

    res.json({
      smiles,
      name: name || null,
      glp1Score: score,
      molecularWeight: mw,
      verdict,
      properties: { hBondDonors, hBondAcceptors, logP, rotatableBonds, lipinskiCompliant },
      notes,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to screen compound");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/compounds/:id  (must come after /top and /screen)
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const [compound] = await db
      .select()
      .from(compoundsTable)
      .where(eq(compoundsTable.id, id))
      .limit(1);

    if (!compound) return res.status(404).json({ error: "Compound not found" });
    res.json(mapCompound(compound));
  } catch (err) {
    req.log.error({ err }, "Failed to get compound");
    res.status(500).json({ error: "Internal server error" });
  }
});

function mapCompound(c: any) {
  return {
    id: c.id,
    name: c.name,
    smiles: c.smiles,
    pubchemCid: c.pubchemCid ?? null,
    molecularWeight: c.molecularWeight,
    formula: c.formula,
    sourcePlant: c.sourcePlant,
    mechanism: c.mechanism,
    glp1Score: c.glp1Score,
    hba1cReduction: c.hba1cReduction ?? null,
    weightLossPct: c.weightLossPct ?? null,
    oralBioavailability: c.oralBioavailability ?? null,
    dpp4Inhibition: c.dpp4Inhibition,
    keyBenefit: c.keyBenefit,
    evidenceLevel: c.evidenceLevel,
    notes: c.notes ?? null,
    createdAt: c.createdAt?.toISOString(),
  };
}

export default router;
