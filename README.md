# AI PDF Summarizer & Flashcard Generator  - Backend

A robust Node.js backend for an AI PDF Summarizer & Flashcard Generator, built with Express, MongoDB, JWT authentication, and Hugging Face AI integration.

## 🚀 Features

- **User Authentication**: JWT-based authentication with bcrypt password hashing
- **MongoDB Integration**: Mongoose ODM for database operations
- **AI-Powered Learning**: Text summarization and flashcard generation using Hugging Face
- **File Upload**: PDF upload and text extraction capabilities
- **Security**: Helmet, CORS, rate limiting, and input validation
- **Clean Architecture**: Organized folder structure with separation of concerns
- **Error Handling**: Comprehensive error handling and validation
- **Environment Configuration**: Secure environment variable management

## 📁 Project Structure

```
ai-learning-assistant/
├── config/
│   └── database.js          # MongoDB connection configuration
├── controllers/
│   ├── authController.js    # Authentication logic
│   └── aiController.js      # AI functionality (summarize, flashcards)
├── middlewares/
│   ├── auth.js             # JWT authentication middleware
│   └── upload.js           # File upload middleware (Multer)
├── models/
│   └── User.js             # User model with Mongoose schema
├── routes/
│   ├── auth.js             # Authentication routes
│   └── ai.js               # AI endpoints (summarize, flashcards)
├── .env.example            # Environment variables template
├── package.json            # Dependencies and scripts
├── server.js               # Main server file
└── README.md               # This file
```

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-learning-assistant
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   # Copy the environment template
   cp env.example .env
   
   # Edit .env with your configuration
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/ai-learning-assistant
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRES_IN=7d
   HUGGINGFACE_API_KEY=your-huggingface-api-key-here
   NODE_ENV=development
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system or use MongoDB Atlas.

5. **Run the application**
   ```bash
   # Development mode with nodemon
   npm run dev
   
   # Production mode
   npm start
   ```

## 🌐 API Endpoints

### Authentication Routes

#### POST `/api/auth/signup`
Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "savedSessions": []
    },
    "token": "jwt_token_here"
  }
}
```

#### POST `/api/auth/login`
Authenticate user and get JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "savedSessions": []
    },
    "token": "jwt_token_here"
  }
}
```

#### GET `/api/auth/me`
Get current user profile (Protected route).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "savedSessions": [],
      "createdAt": "2023-08-23T21:36:00.000Z",
      "updatedAt": "2023-08-23T21:36:00.000Z"
    }
  }
}
```

### AI Learning Routes

#### POST `/api/ai/summarize`
Generate a summary from text or PDF (Protected route).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Options:**
1. **Text Input:**
   ```json
   {
     "text": "Your text content here..."
   }
   ```

2. **PDF Upload:**
   ```
   Form Data:
   pdf: [PDF file]
   ```

**Response:**
```json
{
  "success": true,
  "summary": "Generated summary of the input text..."
}
```

#### POST `/api/ai/flashcards`
Generate flashcards from text or PDF (Protected route).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Options:**
1. **Text Input:**
   ```json
   {
     "text": "Your text content here..."
   }
   ```

2. **PDF Upload:**
   ```
   Form Data:
   pdf: [PDF file]
   ```

**Response:**
```json
{
  "success": true,
  "flashcards": [
    {
      "question": "What is the main concept?",
      "answer": "The main concept is..."
    },
    {
      "question": "How does it work?",
      "answer": "It works by..."
    }
  ]
}
```

### Health Check

#### GET `/health`
Check server status.

**Response:**
```json
{
  "status": "OK",
  "message": "AI Learning Assistant Backend is running",
  "timestamp": "2023-08-23T21:36:00.000Z"
}
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication:

1. **Signup/Login**: Get a JWT token
2. **Protected Routes**: Include token in Authorization header
3. **Token Format**: `Bearer <jwt_token>`

**All AI endpoints require authentication.**

## 📄 File Upload

- **Supported Format**: PDF files only
- **File Size Limit**: 10MB maximum
- **Storage**: In-memory processing (no files saved to disk)
- **Text Extraction**: Automatic PDF text extraction using pdf-parse

## 🤖 AI Features

### Text Summarization
- Uses Hugging Face's **facebook/bart-large-cnn** model
- Excellent for creating concise, educational summaries
- Focuses on key concepts and main points
- Optimized parameters for educational content

### Flashcard Generation
- Uses Hugging Face's **microsoft/DialoGPT-medium** model
- Creates 4-6 question-answer pairs
- Tests understanding of key concepts
- Intelligent fallback system for reliable output
- Educational focus with clear Q&A format

## 🗄️ Database Schema

### User Model
- `email` (String, required, unique): User's email address
- `password` (String, required): Hashed password
- `savedSessions` (Array): References to learning sessions
- `createdAt` (Date): Account creation timestamp
- `updatedAt` (Date): Last update timestamp

## 🛡️ Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure token-based authentication
- **Input Validation**: Mongoose schema validation
- **Rate Limiting**: API rate limiting to prevent abuse
- **Security Headers**: Helmet for security headers
- **CORS**: Configurable cross-origin resource sharing
- **File Validation**: PDF-only uploads with size limits

## 🚀 Development

### Available Scripts

- `npm start`: Start the production server
- `npm run dev`: Start development server with nodemon
- `npm test`: Run tests (to be implemented)

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `MONGO_URI` | MongoDB connection string | - |
| `JWT_SECRET` | JWT signing secret | - |
| `JWT_EXPIRES_IN` | JWT expiration time | 7d |
| `HUGGINGFACE_API_KEY` | Hugging Face API key for AI features | - |
| `NODE_ENV` | Environment mode | development |

## 🔧 Configuration

### MongoDB Connection
The application automatically connects to MongoDB on startup. Make sure your MongoDB instance is running and accessible.

### JWT Configuration
- Tokens expire in 7 days by default
- Secret key should be a strong, random string
- Store JWT_SECRET securely in production

### Hugging Face Configuration
- Requires valid Hugging Face API key
- Uses state-of-the-art models for summarization and text generation
- Cost-effective alternative to other AI APIs
- Configure rate limits and usage monitoring

## 📝 Error Handling

The API provides consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

### File Upload Errors
- File size exceeded (10MB limit)
- Invalid file type (PDF only)
- File processing failures

## 🚀 Production Deployment

1. Set `NODE_ENV=production`
2. Use strong, unique `JWT_SECRET`
3. Configure MongoDB Atlas or production MongoDB
4. Set up proper logging and monitoring
5. Use HTTPS in production
6. Implement proper backup strategies
7. Monitor Hugging Face API usage and costs
8. Set up file upload size limits appropriate for your use case

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.
