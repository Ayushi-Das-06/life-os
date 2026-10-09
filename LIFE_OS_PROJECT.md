# LIFE OS — PROJECT ROADMAP & SOURCE OF TRUTH

> **Purpose:** This file is the single source of truth for Life OS. Update it whenever an important decision, milestone, or project state changes.

## 1. Project Vision

Life OS is a unified personal-management platform built around:

**Track → Understand → Plan → Improve**

It brings tasks, schedules, habits, wellness, journaling, goals, progress, insights, notifications, and contextual AI planning into one coherent application.

The Dashboard should answer:

> What should I know and do right now?

## 2. Primary User

- **User:** The primary person using Life OS.
- **AI Service:** Provides contextual planning and recommendations.
- **Notification Service:** Supports reminders and notifications.
- **Backup/Sync Service:** Supports data backup and restoration.

No separate human administrator role is planned for v1.

## 3. Final Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Lucide React
- Recharts

### Backend
- Node.js
- Express
- TypeScript

### Database
- PostgreSQL
- Prisma ORM

### Authentication
- JWT
- bcrypt

### AI
- Ollama
- Local open-source language model

### Development
- VS Code
- Git
- GitHub

### Deployment
- Local development initially.
- Evaluate hosting options and free-tier limits before deployment.

**Principle:** Keep development free-first and avoid unnecessary complexity.

## 4. Architecture

```text
React + TypeScript + Vite
          |
          | REST API
          v
Node.js + Express + TypeScript
          |
          v
        Prisma
          |
          v
      PostgreSQL

Backend AI Service
          |
          v
        Ollama
          |
          v
Local Open-Source LLM
```

Backend request flow:

```text
Request
   |
   v
 Route
   |
   v
Controller
   |
   v
 Service
   |
   v
 Prisma
   |
   v
PostgreSQL
```

Use one PostgreSQL database with logical tables rather than separate physical databases for each feature.

## 5. Planned Features

### User and Profile
- Registration, login, and logout
- User profile and preferences
- Privacy and account controls

### Tasks
- Create, edit, delete, and complete tasks
- Priority and category
- Due date and time
- Reminders

### Calendar and Scheduling
- Day, week, and month views
- Scheduled tasks and activities
- Reminders

### Habits
- Habit creation and frequency
- Completion tracking
- Streaks and history

### Health and Wellness
- Basic user-entered wellness/activity tracking
- Not intended as a medical platform

### Journal
- Create, edit, delete, and browse entries
- Optional mood tracking

### Goals and Progress
- Goals, deadlines, and milestones
- Progress updates and status

### Insights
- Task completion
- Habit consistency
- Goal progress
- Combined summaries

### Contextual AI Planner
- Daily planning
- Goal planning
- Workload balancing
- Prioritization
- Routine and habit suggestions
- Recommendations based on relevant Life OS data
- User can edit or reject recommendations

### Backup and Settings
- Basic backup and restore
- Appearance preferences
- Notification settings
- Privacy and data controls

## 6. Main Screens

1. Dashboard
2. Tasks
3. Calendar
4. Habits
5. Health
6. Journal
7. Goals
8. Insights
9. AI Planner
10. Settings

## 7. Planned Database Entities

- User
- Task
- Schedule / Event
- Habit
- HabitCompletion
- HealthRecord
- JournalEntry
- Goal
- Milestone
- ProgressRecord
- Notification
- AIRecommendation
- BackupRecord

Most records belong to a user. Goals may contain milestones, tasks may be scheduled, and insights can be derived from activity.

## 8. Accessibility and UI Principles

- Keyboard navigation
- Visible focus states
- Semantic HTML
- ARIA labels where appropriate
- Strong contrast; do not rely on color alone
- Readable typography and spacing
- Clear validation and error messages
- Accessible dialogs and modals
- Responsive layouts
- Accessible icons and tooltips
- Loading, empty, success, and error states

**UI direction:** Modern, calm, minimal, information-rich, consistent, and responsive.

## 9. MVP Scope

### Required for MVP
- Registration, login, and logout
- Dashboard
- Task CRUD and completion
- Due dates and scheduling
- Calendar
- Habit creation, completion, and streaks
- Goal creation and progress updates
- Journal create/view
- Persistent PostgreSQL database
- Basic contextual AI planning
- Task reminders and notifications
- Basic backup and restore

### V1 Enhancements
- Health and wellness tracking
- Advanced analytics
- More intelligent AI planning
- Personalized dashboard
- Advanced search and filtering
- Expanded notifications
- Data export
- Additional accessibility and responsive polish

### Explicitly Out of MVP
- Social networking
- Team messaging and collaboration
- Wearable integrations
- Advanced medical tracking
- Complex financial management
- Voice assistant
- Fully autonomous AI agents
- Large gamification system
- Complex multi-user administration

## 10. Development Roadmap

### Step 1 — Product Specification
**Status: COMPLETE**

Product vision, feature set, screens, data entities, AI functionality, accessibility, MVP boundaries, and definition of done established.

### Step 2 — Technology Stack and Architecture
**Status: COMPLETE**

Free-first stack and high-level architecture decided.

### Step 3 — Development Environment and Project Setup
**Status: IN PROGRESS**

Completed:
- Node.js, npm, and Git verified
- React + TypeScript + Vite project running
- Frontend prototype created
- Production build verified successfully
- Git repository initialized
- Build warning/error fixed
- Initial and fix commits created
- Private GitHub repository connected
- Initial commits pushed to GitHub

Remaining:
- Restore and maintain this roadmap in the project repository
- Verify clean Git working tree
- Establish the final frontend/backend folder structure
- Initialize the backend
- Verify all required development tools

### Step 4 — Database Design and Setup
**Status: COMPLETE**

- Prisma schema updated with Task, Habit, HabitLog, Goal, JournalEntry, and HealthEntry models
- PostgreSQL connected and active on port 5432
- Additive migrations applied safely without data loss
- Verified database connection and health check endpoints

### Step 5 — Backend Foundation
**Status: COMPLETE**

- Express server running with TypeScript on port 3001
- Environment configuration and Prisma Client integration
- CORS configured for local development origins (ports 5173, 5174, etc.)
- Health endpoints `/api/health` and `/api/db-health`

### Step 6 — Authentication and User Management
**Status: COMPLETE**

- Registration, login, and user profile management (`/api/auth`)
- Secure password hashing using Node.js crypto scrypt
- Signed token authorization middleware (`requireAuth`)
- User ownership enforced across all models

### Step 7 — Core Task and Schedule System
**Status: COMPLETE**

- Full Task CRUD (Create, Read, Update, Delete)
- Completion toggling, priority levels, categories, scheduled times, and due dates
- PostgreSQL persistence and immediate UI updates
- Date filtering and calendar synchronization

### Step 8 — Habits, Goals, and Journal
**Status: COMPLETE**

- Habit creation, daily check-in toggling, and historical streak calculation (`HabitLog`)
- Goals with category, deadline, progress adjustments, and milestone completion
- Journal reflections with mood tracking, search filtering, and CRUD operations

### Step 9 — Frontend Integration and Dashboard
**Status: COMPLETE**

- Unified React + Vite frontend connected to backend REST API
- Live dashboard displaying real-time task counts, completion rate, streaks, and goals
- Interactive monthly calendar with date-selected tasks and quick add on date
- Modal dialogs for creation, editing, and deletion confirmation

### Step 10 — AI Planner and Recommendations
**Status: COMPLETE**

- Rule-based deterministic AI planner (`/api/planner`)
- Focus block suggestions derived from high-priority pending tasks and active goals
- Context explanations ("Why this plan?") grounded in real database records
- Review and action triggers for user control

### Step 11 — Notifications, Insights, and Health
**Status: COMPLETE**

- Live insight analytics: task completion rate, habit consistency, goal progress
- Health and wellness tracker: daily sleep, steps, activity, hydration, and notes
- Preference settings: task reminders, AI suggestions, display name, account switching

### Step 12 — Integration, Testing, and Polish
**Status: COMPLETE**

- End-to-end automated testing covering health, auth, tasks, habits, goals, journal, health, and planner
- Zero ESLint errors or warnings
- Production build passing cleanly via `npm run build`
- Responsive design across desktop, tablet, and mobile layouts

### Step 13 — Documentation and Final Submission
**Status: IN PROGRESS**

- README updated with quickstart guide and API documentation
- Final report generated with instructions for launching the project

- README
- Technical documentation
- Screenshots
- Architecture diagrams
- Presentation and demo preparation

## 11. Current Project State

**Current step:** Step 3 — Development Environment and Project Setup

**Current focus:** Recovering and maintaining the roadmap, then verifying repository state before backend setup.

**Frontend status:** Working prototype; production build passes.

**Backend status:** Not initialized.

**Database status:** PostgreSQL and Prisma not configured.

**Authentication status:** Not implemented.

**AI status:** Ollama not integrated.

**GitHub:** Private repository created and initial commits pushed.

**Known limitation:** Prototype data is currently in memory and does not provide persistent storage.

## 12. Project Rules

1. **One step at a time:** Follow the roadmap unless a deliberate change is needed.
2. **One small action at a time:** Give the next practical action rather than a large task list.
3. **Test before moving on:** Verify meaningful changes before proceeding.
4. **Preserve decisions:** Do not silently change the agreed architecture or stack.
5. **Record major changes:** Document the previous decision, new decision, reason, and affected components.
6. **Verify current state:** Check actual files and command output instead of assuming.
7. **Free-first:** Avoid paid services unless explicitly approved.
8. **Contextual AI:** AI should use relevant Life OS data through the backend.
9. **Accessibility by design:** Include accessibility throughout development.
10. **No unnecessary complexity:** Choose the simplest architecture that meets requirements.
11. **Keep GitHub synchronized:** Commit meaningful milestones and push them after verification.
12. **Update this roadmap:** Revise statuses when milestones are genuinely completed.

## 13. Definition of Done

Life OS MVP is ready when:

- Authentication works.
- Core features persist in PostgreSQL.
- Dashboard and main screens use real backend data.
- Tasks, schedules, habits, goals, and journal work coherently.
- Contextual AI planning is integrated.
- Notifications and backup/restore are implemented.
- The app is responsive and reasonably accessible.
- Important flows are tested.
- Documentation, diagrams, and presentation materials are ready.

## 14. Decision History

- **Frontend:** React + TypeScript + Vite — FINAL
- **Styling/UI:** Tailwind CSS + shadcn/ui + Lucide React — FINAL
- **Backend:** Node.js + Express + TypeScript — FINAL
- **Database:** PostgreSQL + Prisma — FINAL
- **Authentication:** JWT + bcrypt — FINAL
- **AI:** Ollama with a local open-source model — FINAL
- **Development approach:** Incremental, verified, free-first —