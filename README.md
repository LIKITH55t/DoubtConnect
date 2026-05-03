# DoubtConnect - Community Discussion Forum

A full-stack web application for community discussions and Q&A, built with React and Node.js.

## Features

- **Dynamic Forum**: Post questions and answers in real-time
- **User-Friendly Interface**: Clean, modern UI with Indigo color theme
- **Real-time Updates**: Instant UI updates when new content is added
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **In-Memory Storage**: Fast data retrieval with future MongoDB compatibility

## Tech Stack

### Frontend
- **React 18** with Vite for fast development
- **Axios** for API communication
- **Modern CSS** with custom animations and transitions

### Backend
- **Node.js** with Express.js
- **CORS** enabled for cross-origin requests
- **In-memory array** storage (MongoDB-ready structure)

## Project Structure

```
DoubtConnect/
|-- backend/
|   |-- package.json
|   |-- server.js
|   `-- node_modules/
|-- frontend/
|   |-- package.json
|   |-- vite.config.js
|   |-- index.html
|   `-- src/
|       |-- main.jsx
|       |-- App.jsx
|       |-- App.css
|       `-- index.css
`-- README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Questions
- **GET** `/questions` - Fetch all questions with answers
- **POST** `/questions` - Create a new question
  ```json
  {
    "text": "Your question here",
    "user": "Your username"
  }
  ```

### Answers
- **POST** `/questions/:id/answers` - Add an answer to a question
  ```json
  {
    "text": "Your answer here",
    "user": "Your username"
  }
  ```

## Usage

1. **Start both servers** (backend on port 5000, frontend on port 3000)
2. **Open your browser** and navigate to `http://localhost:3000`
3. **Enter your username** in the navbar
4. **Ask questions** using the input field
5. **Answer questions** by typing in the answer fields below each question

## Features Highlights

### UI/UX
- **Indigo color theme** (#4F46E5) with professional gradients
- **Card-based layout** with smooth hover effects
- **Loading states** and error handling
- **Responsive design** for all screen sizes
- **Smooth animations** and transitions

### Functionality
- **Real-time updates** - Questions and answers appear instantly
- **Input validation** - Prevents empty submissions
- **Timestamp display** - Shows "Just now", "2 minutes ago", etc.
- **Answer counting** - Displays number of answers per question
- **User attribution** - Shows who posted each question and answer

### Code Quality
- **Clean, readable code** with proper comments
- **Component-based structure** for maintainability
- **Error handling** with user-friendly messages
- **Console logging** for debugging
- **Modular CSS** with utility classes

## Future Enhancements

- **MongoDB Integration** - Replace in-memory storage with persistent database
- **User Authentication** - Add login/signup functionality
- **Voting System** - Upvote/downvote questions and answers
- **Search & Filter** - Find questions by keywords or topics
- **User Profiles** - View user activity and statistics
- **Notifications** - Get notified of new answers to your questions

## Contributing

This project is designed as a student-built application with clean, understandable code structure. Feel free to modify and enhance it according to your learning goals.

## License

MIT License - Feel free to use this project for learning and development purposes.
