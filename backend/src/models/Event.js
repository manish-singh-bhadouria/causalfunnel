import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  session_id: {
    type: String,
    required: [true, 'Session ID is required'],
    index: true,
    trim: true
  },
  event_type: {
    type: String,
    required: [true, 'Event type is required'],
    enum: {
      values: ['page_view', 'click'],
      message: 'Event type must be either page_view or click'
    },
    index: true
  },
  page_url: {
    type: String,
    required: [true, 'Page URL is required'],
    index: true,
    trim: true
  },
  timestamp: {
    type: Date,
    required: [true, 'Timestamp is required'],
    index: true
  },
  metadata: {
    x: {
      type: Number,
      required: function() {
        return this.event_type === 'click';
      }
    },
    y: {
      type: Number,
      required: function() {
        return this.event_type === 'click';
      }
    },
    user_agent: {
      type: String,
      trim: true
    },
    screen_width: Number,
    screen_height: Number,
    viewport_width: Number,
    viewport_height: Number
  }
}, {
  timestamps: true,
  versionKey: false
});

// Compound indexes for optimized queries
eventSchema.index({ session_id: 1, timestamp: 1 });
eventSchema.index({ page_url: 1, event_type: 1 });
eventSchema.index({ event_type: 1, timestamp: -1 });

// Virtual for backward compatibility
eventSchema.virtual('coordinates').get(function() {
  if (this.metadata && (this.metadata.x !== undefined || this.metadata.y !== undefined)) {
    return {
      x: this.metadata.x,
      y: this.metadata.y
    };
  }
  return undefined;
});

// Ensure virtuals are included in JSON
eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

export default mongoose.model('Event', eventSchema);
