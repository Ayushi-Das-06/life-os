import { Router } from "express";
import { prisma } from "../db.ts";
import { authenticate, type AuthRequest } from "../auth.ts";

const router = Router();

router.use(authenticate);

// List tasks for current user
router.get("/", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { category, priority, completed } = req.query;

    const where: {
      userId: string;
      category?: string;
      priority?: string;
      completed?: boolean;
    } = { userId };

    if (typeof category === "string" && category !== "All") {
      where.category = category;
    }
    if (typeof priority === "string" && priority !== "All") {
      where.priority = priority;
    }
    if (completed === "true") {
      where.completed = true;
    } else if (completed === "false") {
      where.completed = false;
    }

    const tasks = await prisma.task.findMany({
      where,
      orderBy: [{ completed: "asc" }, { createdAt: "desc" }],
    });

    res.json(tasks);
  } catch (error) {
    console.error("Fetch tasks error:", error);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// Create task
router.post("/", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { title, description, category, priority, scheduledTime, dueDate } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }

    const task = await prisma.task.create({
      data: {
        userId,
        title: title.trim(),
        description: description?.trim() || null,
        category: category?.trim() || "Personal",
        priority: priority || "Medium",
        scheduledTime: scheduledTime?.trim() || "Anytime",
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });

    res.status(201).json(task);
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({ error: "Failed to create task" });
  }
});

// Update task (full or partial edit)
router.patch("/:id", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const taskId = req.params.id;
    const { title, description, category, priority, scheduledTime, dueDate, completed } = req.body;

    // Check ownership
    const existing = await prisma.task.findFirst({
      where: { id: taskId, userId },
    });

    if (!existing) {
      return res.status(404).json({ error: "Task not found or unauthorized" });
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
    if (typeof priority === "string") {
      updateData.priority = priority;
    }
    if (scheduledTime !== undefined) {
      updateData.scheduledTime = scheduledTime ? String(scheduledTime).trim() : null;
    }
    if (dueDate !== undefined) {
      updateData.dueDate = dueDate ? new Date(dueDate) : null;
    }
    if (typeof completed === "boolean") {
      updateData.completed = completed;
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: updateData,
    });

    res.json(updatedTask);
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({ error: "Failed to update task" });
  }
});

// PUT route alias for PATCH
router.put("/:id", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const taskId = req.params.id;
    const { title, description, category, priority, scheduledTime, dueDate, completed } = req.body;

    const existing = await prisma.task.findFirst({
      where: { id: taskId, userId },
    });

    if (!existing) {
      return res.status(404).json({ error: "Task not found or unauthorized" });
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: {
        title: title ? String(title).trim() : existing.title,
        description: description !== undefined ? (description ? String(description).trim() : null) : existing.description,
        category: category ? String(category).trim() : existing.category,
        priority: priority || existing.priority,
        scheduledTime: scheduledTime !== undefined ? (scheduledTime ? String(scheduledTime).trim() : null) : existing.scheduledTime,
        dueDate: dueDate !== undefined ? (dueDate ? new Date(dueDate) : null) : existing.dueDate,
        completed: typeof completed === "boolean" ? completed : existing.completed,
      },
    });

    res.json(updatedTask);
  } catch (error) {
    console.error("Put task error:", error);
    res.status(500).json({ error: "Failed to update task" });
  }
});

// Delete task
router.delete("/:id", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const taskId = req.params.id;

    const result = await prisma.task.deleteMany({
      where: { id: taskId, userId },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: "Task not found or unauthorized" });
    }

    res.json({ success: true, message: "Task deleted successfully" });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({ error: "Failed to delete task" });
  }
});

export default router;
