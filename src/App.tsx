import { useEffect, useMemo, useState } from "react";

type Task = {
  id: string | number;
  title: string;
  category: string;
  time: string;
  priority: "High" | "Medium" | "Low";
  done: boolean;
};

type Habit = {
  id: number;
  name: string;
  progress: number;
  baseProgress: number;
  streak: number;
  completed: boolean;
};

type Goal = {
  id: number;
  name: string;
  category: string;
  progress: number;
  deadline: string;
};

type JournalEntry = {
  id: number;
  date: string;
  mood: string;
  title: string;
  text: string;
};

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

const API_BASE = "http://localhost:3001/api";
// Development-only account created by test-user.mjs. Replace with authenticated user ID later.
const DEV_USER_ID = "cmv0oq53p0000ucqsbnp3pf11";

type ApiTask = {
  id: string;
  title: string;
  category: string | null;
  priority: "High" | "Medium" | "Low";
  scheduledTime: string | null;
  completed: boolean;
};

function fromApiTask(task: ApiTask): Task {
  return {
    id: task.id,
    title: task.title,
    category: task.category || "Personal",
    time: task.scheduledTime || "Anytime",
    priority: task.priority || "Medium",
    done: task.completed,
  };
}

function App() {
  const [apiError, setApiError] = useState("");
  const [tasksLoaded, setTasksLoaded] = useState(false);
  const [activePage, setActivePage] = useState("Dashboard");
  const [showAddTask, setShowAddTask] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskCategory, setTaskCategory] = useState("Personal");
  const [taskPriority, setTaskPriority] =
    useState<Task["priority"]>("Medium");
  const [journalTitle, setJournalTitle] = useState("");
  const [journalText, setJournalText] = useState("");
  const [journalMood, setJournalMood] = useState("😊");

  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 1,
      title: "Complete project presentation",
      category: "College",
      time: "10:00 AM",
      priority: "High",
      done: false,
    },
    {
      id: 2,
      title: "Review database concepts",
      category: "Study",
      time: "2:00 PM",
      priority: "Medium",
      done: false,
    },
    {
      id: 3,
      title: "30 minute workout",
      category: "Wellness",
      time: "6:30 PM",
      priority: "Low",
      done: true,
    },
    {
      id: 4,
      title: "Read 20 pages",
      category: "Personal",
      time: "8:00 PM",
      priority: "Low",
      done: false,
    },
  ]);

  const [habits, setHabits] = useState<Habit[]>([
    {
      id: 1,
      name: "Drink 2L Water",
      progress: 80,
      baseProgress: 80,
      streak: 7,
      completed: false,
    },
    {
      id: 2,
      name: "Read 20 minutes",
      progress: 60,
      baseProgress: 60,
      streak: 5,
      completed: false,
    },
    {
      id: 3,
      name: "Morning Exercise",
      progress: 100,
      baseProgress: 100,
      streak: 12,
      completed: true,
    },
  ]);

  const [goals, setGoals] = useState<Goal[]>([
    {
      id: 1,
      name: "Semester Project",
      category: "College",
      progress: 72,
      deadline: "Sep 18",
    },
    {
      id: 2,
      name: "Build a consistent routine",
      category: "Wellness",
      progress: 64,
      deadline: "Sep 30",
    },
    {
      id: 3,
      name: "Complete DSA revision",
      category: "Study",
      progress: 48,
      deadline: "Oct 05",
    },
  ]);

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([
    {
      id: 1,
      date: "Sep 10",
      mood: "😊",
      title: "A productive day",
      text: "Made good progress on the Life OS prototype and kept my main priorities clear.",
    },
    {
      id: 2,
      date: "Sep 09",
      mood: "🌿",
      title: "Reset and plan",
      text: "Reviewed my goals and planned a lighter, more focused schedule.",
    },
  ]);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE}/tasks?userId=${encodeURIComponent(DEV_USER_ID)}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load tasks from the database.");
        return response.json() as Promise<ApiTask[]>;
      })
      .then((data) => {
        if (!cancelled) {
          setTasks(data.map(fromApiTask));
          setApiError("");
        }
      })
      .catch(() => {
        if (!cancelled) setApiError("Database unavailable. Start the backend with `npm run server`.");
      })
      .finally(() => { if (!cancelled) setTasksLoaded(true); });
    return () => { cancelled = true; };
  }, []);

  const completedTasks = tasks.filter((task) => task.done).length;
  const pendingTasks = tasks.length - completedTasks;

  const taskCompletion = useMemo(
    () => Math.round((completedTasks / tasks.length) * 100),
    [completedTasks, tasks.length]
  );

  const toggleTask = async (id: string | number) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    const nextDone = !task.done;
    setTasks((current) => current.map((item) => item.id === id ? { ...item, done: nextDone } : item));
    if (typeof id === "number") return; // sample fallback tasks are not stored in PostgreSQL
    try {
      const response = await fetch(`${API_BASE}/tasks/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: DEV_USER_ID, completed: nextDone }),
      });
      if (!response.ok) throw new Error("Update failed");
      setApiError("");
    } catch {
      setTasks((current) => current.map((item) => item.id === id ? { ...item, done: !nextDone } : item));
      setApiError("Could not save task status. Check that the backend is running.");
    }
  };

  const toggleHabit = (id: number) => {
    setHabits((current) =>
      current.map((habit) =>
        habit.id === id
          ? {
              ...habit,
              completed: !habit.completed,
              progress: !habit.completed ? 100 : habit.baseProgress,
              streak: !habit.completed ? habit.streak + 1 : Math.max(0, habit.streak - 1),
            }
          : habit
      )
    );
  };

  const updateGoal = (id: number, amount: number) => {
    setGoals((current) =>
      current.map((goal) =>
        goal.id === id
          ? { ...goal, progress: Math.min(100, goal.progress + amount) }
          : goal
      )
    );
  };

  const addTask = async () => {
    if (!taskTitle.trim()) return;
    try {
      const response = await fetch(`${API_BASE}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: DEV_USER_ID,
          title: taskTitle.trim(),
          category: taskCategory,
          priority: taskPriority,
          scheduledTime: "Anytime",
        }),
      });
      if (!response.ok) throw new Error("Create failed");
      const created = await response.json() as ApiTask;
      setTasks((current) => [...current, fromApiTask(created)]);
      setApiError("");
      setTaskTitle("");
      setTaskCategory("Personal");
      setTaskPriority("Medium");
      setShowAddTask(false);
    } catch {
      setApiError("Could not save the task. Make sure the backend and database are running.");
    }
  };

  const addJournalEntry = () => {
    if (!journalTitle.trim() || !journalText.trim()) return;

    setJournalEntries((current) => [
      {
        id: Date.now(),
        date: "Today",
        mood: journalMood,
        title: journalTitle.trim(),
        text: journalText.trim(),
      },
      ...current,
    ]);

    setJournalTitle("");
    setJournalText("");
    setJournalMood("😊");
    setShowJournal(false);
  };

  const pageSubtitle: Record<string, string> = {
    Dashboard: "Thursday, September 10 · Your day at a glance",
    Tasks: "Plan, prioritize and complete your work",
    Calendar: "Your schedule and upcoming activities",
    Habits: "Build consistency through small daily actions",
    Health: "A simple view of your wellness",
    Journal: "Reflect, record and understand your days",
    Goals: "Turn intentions into measurable progress",
    Insights: "Understand patterns across your life",
    "AI Planner": "Context-aware planning powered by Life OS",
    Settings: "Manage your preferences and account",
  };

  const navigate = (page: string) => setActivePage(page);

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
          background:
            radial-gradient(circle at 85% 0%, rgba(120,91,255,.07), transparent 30%),
            #f5f6f8;
        }

        button, input, textarea, select { font: inherit; }

        button { -webkit-tap-highlight-color: transparent; }

        button:focus-visible,
        input:focus-visible,
        textarea:focus-visible,
        select:focus-visible {
          outline: 3px solid rgba(109,82,217,.35);
          outline-offset: 2px;
        }

        .lifeos {
          min-height: 100vh;
          display: flex;
        }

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

        .brand {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 4px 12px 29px;
        }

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

        .brand-name {
          font-size: 19px;
          font-weight: 780;
          letter-spacing: -.5px;
        }

        .brand-sub {
          color: #777983;
          font-size: 9px;
          margin-top: 3px;
          letter-spacing: .9px;
          text-transform: uppercase;
          line-height: 1.5;
        }

        .nav-label {
          color: #676971;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 1.3px;
          padding: 0 13px 9px;
        }

        .nav {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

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

        .nav-button:hover {
          background: #1c1d22;
          color: #fff;
        }

        .nav-button.active {
          background: #28232f;
          color: #fff;
        }

        .nav-icon {
          width: 21px;
          text-align: center;
          font-size: 17px;
          color: #96979e;
        }

        .nav-button.active .nav-icon { color: #a78bfa; }

        .sidebar-bottom { margin-top: auto; }

        .profile-mini {
          border-top: 1px solid #292a2f;
          margin-top: 5px;
          padding: 16px 10px 2px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .avatar {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: linear-gradient(135deg,#f4c4a1,#a87968);
          display: grid;
          place-items: center;
          color: #fff;
          font-size: 13px;
          font-weight: 700;
          flex-shrink: 0;
        }

        .profile-name { font-size: 12px; color: #dddde1; font-weight: 600; }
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

        .greeting {
          font-size: 27px;
          font-weight: 780;
          letter-spacing: -.9px;
          margin: 0;
        }

        .date {
          color: #85868d;
          font-size: 12px;
          margin-top: 5px;
        }

        .top-actions {
          display: flex;
          gap: 9px;
          align-items: center;
        }

        .icon-button,
        .ghost-button {
          border: 1px solid #e1e2e6;
          background: #fff;
          color: #33343a;
          border-radius: 10px;
          cursor: pointer;
        }

        .icon-button {
          width: 39px;
          height: 39px;
          font-size: 16px;
        }

        .icon-button:hover,
        .ghost-button:hover { background: #fafafa; }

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
          overflow: hidden;
          position: relative;
          box-shadow: 0 12px 35px rgba(30,24,45,.12);
        }

        .hero::after {
          content: "";
          position: absolute;
          width: 280px;
          height: 280px;
          border-radius: 50%;
          background: rgba(168,139,250,.09);
          right: 70px;
          top: -145px;
        }

        .hero-content { position: relative; z-index: 2; }

        .hero-label {
          color: #b9a8f6;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          font-weight: 700;
          margin-bottom: 9px;
        }

        .hero h2 {
          margin: 0;
          font-size: 20px;
          letter-spacing: -.4px;
        }

        .hero p {
          color: #b8b5c1;
          margin: 8px 0 0;
          font-size: 12px;
          max-width: 640px;
          line-height: 1.6;
        }

        .hero-button {
          position: relative;
          z-index: 2;
          flex-shrink: 0;
          border: 1px solid #5d526f;
          color: #e9e3ff;
          background: rgba(255,255,255,.06);
          padding: 10px 15px;
          border-radius: 9px;
          font-size: 11px;
          cursor: pointer;
        }

        .section-grid {
          display: grid;
          grid-template-columns: 1.45fr 1fr;
          gap: 18px;
        }

        .card {
          background: #fff;
          border: 1px solid #e6e7ea;
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 4px 18px rgba(20,20,30,.025);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 17px;
        }

        .card-title { font-size: 14px; font-weight: 720; }
        .card-subtitle { color: #92939a; font-size: 11px; margin-top: 4px; }

        .card-link {
          color: #7259d7;
          font-size: 11px;
          cursor: pointer;
          background: none;
          border: 0;
          white-space: nowrap;
        }

        .task {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px 0;
          border-top: 1px solid #f0f0f2;
        }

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
          padding: 0;
          color: #fff;
          transition: .15s ease;
        }

        .check:hover { border-color: #7259d7; }

        .check.done {
          background: #7259d7;
          border-color: #7259d7;
          font-size: 11px;
        }

        .task-info { flex: 1; min-width: 0; }
        .task-title { font-size: 12px; font-weight: 620; }
        .task.done-text .task-title { color: #999aa1; text-decoration: line-through; }

        .task-meta {
          display: flex;
          gap: 7px;
          margin-top: 4px;
          color: #94959c;
          font-size: 10px;
          flex-wrap: wrap;
        }

        .priority {
          font-size: 9px;
          padding: 4px 8px;
          border-radius: 20px;
          background: #f3f0ff;
          color: #7259d7;
          white-space: nowrap;
        }

        .habit {
          padding: 12px 0;
          border-top: 1px solid #f0f0f2;
        }

        .habit:first-of-type { border-top: 0; padding-top: 0; }

        .habit-row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          font-size: 11px;
          margin-bottom: 8px;
        }

        .habit-name { font-weight: 600; }
        .streak { color: #8c8d94; white-space: nowrap; }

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

        .bottom-grid {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 18px;
          margin-top: 18px;
        }

        .metric {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
        }

        .metric-label {
          color: #898a91;
          font-size: 10px;
          margin-bottom: 7px;
          letter-spacing: .2px;
        }

        .metric-value {
          font-size: 23px;
          font-weight: 760;
          letter-spacing: -.8px;
        }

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

        .goal-bar { margin-top: 13px; }
        .goal-info {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          font-size: 10px;
          color: #7d7e85;
          margin-bottom: 6px;
        }

        .page-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 18px;
        }

        .full-card { grid-column: 1 / -1; }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 16px;
          margin-bottom: 18px;
        }

        .stat-card {
          background: #fff;
          border: 1px solid #e6e7ea;
          border-radius: 16px;
          padding: 18px;
        }

        .stat-label {
          color: #898a91;
          font-size: 10px;
          letter-spacing: .3px;
        }

        .stat-number {
          font-size: 25px;
          font-weight: 760;
          margin-top: 7px;
        }

        .section-title {
          font-size: 18px;
          font-weight: 750;
          margin: 0;
        }

        .toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 18px;
        }

        .filter-row {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .filter {
          border: 1px solid #e1e2e6;
          background: #fff;
          border-radius: 9px;
          padding: 8px 11px;
          font-size: 11px;
          color: #55565d;
          cursor: pointer;
        }

        .filter.active {
          background: #f3f0ff;
          color: #7259d7;
          border-color: #ded5ff;
        }

        .list-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 16px 3px;
          border-top: 1px solid #f0f0f2;
        }

        .list-row:first-child { border-top: 0; }

        .row-main { flex: 1; min-width: 0; }
        .row-title { font-size: 13px; font-weight: 650; }
        .row-description { color: #92939a; font-size: 11px; margin-top: 4px; line-height: 1.5; }

        .badge {
          display: inline-flex;
          align-items: center;
          padding: 5px 8px;
          border-radius: 20px;
          font-size: 9px;
          background: #f3f0ff;
          color: #7259d7;
          white-space: nowrap;
        }

        .calendar {
          display: grid;
          grid-template-columns: repeat(7,1fr);
          gap: 8px;
        }

        .calendar-head {
          text-align: center;
          color: #8b8c93;
          font-size: 10px;
          padding: 5px;
        }

        .day {
          min-height: 88px;
          background: #fff;
          border: 1px solid #e7e8eb;
          border-radius: 11px;
          padding: 9px;
        }

        .day.today {
          border-color: #a58df0;
          box-shadow: inset 0 0 0 1px rgba(117,88,216,.12);
        }

        .day-number {
          font-size: 11px;
          font-weight: 700;
        }

        .day-event {
          margin-top: 10px;
          padding: 5px 6px;
          border-radius: 6px;
          background: #f3f0ff;
          color: #7259d7;
          font-size: 9px;
          line-height: 1.3;
        }

        .week-label {
          color: #92939a;
          font-size: 11px;
          margin-bottom: 12px;
        }

        .goal-card { padding: 18px; }

        .goal-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
        }

        .goal-title { font-size: 13px; font-weight: 700; }
        .goal-meta { color: #92939a; font-size: 10px; margin-top: 4px; }

        .goal-progress { margin-top: 15px; }

        .goal-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-top: 10px;
        }

        .small-button {
          border: 1px solid #dedfe3;
          background: #fff;
          color: #66676d;
          padding: 6px 9px;
          border-radius: 8px;
          font-size: 10px;
          cursor: pointer;
        }

        .small-button:hover { background: #fafafa; }

        .journal-entry {
          padding: 17px 0;
          border-top: 1px solid #f0f0f2;
        }

        .journal-entry:first-child { border-top: 0; padding-top: 0; }

        .journal-top {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          align-items: center;
        }

        .journal-title { font-size: 13px; font-weight: 680; }
        .journal-date { color: #999aa1; font-size: 10px; }

        .journal-text {
          color: #707179;
          font-size: 11px;
          line-height: 1.6;
          margin-top: 7px;
        }

        .health-grid {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 16px;
        }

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
        .health-label { color: #92939a; font-size: 10px; margin-top: 4px; }

        .insight-bar {
          height: 9px;
          border-radius: 20px;
          background: #eeeeF1;
          overflow: hidden;
          margin-top: 10px;
        }

        .insight-fill {
          height: 100%;
          background: #7259d7;
          border-radius: 20px;
        }

        .ai-card {
          background: linear-gradient(135deg,#211d2b,#332b48);
          color: #fff;
          border-radius: 18px;
          padding: 26px;
          position: relative;
          overflow: hidden;
        }

        .ai-card::after {
          content: "";
          position: absolute;
          width: 250px;
          height: 250px;
          border-radius: 50%;
          right: -80px;
          top: -130px;
          background: rgba(168,139,250,.1);
        }

        .ai-label {
          color: #b9a8f6;
          font-size: 10px;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          font-weight: 700;
        }

        .ai-card h2 {
          margin: 10px 0 8px;
          font-size: 21px;
          position: relative;
          z-index: 1;
        }

        .ai-card p {
          color: #c4c0ca;
          font-size: 12px;
          line-height: 1.7;
          max-width: 720px;
          position: relative;
          z-index: 1;
        }

        .ai-plan {
          margin-top: 20px;
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 10px;
          position: relative;
          z-index: 1;
        }

        .ai-step {
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.05);
          border-radius: 11px;
          padding: 13px;
        }

        .ai-step-time { color: #b9a8f6; font-size: 9px; font-weight: 700; }
        .ai-step-title { margin-top: 6px; font-size: 11px; font-weight: 650; }
        .ai-step-note { margin-top: 4px; color: #aaa6b3; font-size: 9px; line-height: 1.4; }

        .setting-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 17px 0;
          border-top: 1px solid #f0f0f2;
        }

        .setting-row:first-child { border-top: 0; }

        .setting-title { font-size: 12px; font-weight: 650; }
        .setting-description { color: #92939a; font-size: 10px; margin-top: 4px; line-height: 1.5; }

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
        .toggle-dot {
          display: block;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #fff;
          transition: transform .18s ease;
        }
        .toggle.on .toggle-dot { transform: translateX(18px); }

        .empty {
          text-align: center;
          padding: 55px 20px;
          color: #92939a;
          font-size: 12px;
        }

        .empty-icon {
          font-size: 36px;
          color: #8a72df;
          margin-bottom: 10px;
        }

        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(17,18,22,.48);
          display: grid;
          place-items: center;
          padding: 20px;
          z-index: 100;
        }

        .modal {
          width: min(500px,100%);
          background: #fff;
          border-radius: 17px;
          padding: 23px;
          box-shadow: 0 25px 80px rgba(0,0,0,.2);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 18px;
        }

        .modal-title { font-size: 17px; font-weight: 750; }

        .modal-close {
          width: 32px;
          height: 32px;
          border: 1px solid #e2e3e6;
          background: #fff;
          border-radius: 9px;
          cursor: pointer;
        }

        .form-grid { display: grid; gap: 13px; }

        .field { display: grid; gap: 6px; }

        .field label {
          color: #606168;
          font-size: 10px;
          font-weight: 650;
        }

        .field input,
        .field textarea,
        .field select {
          width: 100%;
          border: 1px solid #dedfe3;
          border-radius: 9px;
          padding: 10px 11px;
          color: #222329;
          background: #fff;
          font-size: 12px;
        }

        .field textarea { min-height: 125px; resize: vertical; }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 9px;
          margin-top: 18px;
        }

        .ghost-button { padding: 10px 14px; font-size: 11px; }

        .mobile-top {
          display: none;
        }

        @media (max-width: 1050px) {
          .sidebar { width: 205px; }
          .main {
            margin-left: 205px;
            width: calc(100% - 205px);
            padding: 25px;
          }

          .section-grid,
          .page-grid { grid-template-columns: 1fr; }

          .bottom-grid,
          .health-grid { grid-template-columns: repeat(2,1fr); }

          .ai-plan { grid-template-columns: 1fr; }
        }

        @media (max-width: 760px) {
          .sidebar {
            position: fixed;
            width: 245px;
            transform: translateX(-100%);
            transition: transform .22s ease;
          }

          .sidebar.mobile-open { transform: translateX(0); }

          .main {
            margin-left: 0;
            width: 100%;
            padding: 18px;
          }

          .mobile-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 17px;
          }

          .mobile-brand {
            display: flex;
            align-items: center;
            gap: 9px;
            font-weight: 750;
          }

          .mobile-brand-mark {
            width: 32px;
            height: 32px;
            border-radius: 10px;
            background: #7259d7;
            color: #fff;
            display: grid;
            place-items: center;
          }

          .mobile-menu {
            width: 38px;
            height: 38px;
            border: 1px solid #e1e2e6;
            border-radius: 10px;
            background: #fff;
            cursor: pointer;
          }

          .topbar { margin-bottom: 20px; }
          .top-actions .icon-button { display: none; }
          .greeting { font-size: 23px; }

          .hero {
            align-items: flex-start;
            flex-direction: column;
            padding: 22px;
          }

          .bottom-grid,
          .health-grid,
          .stats-grid { grid-template-columns: 1fr; }

          .calendar { gap: 4px; }
          .day { min-height: 65px; padding: 6px; }
          .day-event { display: none; }

          .page-grid { gap: 14px; }

          .toolbar {
            align-items: flex-start;
            flex-direction: column;
          }
        }

        @media (max-width: 500px) {
          .main { padding: 14px; }

          .date { font-size: 10px; }

          .new-button { padding: 10px 11px; }

          .card { padding: 16px; }

          .hero h2 { font-size: 18px; }

          .hero p { font-size: 11px; }

          .calendar-head { font-size: 8px; }

          .day-number { font-size: 10px; }

          .task { gap: 9px; }

          .priority { display: none; }

          .setting-row {
            align-items: flex-start;
          }
        }
      `}</style>

      <Sidebar
        activePage={activePage}
        navigate={navigate}
      />

      <main className="main">
        {apiError && <div role="status" style={{ margin: "12px 24px", padding: "10px 14px", borderRadius: 10, background: "#fff0f0", color: "#9d2525", fontSize: 13 }}>{apiError}</div>}
        {!tasksLoaded && <div role="status" style={{ margin: "12px 24px", color: "#666", fontSize: 13 }}>Connecting to your saved tasks…</div>}
        <div className="mobile-top">
          <div className="mobile-brand">
            <div className="mobile-brand-mark">✦</div>
            Life OS
          </div>
          <button
            className="mobile-menu"
            onClick={() => document.querySelector(".sidebar")?.classList.toggle("mobile-open")}
            aria-label="Open navigation"
          >
            ☰
          </button>
        </div>

        <header className="topbar">
          <div>
            <h1 className="greeting">
              {activePage === "Dashboard" ? "Good morning, Ayushi" : activePage}
            </h1>
            <div className="date">{pageSubtitle[activePage]}</div>
          </div>

          <div className="top-actions">
            <button className="icon-button" aria-label="Notifications">♢</button>
            <button className="icon-button" aria-label="Search">⌕</button>
            <button className="new-button" onClick={() => setShowAddTask(true)}>
              + Quick Add
            </button>
          </div>
        </header>

        {activePage === "Dashboard" && (
          <Dashboard
            tasks={tasks}
            habits={habits}
            taskCompletion={taskCompletion}
            completedTasks={completedTasks}
            navigate={navigate}
            toggleTask={toggleTask}
            toggleHabit={toggleHabit}
          />
        )}

        {activePage === "Tasks" && (
          <TasksPage
            tasks={tasks}
            completedTasks={completedTasks}
            pendingTasks={pendingTasks}
            taskCompletion={taskCompletion}
            toggleTask={toggleTask}
            openAdd={() => setShowAddTask(true)}
          />
        )}

        {activePage === "Calendar" && <CalendarPage tasks={tasks} />}

        {activePage === "Habits" && (
          <HabitsPage habits={habits} toggleHabit={toggleHabit} />
        )}

        {activePage === "Health" && <HealthPage />}

        {activePage === "Journal" && (
          <JournalPage
            entries={journalEntries}
            openJournal={() => setShowJournal(true)}
          />
        )}

        {activePage === "Goals" && (
          <GoalsPage goals={goals} updateGoal={updateGoal} />
        )}

        {activePage === "Insights" && (
          <InsightsPage
            taskCompletion={taskCompletion}
            habits={habits}
            goals={goals}
          />
        )}

        {activePage === "AI Planner" && (
          <AIPlannerPage navigate={navigate} />
        )}

        {activePage === "Settings" && <SettingsPage />}
      </main>

      {showAddTask && (
        <div className="modal-backdrop" role="presentation">
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-task-title"
          >
            <div className="modal-header">
              <div className="modal-title" id="add-task-title">Add a task</div>
              <button
                className="modal-close"
                onClick={() => setShowAddTask(false)}
                aria-label="Close add task dialog"
              >
                ×
              </button>
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="task-title">Task name</label>
                <input
                  id="task-title"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Finish assignment"
                  autoFocus
                />
              </div>

              <div className="field">
                <label htmlFor="task-category">Category</label>
                <select
                  id="task-category"
                  value={taskCategory}
                  onChange={(e) => setTaskCategory(e.target.value)}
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
                  value={taskPriority}
                  onChange={(e) =>
                    setTaskPriority(e.target.value as Task["priority"])
                  }
                >
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="ghost-button"
                onClick={() => setShowAddTask(false)}
              >
                Cancel
              </button>
              <button className="new-button" onClick={addTask}>
                Add Task
              </button>
            </div>
          </div>
        </div>
      )}

      {showJournal && (
        <div className="modal-backdrop" role="presentation">
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="journal-title"
          >
            <div className="modal-header">
              <div className="modal-title" id="journal-title">New journal entry</div>
              <button
                className="modal-close"
                onClick={() => setShowJournal(false)}
                aria-label="Close journal dialog"
              >
                ×
              </button>
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="journal-entry-title">Title</label>
                <input
                  id="journal-entry-title"
                  value={journalTitle}
                  onChange={(e) => setJournalTitle(e.target.value)}
                  placeholder="How was today?"
                  autoFocus
                />
              </div>

              <div className="field">
                <label htmlFor="journal-mood">Mood</label>
                <select
                  id="journal-mood"
                  value={journalMood}
                  onChange={(e) => setJournalMood(e.target.value)}
                >
                  <option>😊</option>
                  <option>🌿</option>
                  <option>😐</option>
                  <option>😮‍💨</option>
                  <option>🔥</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="journal-text">Reflection</label>
                <textarea
                  id="journal-text"
                  value={journalText}
                  onChange={(e) => setJournalText(e.target.value)}
                  placeholder="Write a few thoughts..."
                />
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="ghost-button"
                onClick={() => setShowJournal(false)}
              >
                Cancel
              </button>
              <button className="new-button" onClick={addJournalEntry}>
                Save Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Sidebar({
  activePage,
  navigate,
}: {
  activePage: string;
  navigate: (page: string) => void;
}) {
  return (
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
            onClick={() => navigate(item.name)}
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
          onClick={() => navigate("Settings")}
        >
          <span className="nav-icon" aria-hidden="true">⚙</span>
          <span>Settings</span>
        </button>

        <div className="profile-mini">
          <div className="avatar">A</div>
          <div>
            <div className="profile-name">My Life</div>
            <div className="profile-status">Personal workspace</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function Dashboard({
  tasks,
  habits,
  taskCompletion,
  navigate,
  toggleTask,
  toggleHabit,
}: {
  tasks: Task[];
  habits: Habit[];
  taskCompletion: number;
  completedTasks: number;
  navigate: (page: string) => void;
  toggleTask: (id: string | number) => void;
  toggleHabit: (id: number) => void;
}) {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <div className="hero-label">✦ Life OS Intelligence</div>
          <h2>Your day is manageable. Start with the presentation.</h2>
          <p>
            You have {tasks.filter((t) => !t.done).length} pending tasks today.
            Your habit streak is strong, and your project deadline is approaching.
          </p>
        </div>
        <button className="hero-button" onClick={() => navigate("AI Planner")}>
          View AI Plan →
        </button>
      </section>

      <div className="section-grid">
        <section className="card">
          <div className="card-header">
            <div className="card-title">Today's Tasks</div>
            <button className="card-link" onClick={() => navigate("Tasks")}>
              View all →
            </button>
          </div>

          {tasks.slice(0, 4).map((task) => (
            <TaskRow key={task.id} task={task} toggleTask={toggleTask} />
          ))}
        </section>

        <section className="card">
          <div className="card-header">
            <div className="card-title">Habit Progress</div>
            <button className="card-link" onClick={() => navigate("Habits")}>
              View all →
            </button>
          </div>

          {habits.map((habit) => (
            <HabitRow
              key={habit.id}
              habit={habit}
              toggleHabit={toggleHabit}
            />
          ))}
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
              <div className="metric-value">4</div>
            </div>
            <div className="metric-side">4</div>
          </div>

          <div className="goal-bar">
            <div className="goal-info">
              <span>Semester Project</span>
              <span>72%</span>
            </div>
            <div className="progress-button" aria-hidden="true">
              <div className="progress" style={{ width: "72%" }} />
            </div>
          </div>
        </section>

        <section className="card">
          <div className="metric">
            <div>
              <div className="metric-label">CURRENT STREAK</div>
              <div className="metric-value">
                {Math.max(...habits.map((h) => h.streak))} days
              </div>
            </div>
            <div className="metric-side">🔥</div>
          </div>
        </section>
      </div>

      <div style={{ marginTop: 18 }}>
        <section className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Today at a glance</div>
              <div className="card-subtitle">
                One place to see your current priorities.
              </div>
            </div>
          </div>

          <div className="page-grid">
            <div>
              <div className="list-row">
                <span className="badge">NEXT</span>
                <div className="row-main">
                  <div className="row-title">Complete project presentation</div>
                  <div className="row-description">High priority · 10:00 AM</div>
                </div>
              </div>
              <div className="list-row">
                <span className="badge">GOAL</span>
                <div className="row-main">
                  <div className="row-title">Semester Project</div>
                  <div className="row-description">72% complete · Due Sep 18</div>
                </div>
              </div>
            </div>

            <div>
              <div className="list-row">
                <span className="badge">HABIT</span>
                <div className="row-main">
                  <div className="row-title">Morning Exercise</div>
                  <div className="row-description">12 day streak · completed</div>
                </div>
              </div>
              <div className="list-row">
                <span className="badge">AI</span>
                <div className="row-main">
                  <div className="row-title">Protect your 6:00–8:00 PM focus block</div>
                  <div className="row-description">Life OS recommends using it for your highest-value task.</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

function TaskRow({
  task,
  toggleTask,
}: {
  task: Task;
  toggleTask: (id: string | number) => void;
}) {
  return (
    <div className={`task ${task.done ? "done-text" : ""}`}>
      <button
        className={`check ${task.done ? "done" : ""}`}
        onClick={() => toggleTask(task.id)}
        aria-label={`Mark ${task.title} as ${task.done ? "incomplete" : "complete"}`}
      >
        {task.done ? "✓" : ""}
      </button>

      <div className="task-info">
        <div className="task-title">{task.title}</div>
        <div className="task-meta">
          <span>{task.category}</span>
          <span>•</span>
          <span>{task.time}</span>
        </div>
      </div>

      <span className="priority">{task.priority}</span>
    </div>
  );
}

function HabitRow({
  habit,
  toggleHabit,
}: {
  habit: Habit;
  toggleHabit: (id: number) => void;
}) {
  return (
    <div className="habit">
      <div className="habit-row">
        <span className="habit-name">{habit.name}</span>
        <span className="streak">
          🔥 {habit.streak} day streak
        </span>
      </div>

      <button
        className="progress-button"
        onClick={() => toggleHabit(habit.id)}
        aria-label={`Mark ${habit.name} as ${habit.completed ? "incomplete" : "complete"}`}
      >
        <div className="progress" style={{ width: `${habit.progress}%` }} />
      </button>
    </div>
  );
}

function TasksPage({
  tasks,
  completedTasks,
  pendingTasks,
  taskCompletion,
  toggleTask,
  openAdd,
}: {
  tasks: Task[];
  completedTasks: number;
  pendingTasks: number;
  taskCompletion: number;
  toggleTask: (id: string | number) => void;
  openAdd: () => void;
}) {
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
            <h2 className="section-title">Today's Tasks</h2>
            <div className="card-subtitle">
              {taskCompletion}% complete · keep your priorities visible.
            </div>
          </div>
          <button className="new-button" onClick={openAdd}>+ Add Task</button>
        </div>

        <div className="filter-row" style={{ marginBottom: 8 }}>
          <button className="filter active">All</button>
          <button className="filter">High Priority</button>
          <button className="filter">Completed</button>
        </div>

        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} toggleTask={toggleTask} />
        ))}
      </section>
    </>
  );
}

function CalendarPage({ tasks }: { tasks: Task[] }) {
  const [selectedDay, setSelectedDay] = useState(10);
  const [monthOffset, setMonthOffset] = useState(0);

  const date = new Date(2026, 8 + monthOffset, 1);
  const monthName = date.toLocaleString("en-US", { month: "long" });
  const year = date.getFullYear();
  const daysInMonth = new Date(year, date.getMonth() + 1, 0).getDate();
  const firstDay = (date.getDay() + 6) % 7;

  const events: Record<number, { title: string; type: string }[]> = {
    10: [
      { title: "Project presentation", type: "Task" },
      { title: "Morning Exercise", type: "Habit" },
    ],
    11: [{ title: "Database review", type: "Task" }],
    15: [{ title: "Routine check-in", type: "Habit" }],
    18: [{ title: "Project deadline", type: "Goal" }],
    22: [{ title: "Goal review", type: "Goal" }],
  };

  const selectedEvents = events[selectedDay] ?? [];

  return (
    <div className="page-grid">
      <section className="card full-card">
        <div className="toolbar">
          <div>
            <h2 className="section-title">{monthName} {year}</h2>
            <div className="card-subtitle">
              Select a day to view your schedule and activities.
            </div>
          </div>
          <div className="filter-row">
            <button className="filter" onClick={() => setMonthOffset((v) => v - 1)}>‹</button>
            <button className="filter active" onClick={() => {
              setMonthOffset(0);
              setSelectedDay(10);
            }}>Today</button>
            <button className="filter" onClick={() => setMonthOffset((v) => v + 1)}>›</button>
          </div>
        </div>

        <div className="calendar">
          {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day) => (
            <div className="calendar-head" key={day}>{day}</div>
          ))}

          {Array.from({ length: firstDay }).map((_, i) => (
            <div className="day" key={`empty-${i}`} style={{ background: "#fafafa" }} />
          ))}

          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const dayEvents = events[day] ?? [];
            const isToday = monthOffset === 0 && day === 10;
            const selected = day === selectedDay;

            return (
              <button
                key={day}
                className={`day ${isToday ? "today" : ""}`}
                onClick={() => setSelectedDay(day)}
                aria-label={`Select ${monthName} ${day}`}
                style={{
                  textAlign: "left",
                  cursor: "pointer",
                  border: selected ? "2px solid #7259d7" : undefined,
                  background: selected ? "#fbfaff" : undefined,
                }}
              >
                <div className="day-number">{day}</div>
                {dayEvents.slice(0, 2).map((event) => (
                  <div className="day-event" key={event.title}>{event.title}</div>
                ))}
              </button>
            );
          })}
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <div className="card-title">{monthName} {selectedDay}</div>
            <div className="card-subtitle">Selected day overview</div>
          </div>
          <span className="badge">{selectedEvents.length} event{selectedEvents.length === 1 ? "" : "s"}</span>
        </div>

        {selectedEvents.length ? selectedEvents.map((event) => (
          <div className="list-row" key={`${event.type}-${event.title}`}>
            <span className="badge">{event.type}</span>
            <div className="row-main">
              <div className="row-title">{event.title}</div>
              <div className="row-description">Tracked by your Life OS workspace.</div>
            </div>
          </div>
        )) : (
          <div className="empty">
            <div className="empty-icon">○</div>
            No planned activities for this day.
          </div>
        )}
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Upcoming tasks</div>
            <div className="card-subtitle">Tasks connected to your schedule.</div>
          </div>
          <span className="badge">{tasks.length} tracked</span>
        </div>

        {tasks.slice(0, 4).map((task) => (
          <div className="list-row" key={task.id}>
            <span className="badge">{task.time}</span>
            <div className="row-main">
              <div className="row-title">{task.title}</div>
              <div className="row-description">{task.category} · {task.priority} priority</div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function HabitsPage({
  habits,
  toggleHabit,
}: {
  habits: Habit[];
  toggleHabit: (id: number) => void;
}) {
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [newHabit, setNewHabit] = useState("");
  const [extraHabits, setExtraHabits] = useState<Habit[]>([]);

  const allHabits = [...habits, ...extraHabits];
  const completedToday = allHabits.filter((h) => h.completed).length;
  const consistency = Math.round(
    allHabits.reduce((sum, h) => sum + h.progress, 0) / allHabits.length
  );

  const checkHabit = (habit: Habit) => {
    if (habit.id >= 1000000) {
      setExtraHabits((current) => current.map((h) =>
        h.id === habit.id
          ? {
              ...h,
              completed: !h.completed,
              progress: !h.completed ? 100 : h.baseProgress,
              streak: !h.completed ? h.streak + 1 : Math.max(0, h.streak - 1),
            }
          : h
      ));
    } else {
      toggleHabit(habit.id);
    }
  };

  const addHabit = () => {
    if (!newHabit.trim()) return;
    setExtraHabits((current) => [
      ...current,
      {
        id: Date.now(),
        name: newHabit.trim(),
        progress: 0,
        baseProgress: 0,
        streak: 0,
        completed: false,
      },
    ]);
    setNewHabit("");
    setShowAddHabit(false);
  };

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">HABITS TODAY</div>
          <div className="stat-number">{allHabits.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">COMPLETED</div>
          <div className="stat-number">{completedToday}/{allHabits.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">CONSISTENCY</div>
          <div className="stat-number">{consistency}%</div>
        </div>
      </div>

      <div className="page-grid">
        <section className="card full-card">
          <div className="toolbar">
            <div>
              <h2 className="section-title">Daily habits</h2>
              <div className="card-subtitle">
                Check in today and build your streak over time.
              </div>
            </div>
            <button className="new-button" onClick={() => setShowAddHabit(true)}>
              + Add Habit
            </button>
          </div>

          {allHabits.map((habit) => (
            <div className="list-row" key={habit.id}>
              <button
                className={`check ${habit.completed ? "done" : ""}`}
                onClick={() => checkHabit(habit)}
                aria-label={`Mark ${habit.name} as ${habit.completed ? "incomplete" : "complete"}`}
              >
                {habit.completed ? "✓" : ""}
              </button>

              <div className="row-main">
                <div className="row-title">{habit.name}</div>
                <div className="row-description">
                  🔥 {habit.streak} day streak · {habit.progress}% today
                </div>
                <div style={{ marginTop: 10 }}>
                  <button
                    className="progress-button"
                    onClick={() => checkHabit(habit)}
                    aria-label={`Check in for ${habit.name}`}
                  >
                    <div className="progress" style={{ width: `${habit.progress}%` }} />
                  </button>
                </div>
              </div>

              <span className="badge">{habit.completed ? "Done" : "Check in"}</span>
            </div>
          ))}
        </section>

        <section className="card">
          <div className="card-title">Weekly consistency</div>
          <div className="metric-value" style={{ marginTop: 10 }}>{consistency}%</div>
          <div className="card-subtitle">Your recent habit consistency.</div>
          <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
            {["M","T","W","T","F","S","S"].map((day, i) => (
              <div key={`${day}-${i}`} style={{ flex: 1, textAlign: "center", color: "#92939a", fontSize: 9 }}>
                <div style={{
                  height: 45,
                  borderRadius: 8,
                  background: i < 5 ? "#eeeafc" : "#f3f3f5"
                }} />
                <div style={{ marginTop: 5 }}>{day}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-title">Best streak</div>
          <div className="metric-value" style={{ marginTop: 10 }}>
            {Math.max(...allHabits.map((h) => h.streak))} days
          </div>
          <div className="card-subtitle">
            Your strongest routine right now.
          </div>
        </section>
      </div>

      {showAddHabit && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="add-habit-title">
            <div className="modal-header">
              <div className="modal-title" id="add-habit-title">Add a habit</div>
              <button className="modal-close" onClick={() => setShowAddHabit(false)} aria-label="Close">×</button>
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="new-habit">Habit name</label>
                <input
                  id="new-habit"
                  value={newHabit}
                  onChange={(e) => setNewHabit(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") addHabit(); }}
                  placeholder="e.g. 10 minute meditation"
                  autoFocus
                />
              </div>
            </div>

            <div className="modal-actions">
              <button className="ghost-button" onClick={() => setShowAddHabit(false)}>Cancel</button>
              <button className="new-button" onClick={addHabit}>Add Habit</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function HealthPage() {
  return (
    <div className="page-grid">
      <section className="card full-card">
        <div className="toolbar">
          <div>
            <h2 className="section-title">Wellness overview</h2>
            <div className="card-subtitle">Simple self-entered health and activity signals.</div>
          </div>
          <button className="new-button">+ Log Activity</button>
        </div>

        <div className="health-grid">
          <div className="card">
            <div className="health-icon">◷</div>
            <div className="health-value">7h 42m</div>
            <div className="health-label">SLEEP</div>
          </div>
          <div className="card">
            <div className="health-icon">♧</div>
            <div className="health-value">6,240</div>
            <div className="health-label">STEPS</div>
          </div>
          <div className="card">
            <div className="health-icon">♡</div>
            <div className="health-value">30 min</div>
            <div className="health-label">ACTIVITY</div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-title">Today's wellness</div>
        <div className="list-row">
          <span className="badge">GOOD</span>
          <div className="row-main">
            <div className="row-title">Movement goal</div>
            <div className="row-description">30 of 45 minutes completed.</div>
          </div>
        </div>
        <div className="list-row">
          <span className="badge">80%</span>
          <div className="row-main">
            <div className="row-title">Hydration</div>
            <div className="row-description">You're close to today's water target.</div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-title">Important note</div>
        <div className="row-description" style={{ marginTop: 12 }}>
          Life OS wellness tracking is intended for personal organization and
          reflection, not medical diagnosis or treatment.
        </div>
      </section>
    </div>
  );
}

function JournalPage({
  entries,
  openJournal,
}: {
  entries: JournalEntry[];
  openJournal: () => void;
}) {
  return (
    <div className="page-grid">
      <section className="card">
        <div className="toolbar">
          <div>
            <h2 className="section-title">Journal</h2>
            <div className="card-subtitle">Your recent reflections.</div>
          </div>
          <button className="new-button" onClick={openJournal}>+ New Entry</button>
        </div>

        {entries.map((entry) => (
          <div className="journal-entry" key={entry.id}>
            <div className="journal-top">
              <div className="journal-title">{entry.mood} {entry.title}</div>
              <div className="journal-date">{entry.date}</div>
            </div>
            <div className="journal-text">{entry.text}</div>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="card-title">Reflection prompt</div>
        <div className="row-title" style={{ marginTop: 18 }}>
          “What is one thing that moved your life forward today?”
        </div>
        <div className="row-description" style={{ marginTop: 8 }}>
          Journaling can give the planning system useful context while keeping
          the user in control of what gets recorded.
        </div>
      </section>
    </div>
  );
}

function GoalsPage({
  goals,
  updateGoal,
}: {
  goals: Goal[];
  updateGoal: (id: number, amount: number) => void;
}) {
  return (
    <div className="page-grid">
      <section className="card full-card">
        <div className="toolbar">
          <div>
            <h2 className="section-title">Goals & progress</h2>
            <div className="card-subtitle">Track meaningful outcomes, not just tasks.</div>
          </div>
          <button className="new-button">+ Add Goal</button>
        </div>

        <div className="page-grid">
          {goals.map((goal) => (
            <div className="goal-card card" key={goal.id}>
              <div className="goal-card-header">
                <div>
                  <div className="goal-title">{goal.name}</div>
                  <div className="goal-meta">{goal.category} · Due {goal.deadline}</div>
                </div>
                <span className="badge">{goal.progress}%</span>
              </div>

              <div className="goal-progress">
                <div className="progress-button" aria-hidden="true">
                  <div className="progress" style={{ width: `${goal.progress}%` }} />
                </div>
              </div>

              <div className="goal-actions">
                <span className="goal-meta">Progress</span>
                <button className="small-button" onClick={() => updateGoal(goal.id, 5)}>
                  + 5%
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function InsightsPage({
  taskCompletion,
  habits,
  goals,
}: {
  taskCompletion: number;
  habits: Habit[];
  goals: Goal[];
}) {
  return (
    <div className="page-grid">
      <section className="card">
        <div className="card-title">Task completion</div>
        <div className="metric-value" style={{ marginTop: 10 }}>{taskCompletion}%</div>
        <div className="card-subtitle">Current tracked tasks completed.</div>
        <div className="insight-bar"><div className="insight-fill" style={{ width: `${taskCompletion}%` }} /></div>
      </section>

      <section className="card">
        <div className="card-title">Habit consistency</div>
        <div className="metric-value" style={{ marginTop: 10 }}>
          {Math.round(habits.reduce((sum, h) => sum + h.progress, 0) / habits.length)}%
        </div>
        <div className="card-subtitle">Average progress across habits.</div>
        <div className="insight-bar"><div className="insight-fill" style={{ width: `${Math.round(habits.reduce((sum, h) => sum + h.progress, 0) / habits.length)}%` }} /></div>
      </section>

      <section className="card full-card">
        <div className="card-header">
          <div>
            <div className="card-title">Goal progress</div>
            <div className="card-subtitle">A combined view of active goals.</div>
          </div>
        </div>
        {goals.map((goal) => (
          <div className="list-row" key={goal.id}>
            <div className="row-main">
              <div className="row-title">{goal.name}</div>
              <div className="insight-bar">
                <div className="insight-fill" style={{ width: `${goal.progress}%` }} />
              </div>
            </div>
            <span className="badge">{goal.progress}%</span>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="card-title">Pattern detected</div>
        <div className="row-title" style={{ marginTop: 16 }}>
          Your highest-priority tasks are concentrated earlier in the day.
        </div>
        <div className="row-description" style={{ marginTop: 7 }}>
          Life OS can use patterns like this to improve future planning suggestions.
        </div>
      </section>

      <section className="card">
        <div className="card-title">Planning opportunity</div>
        <div className="row-title" style={{ marginTop: 16 }}>
          Protect an evening focus block for your semester project.
        </div>
        <div className="row-description" style={{ marginTop: 7 }}>
          This connects tasks, goals and schedule context into one recommendation.
        </div>
      </section>
    </div>
  );
}

function AIPlannerPage({ navigate }: { navigate: (page: string) => void }) {
  return (
    <div className="page-grid">
      <section className="ai-card full-card">
        <div className="ai-label">✦ Context-aware Life OS AI</div>
        <h2>Your suggested plan for today</h2>
        <p>
          Life OS combines your current tasks, schedule, goals and habit status
          to suggest a manageable plan. Suggestions are editable and can be
          ignored or rejected by the user.
        </p>

        <div className="ai-plan">
          <div className="ai-step">
            <div className="ai-step-time">10:00 AM</div>
            <div className="ai-step-title">Complete presentation</div>
            <div className="ai-step-note">Highest priority task.</div>
          </div>
          <div className="ai-step">
            <div className="ai-step-time">2:00 PM</div>
            <div className="ai-step-title">Review database concepts</div>
            <div className="ai-step-note">Use a focused 60-minute block.</div>
          </div>
          <div className="ai-step">
            <div className="ai-step-time">6:00 PM</div>
            <div className="ai-step-title">Semester project focus</div>
            <div className="ai-step-note">Protect this block from low-value work.</div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-title">Why this plan?</div>
        <div className="list-row">
          <span className="badge">TASKS</span>
          <div className="row-main">
            <div className="row-title">3 pending priorities</div>
            <div className="row-description">The planner considers workload and priority.</div>
          </div>
        </div>
        <div className="list-row">
          <span className="badge">GOAL</span>
          <div className="row-main">
            <div className="row-title">Deadline in 8 days</div>
            <div className="row-description">Your semester project needs attention.</div>
          </div>
        </div>
        <div className="list-row">
          <span className="badge">HABIT</span>
          <div className="row-main">
            <div className="row-title">Streaks are strong</div>
            <div className="row-description">The plan avoids disrupting established routines.</div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-title">User control</div>
        <div className="row-description" style={{ marginTop: 12 }}>
          AI recommendations do not automatically change your tasks or schedule.
          You stay in control.
        </div>
        <button
          className="new-button"
          style={{ marginTop: 17 }}
          onClick={() => navigate("Tasks")}
        >
          Review tasks →
        </button>
      </section>
    </div>
  );
}

function SettingsPage() {
  const [notifications, setNotifications] = useState(true);
  const [aiSuggestions, setAiSuggestions] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className="page-grid">
      <section className="card">
        <div className="card-title">Preferences</div>

        <div className="setting-row">
          <div>
            <div className="setting-title">Task reminders</div>
            <div className="setting-description">Receive reminders for upcoming tasks.</div>
          </div>
          <button
            className={`toggle ${notifications ? "on" : ""}`}
            onClick={() => setNotifications(!notifications)}
            aria-label="Toggle task reminders"
            aria-pressed={notifications}
          >
            <span className="toggle-dot" />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-title">AI planning suggestions</div>
            <div className="setting-description">Show contextual planning recommendations.</div>
          </div>
          <button
            className={`toggle ${aiSuggestions ? "on" : ""}`}
            onClick={() => setAiSuggestions(!aiSuggestions)}
            aria-label="Toggle AI suggestions"
            aria-pressed={aiSuggestions}
          >
            <span className="toggle-dot" />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-title">Dark theme</div>
            <div className="setting-description">Theme control will be connected to the full design system later.</div>
          </div>
          <button
            className={`toggle ${darkMode ? "on" : ""}`}
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle dark theme"
            aria-pressed={darkMode}
          >
            <span className="toggle-dot" />
          </button>
        </div>
      </section>

      <section className="card">
        <div className="card-title">Account & data</div>

        <div className="setting-row">
          <div>
            <div className="setting-title">Profile</div>
            <div className="setting-description">Manage your personal information and preferences.</div>
          </div>
          <button className="small-button">Edit</button>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-title">Backup & restore</div>
            <div className="setting-description">Keep a recoverable copy of your Life OS data.</div>
          </div>
          <button className="small-button">Manage</button>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-title">Privacy</div>
            <div className="setting-description">Control notifications, AI context and data preferences.</div>
          </div>
          <button className="small-button">Review</button>
        </div>
      </section>
    </div>
  );
}

export default App;

