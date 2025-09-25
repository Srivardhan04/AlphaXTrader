import React from "react";
import { Link } from "react-router-dom";
import { TrendingUp, BarChart3, Shield, Zap, Activity, Target } from "lucide-react";
import "./LandingPage.css"; // updated import

const LandingPage = () => {
  const features = [
    { icon: <TrendingUp size={24} />, title: "Real-Time Trading", description: "Execute trades with millisecond precision using live market data." },
    { icon: <BarChart3 size={24} />, title: "Advanced Analytics", description: "Multiple trading algorithms including MA, RSI, and Bollinger Bands." },
    { icon: <Zap size={24} />, title: "Auto Trading", description: "Automated trading based on predefined strategies and thresholds." },
    { icon: <Shield size={24} />, title: "Secure Platform", description: "Bank-level security with encrypted data transmission." }
  ];

  const stats = [
    { label: "Currency Pairs", value: "50+", icon: <Target size={20} /> },
    { label: "Trading Hours", value: "24/5", icon: <Activity size={20} /> },
    { label: "Uptime", value: "99.9%", icon: <TrendingUp size={20} /> }
  ];

  return (
    <div className="landing">
      <div className="container">
        <div className="landing-header">
          <h1 className="landing-title">AlphaFxTrader</h1>
          <p className="landing-subtitle">Professional Forex Trading Platform</p>
        </div>

        <div className="stats-section">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-card">
                <div className="stat-icon">{stat.icon}</div>
                <div className="stat-content">
                  <div className="stat-value">{stat.value}</div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="features-section">
          <h2 className="section-title">Why Choose AlphaFxTrader?</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="cta-section">
          <div className="cta-card">
            <h2 className="cta-title">Ready to Start Trading?</h2>
            <p className="cta-description">
              Join thousands of traders using AlphaFxTrader for professional forex trading.
            </p>
            <div className="cta-buttons">
              <Link to="/signup" className="btn btn-primary">Create Account</Link>
              <Link to="/login" className="btn btn-secondary">Sign In</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
