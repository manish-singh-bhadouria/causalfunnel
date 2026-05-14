import * as authService from '../services/authService.js';
import { successResponse, errorResponse } from '../utils/response.js';

/**
 * POST /api/auth/register
 * Register a new user
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const result = await authService.registerUser({ name, email, password });

    return successResponse(res, {
      message: 'User registered successfully',
      user: result.user,
      token: result.token
    }, 201);
  } catch (error) {
    if (error.message === 'User with this email already exists') {
      return errorResponse(res, error.message, 409);
    }
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Login user (including admin)
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check for hardcoded admin credentials
    if (email === 'admin' && password === 'admin') {
      const result = await authService.loginAdmin();
      return successResponse(res, {
        message: 'Admin login successful',
        user: result.user,
        token: result.token
      });
    }

    // Regular user login
    const result = await authService.loginUser({ email, password });

    return successResponse(res, {
      message: 'Login successful',
      user: result.user,
      token: result.token
    });
  } catch (error) {
    if (error.message.includes('Invalid email or password') || 
        error.message.includes('Account is deactivated')) {
      return errorResponse(res, error.message, 401);
    }
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Get current user profile
 */
export const getProfile = async (req, res, next) => {
  try {
    const user = await authService.getUserById(req.user.id);

    return successResponse(res, {
      user
    });
  } catch (error) {
    next(error);
  }
};
