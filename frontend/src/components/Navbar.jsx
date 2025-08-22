import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Users, List, BarChart3, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: BarChart3 },
    { path: '/agents', label: 'Agents', icon: Users },
    { path: '/lists', label: 'Lists', icon: List }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-content container">
        {/* Brand */}
        <div className="flex-shrink-0 flex items-center">
          <Link to="/" className="navbar-brand">Machine Test for MERN Stack Developer</Link>
        </div>

        {/* Desktop links */}
        <div className="navbar-links">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Right: account + actions */}
        <div className="navbar-actions">
          <button
            className="navbar-toggle"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            ☰
          </button>
          <div className="user-email"><User className="w-4 h-4" /> <span>{user?.email}</span></div>
          <button
            onClick={logout}
            className="btn btn-secondary btn-sm"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </button>
        </div>
      </div>

      {/* Mobile dropdown panel */}
      {menuOpen && (
        <div className="navbar-mobile-panel">
          <div className="navbar-mobile">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMenuOpen(false)}
                  className={`navbar-mobile-link ${isActive(item.path) ? 'active' : ''}`}
                >
                  <Icon className="w-4 h-4 mr-3" />
                  {item.label}
                </Link>
              );
            })}
            <div className="navbar-mobile-account">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <User className="w-4 h-4" />
                <span>{user?.email}</span>
              </div>
              <button onClick={logout} className="btn btn-secondary btn-sm mt-2">Logout</button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
