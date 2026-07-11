import { Router } from "express";
import { db } from "@workspace/db";
import { playbookDaysTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";

const router = Router();

// GET /api/playbook
router.get("/", async (req, res) => {
  try {
    const days = await db
      .select()
      .from(playbookDaysTable)
      .orderBy(asc(playbookDaysTable.dayNumber));
    res.json(days.map(mapDay));
  } catch (err) {
    req.log.error({ err }, "Failed to list playbook days");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/playbook/:day
router.get("/:day", async (req, res) => {
  try {
    const dayNum = parseInt(req.params.day);
    if (isNaN(dayNum) || dayNum < 1 || dayNum > 7) {
      return res.status(404).json({ error: "Day not found" });
    }
    const [day] = await db
      .select()
      .from(playbookDaysTable)
      .where(eq(playbookDaysTable.dayNumber, dayNum))
      .limit(1);

    if (!day) return res.status(404).json({ error: "Day not found" });
    res.json(mapDay(day));
  } catch (err) {
    req.log.error({ err }, "Failed to get playbook day");
    res.status(500).json({ error: "Internal server error" });
  }
});

function mapDay(d: any) {
  return {
    id: d.id,
    dayNumber: d.dayNumber,
    title: d.title,
    subtitle: d.subtitle,
    description: d.description,
    tools: d.tools,
    steps: d.steps,
    keyConcept: d.keyConcept,
    highlightedCompound: d.highlightedCompound ?? null,
  };
}

export default router;
