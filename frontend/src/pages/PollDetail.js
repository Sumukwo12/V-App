// pages/PollDetail.js
import React, { useState, useEffect, useCallback } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";
import { Spinner, Alert, Badge, ResultBar } from "../components/UI";

function CreatedBanner({ code, password }) {
  const [copied, setCopied] = useState("");

  function copy(text, label) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(""), 2000);
    });
  }

  return (
    <div className="created-banner">
      <div className="created-banner-icon">🎉</div>
      <div className="created-banner-body">
        <h3>Your poll is live!</h3>
        <p>Share these credentials with your voters:</p>
        <div className="credentials">
          <div className="credential-row">
            <span className="cred-label">Access Code</span>
            <span className="cred-value code">{code}</span>
            <button className="btn btn-xs btn-outline" onClick={() => copy(code, "code")}>
              {copied === "code" ? "✓ Copied" : "Copy"}
            </button>
          </div>
          <div className="credential-row">
            <span className="cred-label">Voter URL</span>
            <span className="cred-value url">http://localhost:3000/join</span>
            <button className="btn btn-xs btn-outline" onClick={() => copy("http://localhost:3000/join", "url")}>
              {copied === "url" ? "✓ Copied" : "Copy"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PollDetail() {
  const { id }  = useParams();
  const { token } = useAuth();
  const location = useLocation();

  const justCreated = location.state?.justCreated;
  const createdCode = location.state?.code;

  const [poll, setPoll]   = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  const fetchPoll = useCallback(async () => {
    try {
      const res  = await api.getPoll(id, token);
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setPoll(data);
    } catch {
      setError("Failed to load poll.");
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  // Auto-refresh results every 5 seconds
  useEffect(() => {
    fetchPoll();
    const interval = setInterval(fetchPoll, 5000);
    return () => clearInterval(interval);
  }, [fetchPoll]);

  async function handleToggle() {
    setToggling(true);
    const res  = await api.togglePoll(id, token);
    const data = await res.json();
    setPoll((p) => ({ ...p, is_active: data.is_active }));
    setToggling(false);
  }

  if (loading) return <div className="center-spinner"><Spinner /></div>;
  if (error)   return <div className="container"><Alert>{error}</Alert></div>;

  return (
    <div className="page">
      <nav className="navbar">
        <Link to="/dashboard" className="navbar-brand">🗳️ Pollify</Link>
        <Link to="/dashboard" className="btn btn-ghost btn-sm">← Dashboard</Link>
      </nav>

      <div className="container container-sm">
        {justCreated && <CreatedBanner code={createdCode} />}

        {/* Poll Header */}
        <div className="detail-header">
          <div className="detail-header-top">
            <Badge variant={poll.is_active ? "green" : "gray"}>
              {poll.is_active ? "🟢 Open" : "⚫ Closed"}
            </Badge>
            <span className="detail-meta">
              Created {new Date(poll.created_at).toLocaleString()}
            </span>
          </div>
          <h1 className="detail-title">{poll.title}</h1>
          {poll.description && <p className="detail-desc">{poll.description}</p>}

          <div className="access-row">
            <span className="access-code-display">{poll.access_code}</span>
            <span className="access-hint">Share this code + your voter password</span>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-box">
            <span className="stat-box-value">{poll.total_votes}</span>
            <span className="stat-box-label">Total Votes</span>
          </div>
          <div className="stat-box">
            <span className="stat-box-value">{poll.options?.length}</span>
            <span className="stat-box-label">Options</span>
          </div>
          <div className="stat-box">
            <span className="stat-box-value">{poll.is_active ? "Live" : "Done"}</span>
            <span className="stat-box-label">Status</span>
          </div>
        </div>

        {/* Results */}
        <div className="results-card">
          <div className="results-card-header">
            <h2 className="results-title">Live Results</h2>
            <span className="refresh-note">↻ Auto-refreshes every 5s</span>
          </div>
          <div className="results-list">
            {poll.options?.map((opt, i) => (
              <ResultBar
                key={opt.id}
                label={opt.label}
                count={opt.vote_count}
                total={poll.total_votes}
                index={i}
              />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="detail-actions">
          <button
            className={`btn ${poll.is_active ? "btn-warning" : "btn-success"}`}
            onClick={handleToggle} disabled={toggling}
          >
            {toggling ? <Spinner /> : (poll.is_active ? "⏸ Close Poll" : "▶ Reopen Poll")}
          </button>
        </div>
      </div>
    </div>
  );
}
