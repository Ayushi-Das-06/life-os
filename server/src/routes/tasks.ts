
import { Router } from "express";
import { prisma } from "../db.ts";

const router = Router();

// List tasks
router.get("/", async (req, res) => {
  try {
    const userId = String(req.query.userId || "");

    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    const tasks = await prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    res.json(tasks);
  } catch {
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// Create task
router.post("/", async (req, res) => {
  try {
    const { userId, title, description, dueDate } = req.body;

    if (!userId || !title?.trim()) {
      return res.status(400).json({ error: "userId and title are required" });
    }

    const task = await prisma.task.create({
      data: {
        userId,
        title: title.trim(),
        description,
        dueDate: dueDate ? new Date(dueDate) : undefined,
      },
    });

    res.status(201).json(task);
  } catch {
    res.status(500).json({ error: "Failed to create task" });
  }
});

// Mark task complete or incomplete
router.patch("/:id", async (req, res) => {
  try {
    const { userId, completed } = req.body;

    if (!userId || typeof completed !== "boolean") {
      return res.status(400).json({
        error: "userId and a boolean completed value are required",
      });
    }

    const result = await prisma.task.updateMany({
      where: { id: req.params.id, userId },
      data: { completed },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    const task = await prisma.task.findFirst({
      where: { id: req.params.id, userId },
    });

    res.json(task);
  } catch {
    res.status(500).json({ error: "Failed to update task" });
  }
});

export default router;
