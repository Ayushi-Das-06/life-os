import { Router } from "express";
import { prisma } from "../db.ts";
import { authenticate, type AuthRequest } from "../auth.ts";

const router = Router();
router.use(authenticate);

// GET /api/goals
router.get("/", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const goals = await prisma.goal.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    res.json(goals);
  } catch (error) {
    console.error("Fetch goals error:", error);
    res.status(500).json({ error: "Failed to fetch goals" });
  }
});

// POST /api/goals
router.post("/", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { title, description, category, targetDate, progress } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "Goal title is required" });
    }

    const goal = await prisma.goal.create({
      data: {
        userId,
        title: title.trim(),
        description: description?.trim() || null,
        category: category?.trim() || "Personal",
        targetDate: targetDate ? new Date(targetDate) : null,
        progress: typeof progress === "number" ? Math.min(100, Math.max(0, progress)) : 0,
      },
    });

    res.status(201).json(goal);
  } catch (error) {
    console.error("Create goal error:", error);
    res.status(500).json({ error: "Failed to create goal" });
  }
});

// PATCH /api/goals/:id
router.patch("/:id", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const goalId = req.params.id;
    const { title, description, category, targetDate, progress, completed } = req.body;

    const existing = await prisma.goal.findFirst({
      where: { id: goalId, userId },
    });

    if (!existing) {
      return res.status(404).json({ error: "Goal not found or unauthorized" });
    }

    const updateData: Record<string, unknown> = {};

    if (typeof title === "string" && title.trim()) {
      updateData.title = title.trim();
    }
    if (description !== undefined) {
      updateData.description = description ? String(description).trim() : null;
    }
    if (typeof category === "string") {
      updateData.category = category.trim();
    }
    if (targetDate !== undefined) {
      updateData.targetDate = targetDate ? new Date(targetDate) : null;
    }
    if (typeof progress === "number") {
      const p = Math.min(100, Math.max(0, progress));
      updateData.progress = p;
      if (p >= 100) updateData.completed = true;
    }
    if (typeof completed === "boolean") {
      updateData.completed = completed;
      if (completed && (existing.progress < 100)) {
        updateData.progress = 100;
      }
    }

    const updated = await prisma.goal.update({
      where: { id: goalId },
      data: updateData,
    });

    res.json(updated);
  } catch (error) {
    console.error("Update goal error:", error);
    res.status(500).json({ error: "Failed to update goal" });
  }
});

// DELETE /api/goals/:id
router.delete("/:id", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const goalId = req.params.id;

    const result = await prisma.goal.deleteMany({
      where: { id: goalId, userId },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: "Goal not found or unauthorized" });
    }

    res.json({ success: true, message: "Goal deleted" });
  } catch (error) {
    console.error("Delete goal error:", error);
    res.status(500).json({ error: "Failed to delete goal" });
  }
});

export default router;
