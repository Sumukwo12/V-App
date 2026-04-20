// pages/JoinPoll.js — Voter experience: enter code+password, vote, see results
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { Alert, Spinner, ResultBar } from "../components/UI";

// ─── Step 1: Enter code + password ───────────────────────────────────────────
function JoinForm({ onJoined }) {
  const [code, setCode]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res  = await api.joinPoll({ access_code: code.trim().toUpperCase(), password });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      onJoined(data.poll, data.voterToken);
    } catch {
      setError("Could not connect to server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🔑</div>
        <h1 className="auth-title">Join a Poll</h1>
        <p className="auth-sub">Enter the access code and password given to you by the poll creator</p>

        {error && <Alert>{error}</Alert>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="field">
            <label>Access Code</label>
            <input
              type="text"
              placeholder="e.g. VOTE-A3X9KL"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="code-input"
              required
            />
          </div>
          <div className="field">
            <label>Poll Password</label>
            <input
              type="password"
              placeholder="Password from the poll creator"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="btn btn-primary btn-full" disabled={loading}>
            {loading ? <Spinner /> : "Enter Poll →"}
          </button>
        </form>

        <p className="auth-footer">
          Are you a poll creator? <Link to="/login">Sign in here</Link>
        </p>
      </div>
    </div>
  );
}

// ─── Step 2: Vote ─────────────────────────────────────────────────────────────
function VoteStep({ poll, voterToken, onVoted }) {
  const [selected, setSelected] = useState(null);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  async function handleVote() {
    if (!selected) { setError("Please select an option."); return; }
    setError("");
    setLoading(true);
    try {
      const res  = await api.castVote({ poll_id: poll.id, option_id: selected, voter_token: voterToken });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      onVoted(data.results, data.total_votes);
    } catch {
      setError("Could not submit vote.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="vote-page">
      <nav className="navbar">
        <div className="navbar-brand">🗳️ Pollify</div>
      </nav>
      <div className="container container-sm">
        <div className="vote-header">
          <span className="vote-tag">Live Poll</span>
          <h1 className="vote-title">{poll.title}</h1>
          {poll.description && <p className="vote-desc">{poll.description}</p>}
        </div>

        {error && <Alert>{error}</Alert>}

        <div className="vote-options">
          {poll.options.map((opt) => (
            <button
              key={opt.id}
              className={`vote-option ${selected === opt.id ? "vote-option--selected" : ""}`}
              onClick={() => setSelected(opt.id)}
            >
              <span className="vote-option-radio">
                {selected === opt.id ? "◉" : "○"}
              </span>
              <span className="vote-option-label">{opt.label}</span>
            </button>
          ))}
        </div>

        <button
          className="btn btn-primary btn-full"
          onClick={handleVote}
          disabled={loading || !selected}
        >
          {loading ? <Spinner /> : "Submit Vote"}
        </button>
      </div>
    </div>
  );
}

// ─── Step 3: Show results after voting ───────────────────────────────────────
function ResultsStep({ poll, results, total }) {
  return (
    <div className="vote-page">
      <nav className="navbar">
        <div className="navbar-brand">🗳️ Pollify</div>
      </nav>
      <div className="container container-sm">
        <div className="vote-header">
          <div className="voted-check">✅</div>
          <h1 className="vote-title">Vote Recorded!</h1>
          <p className="vote-desc">Here are the current results for <strong>{poll.title}</strong></p>
        </div>

        <div className="results-card">
          <div className="results-card-header">
            <h2 className="results-title">Live Results</h2>
            <span className="total-votes">{total} vote{total !== 1 ? "s" : ""} total</span>
          </div>
          <div className="results-list">
            {results.map((r, i) => (
              <ResultBar
                key={r.id}
                label={r.label}
                count={r.vote_count}
                total={total}
                index={i}
              />
            ))}
          </div>
        </div>

        <p className="auth-footer" style={{ textAlign: "center", marginTop: 24 }}>
          Want to run your own polls? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

// ─── Main export: state machine ───────────────────────────────────────────────
export default function JoinPoll() {
  const [step, setStep]           = useState("join"); // join | vote | results
  const [poll, setPoll]           = useState(null);
  const [voterToken, setVoterToken] = useState(null);
  const [results, setResults]     = useState([]);
  const [total, setTotal]         = useState(0);

  function handleJoined(pollData, token) {
    setPoll(pollData);
    setVoterToken(token);
    setStep("vote");
  }

  function handleVoted(resultData, totalVotes) {
    setResults(resultData);
    setTotal(totalVotes);
    setStep("results");
  }

  if (step === "join")    return <JoinForm onJoined={handleJoined} />;
  if (step === "vote")    return <VoteStep poll={poll} voterToken={voterToken} onVoted={handleVoted} />;
  if (step === "results") return <ResultsStep poll={poll} results={results} total={total} />;
}
