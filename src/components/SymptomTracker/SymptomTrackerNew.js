import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import {
  Shield, Plus, ArrowLeft, Calendar, CheckCircle,
  Brain, Zap, Heart, FileText, Moon, BatteryLow,
  HeartPulse, Stethoscope, Wind, Sparkles, Activity
} from 'lucide-react';
import { db } from '../../firebase-config';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import './SymptomTrackerNew.css';

const SymptomTrackerNew = () => {
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
  const [overallWellbeing, setOverallWellbeing] = useState(3);
  const [loggedSymptoms, setLoggedSymptoms] = useState({});
  const [dailyNotes, setDailyNotes] = useState('');
  const [synced, setSynced] = useState(true);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const symptomCategories = [
    {
      id: 'neurological',
      title: 'Neurological',
      icon: Brain,
      color: '#8b5cf6',
      symptoms: [
        { id: 'brain_fog', name: 'Brain Fog', description: 'Difficulty concentrating, memory issues', icon: Sparkles },
        { id: 'headache', name: 'Headache', description: 'Head pain, pressure, tension', icon: Brain },
        { id: 'dizziness', name: 'Dizziness', description: 'Lightheadedness, vertigo', icon: Wind }
      ]
    },
    {
      id: 'energy',
      title: 'Energy & Fatigue',
      icon: Zap,
      color: '#f59e0b',
      symptoms: [
        { id: 'fatigue', name: 'General Fatigue', description: 'Overall tiredness, lack of energy', icon: BatteryLow },
        { id: 'pem', name: 'Post-Exertional Malaise', description: 'Worsening after activity', icon: Activity },
        { id: 'sleep', name: 'Sleep Problems', description: 'Insomnia, poor sleep quality', icon: Moon }
      ]
    },
    {
      id: 'cardiovascular',
      title: 'Cardiovascular',
      icon: Heart,
      color: '#ef4444',
      symptoms: [
        { id: 'pots', name: 'POTS Symptoms', description: 'Heart rate spikes when standing', icon: HeartPulse },
        { id: 'chest_pain', name: 'Chest Pain', description: 'Chest discomfort, tightness', icon: Stethoscope },
        { id: 'palpitations', name: 'Heart Palpitations', description: 'Irregular heartbeat', icon: Heart }
      ]
    }
  ];

  // Load data for current date
  useEffect(() => {
    const loadData = async () => {
      if (!user?.uid) return;
      try {
        const docRef = doc(db, 'users', user.uid, 'symptomData', currentDate);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setOverallWellbeing(data.overallWellbeing || 3);
          setLoggedSymptoms(data.symptoms || {});
          setDailyNotes(data.notes || '');
        } else {
          setOverallWellbeing(3);
          setLoggedSymptoms({});
          setDailyNotes('');
        }
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
    loadData();
  }, [currentDate, user]);

  // Auto-save
  useEffect(() => {
    const saveData = async () => {
      if (!user?.uid) return;
      try {
        setSynced(false);
        const docRef = doc(db, 'users', user.uid, 'symptomData', currentDate);
        await setDoc(docRef, {
          overallWellbeing,
          symptoms: loggedSymptoms,
          notes: dailyNotes,
          timestamp: new Date().toISOString()
        });
        setSynced(true);
      } catch (error) {
        console.error('Error saving data:', error);
      }
    };

    const timeout = setTimeout(saveData, 1000);
    return () => clearTimeout(timeout);
  }, [overallWellbeing, loggedSymptoms, dailyNotes, currentDate, user]);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error during logout:', error);
      navigate('/login', { replace: true });
    }
  };

  const changeDate = (days) => {
    const date = new Date(currentDate);
    date.setDate(date.getDate() + days);
    setCurrentDate(date.toISOString().split('T')[0]);
  };

  const toggleSymptom = (symptomId) => {
    setLoggedSymptoms(prev => ({
      ...prev,
      [symptomId]: !prev[symptomId]
    }));
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr + 'T12:00:00');
    return date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
  };

  return (
    <div className="symptom-tracker-page">
      {/* Animated Background */}
      <div className="bg-shapes-tracker">
        <div className="bg-shape bg-shape-1"></div>
        <div className="bg-shape bg-shape-2"></div>
        <div className="bg-shape bg-shape-3"></div>
        <div className="bg-shape bg-shape-4"></div>
      </div>

      {/* Header */}
      <header className="tracker-header">
        <div className="header-left">
          <Shield className="header-icon" size={24} />
          <h1 className="header-title">Long COVID Symptom Tracker</h1>
        </div>

        <div className="header-actions">
          <button className="header-btn" title="Add Symptom">
            <Plus size={20} />
            <span>Add Symptom</span>
          </button>

          <button 
            className="header-btn"
            onClick={() => navigate('/dashboard')}
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </button>

          <button className="header-btn date-btn">
            <Calendar size={18} />
            <span>{formatDate(currentDate)}</span>
          </button>

          {synced && (
            <button className="header-btn synced-btn">
              <CheckCircle size={18} />
              <span>Synced</span>
            </button>
          )}

          <div className="profile-section">
            <button 
              className="profile-circle-header"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              onBlur={() => setTimeout(() => setShowProfileMenu(false), 200)}
            >
              {getInitials(profile?.name)}
            </button>

            {showProfileMenu && (
              <div className="profile-dropdown-header">
                <button 
                  className="dropdown-item"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setShowProfileMenu(false);
                    navigate('/personal-settings');
                  }}
                >
                  Settings
                </button>
                <button 
                  className="dropdown-item logout"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setShowProfileMenu(false);
                    handleLogout();
                  }}
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="tracker-main">
        <div className="tracker-content">
          {/* Date Navigator */}
          <div className="date-navigator">
            <button className="nav-btn" onClick={() => changeDate(-1)}>
              Previous Day
            </button>
            <div className="current-date">
              {new Date(currentDate + 'T12:00:00').toLocaleDateString('en-US', { 
                weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' 
              })}
            </div>
            <button className="nav-btn" onClick={() => changeDate(1)}>
              Next Day
            </button>
          </div>

          {/* Overall Wellbeing */}
          <div className="wellbeing-section">
            <div className="section-icon">
              <Heart size={20} />
            </div>
            <h2 className="section-title">Overall Wellbeing Today</h2>
            <div className="wellbeing-scale">
              <span className="scale-label">Very Poor</span>
              {[1, 2, 3, 4, 5].map(num => (
                <button
                  key={num}
                  className={`wellbeing-btn ${overallWellbeing === num ? 'active' : ''}`}
                  onClick={() => setOverallWellbeing(num)}
                >
                  {num}
                </button>
              ))}
              <span className="scale-label">Excellent</span>
            </div>
          </div>

          {/* Symptom Categories */}
          {symptomCategories.map(category => (
            <div key={category.id} className="category-section">
              <div className="category-header">
                <category.icon size={24} color={category.color} />
                <h3 className="category-title">{category.title}</h3>
              </div>

              <div className="symptoms-grid">
                {category.symptoms.map(symptom => (
                  <button
                    key={symptom.id}
                    className={`symptom-card ${loggedSymptoms[symptom.id] ? 'logged' : ''}`}
                    onClick={() => toggleSymptom(symptom.id)}
                  >
                    <symptom.icon size={24} className="symptom-icon" />
                    <div className="symptom-content">
                      <h4 className="symptom-name">{symptom.name}</h4>
                      <p className="symptom-description">{symptom.description}</p>
                    </div>
                    <div className="symptom-action">
                      <Plus size={18} />
                      <span>Log this symptom</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Daily Notes */}
          <div className="notes-section">
            <div className="notes-header">
              <FileText size={20} />
              <h3>Daily Notes</h3>
            </div>
            <textarea
              className="notes-textarea"
              placeholder="How are you feeling today? Any additional observations, triggers, or patterns you've noticed..."
              value={dailyNotes}
              onChange={(e) => setDailyNotes(e.target.value)}
              rows={4}
            />
            <div className="char-count">{dailyNotes.length} / 1000</div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SymptomTrackerNew;
