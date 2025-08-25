import React from 'react';
import { useAuth } from '../utils/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Welcome, {user?.username || 'User'}! 👋</h1>
        <p className="dashboard-subtitle">Your AI Learning Assistant Dashboard</p>
      </div>
      
      <div className="dashboard-content">
        <div className="dashboard-card">
          <div className="card-icon">📚</div>
          <h3>Learning Progress</h3>
          <p>Track your learning journey and see your progress over time.</p>
          <div className="progress-placeholder">
            <p>Progress tracking coming soon...</p>
          </div>
        </div>
        
        <div className="dashboard-card">
          <div className="card-icon">📊</div>
          <h3>Statistics</h3>
          <p>View your learning statistics and achievements.</p>
          <div className="stats-placeholder">
            <p>Statistics coming soon...</p>
          </div>
        </div>
        
        <div className="dashboard-card">
          <div className="card-icon">🎯</div>
          <h3>Quick Actions</h3>
          <p>Access your favorite learning tools quickly.</p>
          <div className="quick-actions">
            <a href="/summarize" className="quick-action-btn">
              📄 Summarize PDF
            </a>
            <a href="/flashcards" className="quick-action-btn">
              🗂️ Create Flashcards
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
