import express from 'express';
import * as authController from '../controllers/authController.js';
import * as authValidator from '../validators/authValidator.js';
import { protect, restrictTo } from '../middlewares/auth.js';
import * as authService from '../services/authService.js';
import { successResponse } from '../utils/response.js';

const router = express.Router();

// Public routes
router.post('/register', 
  authValidator.validateRegister,
  authController.register
);

router.post('/login',
  authValidator.validateLogin,
  authController.login
);

// Protected routes
router.get('/me',
  protect,
  authController.getProfile
);

// Admin only - Get all users
router.get('/users',
  protect,
  restrictTo('admin'),
  async (req, res, next) => {
    try {
      const users = await authService.getAllUsers();
      return successResponse(res, { users });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
