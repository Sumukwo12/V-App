// routes/voter.js — Public voter endpoints (no account needed)
const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db/database");
const { nanoid } = require("nanoid");

const router = express.Router();

// ─── POST /api/voter/join — Validate code + password, return poll info ────────
router.post("/join", async (req, res) => {
  const { access_code, password } = req.body;

  if (!access_code || !password) {
    return res.status(400).json({ error: "Access code and password are required." });
  }

  const poll = db.prepare("SELECT * FROM polls WHERE access_code = ?")
    .get(access_code.trim().toUpperCase());

  if (!poll) {
    return res.status(404).json({ error: "No poll found with that access code." });
  }

  if (!poll.is_active) {
    return res.status(403).json({ error: "This poll is closed and no longer accepting votes." });
  }

  const valid = await bcrypt.compare(password, poll.access_pass);
  if (!valid) {
    return res.status(401).json({ error: "Incorrect password for this poll." });
  }

  // Generate a short-lived voter session token (stored in frontend only)
  const voterToken = nanoid(32);

  // Fetch options (without vote counts — we show those after voting)
  const options = db.prepare(
    "SELECT id, label, position FROM options WHERE poll_id = ? ORDER BY position"
  ).all(poll.id);

  res.json({
    message: "Access granted!",
    voterToken,
    poll: {
      id: poll.id,
      title: poll.title,
      description: poll.description,
      access_code: poll.access_code,
      closes_at: poll.closes_at,
      options,
    },
  });
});

// ─── POST /api/voter/vote — Cast a vote ───────────────────────────────────────
router.post("/vote", (req, res) => {
  const { poll_id, option_id, voter_token } = req.body;

  if (!poll_id || !option_id || !voter_token) {
    return res.status(400).json({ error: "Missing poll_id, option_id, or voter_token." });
  }

  // Verify poll exists and is active
  const poll = db.prepare("SELECT * FROM polls WHERE id = ?").get(poll_id);
  if (!poll) return res.status(404).json({ error: "Poll not found." });
  if (!poll.is_active) return res.status(403).json({ error: "This poll is closed." });

  // Verify option belongs to this poll
  const option = db.prepare("SELECT * FROM options WHERE id = ? AND poll_id = ?")
    .get(option_id, poll_id);
  if (!option) return res.status(400).json({ error: "Invalid option for this poll." });

  // Check if voter_token has already voted in this poll
  const alreadyVoted = db.prepare(
    "SELECT id FROM votes WHERE poll_id = ? AND voter_token = ?"
  ).get(poll_id, voter_token);

  if (alreadyVoted) {
    return res.status(409).json({ error: "You have already voted in this poll." });
  }

  // Record the vote
  db.prepare(
    "INSERT INTO votes (poll_id, option_id, voter_token) VALUES (?, ?, ?)"
  ).run(poll_id, option_id, voter_token);

  // Return updated results
  const results = db.prepare(`
    SELECT o.id, o.label, o.position, COUNT(v.id) AS vote_count
    FROM options o
    LEFT JOIN votes v ON v.option_id = o.id
    WHERE o.poll_id = ?
    GROUP BY o.id
    ORDER BY o.position
  `).all(poll_id);

  const total = results.reduce((s, r) => s + r.vote_count, 0);

  res.json({
    message: "Vote recorded!",
    results,
    total_votes: total,
  });
});

// ─── GET /api/voter/results/:code — Public results by access code ─────────────
router.get("/results/:code", (req, res) => {
  const poll = db.prepare("SELECT * FROM polls WHERE access_code = ?")
    .get(req.params.code.toUpperCase());

  if (!poll) return res.status(404).json({ error: "Poll not found." });

  const results = db.prepare(`
    SELECT o.id, o.label, o.position, COUNT(v.id) AS vote_count
    FROM options o
    LEFT JOIN votes v ON v.option_id = o.id
    WHERE o.poll_id = ?
    GROUP BY o.id
    ORDER BY o.position
  `).all(poll.id);

  const total = results.reduce((s, r) => s + r.vote_count, 0);

  res.json({
    poll: {
      id: poll.id,
      title: poll.title,
      description: poll.description,
      access_code: poll.access_code,
      is_active: poll.is_active,
      created_at: poll.created_at,
      closes_at: poll.closes_at,
    },
    results,
    total_votes: total,
  });
});

module.exports = router;
