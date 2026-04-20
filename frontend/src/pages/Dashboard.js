// pages/Dashboard.js
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";
import { Spinner, Alert, Badge } from "../components/UI";

function PollCard({ poll, onDelete, onToggle }) {
  const [deleting, setDeleting]   = useState(false);
  const [toggling, setToggling]   = useState(false);
  const { token } = useAuth();

  async function handleDelete() {
    if (!window.confirm(`Delete "${poll.title}"? This cannot be undone.`)) return;
    setDeleting(true);
    await api.deletePoll(poll.id, token);
    onDelete(poll.id);
  }

  async function handleToggle() {
    setToggling(true);
    const res  = await api.togglePoll(poll.id, token);
    const data = await res.json();
    onToggle(poll.id, data.is_active);
    setToggling(false);
  }

  return (
    <div className={`poll-card ${poll.is_active ? "" : "poll-card--closed"}`}>
      <div className="poll-card-header">
        <div>
          <h3 className="poll-card-title">{poll.title}</h3>
          <span className="poll-card-meta">
            Created {new Date(poll.created_at).toLocaleDateString()}
          </span>
        </div>
        <Badge variant={poll.is_active ? "green" : "gray"}>
          {poll.is_active ? "Open" : "Closed"}
        </Badge>
      </div>

      <div className="poll-card-stats">
        <div className="stat">
          <span className="stat-value">{poll.total_votes}</span>
          <span className="stat-label">Votes</span>
        </div>
        <div className="stat">
          <span className="stat-value">{poll.option_count}</span>
          <span className="stat-label">Options</span>
        </div>
        <div className="stat code-stat">
          <span className="stat-value code-value">{poll.access_code}</span>
          <span className="stat-label">Access Code</span>
        </div>
      </div>

      <div className="poll-card-actions">
        <Link to={`/polls/${poll.id}`} className="btn btn-sm btn-outline">
          📊 View Results
        </Link>
        <button
          className={`btn btn-sm ${poll.is_active ? "btn-warning" : "btn-success"}`}
          onClick={handleToggle} disabled={toggling}
        >
          {toggling ? <Spinner /> : (poll.is_active ? "⏸ Close" : "▶ Reopen")}
        </button>
        <button
          className="btn btn-sm btn-danger"
          onClick={handleDelete} disabled={deleting}
        >
          {deleting ? <Spinner /> : "🗑 Delete"}
        </button>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [polls, setPolls]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res  = await api.getMyPolls(token);
        const data = await res.json();
        if (!res.ok) { setError(data.error); return; }
        setPolls(data);
      } catch {
        setError("Failed to load polls.");
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  function handleDelete(id) {
    setPolls((p) => p.filter((poll) => poll.id !== id));
  }

  function handleToggle(id, is_active) {
    setPolls((p) => p.map((poll) => poll.id === id ? { ...poll, is_active } : poll));
  }

  return (
    <div className="page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">🗳️ Pollify</div>
        <div className="navbar-right">
          <span className="navbar-user">👋 {user?.name}</span>
          <button className="btn btn-sm btn-ghost" onClick={() => { logout(); navigate("/login"); }}>
            Sign Out
          </button>
        </div>
      </nav>

      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title">My Polls</h1>
            <p className="page-sub">{polls.length} poll{polls.length !== 1 ? "s" : ""} total</p>
          </div>
          <Link to="/create" className="btn btn-primary">
            + Create Poll
          </Link>
        </div>

        {error && <Alert>{error}</Alert>}

        {loading ? (
          <div className="center-spinner"><Spinner /></div>
        ) : polls.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No polls yet</h3>
            <p>Create your first poll to get started.</p>
            <Link to="/create" className="btn btn-primary">Create a Poll</Link>
          </div>
        ) : (
          <div className="polls-grid">
            {polls.map((poll) => (
              <PollCard
                key={poll.id}
                poll={poll}
                onDelete={handleDelete}
                onToggle={handleToggle}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
