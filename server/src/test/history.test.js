import request from 'supertest';
import app from '../app';
import mongoose from 'mongoose';
import Search from '../models/Search';

jest.mock('passport', () => ({
  authenticate: () => (req, res, next) => next(),
  initialize: () => (req, res, next) => next(),
  session: () => (req, res, next) => next(),
}));

describe('History Endpoints', () => {
  const mockUser = {
    _id: new mongoose.Types.ObjectId(),
    name: 'Test User',
    email: 'test@example.com',
  };

  beforeEach(async () => {
    // Mock authenticated user
    app.use((req, res, next) => {
      req.isAuthenticated = () => true;
      req.user = mockUser;
      next();
    });

    // Add test data
    await Search.create([
      { userId: mockUser._id, term: 'cats', timestamp: new Date() },
      { userId: mockUser._id, term: 'dogs', timestamp: new Date() },
      { userId: new mongoose.Types.ObjectId(), term: 'birds', timestamp: new Date() }, // different user
      { userId: mockUser._id, term: 'cats', timestamp: new Date() }, // duplicate term
    ]);
  });

  describe('GET /api/history', () => {
    it('should return user search history', async () => {
      const response = await request(app)
        .get('/api/history')
        .expect(200);

      expect(response.body.history).toBeDefined();
      expect(response.body.history).toHaveLength(3);
      expect(response.body.history[0]).toHaveProperty('term');
      expect(response.body.history[0]).toHaveProperty('timestamp');
    });

    it('should require authentication', async () => {
      app.use((req, res, next) => {
        req.isAuthenticated = () => false;
        next();
      });

      await request(app)
        .get('/api/history')
        .expect(401);
    });
  });

  describe('GET /api/top-searches', () => {
    it('should return top 5 searches', async () => {
      const response = await request(app)
        .get('/api/top-searches')
        .expect(200);

      expect(response.body.top).toBeDefined();
      expect(response.body.top.length).toBeLessThanOrEqual(5);
      expect(response.body.top[0]).toHaveProperty('term');
      expect(response.body.top[0]).toHaveProperty('count');
    });
  });
});