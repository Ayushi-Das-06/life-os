import { Router } from "express";
import { prisma } from "../db.ts";
import { authenticate, type AuthRequest } from "../auth.ts";

const router = Router();
router.use(authenticate);

router.get("/", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;

    const [tasks, goals, habits] = await Promise.all([
      prisma.task.findMany({
        where: { userId },
        orderBy: [{ completed: "asc" }, { priority: "asc" }, { createdAt: "desc" }],
      }),
      prisma.goal.findMany({
        where: { userId, completed: false },
        orderBy: { progress: "asc" },
      }),
      prisma.habit.findMany({
        where: { userId },
        include: { logs: { take: 7 } },
      }),
    ]);

    const pendingTasks = tasks.filter((t) => !t.done && !t.completed);
    const highPriorityTasks = pendingTasks.filter((t) => t.priority === "High");
    const mediumPriorityTasks = pendingTasks.filter((t) => t.priority === "Medium");
    const lowPriorityTasks = pendingTasks.filter((t) => t.priority === "Low");

    // Build timeline blocks deterministically
    const suggestedSteps: { time: string; title: string; note: string }[] = [];

    if (highPriorityTasks.length > 0) {
      suggestedSteps.push({
        time: highPriorityTasks[0].scheduledTime && highPriorityTasks[0].scheduledTime !== "Anytime"
          ? highPriorityTasks[0].scheduledTime
          : "10:00 AM",
        title: highPriorityTasks[0].title,
        note: `Top priority in ${highPriorityTasks[0].category || "Personal"}. Handle during prime energy window.`,
      });
    }

    if (pendingTasks.length > 1) {
      const secondTask = highPriorityTasks[1] || mediumPriorityTasks[0] || pendingTasks[1];
      suggestedSteps.push({
        time: secondTask.scheduledTime && secondTask.scheduledTime !== "Anytime"
          ? secondTask.scheduledTime
          : "02:00 PM",
        title: secondTask.title,
        note: `Focused work session. Priority: ${secondTask.priority}.`,
      });
    }

    if (goals.length > 0) {
      const primaryGoal = goals[0];
      suggestedSteps.push({
        time: "06:00 PM",
        title: `${primaryGoal.title} Progress Block`,
        note: `Goal is at ${primaryGoal.progress}%. Protect 45 minutes to move it forward.`,
      });
    } else if (lowPriorityTasks.length > 0 || pendingTasks.length > 2) {
      const thirdTask = lowPriorityTasks[0] || pendingTasks[2];
      suggestedSteps.push({
        time: "07:30 PM",
        title: thirdTask.title,
        note: `Wrap-up task for the evening (${thirdTask.category || "General"}).`,
      });
    }

    // Explanations based on real user context
    const reasons: { badge: string; title: string; description: string }[] = [];

    reasons.push({
      badge: "TASKS",
      title: `${pendingTasks.length} pending task${pendingTasks.length === 1 ? "" : "s"}`,
      description: highPriorityTasks.length > 0
        ? `${highPriorityTasks.length} high-priority item requiring focus today.`
        : "Workload is manageable; progress steadily through your list.",
    });

    if (goals.length > 0) {
      const topGoal = goals[0];
      reasons.push({
        badge: "GOAL",
        title: topGoal.title,
        description: `Currently ${topGoal.progress}% completed. Consistent daily effort compound over time.`,
      });
    }

    if (habits.length > 0) {
      reasons.push({
        badge: "HABIT",
        title: `${habits.length} daily habit${habits.length === 1 ? "" : "s"} tracked`,
        description: "Plan balances active tasks with time reserved for daily consistency routines.",
      });
    }

    const summary = pendingTasks.length === 0
      ? "All tracked tasks are completed! Use this time to review active goals and maintain your habits."
      : highPriorityTasks.length > 0
      ? `Start with "${highPriorityTasks[0].title}". You have ${pendingTasks.length} pending items across your workspace.`
      : `Your day is balanced. You have ${pendingTasks.length} items to complete today.`;

    res.json({
      summary,
      pendingCount: pendingTasks.length,
      highPriorityCount: highPriorityTasks.length,
      steps: suggestedSteps,
      reasons,
    });
  } catch (error) {
    console.error("AI Planner error:", error);
    res.status(500).json({ error: "Failed to generate AI plan" });
  }
});

export default router;
