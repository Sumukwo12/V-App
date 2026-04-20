// pages/Login.js
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";
import { Alert, Spinner } from "../components/UI";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm]       = useState({ email: "", password: "" });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res  = await api.login(form);
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      login(data.user, data.token);
      navigate("/dashboard");
    } catch {
      setError("Could not connect to server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🗳️</div>
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-sub">Sign in to manage your polls</p>

        {error && <Alert>{error}</Alert>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="field">
            <label>Email</label>
            <input
              name="email" type="email" placeholder="jane@example.com"
              value={form.email} onChange={handleChange} required
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              name="password" type="password" placeholder="Your password"
              value={form.password} onChange={handleChange} required
            />
          </div>
          <button className="btn btn-primary btn-full" disabled={loading}>
            {loading ? <Spinner /> : "Sign In"}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Sign up</Link>
        </p>

        <div className="auth-divider"><span>or</span></div>
        <Link to="/join" className="btn btn-outline btn-full">
          🔑 Join a poll as a voter
        </Link>
      </div>
    </div>
  );
}
