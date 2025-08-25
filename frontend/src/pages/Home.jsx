import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import './Home.css';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-container">
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            🤖 AI Learning Assistant
          </h1>
          <p className="hero-subtitle">
            Transform your learning experience with AI-powered tools for summarization, 
            flashcard generation, and personalized study assistance.
          </p>
          
          {isAuthenticated ? (
            <div className="hero-actions">
              <Link to="/dashboard" className="hero-button primary">
                Go to Dashboard
              </Link>
              <Link to="/summarize" className="hero-button secondary">
                Start Learning
              </Link>
            </div>
          ) : (
            <div className="hero-actions">
              <Link to="/signup" className="hero-button primary">
                Get Started
              </Link>
              <Link to="/login" className="hero-button secondary">
                Sign In
              </Link>
            </div>
          )}
        </div>
        
        <div className="hero-image">
          <div className="floating-card card-1">📚</div>
          <div className="floating-card card-2">📝</div>
          <div className="floating-card card-3">🗂️</div>
          <div className="floating-card card-4">🎯</div>
        </div>
      </div>

      <div className="features-section">
        <h2 className="features-title">What You Can Do</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📄</div>
            <h3>PDF Summarization</h3>
            <p>Upload PDF documents and get AI-generated summaries to quickly understand key concepts.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🗂️</div>
            <h3>Flashcard Generation</h3>
            <p>Convert any text into interactive flashcards for effective memorization and review.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Learning Analytics</h3>
            <p>Track your progress and get insights into your learning patterns and achievements.</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🎯</div>
            <h3>Personalized Learning</h3>
            <p>AI-powered recommendations tailored to your learning style and progress.</p>
          </div>
        </div>
      </div>

      <div className="cta-section">
        <h2>Ready to Transform Your Learning?</h2>
        <p>Join thousands of students and professionals who are already using AI to enhance their learning experience.</p>
        {!isAuthenticated && (
          <Link to="/signup" className="cta-button">
            Start Learning Today
          </Link>
        )}
      </div>
    </div>
  );
};

export default Home;
