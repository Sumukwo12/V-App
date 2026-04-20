// server.js — Pollify Backend Entry Point
const express = require("express");
const cors = require("cors");

// Initialize DB (runs schema creation)
require("./db/database");

const authRoutes  = require("./routes/auth");
const pollRoutes  = require("./routes/polls");
const voterRoutes = require("./routes/voter");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/auth",  authRoutes);   // register, login
app.use("/api/polls", pollRoutes);   // create/manage polls (auth required)
app.use("/api/voter", voterRoutes);  // join poll, vote, view results (public)

// ─── Health check ────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => res.json({ status: "ok", service: "Pollify API" }));

// ─── 404 fallback ────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: "Route not found." }));

// ─── Socket.io ────────────────────────────────────────────────────────────────
const http = require("http");
const { Server } = require("socket.io");
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "http://localhost:3000", methods: ["GET", "POST"] }
});

let liveUsers = 0;
io.on("connection", (socket) => {
  liveUsers++;
  io.emit("liveUsers", liveUsers);
  console.log(`📡 New connection. Live users: ${liveUsers}`);

  socket.on("disconnect", () => {
    liveUsers = Math.max(0, liveUsers - 1);
    io.emit("liveUsers", liveUsers);
    console.log(`🔌 Disconnected. Live users: ${liveUsers}`);
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────
server.listen(PORT, () => {
  console.log(`\n🗳️  Pollify API running at http://localhost:${PORT}`);
  console.log("─────────────────────────────────────────────");
  console.log("  POST  /api/auth/register     → create account");
  console.log("  POST  /api/auth/login        → log in");
  console.log("  POST  /api/polls             → create poll (auth)");
  console.log("  GET   /api/polls             → my polls (auth)");
  console.log("  GET   /api/polls/:id         → poll details (auth)");
  // ... other logs ...
  console.log("─────────────────────────────────────────────\n");
});

