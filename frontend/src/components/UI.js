// components/UI.js — Reusable UI primitives
import React from "react";

export function Spinner() {
  return <span className="spinner" aria-label="Loading" />;
}

export function Alert({ type = "error", children }) {
  return <div className={`alert alert-${type}`}>{children}</div>;
}

export function Badge({ children, variant = "default" }) {
  return <span className={`badge badge-${variant}`}>{children}</span>;
}

export function Card({ children, className = "" }) {
  return <div className={`card ${className}`}>{children}</div>;
}

export function ResultBar({ label, count, total, index }) {
  const pct = total === 0 ? 0 : Math.round((count / total) * 100);
  const colors = ["#6C63FF", "#FF6584", "#43D9AD", "#FFB347", "#4ECDC4", "#FF6B6B"];
  const color  = colors[index % colors.length];

  return (
    <div className="result-bar">
      <div className="result-bar-header">
        <span className="result-label">{label}</span>
        <span className="result-stats">
          <strong>{count}</strong> vote{count !== 1 ? "s" : ""} &nbsp;·&nbsp; {pct}%
        </span>
      </div>
      <div className="result-track">
        <div
          className="result-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}
