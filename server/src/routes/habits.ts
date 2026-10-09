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

function calculateStreak(logs: { date: string; completed: boolean }[]): number {
  if (!logs || logs.length === 0) return 0;
  const completedDates = new Set(logs.filter((l) => l.completed).map((l) => l.date));
  
  let streak = 0;
  const current = new Date();
  const todayStr = getTodayString();

  // If completed today, start counting from today. If not, check if completed yesterday.
  const checkDate = new Date(current);
  if (!completedDates.has(todayStr)) {
    checkDate.setDate(checkDate.getDate() - 1);
  }

  while (true) {
    const y = checkDate.getFullYear();
    const m = String(checkDate.getMonth() + 1).padStart(2, "0");
    const d = String(checkDate.getDate()).padStart(2, "0");
    const formatted = `${y}-${m}-${d}`;

    if (completedDates.has(formatted)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

// GET /api/habits
router.get("/", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const todayStr = getTodayString();

    const habits = await prisma.habit.findMany({
      where: { userId },
      include: {
        logs: {
          orderBy: { date: "desc" },
          take: 60,
        },
      },
      orderBy: { createdAt: "asc" },
    });

    const response = habits.map((habit) => {
      const isCompletedToday = habit.logs.some((l) => l.date === todayStr && l.completed);
      const streak = calculateStreak(habit.logs);

      return {
        id: habit.id,
        name: habit.name,
        description: habit.description,
        frequency: habit.frequency,
        streak,
        completed: isCompletedToday,
        progress: isCompletedToday ? 100 : 0,
        createdAt: habit.createdAt,
      };
    });

    res.json(response);
  } catch (error) {
    console.error("Fetch habits error:", error);
    res.status(500).json({ error: "Failed to fetch habits" });
  }
});

// POST /api/habits
router.post("/", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { name, description, frequency } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ error: "Habit name is required" });
    }

    const habit = await prisma.habit.create({
      data: {
        userId,
        name: name.trim(),
        description: description?.trim() || null,
        frequency: frequency || "daily",
      },
    });

    res.status(201).json({
      id: habit.id,
      name: habit.name,
      description: habit.description,
      frequency: habit.frequency,
      streak: 0,
      completed: false,
      progress: 0,
      createdAt: habit.createdAt,
    });
  } catch (error) {
    console.error("Create habit error:", error);
    res.status(500).json({ error: "Failed to create habit" });
  }
});

// PATCH /api/habits/:id
router.patch("/:id", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const habitId = req.params.id;
    const { name, description, frequency } = req.body;

    const existing = await prisma.habit.findFirst({
      where: { id: habitId, userId },
    });

    if (!existing) {
      return res.status(404).json({ error: "Habit not found or unauthorized" });
    }

    const updated = await prisma.habit.update({
      where: { id: habitId },
      data: {
        name: name ? String(name).trim() : existing.name,
        description: description !== undefined ? (description ? String(description).trim() : null) : existing.description,
        frequency: frequency || existing.frequency,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("Update habit error:", error);
    res.status(500).json({ error: "Failed to update habit" });
  }
});

// POST /api/habits/:id/toggle - Toggle completion for today
router.post("/:id/toggle", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const habitId = req.params.id;
    const dateStr = req.body?.date || getTodayString();

    const habit = await prisma.habit.findFirst({
      where: { id: habitId, userId },
      include: { logs: true },
    });

    if (!habit) {
      return res.status(404).json({ error: "Habit not found or unauthorized" });
    }

    const existingLog = await prisma.habitLog.findUnique({
      where: {
        habitId_date: {
          habitId,
          date: dateStr,
        },
      },
    });

    const nextCompleted = existingLog ? !existingLog.completed : true;

    await prisma.habitLog.upsert({
      where: {
        habitId_date: {
          habitId,
          date: dateStr,
        },
      },
      update: { completed: nextCompleted },
      create: {
        habitId,
        date: dateStr,
        completed: nextCompleted,
      },
    });

    const refreshedLogs = await prisma.habitLog.findMany({
      where: { habitId },
      orderBy: { date: "desc" },
    });

    const streak = calculateStreak(refreshedLogs);

    res.json({
      id: habit.id,
      name: habit.name,
      description: habit.description,
      frequency: habit.frequency,
      streak,
      completed: nextCompleted,
      progress: nextCompleted ? 100 : 0,
    });
  } catch (error) {
    console.error("Toggle habit error:", error);
    res.status(500).json({ error: "Failed to toggle habit" });
  }
});

// DELETE /api/habits/:id
router.delete("/:id", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const habitId = req.params.id;

    const result = await prisma.habit.deleteMany({
      where: { id: habitId, userId },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: "Habit not found or unauthorized" });
    }

    res.json({ success: true, message: "Habit deleted" });
  } catch (error) {
    console.error("Delete habit error:", error);
    res.status(500).json({ error: "Failed to delete habit" });
  }
});

export default router;
