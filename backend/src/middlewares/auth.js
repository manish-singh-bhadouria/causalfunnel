import * as authService from '../services/authService.js';
import { errorResponse } from '../utils/response.js';

/**
 * Protect routes - require authentication
 */
export const protect = async (req, res, next) => {
  try {
    let token;

    // Get token from Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return errorResponse(res, 'Not authorized. Please login.', 401);
    }

    // Verify token
    const decoded = authService.verifyToken(token);

    // Get user from token
    const user = await authService.getUserById(decoded.id);

    // Attach user to request
    req.user = user;

    next();
  } catch (error) {
    return errorResponse(res, 'Not authorized. Invalid token.', 401);
  }
};

/**
 * Restrict to specific roles
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Not authorized', 401);
    }

    if (!roles.includes(req.user.role)) {
      return errorResponse(res, 'You do not have permission to perform this action', 403);
    }

    next();
  };
};

/**
 * Optional authentication - attach user if token is valid
 */
export const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      const decoded = authService.verifyToken(token);
      const user = await authService.getUserById(decoded.id);
      req.user = user;
    }

    next();
  } catch (error) {
    // Continue without user if token is invalid
    next();
  }
};
