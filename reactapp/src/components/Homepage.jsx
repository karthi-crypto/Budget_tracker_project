import React from "react";
import { Link } from "react-router-dom";
import "./Homepage.css";

function Homepage() {
  return (
    <div className="homepage-container">
      <div className="hero-section">
        
        {/* LEFT SIDE CONTENT - GLASS CARD */}
        <div className="hero-content">
          <h1 className="hero-title">
            Welcome to <br /> Your Financial <br /> Journey
          </h1>

          <div className="quote-box">
            <p className="quote-text">
              "Don't save what is left after spending; spend what is left after saving."
            </p>
          </div>

          <p className="hero-subtitle">
            Take control of your finances with our comprehensive budget tracking system
          </p>

          <div className="hero-buttons">
            <Link to="/dashboard" className="btn-primary-hero">
              Go to Dashboard
            </Link>

            <Link to="/analytics" className="btn-secondary-hero">
              View Analytics
            </Link>
          </div>
        </div>

        {/* RIGHT SIDE FLOATING ELEMENTS */}
        <div className="hero-preview-overlay">
          
          <div className="preview-card budget-card">
            <div className="card-header">
              <span className="card-icon">💰</span>
              <h3>Budget</h3>
            </div>
            <p>Track your spending</p>
            <div className="budget-stats">
              <span className="budget-percent">50%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill"></div>
            </div>
          </div>

          <div className="preview-card analytics-card">
            <div className="card-header">
              <span className="card-icon">📊</span>
              <h3>Analytics</h3>
            </div>
            <p>Visualize your data</p>
          </div>

          <div className="preview-card goals-card">
            <div className="card-header">
              <span className="card-icon">🎯</span>
              <h3>Goals</h3>
            </div>
            <p>Achieve your targets</p>
            <div className="goal-amounts">
              <div className="amount">$503,772</div>
              <div className="amount">$500,675</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Homepage;