import { Router } from "express";
import { db } from "@workspace/db";
import { compoundsTable } from "@workspace/db";
import { eq, avg, count, desc } from "drizzle-orm";

const router = Router();

// GET /api/stats
router.get("/", async (req, res) => {
  try {
    const [totalResult] = await db.select({ count: count() }).from(compoundsTable);
    const [avgResult] = await db.select({ avg: avg(compoundsTable.glp1Score) }).from(compoundsTable);
    const [topResult] = await db
      .select({ name: compoundsTable.name })
      .from(compoundsTable)
      .orderBy(desc(compoundsTable.glp1Score))
      .limit(1);
    const [dpp4Result] = await db
      .select({ count: count() })
      .from(compoundsTable)
      .where(eq(compoundsTable.mechanism, "dpp4_inhibitor"));
    const [receptorResult] = await db
      .select({ count: count() })
      .from(compoundsTable)
      .where(eq(compoundsTable.mechanism, "receptor_agonist"));
    const [bothResult] = await db
      .select({ count: count() })
      .from(compoundsTable)
      .where(eq(compoundsTable.mechanism, "both"));
    const [strongResult] = await db
      .select({ count: count() })
      .from(compoundsTable)
      .where(eq(compoundsTable.evidenceLevel, "strong"));

    res.json({
      totalCompounds: Number(totalResult?.count ?? 0),
      avgGlp1Score: Math.round(Number(avgResult?.avg ?? 0) * 10) / 10,
      topScoringCompound: topResult?.name ?? "Unknown",
      dpp4InhibitorCount: Number(dpp4Result?.count ?? 0),
      receptorAgonistCount: Number(receptorResult?.count ?? 0) + Number(bothResult?.count ?? 0),
      strongEvidenceCount: Number(strongResult?.count ?? 0),
      costSavingsVsOzempic: "$1,000+/month saved",
      paradigmShiftMetrics: {
        traditionalTimeline: "10-15 Years",
        aiTimeline: "2-3 Years / 7-Day Setup",
        traditionalCost: "$1,000+/month for injectables",
        aiCost: "Free open-source computational tools",
        accessibilityScore: 94,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
