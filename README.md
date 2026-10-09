# Life OS — Personal Operating System

A unified full-stack personal management platform built with React, TypeScript, Vite, Node.js, Express, PostgreSQL, and Prisma.

## Overview

Life OS brings tasks, scheduling, habits, wellness, reflections, goals, insights, and contextual planning into a coherent workspace.

### Core Modules
- **Dashboard:** Real-time statistics, today's schedule at a glance, habit check-in, and active goal progress.
- **Tasks:** Full CRUD task management with categories, priority levels, scheduled times, due dates, filters, and search.
- **Calendar:** Monthly calendar view displaying tasks on due dates, date selection, and quick-add for specific days.
- **Habits:** Daily routine tracking with completion toggle, verified historical streaks (`HabitLog`), and consistency metrics.
- **Health:** Personal wellness tracker for sleep hours, steps, activity minutes, hydration, and daily reflections.
- **Journal:** Daily reflection log with mood indicators, search filtering, and CRUD operations.
- **Goals:** High-level outcome tracking with progress bars, categories, and deadlines.
- **Insights:** Analytical summaries derived from real database records (completion rates, habit consistency, goal execution).
- **AI Planner:** Context-aware rule-based planning assistant that schedules focus blocks based on high-priority pending work and active goals.
- **Settings & Auth:** User profile management, password hashing, signed token authorization, and preferences.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, custom responsive CSS design system.
- **Backend:** Node.js, Express, TypeScript, `tsx`.
- **Database & ORM:** PostgreSQL 16+, Prisma ORM.
- **Security:** Node.js `crypto` (scrypt password hashing with unique salts, HMAC-SHA256 token authorization).

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL running locally on port 5432 with database `life_os`

### 1. Database Setup & Migrations
```bash
npx prisma migrate dev
```

### 2. Run the Backend API Server
The Express server runs on port `3001`:
```bash
npm run server
```
Verify backend health:
- `http://localhost:3001/api/health`
- `http://localhost:3001/api/db-health`

### 3. Run the Frontend Development Server
The Vite client runs on port `5173` (or `5174`):
```bash
npm run dev
```

### 4. Build & Lint Verification
```bash
npm run build
npm run lint
```

---

## API Routes Summary

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new user account |
| `POST` | `/api/auth/login` | Authenticate and retrieve token |
| `GET` | `/api/auth/me` | Retrieve profile of authenticated user |
| `PUT` | `/api/auth/profile` | Update display name or password |
| `GET` | `/api/tasks` | List tasks with filters (category, priority, completed) |
| `POST` | `/api/tasks` | Create a new task |
| `PATCH` | `/api/tasks/:id` | Update task details or toggle completion |
| `DELETE` | `/api/tasks/:id` | Delete a task |
| `GET` | `/api/habits` | List habits with today's status and streaks |
| `POST` | `/api/habits` | Create a new habit |
| `POST` | `/api/habits/:id/toggle` | Toggle completion for today |
| `DELETE` | `/api/habits/:id` | Delete a habit and logs |
| `GET` | `/api/goals` | List goals with progress |
| `POST` | `/api/goals` | Create a new goal |
| `PATCH` | `/api/goals/:id` | Update goal or advance progress |
| `DELETE` | `/api/goals/:id` | Delete a goal |
| `GET` | `/api/journal` | List journal entries |
| `POST` | `/api/journal` | Create a reflection entry |
| `PATCH` | `/api/journal/:id` | Edit reflection entry |
| `DELETE` | `/api/journal/:id` | Delete reflection entry |
| `GET` | `/api/health-tracker` | Get today's health metrics and history |
| `POST` | `/api/health-tracker` | Log/update today's health data |
| `GET` | `/api/planner` | Get dynamic context-aware plan and focus blocks |
