class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Handle Mongoose duplicate key errors
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    err.message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.`;
    err.statusCode = 400;
    err.status = 'fail';
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(el => el.message);
    err.message = `Invalid input: ${messages.join('. ')}`;
    err.statusCode = 400;
    err.status = 'fail';
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    err.message = 'Invalid token. Please log in again.';
    err.statusCode = 401;
    err.status = 'fail';
  }

  if (err.name === 'TokenExpiredError') {
    err.message = 'Token expired. Please log in again.';
    err.statusCode = 401;
    err.status = 'fail';
  }

  // Log non-operational errors for debugging
  if (!err.isOperational) {
    console.error('ERROR 💥:', err);
  }

  res.status(err.statusCode).json({
    status: err.status,
    message: err.message || 'Something went wrong'
  });
};

module.exports = {
  AppError,
  errorHandler
};
