import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Auth from './components/Auth';
import './App.css';

// API base URL
const API_URL = 'http://localhost:5000';

function App() {
  // Authentication state
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Application state
  const [questions, setQuestions] = useState([]);
  const [questionTitle, setQuestionTitle] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [questionTags, setQuestionTags] = useState('');
  const [answers, setAnswers] = useState({});
  const [comments, setComments] = useState({});
  const [userVotes, setUserVotes] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');

  // Check for existing authentication on component mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setToken(storedToken);
        // Set up axios default headers for authenticated requests
        axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      } catch (err) {
        console.error('Error parsing stored user data:', err);
        // Clear invalid data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setAuthLoading(false);
  }, []);

  // Fetch questions from backend
  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/questions`);
      console.log('Questions fetched:', response.data);
      setQuestions(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching questions:', err);
      setError('Failed to fetch questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle login
  const handleLogin = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    // Set up axios default headers for authenticated requests
    axios.defaults.headers.common['Authorization'] = `Bearer ${userToken}`;
    // Fetch questions after login
    fetchQuestions();
  };

  // Handle logout
  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Remove axios default headers
    delete axios.defaults.headers.common['Authorization'];
    // Clear application state
    setQuestions([]);
    setQuestionTitle('');
    setQuestionText('');
    setQuestionTags('');
    setAnswers({});
    setComments({});
    setUserVotes({});
    setError('');
    setSearchQuery('');
    setSelectedTag('');
  };

  // Handle adding a new question
  const handleAddQuestion = async () => {
    // Validation
    if (!questionTitle.trim() || !questionText.trim()) {
      alert('Please enter both title and question text!');
      return;
    }

    // Validate title length
    if (questionTitle.trim().length < 10) {
      alert('Question title must be at least 10 characters long!');
      return;
    }

    // Validate question text length
    if (questionText.trim().length < 20) {
      alert('Question text must be at least 20 characters long!');
      return;
    }

    // Process and validate tags
    const tags = questionTags.split(',').map(tag => tag.trim()).filter(tag => tag);
    
    // Validate each tag
    for (const tag of tags) {
      if (tag.length < 1) {
        alert('Tags cannot be empty!');
        return;
      }
      if (tag.length > 50) {
        alert(`Tag "${tag}" is too long! Maximum 50 characters allowed.`);
        return;
      }
    }

    // Limit number of tags
    if (tags.length > 5) {
      alert('Maximum 5 tags allowed!');
      return;
    }

    try {
      setLoading(true);
      
      const response = await axios.post(`${API_URL}/questions`, {
        title: questionTitle.trim(),
        text: questionText.trim(),
        tags: tags
      });
      
      console.log('Question added:', response.data);
      
      // Clear inputs
      setQuestionTitle('');
      setQuestionText('');
      setQuestionTags('');
      
      // Refresh questions
      await fetchQuestions();
      
    } catch (err) {
      console.error('Error adding question:', err);
      if (err.response?.status === 401) {
        setError('Please login to post questions');
        handleLogout();
      } else {
        setError(err.response?.data?.error || 'Failed to add question. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle voting
  const handleVote = async (targetType, targetId, voteType) => {
    try {
      const response = await axios.post(`${API_URL}/vote`, {
        targetType,
        targetId,
        voteType
      });
      
      console.log('Vote response:', response.data);
      
      // Refresh questions to get updated vote counts
      await fetchQuestions();
      
    } catch (err) {
      console.error('Error voting:', err);
      if (err.response?.status === 401) {
        setError('Please login to vote');
        handleLogout();
      } else {
        setError(err.response?.data?.error || 'Failed to vote. Please try again.');
      }
    }
  };

  // Handle adding comment
  const handleAddComment = async (targetType, targetId) => {
    const commentText = comments[`${targetType}-${targetId}`];
    
    if (!commentText || commentText.trim() === '') {
      alert('Please enter a comment!');
      return;
    }
    
    try {
      const response = await axios.post(`${API_URL}/comment`, {
        targetType,
        targetId,
        text: commentText.trim()
      });
      
      console.log('Comment added:', response.data);
      
      // Clear comment input
      setComments(prev => ({ ...prev, [`${targetType}-${targetId}`]: '' }));
      
      // Refresh questions to get updated comments
      await fetchQuestions();
      
    } catch (err) {
      console.error('Error adding comment:', err);
      if (err.response?.status === 401) {
        setError('Please login to comment');
        handleLogout();
      } else {
        setError(err.response?.data?.error || 'Failed to add comment. Please try again.');
      }
    }
  };

  // Handle comment input change
  const handleCommentChange = (targetType, targetId, value) => {
    setComments(prev => ({ ...prev, [`${targetType}-${targetId}`]: value }));
  };

  // Handle adding an answer to a question
  const handleAddAnswer = async (questionId) => {
    const answerText = answers[questionId];
    
    // Validation
    if (!answerText || !answerText.trim()) {
      alert('Please enter an answer!');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_URL}/questions/${questionId}/answers`, {
        text: answerText.trim()
      });
      
      console.log('Answer added:', response.data);
      
      // Clear answer input
      setAnswers(prev => ({ ...prev, [questionId]: '' }));
      
      // Refresh questions
      await fetchQuestions();
      
    } catch (err) {
      console.error('Error adding answer:', err);
      if (err.response?.status === 401) {
        setError('Please login to post answers');
        handleLogout();
      } else {
        setError(err.response?.data?.error || 'Failed to add answer. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle answer input change
  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  // Fetch questions when user logs in or component mounts
  useEffect(() => {
    if (user && token) {
      fetchQuestions();
    }
  }, [user, token]);

  // Show loading screen while checking authentication
  if (authLoading) {
    return (
      <div className="app">
        <div className="loading-container">
          <div className="loading"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  // Show authentication screen if not logged in
  if (!user || !token) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      {/* Navbar */}
      <nav className="navbar">
        <div className="container">
          <h1 className="navbar-title">DoubtConnect</h1>
          <div className="navbar-search">
            <input
              type="text"
              className="search-input"
              placeholder="Search questions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="navbar-user">
            <span className="user-welcome">Welcome, <strong>{user.username}</strong></span>
            <button
              className="btn btn-secondary logout-btn"
              onClick={handleLogout}
              disabled={loading}
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="main-content">
        <div className="container">
          
          {/* Error Message */}
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* Ask Question Box */}
          <div className="card ask-question-card">
            <h2 className="section-title">Ask a Question</h2>
            <div className="question-form">
              <div className="form-group">
                <input
                  type="text"
                  className="input-field question-title-input"
                  placeholder="Question title (minimum 10 characters)..."
                  value={questionTitle}
                  onChange={(e) => setQuestionTitle(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <textarea
                  className="textarea-field question-text-input"
                  placeholder="Describe your question in detail (minimum 20 characters)..."
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  disabled={loading}
                  rows={4}
                />
              </div>
              <div className="form-group">
                <input
                  type="text"
                  className="input-field question-tags-input"
                  placeholder="Tags (comma separated, e.g., react, javascript, beginner)"
                  value={questionTags}
                  onChange={(e) => setQuestionTags(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="form-actions">
                <button
                  className="btn btn-primary"
                  onClick={handleAddQuestion}
                  disabled={loading}
                >
                  {loading ? <span className="loading"></span> : 'Post Question'}
                </button>
              </div>
            </div>
          </div>

          {/* Questions List */}
          <div className="questions-section">
            <h2 className="section-title">Community Questions</h2>
            
            {loading && questions.length === 0 ? (
              <div className="loading-container">
                <div className="loading"></div>
                <p>Loading questions...</p>
              </div>
            ) : questions.length === 0 ? (
              <div className="no-questions">
                <p>No questions yet. Be the first to ask!</p>
              </div>
            ) : (
              questions.map((q) => (
                <div key={q._id} className="card question-card fade-in">
                  {/* Question Header */}
                  <div className="question-header">
                    <div className="question-voting">
                      <button
                        className="vote-btn upvote-btn"
                        onClick={() => handleVote('question', q._id, 'up')}
                        disabled={loading}
                        title="Upvote"
                      >
                        <span className="vote-arrow">▲</span>
                        <span className="vote-count">{q.votes || 0}</span>
                      </button>
                      <button
                        className="vote-btn downvote-btn"
                        onClick={() => handleVote('question', q._id, 'down')}
                        disabled={loading}
                        title="Downvote"
                      >
                        <span className="vote-arrow">▼</span>
                      </button>
                    </div>
                    
                    <div className="question-content">
                      <h3 className="question-title">{q.title}</h3>
                      <p className="question-text">{q.text}</p>
                      
                      {/* Tags */}
                      {q.tags && q.tags.length > 0 && (
                        <div className="question-tags">
                          {q.tags.map((tag, index) => (
                            <span key={index} className="tag">{tag}</span>
                          ))}
                        </div>
                      )}
                      
                      <div className="question-meta">
                        <span className="user-info">Posted by <strong>{q.user?.username || 'Unknown'}</strong></span>
                        <span className="time-info">{q.timeAgo}</span>
                        <span className="views-info">{q.views || 0} views</span>
                      </div>
                    </div>
                  </div>

                  {/* Question Stats */}
                  <div className="question-stats">
                    <div className="stat-item answers-stat">
                      <span className="stat-number">{q.answers?.length || 0}</span>
                      <span className="stat-label">{q.answers?.length === 1 ? 'Answer' : 'Answers'}</span>
                    </div>
                    <div className="stat-item votes-stat">
                      <span className="stat-number">{q.votes || 0}</span>
                      <span className="stat-label">Votes</span>
                    </div>
                    <div className="stat-item comments-stat">
                      <span className="stat-number">{q.comments?.length || 0}</span>
                      <span className="stat-label">{q.comments?.length === 1 ? 'Comment' : 'Comments'}</span>
                    </div>
                  </div>

                  {/* Comments Section */}
                  <div className="comments-section">
                    <h4 className="comments-title">Comments ({q.comments?.length || 0})</h4>
                    {(!q.comments || q.comments.length === 0) ? (
                      <p className="no-comments">No comments yet</p>
                    ) : (
                      q.comments.map((comment, index) => (
                        <div key={index} className="comment-item">
                          <div className="comment-content">
                            <p className="comment-text">{comment.text}</p>
                            <div className="comment-meta">
                              <span className="user-info">- <strong>{comment.user?.username || 'Unknown'}</strong></span>
                              <span className="time-info">{comment.timeAgo}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                    
                    {/* Add Comment Form */}
                    <div className="add-comment">
                      <h5 className="comment-prompt">Add a Comment</h5>
                      <textarea
                        className="textarea-field comment-input"
                        placeholder="Write your comment..."
                        value={comments[`question-${q._id}`] || ''}
                        onChange={(e) => handleCommentChange('question', q._id, e.target.value)}
                        disabled={loading}
                        rows={2}
                      />
                      <div className="comment-actions">
                        <button
                          className="btn btn-secondary comment-btn"
                          onClick={() => handleAddComment('question', q._id)}
                          disabled={loading}
                        >
                          {loading ? <span className="loading"></span> : 'Add Comment'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Answers Section */}
                  <div className="answers-section">
                    <h4 className="answers-title">Answers ({q.answers?.length || 0})</h4>
                    {(!q.answers || q.answers.length === 0) ? (
                      <p className="no-answers">No answers yet. Be the first to answer!</p>
                    ) : (
                      q.answers.map((answer, index) => (
                        <div key={index} className="answer-item">
                          <div className="answer-voting">
                            <button
                              className="vote-btn upvote-btn"
                              onClick={() => handleVote('answer', answer._id, 'up')}
                              disabled={loading}
                              title="Upvote"
                            >
                              <span className="vote-arrow">▲</span>
                              <span className="vote-count">{answer.votes || 0}</span>
                            </button>
                            <button
                              className="vote-btn downvote-btn"
                              onClick={() => handleVote('answer', answer._id, 'down')}
                              disabled={loading}
                              title="Downvote"
                            >
                              <span className="vote-arrow">▼</span>
                            </button>
                          </div>
                          
                          <div className="answer-content">
                            <p className="answer-text">{answer.text}</p>
                            <div className="answer-meta">
                              <span className="user-info">- <strong>{answer.user?.username || 'Unknown'}</strong></span>
                              <span className="time-info">{answer.timeAgo}</span>
                              {answer.votes !== undefined && (
                                <span className="votes-info">{answer.votes} votes</span>
                              )}
                            </div>
                            
                            {/* Answer Comments */}
                            {answer.comments && answer.comments.length > 0 && (
                              <div className="answer-comments">
                                <h6 className="answer-comments-title">Comments ({answer.comments.length})</h6>
                                {answer.comments.map((comment, cIndex) => (
                                  <div key={cIndex} className="comment-item answer-comment">
                                    <p className="comment-text">{comment.text}</p>
                                    <div className="comment-meta">
                                      <span className="user-info">- <strong>{comment.user?.username || 'Unknown'}</strong></span>
                                      <span className="time-info">{comment.timeAgo}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                            
                            {/* Add Comment to Answer */}
                            <div className="add-comment answer-comment-form">
                              <textarea
                                className="textarea-field comment-input"
                                placeholder="Add a comment..."
                                value={comments[`answer-${answer._id}`] || ''}
                                onChange={(e) => handleCommentChange('answer', answer._id, e.target.value)}
                                disabled={loading}
                                rows={2}
                              />
                              <div className="comment-actions">
                                <button
                                  className="btn btn-secondary comment-btn small"
                                  onClick={() => handleAddComment('answer', answer._id)}
                                  disabled={loading}
                                >
                                  Comment
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Answer Input */}
                  <div className="answer-input-group">
                    <h5 className="answer-prompt">Your Answer</h5>
                    <textarea
                      className="textarea-field answer-input"
                      placeholder="Write your answer in detail..."
                      value={answers[q._id] || ''}
                      onChange={(e) => handleAnswerChange(q._id, e.target.value)}
                      disabled={loading}
                      rows={3}
                    />
                    <div className="answer-actions">
                      <button
                        className="btn btn-primary submit-answer-btn"
                        onClick={() => handleAddAnswer(q._id)}
                        disabled={loading}
                      >
                        {loading ? <span className="loading"></span> : 'Submit Answer'}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
