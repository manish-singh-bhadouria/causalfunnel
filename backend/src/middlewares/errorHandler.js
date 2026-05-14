import { errorResponse } from '../utils/response.js';

/**
 * Handle 404 - Route not found
 */
export const notFound = (req, res, next) => {
  return errorResponse(res, `Route ${req.originalUrl} not found`, 404);
};

/**
 * Global error handler
 */
export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return errorResponse(res, messages.join(', '), 400);
  }

  // Mongoose cast error (invalid ObjectId, etc.)
  if (err.name === 'CastError') {
    return errorResponse(res, 'Invalid data format', 400);
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    return errorResponse(res, 'Duplicate entry detected', 400);
  }

  // Default server error
  return errorResponse(
    res, 
    err.message || 'Internal server error', 
    err.statusCode || 500
  );
};
