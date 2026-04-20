// pages/Landing.js
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { io } from "socket.io-client";

export default function Landing() {
  const [liveUsers, setLiveUsers] = useState(0);

  useEffect(() => {
    // Connect to the backend socket
    const socket = io("http://localhost:5000");

    socket.on("liveUsers", (count) => {
      setLiveUsers(count);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="landing-container">
      {/* Navbar */}
      <nav className="navbar navbar-transparent">
        <div className="navbar-brand">🗳️ Pollify</div>
        <div className="navbar-right">
          <Link to="/login" className="btn btn-sm btn-ghost">Sign In</Link>
          <Link to="/register" className="btn btn-sm btn-primary">Get Started</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="hero">
        <div className="hero-content">
          <div className="badge-live">
            <span className="dot pulse"></span>
            {liveUsers} {liveUsers === 1 ? "Person" : "People"} Online Now
          </div>
          <h1 className="hero-title">
            Make Decisions <span className="text-gradient">Real-Time</span>
          </h1>
          <p className="hero-sub">
            The simplest way to create live polls, collect instant feedback, and see beautiful data visualizations.
          </p>
          
          <div className="hero-actions">
            <Link to="/join" className="btn btn-lg btn-primary btn-glow">
              🚀 Start Voting
            </Link>
            <Link to="/create" className="btn btn-lg btn-outline">
              Create a Poll
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="mock-poll shadow-2xl">
            <div className="mock-header">
              <div className="mock-dot"></div>
              <div className="mock-dot"></div>
              <div className="mock-dot"></div>
            </div>
            <div className="mock-body">
              <h3>What's your favorite framework?</h3>
              <div className="mock-option">
                <div className="mock-progress" style={{ width: "70%" }}></div>
                <span>React</span>
                <span className="mock-pct">70%</span>
              </div>
              <div className="mock-option">
                <div className="mock-progress" style={{ width: "20%" }}></div>
                <span>Vue</span>
                <span className="mock-pct">20%</span>
              </div>
              <div className="mock-option">
                <div className="mock-progress" style={{ width: "10%" }}></div>
                <span>Angular</span>
                <span className="mock-pct">10%</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="landing-footer">
        <p>&copy; 2026 Pollify. Built for speed and simplicity.</p>
      </footer>
    </div>
  );
}
