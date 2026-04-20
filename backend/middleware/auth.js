// middleware/auth.js — JWT verification middleware
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "pollify_super_secret_change_in_production";

/**
 * Protects routes that require a logged-in user.
 * Expects: Authorization: Bearer <token>
 */
function requireAuth(req, res, next) {
  const header = req.headers["authorization"];
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required. Please log in." });
  }

  const token = header.split(" ")[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // { id, name, email }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Session expired or invalid. Please log in again." });
  }
}

module.exports = { requireAuth, JWT_SECRET };
