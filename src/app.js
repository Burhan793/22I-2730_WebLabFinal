const path = require('path');
const express = require('express');
const cors = require('cors');
const { errorHandler, AppError } = require('./middlewares/errorMiddleware');

// Route imports
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const catalogRoutes = require('./routes/catalogRoutes');
const borrowRoutes = require('./routes/borrowRoutes');
const memberRoutes = require('./routes/memberRoutes');

const app = express();

// Enable Cross-Origin Resource Sharing (needed for testing dashboard)
app.use(cors());

// Parse incoming request payloads
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static test dashboard from public directory
app.use(express.static(path.join(__dirname, '../public')));

// Register API Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/borrow', borrowRoutes);
app.use('/api/members', memberRoutes);

// Catch 404 and route to error handler
app.all('*', (req, res, next) => {
  next(new AppError(`Cannot find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handler Middleware
app.use(errorHandler);

module.exports = app;
