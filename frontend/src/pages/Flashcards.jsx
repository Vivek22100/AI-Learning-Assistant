import React, { useState } from 'react';
import api from '../utils/api';
import './Flashcards.css';

const Flashcards = () => {
  const [text, setText] = useState('');
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [flippedCards, setFlippedCards] = useState(new Set());

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Please enter some text to generate flashcards.');
      return;
    }

    setLoading(true);
    setError('');
    setFlashcards([]);
    setFlippedCards(new Set());

    try {
      const response = await api.post('/ai/flashcards', { text });
      setFlashcards(response.data.flashcards || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate flashcards. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleCard = (index) => {
    const newFlippedCards = new Set(flippedCards);
    if (newFlippedCards.has(index)) {
      newFlippedCards.delete(index);
    } else {
      newFlippedCards.add(index);
    }
    setFlippedCards(newFlippedCards);
  };

  const resetCards = () => {
    setFlippedCards(new Set());
  };

  return (
    <div className="flashcards-container">
      <div className="flashcards-header">
        <h1>🗂️ AI Flashcard Generator</h1>
        <p>Enter text and get AI-generated flashcards to help you study</p>
      </div>

      <div className="flashcards-content">
        <div className="input-section">
          <form onSubmit={handleSubmit} className="flashcard-form">
            <div className="form-group">
              <label htmlFor="text-input">Text Content</label>
              <textarea
                id="text-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter or paste your text here to generate flashcards..."
                className="text-input"
                rows="6"
                required
              />
            </div>

            {error && <div className="flashcard-error">{error}</div>}

            <button 
              type="submit" 
              className="generate-button"
              disabled={!text.trim() || loading}
            >
              {loading ? 'Generating...' : 'Generate Flashcards'}
            </button>
          </form>
        </div>

        {flashcards.length > 0 && (
          <div className="flashcards-section">
            <div className="flashcards-header-row">
              <h2>Generated Flashcards ({flashcards.length})</h2>
              <button onClick={resetCards} className="reset-button">
                🔄 Reset All Cards
              </button>
            </div>
            
            <div className="flashcards-grid">
              {flashcards.map((card, index) => (
                <div 
                  key={index}
                  className={`flashcard ${flippedCards.has(index) ? 'flipped' : ''}`}
                  onClick={() => toggleCard(index)}
                >
                  <div className="flashcard-inner">
                    <div className="flashcard-front">
                      <div className="card-content">
                        <h3>Question</h3>
                        <p>{card.question}</p>
                      </div>
                      <div className="card-hint">Click to see answer</div>
                    </div>
                    <div className="flashcard-back">
                      <div className="card-content">
                        <h3>Answer</h3>
                        <p>{card.answer}</p>
                      </div>
                      <div className="card-hint">Click to see question</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Flashcards;
