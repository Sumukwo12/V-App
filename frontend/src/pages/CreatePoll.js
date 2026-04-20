// pages/CreatePoll.js
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";
import { Alert, Spinner } from "../components/UI";

export default function CreatePoll() {
  const { token } = useAuth();
  const navigate  = useNavigate();

  const [title, setTitle]           = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions]       = useState(["", ""]);
  const [password, setPassword]     = useState("");
  const [closesAt, setClosesAt]     = useState("");
  const [error, setError]           = useState("");
  const [loading, setLoading]       = useState(false);

  function addOption() {
    if (options.length < 10) setOptions((o) => [...o, ""]);
  }

  function removeOption(i) {
    if (options.length > 2) setOptions((o) => o.filter((_, idx) => idx !== i));
  }

  function updateOption(i, val) {
    setOptions((o) => o.map((v, idx) => (idx === i ? val : v)));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const cleanOptions = options.map((o) => o.trim()).filter(Boolean);
    if (cleanOptions.length < 2) {
      setError("Please fill in at least 2 options.");
      return;
    }

    setLoading(true);
    try {
      const res  = await api.createPoll({ title, description, options: cleanOptions, password, closes_at: closesAt || null }, token);
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      navigate(`/polls/${data.poll.id}`, { state: { justCreated: true, code: data.poll.access_code } });
    } catch {
      setError("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <nav className="navbar">
        <Link to="/dashboard" className="navbar-brand">🗳️ Pollify</Link>
      </nav>

      <div className="container container-sm">
        <div className="page-header">
          <div>
            <h1 className="page-title">Create a Poll</h1>
            <p className="page-sub">Set up your voting environment</p>
          </div>
          <Link to="/dashboard" className="btn btn-ghost">← Back</Link>
        </div>

        {error && <Alert>{error}</Alert>}

        <form onSubmit={handleSubmit} className="form-card">
          {/* Poll Details */}
          <section className="form-section">
            <h2 className="form-section-title">Poll Details</h2>
            <div className="field">
              <label>Poll Title *</label>
              <input
                type="text" placeholder="e.g. Best programming language?"
                value={title} onChange={(e) => setTitle(e.target.value)} required
              />
            </div>
            <div className="field">
              <label>Description <span className="optional">(optional)</span></label>
              <textarea
                placeholder="Add context or instructions for voters..."
                value={description} onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="field">
              <label>Closes At <span className="optional">(optional)</span></label>
              <input
                type="datetime-local"
                value={closesAt} onChange={(e) => setClosesAt(e.target.value)}
              />
            </div>
          </section>

          {/* Options */}
          <section className="form-section">
            <h2 className="form-section-title">Voting Options</h2>
            <div className="options-list">
              {options.map((opt, i) => (
                <div key={i} className="option-row">
                  <span className="option-num">{i + 1}</span>
                  <input
                    type="text"
                    placeholder={`Option ${i + 1}`}
                    value={opt}
                    onChange={(e) => updateOption(i, e.target.value)}
                  />
                  {options.length > 2 && (
                    <button type="button" className="btn-icon btn-remove" onClick={() => removeOption(i)}>
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
            {options.length < 10 && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={addOption}>
                + Add Option
              </button>
            )}
          </section>

          {/* Security */}
          <section className="form-section">
            <h2 className="form-section-title">Voter Access Password</h2>
            <p className="form-section-desc">
              Voters will need this password (along with the access code) to enter your poll.
            </p>
            <div className="field">
              <label>Password *</label>
              <input
                type="text"
                placeholder="Min. 4 characters — share this with your voters"
                value={password} onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </section>

          <button className="btn btn-primary btn-full" disabled={loading}>
            {loading ? <Spinner /> : "🚀 Create Poll"}
          </button>
        </form>
      </div>
    </div>
  );
}
