import "dotenv/config";
import express from "express";
import cors from "cors";
import { prisma } from "./db.ts";
import authRouter from "./routes/auth.ts";
import tasksRouter from "./routes/tasks.ts";
import habitsRouter from "./routes/habits.ts";
import goalsRouter from "./routes/goals.ts";
import journalRouter from "./routes/journal.ts";
import healthRouter from "./routes/health.ts";
import plannerRouter from "./routes/planner.ts";

const app = express();
const PORT = Number(process.env.API_PORT) || 3001;

// Allowed Vite dev origins
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://127.0.0.1:5175",
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. curl, server-to-server) or from allowed local dev ports
      if (!origin || allowedOrigins.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin)) {
        callback(null, true);
      } else {
        callback(new Error("CORS policy does not allow access from this origin."));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-user-id"],
  })
);

app.use(express.json());

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/habits", habitsRouter);
app.use("/api/goals", goalsRouter);
app.use("/api/journal", journalRouter);
app.use("/api/health-tracker", healthRouter);
app.use("/api/planner", plannerRouter);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Life OS API is running" });
});

app.get("/api/db-health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Database health check failed:", error);
    res.status(500).json({ status: "error", database: "disconnected" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Life OS API running at http://localhost:${PORT}`);
});

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
