import express from 'express';
import * as eventController from '../controllers/eventController.js';
import * as validator from '../validators/eventValidator.js';
import { protect, restrictTo } from '../middlewares/auth.js';

const router = express.Router();

// Event tracking - user only
router.post('/events', 
  protect,
  restrictTo('user'),
  validator.validateEvent, 
  eventController.createEvent
);

// User page views - admin only
router.get('/users/:userId/page-views',
  protect,
  restrictTo('admin'),
  eventController.getUserPageViews
);

// Heatmap - admin only
router.get('/heatmap',
  protect,
  restrictTo('admin'),
  validator.validateHeatmapQuery,
  eventController.getHeatmap
);

// Analytics stats - admin only
router.get('/stats', 
  protect,
  restrictTo('admin'),
  eventController.getStats
);

export default router;
