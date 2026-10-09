import { useEffect, useMemo, useState } from "react";
import {
  tasksApi,
  habitsApi,
  goalsApi,
  journalApi,
  healthApi,
  plannerApi,
  authApi,
  getToken,
  setToken,
  clearToken,
  type Task,
  type Habit,
  type Goal,
  type JournalEntry,
  type HealthData,
  type PlannerData,
  type UserProfile,
} from "./api.ts";

const navItems = [
  { name: "Dashboard", icon: "⌂" },
  { name: "Tasks", icon: "✓" },
  { name: "Calendar", icon: "▣" },
  { name: "Habits", icon: "↻" },
  { name: "Health", icon: "♡" },
  { name: "Journal", icon: "✎" },
  { name: "Goals", icon: "◎" },
  { name: "Insights", icon: "◒" },
  { name: "AI Planner", icon: "✦" },
];

function App() {
  // Navigation & Core State
  const [activePage, setActivePage] = useState("Dashboard");
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(true);

  // Authentication State
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Domain Data
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [healthData, setHealthData] = useState<HealthData | null>(null);
  const [plannerData, setPlannerData] = useState<PlannerData | null>(null);

  // Modals & Forms
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showAddJournal, setShowAddJournal] = useState(false);
  const [showHealthModal, setShowHealthModal] = useState(false);

  // Edit / Delete Modals
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [editingJournal, setEditingJournal] = useState<JournalEntry | null>(null);

  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  // Form inputs for Task
  const [taskFormTitle, setTaskFormTitle] = useState("");
  const [taskFormDesc, setTaskFormDesc] = useState("");
  const [taskFormCat, setTaskFormCat] = useState("Personal");
  const [taskFormPriority, setTaskFormPriority] = useState<Task["priority"]>("Medium");
  const [taskFormTime, setTaskFormTime] = useState("Anytime");
  const [taskFormDueDate, setTaskFormDueDate] = useState("");
  const [isSavingTask, setIsSavingTask] = useState(false);

  // Load all user data
  const loadAllData = async () => {
    try {
      setLoading(true);
      setApiError("");

      const [loadedTasks, loadedHabits, loadedGoals, loadedJournal, loadedHealth, loadedPlanner] =
        await Promise.allSettled([
          tasksApi.list(),
          habitsApi.list(),
          goalsApi.list(),
          journalApi.list(),
          healthApi.get(),
          plannerApi.get(),
        ]);

      if (loadedTasks.status === "fulfilled") setTasks(loadedTasks.value);
      if (loadedHabits.status === "fulfilled") setHabits(loadedHabits.value);
      if (loadedGoals.status === "fulfilled") setGoals(loadedGoals.value);
      if (loadedJournal.status === "fulfilled") setJournalEntries(loadedJournal.value);
      if (loadedHealth.status === "fulfilled") setHealthData(loadedHealth.value);
      if (loadedPlanner.status === "fulfilled") setPlannerData(loadedPlanner.value);

      if (getToken()) {
        try {
          const profile = await authApi.me();
          setUser(profile.user);
        } catch {
          clearToken();
          setUser(null);
        }
      } else {
        setUser({ id: "cmv0oq53p0000ucqsbnp3pf11", email: "test@lifeos.local", name: "Ayushi" });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Database unavailable. Start server with `npm run server`.";
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([
      tasksApi.list(),
      habitsApi.list(),
      goalsApi.list(),
      journalApi.list(),
      healthApi.get(),
      plannerApi.get(),
    ]).then(([loadedTasks, loadedHabits, loadedGoals, loadedJournal, loadedHealth, loadedPlanner]) => {
      if (cancelled) return;
      if (loadedTasks.status === "fulfilled") setTasks(loadedTasks.value);
      if (loadedHabits.status === "fulfilled") setHabits(loadedHabits.value);
      if (loadedGoals.status === "fulfilled") setGoals(loadedGoals.value);
      if (loadedJournal.status === "fulfilled") setJournalEntries(loadedJournal.value);
      if (loadedHealth.status === "fulfilled") setHealthData(loadedHealth.value);
      if (loadedPlanner.status === "fulfilled") setPlannerData(loadedPlanner.value);

      if (getToken()) {
        authApi.me().then((profile) => {
          if (!cancelled) setUser(profile.user);
        }).catch(() => {
          clearToken();
          if (!cancelled) setUser(null);
        });
      } else {
        setUser({ id: "cmv0oq53p0000ucqsbnp3pf11", email: "test@lifeos.local", name: "Ayushi" });
      }
      setLoading(false);
    }).catch(() => {
      if (!cancelled) {
        setApiError("Database unavailable. Start server with `npm run server`.");
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Derived Statistics
  const completedTasks = useMemo(() => tasks.filter((t) => t.completed).length, [tasks]);
  const pendingTasks = useMemo(() => tasks.length - completedTasks, [tasks, completedTasks]);
  const taskCompletion = useMemo(
    () => (tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0),
    [completedTasks, tasks.length]
  );

  // Authentication Handlers
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      if (authMode === "login") {
        const res = await authApi.login(authEmail, authPassword);
        setToken(res.token);
        setUser(res.user);
      } else {
        const res = await authApi.register(authEmail, authPassword, authName);
        setToken(res.token);
        setUser(res.user);
      }
      setShowAuthModal(false);
      setAuthEmail("");
      setAuthPassword("");
      setAuthName("");
      await loadAllData();
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    clearToken();
    setUser(null);
    setShowAuthModal(true);
  };

  // Task Operations
  const openNewTaskModal = (initialDate?: string) => {
    setEditingTask(null);
    setTaskFormTitle("");
    setTaskFormDesc("");
    setTaskFormCat("Personal");
    setTaskFormPriority("Medium");
    setTaskFormTime("Anytime");
    setTaskFormDueDate(initialDate || "");
    setShowAddTask(true);
  };

  const openEditTaskModal = (task: Task) => {
    setEditingTask(task);
    setTaskFormTitle(task.title);
    setTaskFormDesc(task.description || "");
    setTaskFormCat(task.category || "Personal");
    setTaskFormPriority(task.priority || "Medium");
    setTaskFormTime(task.scheduledTime || "Anytime");
    setTaskFormDueDate(task.dueDate ? task.dueDate.split("T")[0] : "");
    setShowAddTask(true);
  };

  const handleSaveTask = async () => {
    if (!taskFormTitle.trim() || isSavingTask) return;
    try {
      setIsSavingTask(true);
      if (editingTask) {
        const updated = await tasksApi.update(editingTask.id, {
          title: taskFormTitle.trim(),
          description: taskFormDesc.trim() || null,
          category: taskFormCat,
          priority: taskFormPriority,
          scheduledTime: taskFormTime,
          dueDate: taskFormDueDate ? new Date(taskFormDueDate).toISOString() : null,
        });
        setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      } else {
        const created = await tasksApi.create({
          title: taskFormTitle.trim(),
          description: taskFormDesc.trim() || undefined,
          category: taskFormCat,
          priority: taskFormPriority,
          scheduledTime: taskFormTime,
          dueDate: taskFormDueDate ? new Date(taskFormDueDate).toISOString() : null,
        });
        setTasks((prev) => [created, ...prev]);
      }
      setShowAddTask(false);
      setEditingTask(null);
      // Refresh planner summary
      plannerApi.get().then(setPlannerData).catch(() => {});
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : "Failed to save task");
    } finally {
      setIsSavingTask(false);
    }
  };

  const handleToggleTask = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const nextCompleted = !task.completed;

    // Optimistic UI update
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t)));

    try {
      await tasksApi.update(id, { completed: nextCompleted });
      plannerApi.get().then(setPlannerData).catch(() => {});
    } catch (err: unknown) {
      // Revert optimistic update
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !nextCompleted } : t)));
      setApiError(err instanceof Error ? err.message : "Could not toggle task status");
    }
  };

  const handleDeleteTask = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    setConfirmDialog({
      title: "Delete Task",
      message: `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          await tasksApi.delete(id);
          setTasks((prev) => prev.filter((t) => t.id !== id));
          setConfirmDialog(null);
          plannerApi.get().then(setPlannerData).catch(() => {});
        } catch (err: unknown) {
          setApiError(err instanceof Error ? err.message : "Failed to delete task");
        }
      },
    });
  };

  // Habit Operations
  const handleToggleHabit = async (id: string) => {
    try {
      const updated = await habitsApi.toggle(id);
      setHabits((prev) => prev.map((h) => (h.id === id ? updated : h)));
      plannerApi.get().then(setPlannerData).catch(() => {});
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : "Failed to toggle habit");
    }
  };

  const handleDeleteHabit = (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;
    setConfirmDialog({
      title: "Delete Habit",
      message: `Are you sure you want to delete "${habit.name}" and its completion history?`,
      onConfirm: async () => {
        try {
          await habitsApi.delete(id);
          setHabits((prev) => prev.filter((h) => h.id !== id));
          setConfirmDialog(null);
        } catch (err: unknown) {
          setApiError(err instanceof Error ? err.message : "Failed to delete habit");
        }
      },
    });
  };

  // Goal Operations
  const handleUpdateGoalProgress = async (id: string, amount: number) => {
    const goal = goals.find((g) => g.id === id);
    if (!goal) return;
    const newProgress = Math.min(100, Math.max(0, goal.progress + amount));
    try {
      const updated = await goalsApi.update(id, { progress: newProgress });
      setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
      plannerApi.get().then(setPlannerData).catch(() => {});
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : "Failed to update goal progress");
    }
  };

  const handleDeleteGoal = (id: string) => {
    const goal = goals.find((g) => g.id === id);
    if (!goal) return;
    setConfirmDialog({
      title: "Delete Goal",
      message: `Are you sure you want to delete the goal "${goal.title}"?`,
      onConfirm: async () => {
        try {
          await goalsApi.delete(id);
          setGoals((prev) => prev.filter((g) => g.id !== id));
          setConfirmDialog(null);
        } catch (err: unknown) {
          setApiError(err instanceof Error ? err.message : "Failed to delete goal");
        }
      },
    });
  };

  // Journal Operations
  const handleDeleteJournal = (id: string) => {
    setConfirmDialog({
      title: "Delete Journal Entry",
      message: "Are you sure you want to delete this reflection?",
      onConfirm: async () => {
        try {
          await journalApi.delete(id);
          setJournalEntries((prev) => prev.filter((j) => j.id !== id));
          setConfirmDialog(null);
        } catch (err: unknown) {
          setApiError(err instanceof Error ? err.message : "Failed to delete entry");
        }
      },
    });
  };

  const pageSubtitle: Record<string, string> = {
    Dashboard: "Live overview of tasks, habits, and active goals",
    Tasks: "Full task management with categories, priorities, and deadlines",
    Calendar: "Interactive monthly schedule and date-linked tasks",
    Habits: "Daily routines and verified streak tracking",
    Health: "Daily wellness signals with persistent history",
    Journal: "Reflect, record thoughts, and track moods",
    Goals: "Outcome tracking and milestone progress",
    Insights: "Verified performance metrics from your real data",
    "AI Planner": "Context-aware schedule suggestions from real tasks and goals",
    Settings: "Account management, security, and preferences",
  };

  return (
    <div className="lifeos">
      <style>{`
        :root {
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          color: #17181c;
          background: #f5f6f8;
          font-synthesis: none;
        }

        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body {
          margin: 0;
          min-width: 320px;
          background: radial-gradient(circle at 85% 0%, rgba(120,91,255,.07), transparent 30%), #f5f6f8;
        }

        button, input, textarea, select { font: inherit; }
        button { -webkit-tap-highlight-color: transparent; }
        button:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible {
          outline: 3px solid rgba(109,82,217,.35);
          outline-offset: 2px;
        }

        .lifeos { min-height: 100vh; display: flex; }
        .sidebar {
          width: 245px;
          min-height: 100vh;
          background: #111216;
          color: #fff;
          padding: 25px 16px;
          display: flex;
          flex-direction: column;
          position: fixed;
          inset: 0 auto 0 0;
          z-index: 20;
        }

        .brand { display: flex; align-items: center; gap: 11px; padding: 4px 12px 29px; }
        .brand-mark {
          width: 39px;
          height: 39px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, #8b5cf6, #5b4bdb);
          font-size: 21px;
          box-shadow: 0 8px 22px rgba(108,80,220,.35);
          flex-shrink: 0;
        }
        .brand-name { font-size: 19px; font-weight: 780; letter-spacing: -.5px; }
        .brand-sub { color: #777983; font-size: 9px; margin-top: 3px; letter-spacing: .9px; text-transform: uppercase; }

        .nav-label { color: #676971; font-size: 10px; text-transform: uppercase; letter-spacing: 1.3px; padding: 0 13px 9px; }
        .nav { display: flex; flex-direction: column; gap: 4px; }
        .nav-button {
          border: 0;
          color: #a7a8ae;
          background: transparent;
          width: 100%;
          padding: 10px 13px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 12px;
          text-align: left;
          cursor: pointer;
          font-size: 13px;
          transition: .18s ease;
        }
        .nav-button:hover { background: #1c1d22; color: #fff; }
        .nav-button.active { background: #28232f; color: #fff; }
        .nav-icon { width: 21px; text-align: center; font-size: 17px; color: #96979e; }
        .nav-button.active .nav-icon { color: #a78bfa; }

        .sidebar-bottom { margin-top: auto; }
        .profile-mini {
          border-top: 1px solid #292a2f;
          margin-top: 8px;
          padding: 14px 10px 2px;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
        }
        .avatar {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: linear-gradient(135deg,#8b5cf6,#6d52d9);
          display: grid;
          place-items: center;
          color: #fff;
          font-size: 13px;
          font-weight: 700;
          flex-shrink: 0;
        }
        .profile-name { font-size: 12px; color: #dddde1; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .profile-status { font-size: 10px; color: #72747d; margin-top: 2px; }

        .main {
          margin-left: 245px;
          width: calc(100% - 245px);
          padding: 29px 34px 50px;
        }

        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 27px;
        }
        .greeting { font-size: 27px; font-weight: 780; letter-spacing: -.9px; margin: 0; }
        .date { color: #85868d; font-size: 12px; margin-top: 5px; }

        .top-actions { display: flex; gap: 9px; align-items: center; }
        .icon-button, .ghost-button, .action-btn {
          border: 1px solid #e1e2e6;
          background: #fff;
          color: #33343a;
          border-radius: 10px;
          cursor: pointer;
          transition: .15s ease;
        }
        .icon-button { width: 39px; height: 39px; font-size: 16px; }
        .action-btn {
          padding: 5px 8px;
          font-size: 12px;
          border-radius: 7px;
          background: #fafafa;
          color: #555;
        }
        .action-btn:hover { background: #f0f0f5; color: #111; }
        .action-btn.danger { color: #b42318; border-color: #fecdca; background: #fffbfa; }
        .action-btn.danger:hover { background: #fee4e2; }

        .new-button {
          border: 0;
          background: #6d52d9;
          color: #fff;
          border-radius: 10px;
          padding: 11px 15px;
          font-size: 12px;
          font-weight: 650;
          cursor: pointer;
          box-shadow: 0 5px 14px rgba(109,82,217,.2);
          transition: .18s ease;
        }
        .new-button:hover { background: #5d43c8; transform: translateY(-1px); }
        .new-button:disabled { opacity: .6; cursor: not-allowed; }

        .danger-button {
          border: 0;
          background: #d92d20;
          color: #fff;
          border-radius: 10px;
          padding: 10px 14px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .danger-button:hover { background: #b42318; }

        .hero {
          background: linear-gradient(135deg,#211d2b,#332b48);
          color: #fff;
          border-radius: 18px;
          padding: 25px 27px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 18px;
          position: relative;
          box-shadow: 0 12px 35px rgba(30,24,45,.12);
        }
        .hero-label { color: #b9a8f6; font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 700; margin-bottom: 9px; }
        .hero h2 { margin: 0; font-size: 20px; letter-spacing: -.4px; }
        .hero p { color: #b8b5c1; margin: 8px 0 0; font-size: 12px; max-width: 640px; line-height: 1.6; }
        .hero-button {
          flex-shrink: 0;
          border: 1px solid #5d526f;
          color: #e9e3ff;
          background: rgba(255,255,255,.06);
          padding: 10px 15px;
          border-radius: 9px;
          font-size: 11px;
          cursor: pointer;
        }

        .section-grid { display: grid; grid-template-columns: 1.45fr 1fr; gap: 18px; }
        .card {
          background: #fff;
          border: 1px solid #e6e7ea;
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 4px 18px rgba(20,20,30,.025);
        }
        .card-header { display: flex; justify-content: space-between; align-items: center; gap: 15px; margin-bottom: 17px; }
        .card-title { font-size: 14px; font-weight: 720; }
        .card-subtitle { color: #92939a; font-size: 11px; margin-top: 4px; }
        .card-link { color: #7259d7; font-size: 11px; cursor: pointer; background: none; border: 0; white-space: nowrap; }

        .stats-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; margin-bottom: 18px; }
        .stat-card { background: #fff; border: 1px solid #e6e7ea; border-radius: 16px; padding: 18px; }
        .stat-label { color: #898a91; font-size: 10px; letter-spacing: .3px; }
        .stat-number { font-size: 25px; font-weight: 760; margin-top: 7px; }

        .toolbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 18px; flex-wrap: wrap; }
        .section-title { font-size: 18px; font-weight: 750; margin: 0; }
        .filter-row { display: flex; gap: 8px; flex-wrap: wrap; }
        .filter {
          border: 1px solid #e1e2e6;
          background: #fff;
          border-radius: 9px;
          padding: 8px 11px;
          font-size: 11px;
          color: #55565d;
          cursor: pointer;
        }
        .filter.active { background: #f3f0ff; color: #7259d7; border-color: #ded5ff; font-weight: 600; }

        .search-input {
          border: 1px solid #e1e2e6;
          border-radius: 9px;
          padding: 7px 11px;
          font-size: 12px;
          outline: none;
          min-width: 180px;
        }

        .task { display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid #f0f0f2; }
        .task:first-of-type { border-top: 0; padding-top: 0; }
        .check {
          width: 20px;
          height: 20px;
          border: 1.5px solid #c7c8cd;
          border-radius: 6px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          background: #fff;
          cursor: pointer;
          color: #fff;
          transition: .15s ease;
        }
        .check:hover { border-color: #7259d7; }
        .check.done { background: #7259d7; border-color: #7259d7; font-size: 11px; }

        .task-info { flex: 1; min-width: 0; }
        .task-title { font-size: 12px; font-weight: 620; }
        .task.done-text .task-title { color: #999aa1; text-decoration: line-through; }
        .task-meta { display: flex; gap: 7px; margin-top: 4px; color: #94959c; font-size: 10px; flex-wrap: wrap; align-items: center; }
        .task-actions { display: flex; gap: 6px; align-items: center; }

        .priority {
          font-size: 9px;
          padding: 3px 7px;
          border-radius: 20px;
          white-space: nowrap;
          font-weight: 600;
        }
        .priority.High { background: #fee4e2; color: #b42318; }
        .priority.Medium { background: #fef0c7; color: #b54708; }
        .priority.Low { background: #ecfdf3; color: #027a48; }

        .habit { padding: 12px 0; border-top: 1px solid #f0f0f2; }
        .habit:first-of-type { border-top: 0; padding-top: 0; }
        .habit-row { display: flex; justify-content: space-between; gap: 12px; font-size: 11px; margin-bottom: 8px; align-items: center; }
        .habit-name { font-weight: 600; }
        .streak { color: #8c8d94; white-space: nowrap; font-size: 10px; }

        .progress-button {
          width: 100%;
          height: 8px;
          padding: 0;
          border: 0;
          border-radius: 20px;
          overflow: hidden;
          background: #eeeeF1;
          cursor: pointer;
          display: block;
        }
        .progress {
          height: 100%;
          background: linear-gradient(90deg,#8b73e6,#6d52d9);
          border-radius: 20px;
          transition: width .25s ease;
        }

        .bottom-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 18px; margin-top: 18px; }
        .metric { display: flex; justify-content: space-between; align-items: center; gap: 15px; }
        .metric-label { color: #898a91; font-size: 10px; margin-bottom: 7px; letter-spacing: .2px; }
        .metric-value { font-size: 23px; font-weight: 760; letter-spacing: -.8px; }
        .metric-side {
          width: 54px;
          height: 54px;
          border-radius: 50%;
          border: 5px solid #eeeafc;
          border-top-color: #735bd3;
          border-right-color: #735bd3;
          display: grid;
          place-items: center;
          font-size: 10px;
          font-weight: 700;
          color: #735bd3;
          flex-shrink: 0;
        }

        .page-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 18px; }
        .full-card { grid-column: 1 / -1; }

        .calendar { display: grid; grid-template-columns: repeat(7,1fr); gap: 8px; }
        .calendar-head { text-align: center; color: #8b8c93; font-size: 10px; padding: 5px; font-weight: 600; }
        .day {
          min-height: 88px;
          background: #fff;
          border: 1px solid #e7e8eb;
          border-radius: 11px;
          padding: 9px;
          display: flex;
          flex-direction: column;
        }
        .day.today { border-color: #a58df0; box-shadow: inset 0 0 0 1px rgba(117,88,216,.2); }
        .day.selected { border: 2px solid #7259d7; background: #fbfaff; }
        .day-number { font-size: 11px; font-weight: 700; }
        .day-event {
          margin-top: 6px;
          padding: 4px 6px;
          border-radius: 5px;
          background: #f3f0ff;
          color: #7259d7;
          font-size: 9px;
          line-height: 1.2;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .goal-card { padding: 18px; }
        .goal-card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 15px; }
        .goal-title { font-size: 13px; font-weight: 700; }
        .goal-meta { color: #92939a; font-size: 10px; margin-top: 4px; }
        .goal-progress { margin-top: 15px; }
        .goal-actions { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 12px; }

        .journal-entry { padding: 17px 0; border-top: 1px solid #f0f0f2; }
        .journal-entry:first-child { border-top: 0; padding-top: 0; }
        .journal-top { display: flex; justify-content: space-between; gap: 12px; align-items: center; }
        .journal-title { font-size: 13px; font-weight: 680; }
        .journal-date { color: #999aa1; font-size: 10px; }
        .journal-text { color: #707179; font-size: 11px; line-height: 1.6; margin-top: 7px; white-space: pre-wrap; }

        .health-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; margin-top: 15px; }
        .health-icon {
          width: 38px;
          height: 38px;
          border-radius: 11px;
          display: grid;
          place-items: center;
          background: #f3f0ff;
          color: #7259d7;
          font-size: 18px;
          margin-bottom: 14px;
        }
        .health-value { font-size: 23px; font-weight: 750; }
        .health-label { color: #92939a; font-size: 10px; margin-top: 4px; letter-spacing: .5px; }

        .insight-bar { height: 9px; border-radius: 20px; background: #eeeeF1; overflow: hidden; margin-top: 10px; }
        .insight-fill { height: 100%; background: #7259d7; border-radius: 20px; transition: width .3s ease; }

        .ai-card {
          background: linear-gradient(135deg,#211d2b,#332b48);
          color: #fff;
          border-radius: 18px;
          padding: 26px;
          position: relative;
        }
        .ai-plan { margin-top: 20px; display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; }
        .ai-step { border: 1px solid rgba(255,255,255,.12); background: rgba(255,255,255,.05); border-radius: 11px; padding: 13px; }
        .ai-step-time { color: #b9a8f6; font-size: 9px; font-weight: 700; }
        .ai-step-title { margin-top: 6px; font-size: 12px; font-weight: 650; }
        .ai-step-note { margin-top: 4px; color: #aaa6b3; font-size: 10px; line-height: 1.4; }

        .setting-row { display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 17px 0; border-top: 1px solid #f0f0f2; }
        .setting-row:first-child { border-top: 0; }
        .setting-title { font-size: 12px; font-weight: 650; }
        .setting-description { color: #92939a; font-size: 10px; margin-top: 4px; }
        .toggle {
          width: 40px;
          height: 22px;
          border: 0;
          border-radius: 20px;
          background: #d5d6da;
          padding: 3px;
          cursor: pointer;
          flex-shrink: 0;
          text-align: left;
        }
        .toggle.on { background: #7259d7; }
        .toggle-dot { display: block; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: transform .18s ease; }
        .toggle.on .toggle-dot { transform: translateX(18px); }

        .empty { text-align: center; padding: 45px 20px; color: #92939a; font-size: 12px; }
        .empty-icon { font-size: 32px; color: #8a72df; margin-bottom: 8px; }

        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(17,18,22,.55);
          display: grid;
          place-items: center;
          padding: 20px;
          z-index: 100;
        }
        .modal {
          width: min(520px,100%);
          background: #fff;
          border-radius: 17px;
          padding: 24px;
          box-shadow: 0 25px 80px rgba(0,0,0,.25);
          max-height: 90vh;
          overflow-y: auto;
        }
        .modal-header { display: flex; justify-content: space-between; align-items: center; gap: 15px; margin-bottom: 18px; }
        .modal-title { font-size: 17px; font-weight: 750; }
        .modal-close {
          width: 32px;
          height: 32px;
          border: 1px solid #e2e3e6;
          background: #fff;
          border-radius: 9px;
          cursor: pointer;
          font-size: 16px;
        }
        .form-grid { display: grid; gap: 13px; }
        .field { display: grid; gap: 6px; }
        .field label { color: #606168; font-size: 10px; font-weight: 650; }
        .field input, .field textarea, .field select {
          width: 100%;
          border: 1px solid #dedfe3;
          border-radius: 9px;
          padding: 10px 11px;
          color: #222329;
          background: #fff;
          font-size: 12px;
        }
        .field textarea { min-height: 100px; resize: vertical; }
        .modal-actions { display: flex; justify-content: flex-end; gap: 9px; margin-top: 20px; }

        .badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 8px;
          border-radius: 20px;
          font-size: 9px;
          background: #f3f0ff;
          color: #7259d7;
          font-weight: 600;
          white-space: nowrap;
        }

        .list-row { display: flex; align-items: center; gap: 14px; padding: 14px 3px; border-top: 1px solid #f0f0f2; }
        .list-row:first-child { border-top: 0; }
        .row-main { flex: 1; min-width: 0; }
        .row-title { font-size: 13px; font-weight: 650; }
        .row-description { color: #92939a; font-size: 11px; margin-top: 4px; line-height: 1.4; }

        @media (max-width: 1050px) {
          .sidebar { width: 205px; }
          .main { margin-left: 205px; width: calc(100% - 205px); padding: 25px; }
          .section-grid, .page-grid { grid-template-columns: 1fr; }
          .bottom-grid, .health-grid { grid-template-columns: repeat(2,1fr); }
          .ai-plan { grid-template-columns: 1fr; }
        }

        @media (max-width: 760px) {
          .sidebar { transform: translateX(-100%); transition: transform .22s ease; width: 245px; }
          .sidebar.mobile-open { transform: translateX(0); }
          .main { margin-left: 0; width: 100%; padding: 18px; }
          .mobile-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 17px; }
          .bottom-grid, .health-grid, .stats-grid { grid-template-columns: 1fr; }
          .hero { flex-direction: column; align-items: flex-start; }
        }
      `}</style>

      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">✦</div>
          <div>
            <div className="brand-name">Life OS</div>
            <div className="brand-sub">Personal Operating System</div>
          </div>
        </div>

        <div className="nav-label">Workspace</div>

        <nav className="nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.name}
              className={`nav-button ${activePage === item.name ? "active" : ""}`}
              onClick={() => setActivePage(item.name)}
              aria-current={activePage === item.name ? "page" : undefined}
            >
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              <span>{item.name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            className={`nav-button ${activePage === "Settings" ? "active" : ""}`}
            onClick={() => setActivePage("Settings")}
          >
            <span className="nav-icon" aria-hidden="true">⚙</span>
            <span>Settings</span>
          </button>

          <div className="profile-mini" onClick={() => setShowAuthModal(true)} title="Manage account">
            <div className="avatar">{user?.name ? user.name.charAt(0).toUpperCase() : "A"}</div>
            <div>
              <div className="profile-name">{user?.name || "My Account"}</div>
              <div className="profile-status">{user ? user.email : "Signed in"}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main">
        {apiError && (
          <div role="status" style={{ marginBottom: 18, padding: "12px 16px", borderRadius: 10, background: "#fff0f0", color: "#9d2525", fontSize: 13, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{apiError}</span>
            <button className="action-btn" onClick={() => setApiError("")}>×</button>
          </div>
        )}

        {loading && (
          <div role="status" style={{ marginBottom: 18, color: "#666", fontSize: 13 }}>
            Synchronizing with PostgreSQL database…
          </div>
        )}

        <header className="topbar">
          <div>
            <h1 className="greeting">
              {activePage === "Dashboard"
                ? `Good morning, ${user?.name || "Ayushi"}`
                : activePage}
            </h1>
            <div className="date">{pageSubtitle[activePage]}</div>
          </div>

          <div className="top-actions">
            <button className="icon-button" aria-label="Refresh Data" onClick={loadAllData} title="Refresh Data">↻</button>
            <button className="new-button" onClick={() => openNewTaskModal()}>+ Quick Add</button>
          </div>
        </header>

        {/* 1. Dashboard View */}
        {activePage === "Dashboard" && (
          <Dashboard
            tasks={tasks}
            habits={habits}
            goals={goals}
            healthData={healthData}
            plannerData={plannerData}
            taskCompletion={taskCompletion}
            navigate={(p) => setActivePage(p)}
            toggleTask={handleToggleTask}
            toggleHabit={handleToggleHabit}
          />
        )}

        {/* 2. Tasks Page */}
        {activePage === "Tasks" && (
          <TasksPage
            tasks={tasks}
            completedTasks={completedTasks}
            pendingTasks={pendingTasks}
            taskCompletion={taskCompletion}
            toggleTask={handleToggleTask}
            openAdd={() => openNewTaskModal()}
            openEdit={openEditTaskModal}
            deleteTask={handleDeleteTask}
          />
        )}

        {/* 3. Calendar Page */}
        {activePage === "Calendar" && (
          <CalendarPage
            tasks={tasks}
            openAddTaskOnDate={(dateStr) => openNewTaskModal(dateStr)}
            toggleTask={handleToggleTask}
          />
        )}

        {/* 4. Habits Page */}
        {activePage === "Habits" && (
          <HabitsPage
            habits={habits}
            toggleHabit={handleToggleHabit}
            openAdd={() => setShowAddHabit(true)}
            openEdit={(h) => setEditingHabit(h)}
            deleteHabit={handleDeleteHabit}
          />
        )}

        {/* 5. Health Page */}
        {activePage === "Health" && (
          <HealthPage
            healthData={healthData}
            openLogModal={() => setShowHealthModal(true)}
          />
        )}

        {/* 6. Journal Page */}
        {activePage === "Journal" && (
          <JournalPage
            entries={journalEntries}
            openAdd={() => setShowAddJournal(true)}
            openEdit={(j) => setEditingJournal(j)}
            deleteEntry={handleDeleteJournal}
          />
        )}

        {/* 7. Goals Page */}
        {activePage === "Goals" && (
          <GoalsPage
            goals={goals}
            updateGoalProgress={handleUpdateGoalProgress}
            openAdd={() => setShowAddGoal(true)}
            openEdit={(g) => setEditingGoal(g)}
            deleteGoal={handleDeleteGoal}
          />
        )}

        {/* 8. Insights Page */}
        {activePage === "Insights" && (
          <InsightsPage
            tasks={tasks}
            taskCompletion={taskCompletion}
            habits={habits}
            goals={goals}
          />
        )}

        {/* 9. AI Planner Page */}
        {activePage === "AI Planner" && (
          <AIPlannerPage
            plannerData={plannerData}
            navigate={(p) => setActivePage(p)}
          />
        )}

        {/* 10. Settings Page */}
        {activePage === "Settings" && (
          <SettingsPage
            user={user}
            onUpdateProfile={async (newName) => {
              const res = await authApi.updateProfile({ name: newName });
              setUser(res.user);
            }}
            onLogout={handleLogout}
            onOpenAuth={() => setShowAuthModal(true)}
          />
        )}
      </main>

      {/* Add / Edit Task Modal */}
      {showAddTask && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="task-dialog-title">
            <div className="modal-header">
              <div className="modal-title" id="task-dialog-title">
                {editingTask ? "Edit Task" : "Add Task"}
              </div>
              <button className="modal-close" onClick={() => setShowAddTask(false)}>×</button>
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="task-title">Task Title *</label>
                <input
                  id="task-title"
                  value={taskFormTitle}
                  onChange={(e) => setTaskFormTitle(e.target.value)}
                  placeholder="e.g. Finish final presentation"
                  autoFocus
                />
              </div>

              <div className="field">
                <label htmlFor="task-desc">Description</label>
                <textarea
                  id="task-desc"
                  value={taskFormDesc}
                  onChange={(e) => setTaskFormDesc(e.target.value)}
                  placeholder="Add details, links, or notes..."
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="field">
                  <label htmlFor="task-category">Category</label>
                  <select
                    id="task-category"
                    value={taskFormCat}
                    onChange={(e) => setTaskFormCat(e.target.value)}
                  >
                    <option>Personal</option>
                    <option>College</option>
                    <option>Study</option>
                    <option>Wellness</option>
                    <option>Work</option>
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    value={taskFormPriority}
                    onChange={(e) => setTaskFormPriority(e.target.value as Task["priority"])}
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="field">
                  <label htmlFor="task-time">Scheduled Time</label>
                  <input
                    id="task-time"
                    value={taskFormTime}
                    onChange={(e) => setTaskFormTime(e.target.value)}
                    placeholder="e.g. 10:00 AM"
                  />
                </div>

                <div className="field">
                  <label htmlFor="task-due-date">Due Date</label>
                  <input
                    id="task-due-date"
                    type="date"
                    value={taskFormDueDate}
                    onChange={(e) => setTaskFormDueDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button className="ghost-button" onClick={() => setShowAddTask(false)}>Cancel</button>
              <button className="new-button" onClick={handleSaveTask} disabled={isSavingTask}>
                {isSavingTask ? "Saving…" : editingTask ? "Save Changes" : "Create Task"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Habit Modal */}
      {(showAddHabit || editingHabit) && (
        <HabitModal
          habit={editingHabit}
          onClose={() => {
            setShowAddHabit(false);
            setEditingHabit(null);
          }}
          onSave={async (data) => {
            if (editingHabit) {
              const updated = await habitsApi.update(editingHabit.id, data);
              setHabits((prev) => prev.map((h) => (h.id === updated.id ? { ...h, ...updated } : h)));
            } else {
              const created = await habitsApi.create(data);
              setHabits((prev) => [...prev, created]);
            }
            setShowAddHabit(false);
            setEditingHabit(null);
          }}
        />
      )}

      {/* Add / Edit Goal Modal */}
      {(showAddGoal || editingGoal) && (
        <GoalModal
          goal={editingGoal}
          onClose={() => {
            setShowAddGoal(false);
            setEditingGoal(null);
          }}
          onSave={async (data) => {
            if (editingGoal) {
              const updated = await goalsApi.update(editingGoal.id, data);
              setGoals((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
            } else {
              const created = await goalsApi.create(data);
              setGoals((prev) => [created, ...prev]);
            }
            setShowAddGoal(false);
            setEditingGoal(null);
          }}
        />
      )}

      {/* Add / Edit Journal Modal */}
      {(showAddJournal || editingJournal) && (
        <JournalModal
          entry={editingJournal}
          onClose={() => {
            setShowAddJournal(false);
            setEditingJournal(null);
          }}
          onSave={async (data) => {
            if (editingJournal) {
              const updated = await journalApi.update(editingJournal.id, data);
              setJournalEntries((prev) => prev.map((j) => (j.id === updated.id ? updated : j)));
            } else {
              const created = await journalApi.create(data);
              setJournalEntries((prev) => [created, ...prev]);
            }
            setShowAddJournal(false);
            setEditingJournal(null);
          }}
        />
      )}

      {/* Health Tracker Modal */}
      {showHealthModal && (
        <HealthModal
          currentData={healthData?.today}
          onClose={() => setShowHealthModal(false)}
          onSave={async (data) => {
            const saved = await healthApi.save(data);
            setHealthData((prev) => (prev ? { ...prev, today: saved } : null));
            setShowHealthModal(false);
          }}
        />
      )}

      {/* Confirm Action Dialog */}
      {confirmDialog && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal" role="dialog" aria-modal="true" style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <div className="modal-title">{confirmDialog.title}</div>
              <button className="modal-close" onClick={() => setConfirmDialog(null)}>×</button>
            </div>
            <p style={{ fontSize: 13, color: "#666", lineHeight: 1.5, margin: "10px 0 20px" }}>
              {confirmDialog.message}
            </p>
            <div className="modal-actions">
              <button className="ghost-button" onClick={() => setConfirmDialog(null)}>Cancel</button>
              <button className="danger-button" onClick={confirmDialog.onConfirm}>Confirm Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal (Login / Register) */}
      {showAuthModal && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal" role="dialog" aria-modal="true" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <div className="modal-title">
                {authMode === "login" ? "Sign In to Life OS" : "Create Life OS Account"}
              </div>
              <button className="modal-close" onClick={() => setShowAuthModal(false)}>×</button>
            </div>

            {authError && (
              <div style={{ marginBottom: 12, padding: "8px 12px", borderRadius: 8, background: "#fee4e2", color: "#b42318", fontSize: 12 }}>
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="form-grid">
              {authMode === "register" && (
                <div className="field">
                  <label htmlFor="auth-name">Your Name</label>
                  <input
                    id="auth-name"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Ayushi Das"
                    required
                  />
                </div>
              )}

              <div className="field">
                <label htmlFor="auth-email">Email Address</label>
                <input
                  id="auth-email"
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="auth-password">Password</label>
                <input
                  id="auth-password"
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  required
                />
              </div>

              <div className="modal-actions" style={{ justifyContent: "space-between", alignItems: "center" }}>
                <button
                  type="button"
                  className="card-link"
                  onClick={() => {
                    setAuthMode(authMode === "login" ? "register" : "login");
                    setAuthError("");
                  }}
                >
                  {authMode === "login" ? "Need an account? Sign up" : "Already have an account? Sign in"}
                </button>
                <button type="submit" className="new-button" disabled={authLoading}>
                  {authLoading ? "Processing…" : authMode === "login" ? "Sign In" : "Register"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// Component: Dashboard
// -------------------------------------------------------------
function Dashboard({
  tasks,
  habits,
  goals,
  healthData,
  plannerData,
  taskCompletion,
  navigate,
  toggleTask,
  toggleHabit,
}: {
  tasks: Task[];
  habits: Habit[];
  goals: Goal[];
  healthData: HealthData | null;
  plannerData: PlannerData | null;
  taskCompletion: number;
  navigate: (page: string) => void;
  toggleTask: (id: string) => void;
  toggleHabit: (id: string) => void;
}) {
  const pendingTasks = tasks.filter((t) => !t.completed);
  const bestStreak = habits.length > 0 ? Math.max(...habits.map((h) => h.streak)) : 0;
  const topGoal = goals[0];

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <div className="hero-label">✦ Life OS Intelligence</div>
          <h2>{plannerData?.summary || "Your workspace is connected."}</h2>
          <p>
            You have {pendingTasks.length} pending tasks. Habit streak is at {bestStreak} days.
            {topGoal ? ` Active focus on "${topGoal.title}" (${topGoal.progress}%).` : ""}
          </p>
        </div>
        <button className="hero-button" onClick={() => navigate("AI Planner")}>
          View AI Plan →
        </button>
      </section>

      <div className="section-grid">
        <section className="card">
          <div className="card-header">
            <div className="card-title">Priority Tasks</div>
            <button className="card-link" onClick={() => navigate("Tasks")}>View all →</button>
          </div>

          {tasks.length === 0 ? (
            <div className="empty">No tasks yet. Click Quick Add to get started!</div>
          ) : (
            tasks.slice(0, 5).map((task) => (
              <div key={task.id} className={`task ${task.completed ? "done-text" : ""}`}>
                <button
                  className={`check ${task.completed ? "done" : ""}`}
                  onClick={() => toggleTask(task.id)}
                  aria-label={`Toggle ${task.title}`}
                >
                  {task.completed ? "✓" : ""}
                </button>
                <div className="task-info">
                  <div className="task-title">{task.title}</div>
                  <div className="task-meta">
                    <span>{task.category || "General"}</span>
                    <span>•</span>
                    <span>{task.scheduledTime || "Anytime"}</span>
                  </div>
                </div>
                <span className={`priority ${task.priority}`}>{task.priority}</span>
              </div>
            ))
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div className="card-title">Habit Progress</div>
            <button className="card-link" onClick={() => navigate("Habits")}>View all →</button>
          </div>

          {habits.length === 0 ? (
            <div className="empty">No habits tracked yet.</div>
          ) : (
            habits.slice(0, 4).map((habit) => (
              <div key={habit.id} className="habit">
                <div className="habit-row">
                  <span className="habit-name">{habit.name}</span>
                  <span className="streak">🔥 {habit.streak} day streak</span>
                </div>
                <button
                  className="progress-button"
                  onClick={() => toggleHabit(habit.id)}
                  aria-label={`Toggle habit ${habit.name}`}
                >
                  <div className="progress" style={{ width: `${habit.progress}%` }} />
                </button>
              </div>
            ))
          )}
        </section>
      </div>

      <div className="bottom-grid">
        <section className="card">
          <div className="metric">
            <div>
              <div className="metric-label">TASK COMPLETION</div>
              <div className="metric-value">{taskCompletion}%</div>
            </div>
            <div className="metric-side">{taskCompletion}%</div>
          </div>
        </section>

        <section className="card">
          <div className="metric">
            <div>
              <div className="metric-label">ACTIVE GOALS</div>
              <div className="metric-value">{goals.filter((g) => !g.completed).length}</div>
            </div>
            <div className="metric-side">{goals.length}</div>
          </div>
          {topGoal && (
            <div style={{ marginTop: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#888", marginBottom: 5 }}>
                <span>{topGoal.title}</span>
                <span>{topGoal.progress}%</span>
              </div>
              <div className="progress-button">
                <div className="progress" style={{ width: `${topGoal.progress}%` }} />
              </div>
            </div>
          )}
        </section>

        <section className="card">
          <div className="metric">
            <div>
              <div className="metric-label">WELLNESS TODAY</div>
              <div className="metric-value">{healthData?.today.steps || 0} steps</div>
            </div>
            <div className="metric-side">♡</div>
          </div>
          <div style={{ marginTop: 10, fontSize: 11, color: "#888" }}>
            Sleep: {healthData?.today.sleepHours || 0}h · Water: {healthData?.today.waterGlasses || 0} glasses
          </div>
        </section>
      </div>
    </>
  );
}

// -------------------------------------------------------------
// Component: TasksPage
// -------------------------------------------------------------
function TasksPage({
  tasks,
  completedTasks,
  pendingTasks,
  taskCompletion,
  toggleTask,
  openAdd,
  openEdit,
  deleteTask,
}: {
  tasks: Task[];
  completedTasks: number;
  pendingTasks: number;
  taskCompletion: number;
  toggleTask: (id: string) => void;
  openAdd: () => void;
  openEdit: (task: Task) => void;
  deleteTask: (id: string) => void;
}) {
  const [filter, setFilter] = useState<"All" | "High" | "Pending" | "Completed">("All");
  const [search, setSearch] = useState("");

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (filter === "High" && t.priority !== "High") return false;
      if (filter === "Pending" && t.completed) return false;
      if (filter === "Completed" && !t.completed) return false;
      if (search.trim() && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [tasks, filter, search]);

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">TOTAL TASKS</div>
          <div className="stat-number">{tasks.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">COMPLETED</div>
          <div className="stat-number">{completedTasks}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">PENDING</div>
          <div className="stat-number">{pendingTasks}</div>
        </div>
      </div>

      <section className="card">
        <div className="toolbar">
          <div>
            <h2 className="section-title">Task List</h2>
            <div className="card-subtitle">{taskCompletion}% complete · verified database persistence</div>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input
              type="text"
              placeholder="Search tasks…"
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="new-button" onClick={openAdd}>+ Add Task</button>
          </div>
        </div>

        <div className="filter-row" style={{ marginBottom: 14 }}>
          <button className={`filter ${filter === "All" ? "active" : ""}`} onClick={() => setFilter("All")}>All ({tasks.length})</button>
          <button className={`filter ${filter === "High" ? "active" : ""}`} onClick={() => setFilter("High")}>High Priority</button>
          <button className={`filter ${filter === "Pending" ? "active" : ""}`} onClick={() => setFilter("Pending")}>Pending ({pendingTasks})</button>
          <button className={`filter ${filter === "Completed" ? "active" : ""}`} onClick={() => setFilter("Completed")}>Completed ({completedTasks})</button>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">✓</div>
            No tasks match this filter.
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div key={task.id} className={`task ${task.completed ? "done-text" : ""}`}>
              <button
                className={`check ${task.completed ? "done" : ""}`}
                onClick={() => toggleTask(task.id)}
                aria-label={`Mark ${task.title}`}
              >
                {task.completed ? "✓" : ""}
              </button>

              <div className="task-info">
                <div className="task-title">{task.title}</div>
                {task.description && (
                  <div style={{ fontSize: 11, color: "#777", marginTop: 2 }}>{task.description}</div>
                )}
                <div className="task-meta">
                  <span className="badge">{task.category || "General"}</span>
                  <span>•</span>
                  <span>{task.scheduledTime || "Anytime"}</span>
                  {task.dueDate && (
                    <>
                      <span>•</span>
                      <span>Due {new Date(task.dueDate).toLocaleDateString()}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="task-actions">
                <span className={`priority ${task.priority}`}>{task.priority}</span>
                <button className="action-btn" onClick={() => openEdit(task)} title="Edit task">✎</button>
                <button className="action-btn danger" onClick={() => deleteTask(task.id)} title="Delete task">🗑</button>
              </div>
            </div>
          ))
        )}
      </section>
    </>
  );
}

// -------------------------------------------------------------
// Component: CalendarPage
// -------------------------------------------------------------
function CalendarPage({
  tasks,
  openAddTaskOnDate,
  toggleTask,
}: {
  tasks: Task[];
  openAddTaskOnDate: (dateStr: string) => void;
  toggleTask: (id: string) => void;
}) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayStr, setSelectedDayStr] = useState<string>(() => {
    return new Date().toISOString().split("T")[0];
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString("en-US", { month: "long" });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7; // Monday as 0

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDayStr(today.toISOString().split("T")[0]);
  };

  // Map tasks to dates
  const tasksByDate = useMemo(() => {
    const map: Record<string, Task[]> = {};
    tasks.forEach((task) => {
      if (task.dueDate) {
        const d = task.dueDate.split("T")[0];
        if (!map[d]) map[d] = [];
        map[d].push(task);
      }
    });
    return map;
  }, [tasks]);

  const selectedDateTasks = tasksByDate[selectedDayStr] || [];

  return (
    <div className="page-grid">
      <section className="card full-card">
        <div className="toolbar">
          <div>
            <h2 className="section-title">{monthName} {year}</h2>
            <div className="card-subtitle">Click any day to manage tasks scheduled for that date</div>
          </div>
          <div className="filter-row">
            <button className="filter" onClick={handlePrevMonth}>‹ Prev</button>
            <button className="filter active" onClick={handleToday}>Today</button>
            <button className="filter" onClick={handleNextMonth}>Next ›</button>
          </div>
        </div>

        <div className="calendar">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d} className="calendar-head">{d}</div>
          ))}

          {Array.from({ length: firstDayIndex }).map((_, i) => (
            <div key={`empty-${i}`} className="day" style={{ background: "#fafafa" }} />
          ))}

          {Array.from({ length: daysInMonth }, (_, i) => {
            const dayNum = i + 1;
            const mStr = String(month + 1).padStart(2, "0");
            const dStr = String(dayNum).padStart(2, "0");
            const fullDateStr = `${year}-${mStr}-${dStr}`;

            const isToday = new Date().toISOString().split("T")[0] === fullDateStr;
            const isSelected = selectedDayStr === fullDateStr;
            const dayTasks = tasksByDate[fullDateStr] || [];

            return (
              <button
                key={dayNum}
                className={`day ${isToday ? "today" : ""} ${isSelected ? "selected" : ""}`}
                onClick={() => setSelectedDayStr(fullDateStr)}
                style={{ textAlign: "left", cursor: "pointer" }}
              >
                <div className="day-number">{dayNum}</div>
                {dayTasks.slice(0, 2).map((t) => (
                  <div key={t.id} className="day-event">
                    {t.completed ? "✓ " : ""}{t.title}
                  </div>
                ))}
                {dayTasks.length > 2 && (
                  <div style={{ fontSize: 9, color: "#888", marginTop: 2 }}>
                    +{dayTasks.length - 2} more
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Schedule for {selectedDayStr}</div>
            <div className="card-subtitle">{selectedDateTasks.length} task(s) linked to this date</div>
          </div>
          <button className="new-button" onClick={() => openAddTaskOnDate(selectedDayStr)}>
            + Add on Date
          </button>
        </div>

        {selectedDateTasks.length === 0 ? (
          <div className="empty">No tasks scheduled for this date. Click "+ Add on Date" to schedule one!</div>
        ) : (
          selectedDateTasks.map((t) => (
            <div key={t.id} className={`task ${t.completed ? "done-text" : ""}`}>
              <button
                className={`check ${t.completed ? "done" : ""}`}
                onClick={() => toggleTask(t.id)}
              >
                {t.completed ? "✓" : ""}
              </button>
              <div className="task-info">
                <div className="task-title">{t.title}</div>
                <div className="task-meta">
                  <span>{t.scheduledTime || "Anytime"}</span>
                  <span>•</span>
                  <span>{t.category || "General"}</span>
                </div>
              </div>
              <span className={`priority ${t.priority}`}>{t.priority}</span>
            </div>
          ))
        )}
      </section>

      <section className="card">
        <div className="card-title">All Upcoming Deadlines</div>
        <div style={{ marginTop: 14 }}>
          {tasks.filter((t) => t.dueDate && !t.completed).length === 0 ? (
            <div className="empty">No upcoming deadlines.</div>
          ) : (
            tasks
              .filter((t) => t.dueDate && !t.completed)
              .slice(0, 5)
              .map((t) => (
                <div key={t.id} className="list-row">
                  <span className="badge">{new Date(t.dueDate!).toLocaleDateString()}</span>
                  <div className="row-main">
                    <div className="row-title">{t.title}</div>
                    <div className="row-description">{t.category} · {t.priority} priority</div>
                  </div>
                </div>
              ))
          )}
        </div>
      </section>
    </div>
  );
}

// -------------------------------------------------------------
// Component: HabitsPage
// -------------------------------------------------------------
function HabitsPage({
  habits,
  toggleHabit,
  openAdd,
  openEdit,
  deleteHabit,
}: {
  habits: Habit[];
  toggleHabit: (id: string) => void;
  openAdd: () => void;
  openEdit: (habit: Habit) => void;
  deleteHabit: (id: string) => void;
}) {
  const completedCount = habits.filter((h) => h.completed).length;
  const consistency = habits.length > 0
    ? Math.round((completedCount / habits.length) * 100)
    : 0;

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">HABITS TRACKED</div>
          <div className="stat-number">{habits.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">COMPLETED TODAY</div>
          <div className="stat-number">{completedCount}/{habits.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">TODAY'S CONSISTENCY</div>
          <div className="stat-number">{consistency}%</div>
        </div>
      </div>

      <section className="card">
        <div className="toolbar">
          <div>
            <h2 className="section-title">Daily Habits</h2>
            <div className="card-subtitle">Click the check button or progress bar to mark completion for today</div>
          </div>
          <button className="new-button" onClick={openAdd}>+ Add Habit</button>
        </div>

        {habits.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">↻</div>
            No habits yet. Click "+ Add Habit" to start building your routine!
          </div>
        ) : (
          habits.map((habit) => (
            <div key={habit.id} className="habit">
              <div className="habit-row">
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <button
                    className={`check ${habit.completed ? "done" : ""}`}
                    onClick={() => toggleHabit(habit.id)}
                    aria-label={`Toggle ${habit.name}`}
                  >
                    {habit.completed ? "✓" : ""}
                  </button>
                  <div>
                    <span className="habit-name">{habit.name}</span>
                    {habit.description && (
                      <div style={{ fontSize: 10, color: "#888" }}>{habit.description}</div>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="streak">🔥 {habit.streak} day streak</span>
                  <button className="action-btn" onClick={() => openEdit(habit)} title="Edit habit">✎</button>
                  <button className="action-btn danger" onClick={() => deleteHabit(habit.id)} title="Delete habit">🗑</button>
                </div>
              </div>

              <button
                className="progress-button"
                onClick={() => toggleHabit(habit.id)}
                aria-label={`Progress for ${habit.name}`}
              >
                <div className="progress" style={{ width: `${habit.progress}%` }} />
              </button>
            </div>
          ))
        )}
      </section>
    </>
  );
}

// -------------------------------------------------------------
// Component: HealthPage
// -------------------------------------------------------------
function HealthPage({
  healthData,
  openLogModal,
}: {
  healthData: HealthData | null;
  openLogModal: () => void;
}) {
  const today = healthData?.today || {
    date: new Date().toISOString().split("T")[0],
    sleepHours: 7.5,
    steps: 6000,
    activityMin: 30,
    waterGlasses: 6,
    notes: "",
  };

  return (
    <div className="page-grid">
      <section className="card full-card">
        <div className="toolbar">
          <div>
            <h2 className="section-title">Today's Wellness Overview</h2>
            <div className="card-subtitle">Personal wellness metrics recorded in PostgreSQL</div>
          </div>
          <button className="new-button" onClick={openLogModal}>+ Log Wellness</button>
        </div>

        <div className="health-grid">
          <div className="card">
            <div className="health-icon">◷</div>
            <div className="health-value">{today.sleepHours} hrs</div>
            <div className="health-label">SLEEP DURATION</div>
          </div>
          <div className="card">
            <div className="health-icon">♧</div>
            <div className="health-value">{today.steps.toLocaleString()}</div>
            <div className="health-label">STEPS COUNT</div>
          </div>
          <div className="card">
            <div className="health-icon">♡</div>
            <div className="health-value">{today.activityMin} mins</div>
            <div className="health-label">ACTIVE EXERCISE</div>
          </div>
          <div className="card">
            <div className="health-icon">♨</div>
            <div className="health-value">{today.waterGlasses} glasses</div>
            <div className="health-label">WATER INTAKE</div>
          </div>
        </div>

        {today.notes && (
          <div style={{ marginTop: 18, padding: 14, background: "#f8f9fc", borderRadius: 10, fontSize: 12 }}>
            <strong>Wellness Note:</strong> {today.notes}
          </div>
        )}
      </section>

      <section className="card">
        <div className="card-title">Recent Wellness History</div>
        <div style={{ marginTop: 12 }}>
          {healthData?.history && healthData.history.length > 0 ? (
            healthData.history.slice(0, 5).map((entry) => (
              <div key={entry.id} className="list-row">
                <span className="badge">{entry.date}</span>
                <div className="row-main">
                  <div className="row-title">{entry.steps.toLocaleString()} steps · {entry.sleepHours}h sleep</div>
                  <div className="row-description">{entry.activityMin}m exercise · {entry.waterGlasses} glasses water</div>
                </div>
              </div>
            ))
          ) : (
            <div className="empty">No historical entries yet. Log wellness daily to build trends!</div>
          )}
        </div>
      </section>

      <section className="card">
        <div className="card-title">Personal Note</div>
        <div style={{ fontSize: 11, color: "#777", lineHeight: 1.6, marginTop: 12 }}>
          Life OS health tracking is designed for personal mindfulness and organization. Keep your routine steady and record daily hydration, movement, and rest.
        </div>
      </section>
    </div>
  );
}

// -------------------------------------------------------------
// Component: JournalPage
// -------------------------------------------------------------
function JournalPage({
  entries,
  openAdd,
  openEdit,
  deleteEntry,
}: {
  entries: JournalEntry[];
  openAdd: () => void;
  openEdit: (j: JournalEntry) => void;
  deleteEntry: (id: string) => void;
}) {
  const [search, setSearch] = useState("");

  const filteredEntries = useMemo(() => {
    if (!search.trim()) return entries;
    const q = search.toLowerCase();
    return entries.filter(
      (e) => (e.title && e.title.toLowerCase().includes(q)) || e.content.toLowerCase().includes(q)
    );
  }, [entries, search]);

  return (
    <div className="page-grid">
      <section className="card full-card">
        <div className="toolbar">
          <div>
            <h2 className="section-title">Journal & Reflections</h2>
            <div className="card-subtitle">Track your thoughts, emotions, and daily insights</div>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input
              type="text"
              placeholder="Search reflections…"
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="new-button" onClick={openAdd}>+ New Entry</button>
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">✎</div>
            No journal entries found. Click "+ New Entry" to record your first reflection!
          </div>
        ) : (
          filteredEntries.map((entry) => (
            <div key={entry.id} className="journal-entry">
              <div className="journal-top">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 18 }}>{entry.mood || "😊"}</span>
                  <div className="journal-title">{entry.title || "Untitled Reflection"}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="journal-date">{new Date(entry.createdAt).toLocaleDateString()}</span>
                  <button className="action-btn" onClick={() => openEdit(entry)} title="Edit reflection">✎</button>
                  <button className="action-btn danger" onClick={() => deleteEntry(entry.id)} title="Delete reflection">🗑</button>
                </div>
              </div>
              <div className="journal-text">{entry.content}</div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

// -------------------------------------------------------------
// Component: GoalsPage
// -------------------------------------------------------------
function GoalsPage({
  goals,
  updateGoalProgress,
  openAdd,
  openEdit,
  deleteGoal,
}: {
  goals: Goal[];
  updateGoalProgress: (id: string, amount: number) => void;
  openAdd: () => void;
  openEdit: (goal: Goal) => void;
  deleteGoal: (id: string) => void;
}) {
  return (
    <div className="page-grid">
      <section className="card full-card">
        <div className="toolbar">
          <div>
            <h2 className="section-title">Goals & Milestones</h2>
            <div className="card-subtitle">Connect your daily tasks to high-value life goals</div>
          </div>
          <button className="new-button" onClick={openAdd}>+ Add Goal</button>
        </div>

        {goals.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">◎</div>
            No goals tracked yet. Add one to measure meaningful progress!
          </div>
        ) : (
          <div className="page-grid">
            {goals.map((goal) => (
              <div key={goal.id} className="goal-card card">
                <div className="goal-card-header">
                  <div>
                    <div className="goal-title">{goal.title}</div>
                    <div className="goal-meta">
                      {goal.category} {goal.targetDate ? `· Target ${new Date(goal.targetDate).toLocaleDateString()}` : ""}
                    </div>
                  </div>
                  <span className="badge">{goal.progress}%</span>
                </div>

                {goal.description && (
                  <div style={{ fontSize: 11, color: "#777", marginTop: 8 }}>{goal.description}</div>
                )}

                <div className="goal-progress">
                  <div className="progress-button">
                    <div className="progress" style={{ width: `${goal.progress}%` }} />
                  </div>
                </div>

                <div className="goal-actions">
                  <div style={{ display: "flex", gap: 5 }}>
                    <button className="action-btn" onClick={() => updateGoalProgress(goal.id, 5)}>+ 5%</button>
                    <button className="action-btn" onClick={() => updateGoalProgress(goal.id, 10)}>+ 10%</button>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="action-btn" onClick={() => openEdit(goal)}>✎</button>
                    <button className="action-btn danger" onClick={() => deleteGoal(goal.id)}>🗑</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// -------------------------------------------------------------
// Component: InsightsPage
// -------------------------------------------------------------
function InsightsPage({
  tasks,
  taskCompletion,
  habits,
  goals,
}: {
  tasks: Task[];
  taskCompletion: number;
  habits: Habit[];
  goals: Goal[];
}) {
  const habitAvg = habits.length > 0
    ? Math.round(habits.reduce((acc, h) => acc + h.progress, 0) / habits.length)
    : 0;

  const goalAvg = goals.length > 0
    ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length)
    : 0;

  const highPriorityPending = tasks.filter((t) => t.priority === "High" && !t.completed).length;

  return (
    <div className="page-grid">
      <section className="card">
        <div className="card-title">Task Completion Rate</div>
        <div className="metric-value" style={{ marginTop: 10 }}>{taskCompletion}%</div>
        <div className="card-subtitle">{tasks.filter((t) => t.completed).length} of {tasks.length} tasks completed</div>
        <div className="insight-bar">
          <div className="insight-fill" style={{ width: `${taskCompletion}%` }} />
        </div>
      </section>

      <section className="card">
        <div className="card-title">Habit Consistency</div>
        <div className="metric-value" style={{ marginTop: 10 }}>{habitAvg}%</div>
        <div className="card-subtitle">{habits.filter((h) => h.completed).length} of {habits.length} habits done today</div>
        <div className="insight-bar">
          <div className="insight-fill" style={{ width: `${habitAvg}%` }} />
        </div>
      </section>

      <section className="card">
        <div className="card-title">Goal Execution</div>
        <div className="metric-value" style={{ marginTop: 10 }}>{goalAvg}%</div>
        <div className="card-subtitle">Average progress across {goals.length} active goals</div>
        <div className="insight-bar">
          <div className="insight-fill" style={{ width: `${goalAvg}%` }} />
        </div>
      </section>

      <section className="card">
        <div className="card-title">Actionable Recommendation</div>
        <div className="row-title" style={{ marginTop: 14 }}>
          {highPriorityPending > 0
            ? `Focus on your ${highPriorityPending} high-priority tasks first.`
            : "No urgent backlog. Great opportunity to work on goals."}
        </div>
        <div className="row-description" style={{ marginTop: 6 }}>
          Live insights are calculated from real PostgreSQL database logs.
        </div>
      </section>
    </div>
  );
}

// -------------------------------------------------------------
// Component: AIPlannerPage
// -------------------------------------------------------------
function AIPlannerPage({
  plannerData,
  navigate,
}: {
  plannerData: PlannerData | null;
  navigate: (page: string) => void;
}) {
  return (
    <div className="page-grid">
      <section className="ai-card full-card">
        <div className="hero-label">✦ Context-Aware Life OS Planner</div>
        <h2>{plannerData?.summary || "Analyzing your tasks and goals..."}</h2>
        <p>
          Life OS schedules your focus blocks around your highest priority pending tasks, active goals, and habit routines. All recommendations are derived directly from your PostgreSQL data.
        </p>

        <div className="ai-plan">
          {plannerData?.steps && plannerData.steps.length > 0 ? (
            plannerData.steps.map((step, idx) => (
              <div key={idx} className="ai-step">
                <div className="ai-step-time">{step.time}</div>
                <div className="ai-step-title">{step.title}</div>
                <div className="ai-step-note">{step.note}</div>
              </div>
            ))
          ) : (
            <div style={{ color: "#aaa", fontSize: 12, padding: 10 }}>
              Add pending tasks and goals to generate customized timeline suggestions.
            </div>
          )}
        </div>
      </section>

      <section className="card">
        <div className="card-title">Why this plan?</div>
        {plannerData?.reasons && plannerData.reasons.length > 0 ? (
          plannerData.reasons.map((r, i) => (
            <div key={i} className="list-row">
              <span className="badge">{r.badge}</span>
              <div className="row-main">
                <div className="row-title">{r.title}</div>
                <div className="row-description">{r.description}</div>
              </div>
            </div>
          ))
        ) : (
          <div className="empty">Plan context will update as you add tasks and goals.</div>
        )}
      </section>

      <section className="card">
        <div className="card-title">Full User Control</div>
        <div className="row-description" style={{ marginTop: 12 }}>
          You stay in control. Planning recommendations do not make changes without your approval.
        </div>
        <button className="new-button" style={{ marginTop: 18 }} onClick={() => navigate("Tasks")}>
          Review Tasks →
        </button>
      </section>
    </div>
  );
}

// -------------------------------------------------------------
// Component: SettingsPage
// -------------------------------------------------------------
function SettingsPage({
  user,
  onUpdateProfile,
  onLogout,
  onOpenAuth,
}: {
  user: UserProfile | null;
  onUpdateProfile: (name: string) => Promise<void>;
  onLogout: () => void;
  onOpenAuth: () => void;
}) {
  const [nameInput, setNameInput] = useState(user?.name || "");
  const [savedMsg, setSavedMsg] = useState("");
  const [taskReminders, setTaskReminders] = useState(() => localStorage.getItem("setting_reminders") !== "false");
  const [aiSuggestions, setAiSuggestions] = useState(() => localStorage.getItem("setting_ai") !== "false");

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    await onUpdateProfile(nameInput.trim());
    setSavedMsg("Profile updated successfully!");
    setTimeout(() => setSavedMsg(""), 3000);
  };

  const toggleReminders = () => {
    const val = !taskReminders;
    setTaskReminders(val);
    localStorage.setItem("setting_reminders", String(val));
  };

  const toggleAi = () => {
    const val = !aiSuggestions;
    setAiSuggestions(val);
    localStorage.setItem("setting_ai", String(val));
  };

  return (
    <div className="page-grid">
      <section className="card">
        <div className="card-title">User Account</div>
        <div className="card-subtitle">Manage your credentials and workspace identity</div>

        {savedMsg && (
          <div style={{ marginTop: 12, padding: 8, borderRadius: 8, background: "#ecfdf3", color: "#027a48", fontSize: 12 }}>
            {savedMsg}
          </div>
        )}

        <form onSubmit={handleSaveProfile} style={{ marginTop: 16 }}>
          <div className="field">
            <label>Signed In As</label>
            <input value={user?.email || "test@lifeos.local"} disabled style={{ background: "#f5f5f7" }} />
          </div>

          <div className="field" style={{ marginTop: 12 }}>
            <label htmlFor="settings-name">Display Name</label>
            <input
              id="settings-name"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Ayushi Das"
            />
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <button type="submit" className="new-button">Save Name</button>
            <button type="button" className="ghost-button" onClick={onOpenAuth}>Switch Account</button>
            <button type="button" className="action-btn danger" onClick={onLogout}>Sign Out</button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="card-title">Preferences</div>

        <div className="setting-row">
          <div>
            <div className="setting-title">Task reminders</div>
            <div className="setting-description">Show priority reminders for upcoming work.</div>
          </div>
          <button className={`toggle ${taskReminders ? "on" : ""}`} onClick={toggleReminders}>
            <span className="toggle-dot" />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-title">AI planning suggestions</div>
            <div className="setting-description">Provide context-aware suggestions in the planner.</div>
          </div>
          <button className={`toggle ${aiSuggestions ? "on" : ""}`} onClick={toggleAi}>
            <span className="toggle-dot" />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-title">Database Health</div>
            <div className="setting-description">PostgreSQL: Connected on port 5432</div>
          </div>
          <span className="badge" style={{ background: "#ecfdf3", color: "#027a48" }}>ONLINE</span>
        </div>
      </section>
    </div>
  );
}

// -------------------------------------------------------------
// Sub-modals for Habits, Goals, Journal, Health
// -------------------------------------------------------------
function HabitModal({
  habit,
  onClose,
  onSave,
}: {
  habit: Habit | null;
  onClose: () => void;
  onSave: (data: { name: string; description?: string; frequency?: string }) => Promise<void>;
}) {
  const [name, setName] = useState(habit?.name || "");
  const [description, setDescription] = useState(habit?.description || "");
  const [frequency, setFrequency] = useState(habit?.frequency || "daily");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    await onSave({ name: name.trim(), description: description.trim() || undefined, frequency });
    setSaving(false);
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div className="modal-title">{habit ? "Edit Habit" : "Add Habit"}</div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label htmlFor="habit-name">Habit Name *</label>
            <input id="habit-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. 20 Minute Reading" autoFocus required />
          </div>
          <div className="field">
            <label htmlFor="habit-desc">Description</label>
            <input id="habit-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Read non-fiction or tech docs" />
          </div>
          <div className="field">
            <label htmlFor="habit-freq">Frequency</label>
            <select id="habit-freq" value={frequency} onChange={(e) => setFrequency(e.target.value)}>
              <option value="daily">Daily</option>
              <option value="weekdays">Weekdays</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="ghost-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="new-button" disabled={saving}>{saving ? "Saving…" : "Save Habit"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function GoalModal({
  goal,
  onClose,
  onSave,
}: {
  goal: Goal | null;
  onClose: () => void;
  onSave: (data: { title: string; description?: string; category?: string; targetDate?: string | null; progress?: number }) => Promise<void>;
}) {
  const [title, setTitle] = useState(goal?.title || "");
  const [description, setDescription] = useState(goal?.description || "");
  const [category, setCategory] = useState(goal?.category || "Personal");
  const [progress, setProgress] = useState(goal?.progress || 0);
  const [targetDate, setTargetDate] = useState(goal?.targetDate ? goal.targetDate.split("T")[0] : "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    await onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      category,
      progress: Number(progress),
      targetDate: targetDate ? new Date(targetDate).toISOString() : null,
    });
    setSaving(false);
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div className="modal-title">{goal ? "Edit Goal" : "Add Goal"}</div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label htmlFor="goal-title">Goal Title *</label>
            <input id="goal-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Master React & Node Stack" autoFocus required />
          </div>
          <div className="field">
            <label htmlFor="goal-desc">Description</label>
            <input id="goal-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Build and deploy 3 production apps" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="field">
              <label htmlFor="goal-cat">Category</label>
              <select id="goal-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option>Personal</option>
                <option>College</option>
                <option>Career</option>
                <option>Wellness</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="goal-progress">Progress ({progress}%)</label>
              <input id="goal-progress" type="range" min="0" max="100" value={progress} onChange={(e) => setProgress(Number(e.target.value))} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="goal-target">Target Date</label>
            <input id="goal-target" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
          </div>
          <div className="modal-actions">
            <button type="button" className="ghost-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="new-button" disabled={saving}>{saving ? "Saving…" : "Save Goal"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function JournalModal({
  entry,
  onClose,
  onSave,
}: {
  entry: JournalEntry | null;
  onClose: () => void;
  onSave: (data: { title?: string; content: string; mood?: string }) => Promise<void>;
}) {
  const [title, setTitle] = useState(entry?.title || "");
  const [content, setContent] = useState(entry?.content || "");
  const [mood, setMood] = useState(entry?.mood || "😊");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);
    await onSave({ title: title.trim() || undefined, content: content.trim(), mood });
    setSaving(false);
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div className="modal-title">{entry ? "Edit Reflection" : "New Reflection"}</div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 100px", gap: 12 }}>
            <div className="field">
              <label htmlFor="journal-title">Title</label>
              <input id="journal-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Productive afternoon" autoFocus />
            </div>
            <div className="field">
              <label htmlFor="journal-mood">Mood</label>
              <select id="journal-mood" value={mood} onChange={(e) => setMood(e.target.value)}>
                <option>😊</option>
                <option>🌿</option>
                <option>😐</option>
                <option>😮‍💨</option>
                <option>🔥</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="journal-content">Reflection Text *</label>
            <textarea id="journal-content" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write thoughts, learnings, or takeaways..." required />
          </div>
          <div className="modal-actions">
            <button type="button" className="ghost-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="new-button" disabled={saving}>{saving ? "Saving…" : "Save Reflection"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function HealthModal({
  currentData,
  onClose,
  onSave,
}: {
  currentData?: HealthData["today"];
  onClose: () => void;
  onSave: (data: { sleepHours?: number; steps?: number; activityMin?: number; waterGlasses?: number; notes?: string }) => Promise<void>;
}) {
  const [sleepHours, setSleepHours] = useState(currentData?.sleepHours ?? 7.5);
  const [steps, setSteps] = useState(currentData?.steps ?? 6000);
  const [activityMin, setActivityMin] = useState(currentData?.activityMin ?? 30);
  const [waterGlasses, setWaterGlasses] = useState(currentData?.waterGlasses ?? 8);
  const [notes, setNotes] = useState(currentData?.notes ?? "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave({
      sleepHours: Number(sleepHours),
      steps: Number(steps),
      activityMin: Number(activityMin),
      waterGlasses: Number(waterGlasses),
      notes: notes.trim() || undefined,
    });
    setSaving(false);
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div className="modal-title">Log Today's Wellness</div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="form-grid">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="field">
              <label htmlFor="health-sleep">Sleep (hours)</label>
              <input id="health-sleep" type="number" step="0.5" min="0" max="24" value={sleepHours} onChange={(e) => setSleepHours(Number(e.target.value))} />
            </div>
            <div className="field">
              <label htmlFor="health-steps">Steps</label>
              <input id="health-steps" type="number" step="500" min="0" value={steps} onChange={(e) => setSteps(Number(e.target.value))} />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="field">
              <label htmlFor="health-activity">Exercise (minutes)</label>
              <input id="health-activity" type="number" step="5" min="0" value={activityMin} onChange={(e) => setActivityMin(Number(e.target.value))} />
            </div>
            <div className="field">
              <label htmlFor="health-water">Water (glasses)</label>
              <input id="health-water" type="number" step="1" min="0" value={waterGlasses} onChange={(e) => setWaterGlasses(Number(e.target.value))} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="health-notes">Wellness Reflection / Notes</label>
            <input id="health-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Felt energized, well rested..." />
          </div>
          <div className="modal-actions">
            <button type="button" className="ghost-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="new-button" disabled={saving}>{saving ? "Saving…" : "Save Wellness"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
