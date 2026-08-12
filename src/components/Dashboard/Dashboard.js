import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import { Utensils, Activity, BarChart3, ChevronRight, Zap, Settings, LogOut } from 'lucide-react';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error during logout:', error);
      navigate('/login', { replace: true });
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="dashboard-page">
      {/* Animated Background */}
      <div className="bg-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
        <div className="shape shape-4"></div>
      </div>

      {/* Top Navigation Bar */}
      <header className="dashboard-header">
        <div className="header-left">
          <Zap className="logo-icon" size={28} />
          <h1 className="dashboard-title">Energy Management Dashboard</h1>
        </div>

        <div className="header-right">
          <button 
            className="profile-button"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            onBlur={() => setTimeout(() => setShowProfileMenu(false), 200)}
          >
            <div className="profile-circle">
              {getInitials(profile?.name)}
            </div>
          </button>

          {showProfileMenu && (
            <div className="profile-dropdown">
              <button 
                className="dropdown-item"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setShowProfileMenu(false);
                  navigate('/personal-settings');
                }}
              >
                <Settings size={18} />
                <span>Settings</span>
              </button>
              <button 
                className="dropdown-item logout"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setShowProfileMenu(false);
                  handleLogout();
                }}
              >
                <LogOut size={18} />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        <div className="dashboard-content">
          <div className="motivational-text">
            <p className="tagline">Welcome back, <span className="user-name-highlight">{profile?.name || 'User'}!</span> 👋</p>
            <p className="subtitle">Choose an option below to get started</p>
          </div>

          {/* Navigation Cards */}
          <div className="nav-panel">
            <button 
              className="nav-card nav-card-meal"
              onClick={() => navigate('/food-tracker')}
            >
              <div className="nav-card-icon mint">
                <Utensils size={28} />
              </div>
              <div className="nav-card-content">
                <h3 className="nav-card-title">Track Meal</h3>
                <p className="nav-card-description">Log your daily meals and calorie intake</p>
              </div>
              <ChevronRight className="nav-card-arrow" size={24} />
            </button>

            <button 
              className="nav-card nav-card-symptoms"
              onClick={() => navigate('/symptom-tracker')}
            >
              <div className="nav-card-icon yellow">
                <Activity size={28} />
              </div>
              <div className="nav-card-content">
                <h3 className="nav-card-title">Track Symptoms</h3>
                <p className="nav-card-description">Record how you feel and your symptoms</p>
              </div>
              <ChevronRight className="nav-card-arrow" size={24} />
            </button>

            <button 
              className="nav-card nav-card-patterns"
              onClick={() => navigate('/symptom-patterns')}
            >
              <div className="nav-card-icon blue">
                <BarChart3 size={28} />
              </div>
              <div className="nav-card-content">
                <h3 className="nav-card-title">Symptom Patterns</h3>
                <p className="nav-card-description">View your trends and symptom patterns</p>
              </div>
              <ChevronRight className="nav-card-arrow" size={24} />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
