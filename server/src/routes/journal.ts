import { Router } from "express";
import { prisma } from "../db.ts";
import { authenticate, type AuthRequest } from "../auth.ts";

const router = Router();
router.use(authenticate);

// GET /api/journal
router.get("/", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const entries = await prisma.journalEntry.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    res.json(entries);
  } catch (error) {
    console.error("Fetch journal error:", error);
    res.status(500).json({ error: "Failed to fetch journal entries" });
  }
});

// POST /api/journal
router.post("/", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { title, content, mood } = req.body;

    if (!content || typeof content !== "string" || !content.trim()) {
      return res.status(400).json({ error: "Journal content is required" });
    }

    const entry = await prisma.journalEntry.create({
      data: {
        userId,
        title: title?.trim() || "Reflection",
        content: content.trim(),
        mood: mood || "😊",
      },
    });

    res.status(201).json(entry);
  } catch (error) {
    console.error("Create journal error:", error);
    res.status(500).json({ error: "Failed to create journal entry" });
  }
});

// PATCH /api/journal/:id
router.patch("/:id", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const entryId = req.params.id;
    const { title, content, mood } = req.body;

    const existing = await prisma.journalEntry.findFirst({
      where: { id: entryId, userId },
    });

    if (!existing) {
      return res.status(404).json({ error: "Journal entry not found or unauthorized" });
    }

    const updated = await prisma.journalEntry.update({
      where: { id: entryId },
      data: {
        title: title !== undefined ? String(title).trim() : existing.title,
        content: content !== undefined ? String(content).trim() : existing.content,
        mood: mood || existing.mood,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("Update journal error:", error);
    res.status(500).json({ error: "Failed to update journal entry" });
  }
});

// DELETE /api/journal/:id
router.delete("/:id", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const entryId = req.params.id;

    const result = await prisma.journalEntry.deleteMany({
      where: { id: entryId, userId },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: "Journal entry not found or unauthorized" });
    }

    res.json({ success: true, message: "Journal entry deleted" });
  } catch (error) {
    console.error("Delete journal error:", error);
    res.status(500).json({ error: "Failed to delete journal entry" });
  }
});

export default router;
