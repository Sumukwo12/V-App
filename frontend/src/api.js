// api.js — Centralized API calls
const BASE = "http://localhost:5000/api";

export const api = {
  // ── Auth ──────────────────────────────────────────────────────────────────
  register: (data) =>
    fetch(`${BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  login: (data) =>
    fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  // ── Polls (authenticated) ─────────────────────────────────────────────────
  createPoll: (data, token) =>
    fetch(`${BASE}/polls`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(data),
    }),

  getMyPolls: (token) =>
    fetch(`${BASE}/polls`, {
      headers: { Authorization: `Bearer ${token}` },
    }),

  getPoll: (id, token) =>
    fetch(`${BASE}/polls/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),

  togglePoll: (id, token) =>
    fetch(`${BASE}/polls/${id}/toggle`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    }),

  deletePoll: (id, token) =>
    fetch(`${BASE}/polls/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }),

  // ── Voter (public) ────────────────────────────────────────────────────────
  joinPoll: (data) =>
    fetch(`${BASE}/voter/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  castVote: (data) =>
    fetch(`${BASE}/voter/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),

  getPublicResults: (code) =>
    fetch(`${BASE}/voter/results/${code}`),
};
