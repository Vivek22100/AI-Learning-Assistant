const pdfParse = require('pdf-parse');

// Hugging Face API configuration
const HUGGINGFACE_API_URL = "https://api-inference.huggingface.co/models";
const API_KEY = process.env.HUGGINGFACE_API_KEY;

// Model configurations
const SUMMARIZATION_MODEL = "facebook/bart-large-cnn"; // Excellent for summarization
const TEXT_GENERATION_MODEL = "google/flan-t5-base"; // Better for structured Q&A generation

/**
 * Extract text from PDF buffer with enhanced error handling
 * @param {Buffer} pdfBuffer - PDF file buffer
 * @returns {Promise<string>} Extracted text
 */
const extractTextFromPDF = async (pdfBuffer) => {
  try {
    // First attempt: Standard parsing
    const data = await pdfParse(pdfBuffer);
    if (data.text && data.text.trim().length > 0) {
      return data.text.trim();
    }
    throw new Error('No text content extracted');
  } catch (error) {
    console.error('PDF parsing error:', error.message);
    
    // Try alternative parsing approach
    try {
      // Attempt with different options
      const data = await pdfParse(pdfBuffer, {
        max: 0, // No page limit
        version: 'v2.0.550'
      });
      
      if (data.text && data.text.trim().length > 0) {
        return data.text.trim();
      }
    } catch (secondError) {
      console.error('Second PDF parsing attempt failed:', secondError.message);
    }
    
    // If all parsing fails, provide helpful error message
    throw new Error(`PDF parsing failed. This might be due to:
1. Corrupted PDF file
2. Password-protected PDF
3. Scanned image PDF (no text layer)
4. Complex PDF structure

Please try:
- A different PDF file
- A text-based PDF (not scanned)
- Or use text input instead`);
  }
};

/**
 * Make request to Hugging Face API
 * @param {string} model - Model endpoint
 * @param {Object} payload - Request payload
 * @returns {Promise<Object>} API response
 */
const callHuggingFaceAPI = async (model, payload) => {
  if (!API_KEY) {
    throw new Error('Hugging Face API key not configured. Please set HUGGINGFACE_API_KEY in your environment variables.');
  }

  try {
    const response = await fetch(`${HUGGINGFACE_API_URL}/${model}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Hugging Face API error: ${response.status} - ${errorText}`);
    }

    return await response.json();
  } catch (error) {
    throw new Error(`Failed to call Hugging Face API: ${error.message}`);
  }
};

/**
 * Generate AI summary from text using Hugging Face
 * @param {string} text - Input text to summarize
 * @returns {Promise<string>} Generated summary
 */
const generateSummary = async (text) => {
  try {
    // Ensure text is not too long for the model
    const maxInputLength = 1024;
    const inputText = text.length > maxInputLength ? text.substring(0, maxInputLength) : text;
    
    // Use BART model for summarization with better parameters
    const payload = {
      inputs: inputText,
      parameters: {
        max_length: Math.min(142, Math.floor(inputText.length * 0.3)), // Dynamic max length
        min_length: Math.min(30, Math.floor(inputText.length * 0.1)),  // Dynamic min length
        do_sample: false,
        num_beams: 4,
        early_stopping: true,
        no_repeat_ngram_size: 3,
        temperature: 0.7
      },
      options: {
        wait_for_model: true,
        use_cache: false
      }
    };

    const result = await callHuggingFaceAPI(SUMMARIZATION_MODEL, payload);
    
    if (Array.isArray(result) && result.length > 0 && result[0].summary_text) {
      const summary = result[0].summary_text.trim();
      
      // Validate that the summary is actually shorter and different from input
      if (summary.length < inputText.length && summary !== inputText) {
        return summary;
      }
    }
    
    // Fallback: Create a simple extractive summary
    return createSimpleSummary(inputText);
  } catch (error) {
    console.error('Hugging Face summarization error:', error);
    // Fallback to simple summary
    return createSimpleSummary(text.length > 1024 ? text.substring(0, 1024) : text);
  }
};

/**
 * Create a simple extractive summary as fallback
 * @param {string} text - Input text
 * @returns {string} Simple summary
 */
const createSimpleSummary = (text) => {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
  const keyPoints = sentences.slice(0, Math.min(3, sentences.length));
  return keyPoints.join('. ').trim() + (keyPoints.length > 0 ? '.' : '');
};

/**
 * Generate flashcards from text using Hugging Face
 * @param {string} text - Input text to create flashcards from
 * @returns {Promise<Array>} Array of question-answer pairs
 */
const generateFlashcards = async (text) => {
  try {
    // Limit input text length
    const maxInputLength = 800;
    const inputText = text.length > maxInputLength ? text.substring(0, maxInputLength) : text;
    
    // Create multiple question-answer pairs using FLAN-T5
    const flashcards = [];
    const sentences = inputText.split(/[.!?]+/).filter(s => s.trim().length > 20);
    const keySentences = sentences.slice(0, Math.min(4, sentences.length));
    
    for (let i = 0; i < keySentences.length; i++) {
      const sentence = keySentences[i].trim();
      
      // Generate question for this sentence
      const questionPrompt = `Generate a question based on this information: ${sentence}`;
      
      try {
        const questionPayload = {
          inputs: questionPrompt,
          parameters: {
            max_length: 50,
            temperature: 0.7,
            do_sample: true
          },
          options: {
            wait_for_model: true
          }
        };

        const questionResult = await callHuggingFaceAPI(TEXT_GENERATION_MODEL, questionPayload);
        
        let question = '';
        if (Array.isArray(questionResult) && questionResult.length > 0) {
          question = questionResult[0].generated_text || '';
          // Clean up the question
          question = question.replace(questionPrompt, '').trim();
          if (!question.endsWith('?')) {
            question += '?';
          }
        }
        
        // Use the original sentence as the answer, but make it more concise
        const answer = sentence.length > 100 ? sentence.substring(0, 100) + '...' : sentence;
        
        if (question.length > 10 && answer.length > 10) {
          flashcards.push({ 
            question: question || `What can you tell me about: ${sentence.substring(0, 30)}...?`,
            answer: answer 
          });
        }
      } catch (error) {
        // Fallback: Create a simple question from the sentence
        const words = sentence.split(' ');
        const question = `What is mentioned about ${words.slice(0, 3).join(' ')}?`;
        flashcards.push({ question, answer: sentence });
      }
    }

    // If we still don't have enough flashcards, create some generic ones
    if (flashcards.length < 2) {
      const words = inputText.split(' ').slice(0, 50).join(' ');
      flashcards.push(
        { 
          question: "What is the main topic discussed in this text?", 
          answer: createSimpleSummary(inputText) || "The main concepts from the provided text."
        },
        {
          question: "What are the key points mentioned?",
          answer: words || "Key information from the text."
        }
      );
    }

    return flashcards.slice(0, 5); // Limit to 5 flashcards
  } catch (error) {
    console.error('Hugging Face flashcard error:', error);
    // Fallback to text-based flashcards
    return createTextBasedFlashcards(text);
  }
};

/**
 * Create flashcards directly from text as fallback
 * @param {string} text - Input text
 * @returns {Array} Array of flashcards
 */
const createTextBasedFlashcards = (text) => {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
  const flashcards = [];
  
  sentences.slice(0, 4).forEach((sentence, index) => {
    const words = sentence.trim().split(' ');
    if (words.length > 5) {
      const keyPhrase = words.slice(0, Math.min(5, words.length)).join(' ');
      flashcards.push({
        question: `What is mentioned about "${keyPhrase}"?`,
        answer: sentence.trim()
      });
    }
  });
  
  if (flashcards.length === 0) {
    flashcards.push({
      question: "What is the main content of this text?",
      answer: text.substring(0, 200) + (text.length > 200 ? '...' : '')
    });
  }
  
  return flashcards;
};

/**
 * Summarize text (from PDF or raw input)
 */
const summarizeText = async (req, res) => {
  try {
    let text = req.body.text;

    // If no text in body, check if PDF was uploaded
    if (!text && req.file) {
      try {
        text = await extractTextFromPDF(req.file.buffer);
      } catch (pdfError) {
        return res.status(400).json({
          success: false,
          message: 'PDF processing failed',
          error: pdfError.message,
          suggestion: 'Try using text input instead or upload a different PDF file'
        });
      }
    }

    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'No text provided. Please provide text in request body or upload a PDF file.',
        suggestion: 'For PDF issues, try: 1) Different PDF file, 2) Text input instead, 3) Ensure PDF has text content (not just images)'
      });
    }

    // Limit text length for API efficiency
    if (text.length > 10000) {
      text = text.substring(0, 10000) + '...';
    }

    const summary = await generateSummary(text);

    res.json({
      success: true,
      summary: summary
    });

  } catch (error) {
    console.error('Summarize error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate summary',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Generate flashcards from text (from PDF or raw input)
 */
const generateFlashcardsFromText = async (req, res) => {
  try {
    let text = req.body.text;

    // If no text in body, check if PDF was uploaded
    if (!text && req.file) {
      try {
        text = await extractTextFromPDF(req.file.buffer);
      } catch (pdfError) {
        return res.status(400).json({
          success: false,
          message: 'PDF processing failed',
          error: pdfError.message,
          suggestion: 'Try using text input instead or upload a different PDF file'
        });
      }
    }

    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'No text provided. Please provide text in request body or upload a PDF file.',
        suggestion: 'For PDF issues, try: 1) Different PDF file, 2) Text input instead, 3) Ensure PDF has text content (not just images)'
      });
    }

    // Limit text length for API efficiency
    if (text.length > 10000) {
      text = text.substring(0, 10000) + '...';
    }

    const flashcards = await generateFlashcards(text);

    res.json({
      success: true,
      flashcards: flashcards
    });

  } catch (error) {
    console.error('Flashcards error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate flashcards',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  summarizeText,
  generateFlashcardsFromText
};
