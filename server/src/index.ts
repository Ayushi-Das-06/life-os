
import "dotenv/config";
import express from "express";
import cors from "cors";
import { prisma } from "./db";
import tasksRouter from "./routes/tasks.ts";

const app = express();
const PORT = Number(process.env.API_PORT) || 3001;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
app.use("/api/tasks", tasksRouter);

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

app.listen(PORT, () => {
  console.log(`Life OS API running at http://localhost:${PORT}`);
});

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
