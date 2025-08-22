import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Users, Upload } from 'lucide-react';

const Home = () => {
  return (
    <div>
      {/* Top bar */}
      <header className="home-header">
        <div className="container home-header-inner">
          <div className="home-brand">Machine Test for MERN Stack Developer</div>
          <Link to="/login" className="btn btn-primary pill-btn home-login-btn">Admin Login</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-inner">
            <h1 className="hero-title">
              Machine Test for <span className="hero-gradient">MERN Stack Developer</span>
            </h1>
            <p className="hero-subtitle">
              Streamline your agent management and list distribution with our comprehensive MERN stack solution.
            </p>
            <div className="cta-group">
              <Link to="/login" className="btn btn-primary pill-btn">Get Started</Link>
              <a className="btn btn-secondary pill-btn" href="#features">Learn More</a>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="features">
        <div className="container">
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon bg-blue-100">
                <Shield className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="feature-title">Secure Authentication</h3>
              <p className="feature-text">JWT-based authentication with secure login system for administrators.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon bg-purple-100">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="feature-title">Agent Management</h3>
              <p className="feature-text">Create, edit, and manage agents with complete profile information and status tracking.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon bg-green-100">
                <Upload className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="feature-title">Smart Distribution</h3>
              <p className="feature-text">Upload CSV files and automatically distribute records equally among your agents.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;


