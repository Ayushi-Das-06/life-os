// API Client for Life OS

export const API_BASE = "http://localhost:3001/api";
export const DEV_USER_ID = "cmv0oq53p0000ucqsbnp3pf11";

export function getToken(): string | null {
  return localStorage.getItem("life_os_token");
}

export function setToken(token: string) {
  localStorage.setItem("life_os_token", token);
}

export function clearToken() {
  localStorage.removeItem("life_os_token");
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  } else {
    headers["x-user-id"] = DEV_USER_ID;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMsg = `Request failed: ${response.statusText}`;
    try {
      const errorJson = await response.json();
      if (errorJson.error) errorMsg = errorJson.error;
    } catch {
      // ignore
    }
    throw new Error(errorMsg);
  }

  return response.json() as Promise<T>;
}

// Tasks API
export interface Task {
  id: string;
  title: string;
  description: string | null;
  category: string;
  priority: "High" | "Medium" | "Low";
  scheduledTime: string;
  completed: boolean;
  dueDate: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export const tasksApi = {
  list: () => request<Task[]>("/tasks"),
  create: (data: {
    title: string;
    description?: string;
    category?: string;
    priority?: "High" | "Medium" | "Low";
    scheduledTime?: string;
    dueDate?: string | null;
  }) =>
    request<Task>("/tasks", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (
    id: string,
    data: Partial<{
      title: string;
      description: string | null;
      category: string;
      priority: "High" | "Medium" | "Low";
      scheduledTime: string | null;
      dueDate: string | null;
      completed: boolean;
    }>
  ) =>
    request<Task>(`/tasks/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<{ success: boolean }>(`/tasks/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

// Habits API
export interface Habit {
  id: string;
  name: string;
  description: string | null;
  frequency: string;
  streak: number;
  completed: boolean;
  progress: number;
}

export const habitsApi = {
  list: () => request<Habit[]>("/habits"),
  create: (data: { name: string; description?: string; frequency?: string }) =>
    request<Habit>("/habits", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: { name?: string; description?: string; frequency?: string }) =>
    request<Habit>(`/habits/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  toggle: (id: string, date?: string) =>
    request<Habit>(`/habits/${encodeURIComponent(id)}/toggle`, {
      method: "POST",
      body: JSON.stringify({ date }),
    }),
  delete: (id: string) =>
    request<{ success: boolean }>(`/habits/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

// Goals API
export interface Goal {
  id: string;
  title: string;
  description: string | null;
  category: string;
  progress: number;
  targetDate: string | null;
  completed: boolean;
}

export const goalsApi = {
  list: () => request<Goal[]>("/goals"),
  create: (data: {
    title: string;
    description?: string;
    category?: string;
    targetDate?: string | null;
    progress?: number;
  }) =>
    request<Goal>("/goals", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (
    id: string,
    data: Partial<{
      title: string;
      description: string | null;
      category: string;
      targetDate: string | null;
      progress: number;
      completed: boolean;
    }>
  ) =>
    request<Goal>(`/goals/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<{ success: boolean }>(`/goals/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

// Journal API
export interface JournalEntry {
  id: string;
  title: string | null;
  content: string;
  mood: string;
  createdAt: string;
}

export const journalApi = {
  list: () => request<JournalEntry[]>("/journal"),
  create: (data: { title?: string; content: string; mood?: string }) =>
    request<JournalEntry>("/journal", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: { title?: string; content?: string; mood?: string }) =>
    request<JournalEntry>(`/journal/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<{ success: boolean }>(`/journal/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

// Health API
export interface HealthData {
  today: {
    date: string;
    sleepHours: number;
    steps: number;
    activityMin: number;
    waterGlasses: number;
    notes: string | null;
  };
  history: Array<{
    id: string;
    date: string;
    sleepHours: number;
    steps: number;
    activityMin: number;
    waterGlasses: number;
    notes: string | null;
  }>;
}

export const healthApi = {
  get: () => request<HealthData>("/health-tracker"),
  save: (data: {
    sleepHours?: number;
    steps?: number;
    activityMin?: number;
    waterGlasses?: number;
    notes?: string;
  }) =>
    request<HealthData["today"]>("/health-tracker", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// Planner API
export interface PlannerData {
  summary: string;
  pendingCount: number;
  highPriorityCount: number;
  steps: Array<{ time: string; title: string; note: string }>;
  reasons: Array<{ badge: string; title: string; description: string }>;
}

export const plannerApi = {
  get: () => request<PlannerData>("/planner"),
};

// Auth API
export interface UserProfile {
  id: string;
  email: string;
  name: string | null;
}

export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: UserProfile }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (email: string, password: string, name?: string) =>
    request<{ token: string; user: UserProfile }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    }),
  me: () => request<{ user: UserProfile }>("/auth/me"),
  updateProfile: (data: { name?: string; password?: string }) =>
    request<{ user: UserProfile }>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};
