import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Event from '../src/models/Event.js';

dotenv.config();

const pages = ['/home', '/products', '/about', '/contact', '/pricing', '/dashboard'];
const sessionIds = ['session_001', 'session_002', 'session_003', 'session_004', 'session_005'];

const generateRandomEvents = (count) => {
  const events = [];
  const now = Date.now();

  for (let i = 0; i < count; i++) {
    const sessionId = sessionIds[Math.floor(Math.random() * sessionIds.length)];
    const page = pages[Math.floor(Math.random() * pages.length)];
    const eventType = Math.random() > 0.4 ? 'click' : 'page_view';
    
    // Random timestamp within last 24 hours
    const timestamp = new Date(now - Math.random() * 24 * 60 * 60 * 1000);

    const event = {
      session_id: sessionId,
      event_type: eventType,
      page_url: page,
      timestamp,
    };

    if (eventType === 'click') {
      event.coordinates = {
        x: Math.floor(Math.random() * 1200),
        y: Math.floor(Math.random() * 800),
      };
    }

    events.push(event);
  }

  return events;
};

const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing events...');
    await Event.deleteMany({});
    console.log('Existing events cleared');

    // Generate and insert sample data
    console.log('Generating sample events...');
    const events = generateRandomEvents(100);
    
    console.log('Inserting events into database...');
    await Event.insertMany(events);
    
    console.log(`✅ Successfully seeded ${events.length} events!`);
    console.log(`Sessions created: ${sessionIds.join(', ')}`);
    console.log(`Pages: ${pages.join(', ')}`);

    // Show summary
    const summary = await Event.aggregate([
      {
        $group: {
          _id: '$session_id',
          total_events: { $sum: 1 },
          clicks: {
            $sum: { $cond: [{ $eq: ['$event_type', 'click'] }, 1, 0] }
          },
          page_views: {
            $sum: { $cond: [{ $eq: ['$event_type', 'page_view'] }, 1, 0] }
          }
        }
      }
    ]);

    console.log('\nSummary by session:');
    summary.forEach(s => {
      console.log(`  ${s._id}: ${s.total_events} events (${s.clicks} clicks, ${s.page_views} page views)`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
