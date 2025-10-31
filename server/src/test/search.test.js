import request from 'supertest';
import app from '../app';
import axios from 'axios';
import mongoose from 'mongoose';
import Search from '../models/Search';

// Mock axios and passport authentication
jest.mock('axios');
jest.mock('passport', () => ({
  authenticate: () => (req, res, next) => next(),
  initialize: () => (req, res, next) => next(),
  session: () => (req, res, next) => next(),
}));

describe('Search Endpoint', () => {
  const mockUser = {
    _id: new mongoose.Types.ObjectId(),
    name: 'Test User',
    email: 'test@example.com',
  };

  const mockUnsplashResponse = {
    data: {
      results: [
        {
          id: 'test-1',
          description: 'Test image 1',
          urls: {
            small: 'https://example.com/small1.jpg',
            full: 'https://example.com/full1.jpg',
            thumb: 'https://example.com/thumb1.jpg',
          },
        },
      ],
    },
  };

  beforeEach(() => {
    // Mock authenticated user
    app.use((req, res, next) => {
      req.isAuthenticated = () => true;
      req.user = mockUser;
      next();
    });

    // Mock Unsplash API call
    axios.get.mockResolvedValue(mockUnsplashResponse);
  });

  it('should search images and save search term', async () => {
    const response = await request(app)
      .post('/api/search')
      .send({ term: 'test' })
      .expect(200);

    // Verify response
    expect(response.body.results).toHaveLength(1);
    expect(response.body.results[0]).toHaveProperty('id', 'test-1');

    // Verify search was saved
    const savedSearch = await Search.findOne({ userId: mockUser._id });
    expect(savedSearch).toBeTruthy();
    expect(savedSearch.term).toBe('test');
  });

  it('should require authentication', async () => {
    // Override auth mock for this test
    app.use((req, res, next) => {
      req.isAuthenticated = () => false;
      next();
    });

    await request(app)
      .post('/api/search')
      .send({ term: 'test' })
      .expect(401);
  });

  it('should handle invalid search term', async () => {
    await request(app)
      .post('/api/search')
      .send({})
      .expect(400);
  });
});