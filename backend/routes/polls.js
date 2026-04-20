// routes/polls.js — Poll CRUD (requires auth)
const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db/database");
const { requireAuth } = require("../middleware/auth");
const { nanoid } = require("nanoid");

const router = express.Router();

// ─── Helper: generate a unique, human-friendly access code ───────────────────
function generateAccessCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no confusable chars
  let code = "VOTE-";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

// ─── POST /api/polls — Create a new poll ────────────────────────────────────
router.post("/", requireAuth, async (req, res) => {
  const { title, description, options, password, closes_at } = req.body;

  // Validation
  if (!title || title.trim().length < 3) {
    return res.status(400).json({ error: "Poll title must be at least 3 characters." });
  }
  if (!options || !Array.isArray(options) || options.length < 2) {
    return res.status(400).json({ error: "Provide at least 2 voting options." });
  }
  if (options.length > 10) {
    return res.status(400).json({ error: "Maximum 10 options allowed." });
  }
  const cleanOptions = options.map((o) => o.trim()).filter(Boolean);
  if (cleanOptions.length < 2) {
    return res.status(400).json({ error: "Options cannot be empty." });
  }
  if (!password || password.length < 4) {
    return res.status(400).json({ error: "Voter password must be at least 4 characters." });
  }

  // Generate unique access code
  let access_code;
  let attempts = 0;
  do {
    access_code = generateAccessCode();
    attempts++;
    if (attempts > 20) return res.status(500).json({ error: "Could not generate unique code. Try again." });
  } while (db.prepare("SELECT id FROM polls WHERE access_code = ?").get(access_code));

  // Hash the voter password
  const hashed_pass = await bcrypt.hash(password, 10);

  // Insert poll + options in a transaction
  const insertPoll = db.transaction(() => {
    const poll = db.prepare(`
      INSERT INTO polls (owner_id, title, description, access_code, access_pass, closes_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(req.user.id, title.trim(), (description || "").trim(), access_code, hashed_pass, closes_at || null);

    const pollId = poll.lastInsertRowid;

    const insertOption = db.prepare(
      "INSERT INTO options (poll_id, label, position) VALUES (?, ?, ?)"
    );
    cleanOptions.forEach((label, i) => insertOption.run(pollId, label, i));

    return pollId;
  });

  const pollId = insertPoll();
  const poll = db.prepare("SELECT * FROM polls WHERE id = ?").get(pollId);
  const pollOptions = db.prepare("SELECT * FROM options WHERE poll_id = ? ORDER BY position").all(pollId);

  res.status(201).json({
    message: "Poll created!",
    poll: {
      ...poll,
      access_pass: undefined, // never send hashed password to client
      options: pollOptions,
    },
  });
});

// ─── GET /api/polls — List all polls owned by the current user ───────────────
router.get("/", requireAuth, (req, res) => {
  const polls = db.prepare(`
    SELECT p.*, 
      (SELECT COUNT(*) FROM votes v WHERE v.poll_id = p.id) AS total_votes,
      (SELECT COUNT(*) FROM options o WHERE o.poll_id = p.id) AS option_count
    FROM polls p
    WHERE p.owner_id = ?
    ORDER BY p.created_at DESC
  `).all(req.user.id);

  // Strip hashed passwords
  const safe = polls.map(({ access_pass, ...rest }) => rest);
  res.json(safe);
});

// ─── GET /api/polls/:id — Get one poll (owner only) with full results ─────────
router.get("/:id", requireAuth, (req, res) => {
  const poll = db.prepare("SELECT * FROM polls WHERE id = ? AND owner_id = ?")
    .get(req.params.id, req.user.id);

  if (!poll) return res.status(404).json({ error: "Poll not found." });

  const options = db.prepare(`
    SELECT o.id, o.label, o.position,
      COUNT(v.id) AS vote_count
    FROM options o
    LEFT JOIN votes v ON v.option_id = o.id
    WHERE o.poll_id = ?
    GROUP BY o.id
    ORDER BY o.position
  `).all(poll.id);

  const totalVotes = options.reduce((s, o) => s + o.vote_count, 0);

  res.json({
    ...poll,
    access_pass: undefined,
    options,
    total_votes: totalVotes,
  });
});

// ─── PATCH /api/polls/:id/toggle — Open/close a poll ─────────────────────────
router.patch("/:id/toggle", requireAuth, (req, res) => {
  const poll = db.prepare("SELECT * FROM polls WHERE id = ? AND owner_id = ?")
    .get(req.params.id, req.user.id);

  if (!poll) return res.status(404).json({ error: "Poll not found." });

  const newStatus = poll.is_active ? 0 : 1;
  db.prepare("UPDATE polls SET is_active = ? WHERE id = ?").run(newStatus, poll.id);

  res.json({ message: `Poll is now ${newStatus ? "open" : "closed"}.`, is_active: newStatus });
});

// ─── DELETE /api/polls/:id — Delete a poll ────────────────────────────────────
router.delete("/:id", requireAuth, (req, res) => {
  const poll = db.prepare("SELECT id FROM polls WHERE id = ? AND owner_id = ?")
    .get(req.params.id, req.user.id);

  if (!poll) return res.status(404).json({ error: "Poll not found." });

  db.prepare("DELETE FROM polls WHERE id = ?").run(poll.id);
  res.json({ message: "Poll deleted." });
});

module.exports = router;
