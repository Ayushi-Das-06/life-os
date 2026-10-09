import { Router } from "express";
import { prisma } from "../db.ts";
import { authenticate, type AuthRequest } from "../auth.ts";

const router = Router();
router.use(authenticate);

function getTodayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// GET /api/health-tracker
router.get("/", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const todayStr = getTodayString();

    const todayEntry = await prisma.healthEntry.findUnique({
      where: {
        userId_date: {
          userId,
          date: todayStr,
        },
      },
    });

    const recentEntries = await prisma.healthEntry.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      take: 14,
    });

    res.json({
      today: todayEntry || {
        date: todayStr,
        sleepHours: 7.5,
        steps: 6000,
        activityMin: 30,
        waterGlasses: 6,
        notes: "",
      },
      history: recentEntries,
    });
  } catch (error) {
    console.error("Fetch health data error:", error);
    res.status(500).json({ error: "Failed to fetch health data" });
  }
});

// POST /api/health-tracker - Upsert today's entry
router.post("/", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const todayStr = req.body?.date || getTodayString();
    const { sleepHours, steps, activityMin, waterGlasses, notes } = req.body;

    const entry = await prisma.healthEntry.upsert({
      where: {
        userId_date: {
          userId,
          date: todayStr,
        },
      },
      update: {
        sleepHours: typeof sleepHours === "number" ? sleepHours : undefined,
        steps: typeof steps === "number" ? steps : undefined,
        activityMin: typeof activityMin === "number" ? activityMin : undefined,
        waterGlasses: typeof waterGlasses === "number" ? waterGlasses : undefined,
        notes: notes !== undefined ? (notes ? String(notes).trim() : null) : undefined,
      },
      create: {
        userId,
        date: todayStr,
        sleepHours: typeof sleepHours === "number" ? sleepHours : 7.5,
        steps: typeof steps === "number" ? steps : 0,
        activityMin: typeof activityMin === "number" ? activityMin : 0,
        waterGlasses: typeof waterGlasses === "number" ? waterGlasses : 0,
        notes: notes ? String(notes).trim() : null,
      },
    });

    res.json(entry);
  } catch (error) {
    console.error("Save health data error:", error);
    res.status(500).json({ error: "Failed to save health data" });
  }
});

export default router;
