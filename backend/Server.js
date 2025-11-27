const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for uploaded images
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/posts', require('./routes/posts')); // Posts routes added

// Basic route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Blog API Server is running!',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      posts: '/api/posts',
      health: '/api/health'
    }
  });
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// API info route
app.get('/api', (req, res) => {
  res.json({
    message: 'Blog API',
    version: '1.0.0',
    endpoints: {
      auth: {
        'POST /register': 'Register new user',
        'POST /login': 'User login',
        'GET /me': 'Get current user (protected)'
      },
      users: {
        'GET /': 'Get all users (admin only)',
        'GET /:id': 'Get user by ID',
        'PUT /:id': 'Update user',
        'DELETE /:id': 'Delete user'
      },
      posts: {
        'GET /': 'Get all posts',
        'GET /user/:userId': 'Get posts by user',
        'POST /': 'Create new post (protected)',
        'PUT /:id': 'Update post (protected)',
        'DELETE /:id': 'Delete post (protected)',
        'PUT /:id/like': 'Like a post (protected)'
      }
    }
  });
});

// Database connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/blogdb';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB successfully');
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  });

const db = mongoose.connection;

db.on('error', (error) => {
  console.error('📊 MongoDB connection error:', error);
});

db.once('open', () => {
  console.log('📊 MongoDB connection established');
});

db.on('disconnected', () => {
  console.log('📊 MongoDB disconnected');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('🛑 Received SIGINT. Shutting down gracefully...');
  await mongoose.connection.close();
  console.log('📊 MongoDB connection closed through app termination');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('🛑 Received SIGTERM. Shutting down gracefully...');
  await mongoose.connection.close();
  console.log('📊 MongoDB connection closed through app termination');
  process.exit(0);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Local: http://localhost:${PORT}`);
  console.log(`📍 API Base URL: http://localhost:${PORT}/api`);
  console.log(`❤️  Health Check: http://localhost:${PORT}/api/health`);
  console.log(`📝 Posts API: http://localhost:${PORT}/api/posts`);
  console.log(`👤 Users API: http://localhost:${PORT}/api/users`);
  console.log(`🔐 Auth API: http://localhost:${PORT}/api/auth`);
});