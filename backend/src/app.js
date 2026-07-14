const express = require('express');
const cors = require('cors');
const path = require('path');
const { errorHandler } = require('./middlewares/error.middleware');

// Routes imports
const authRoutes = require('./modules/auth/auth.routes');
const jobRoutes = require('./modules/jobs/job.routes');
const cvRoutes = require('./modules/cvs/cvs.routes');
const todoRoutes = require('./modules/todos/todos.routes');
const tagRoutes = require('./modules/tags/tags.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');

const app = express();

// Middlewares
app.use(cors({
  origin: '*', // Allow all origins for dev
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static CV PDF uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes mounting
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/cv', cvRoutes);
app.use('/api/todos', todoRoutes);
app.use('/api/tags', tagRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Global Error Handler
app.use(errorHandler);

module.exports = app;
