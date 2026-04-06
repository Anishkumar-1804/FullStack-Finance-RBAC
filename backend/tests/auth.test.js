'use strict';

const request = require('supertest');
const express = require('express');
const bodyParser = require('body-parser');
const routes = require('../src/routes');
const errorHandler = require('../src/middleware/errorHandler');
const sequelize = require('../src/config/database');

// Create a test app
const app = express();
app.use(bodyParser.json());
app.use('/api', routes);
app.use((err, req, res, next) => {
  console.error('TEST APP ERROR:', err);
  res.status(err.statusCode || 500).json({ success: false, message: err.message });
});

beforeAll(async () => {
  // Use in-memory SQLite for tests if dialect is sqlite
  // Note: For real CI, you'd configure this via env vars
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Auth Endpoints', () => {
  const testUser = {
    name: 'Test User',
    email: 'test@example.local',
    password: 'Password123!',
    role: 'VIEWER',
  };

  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testUser);
    
    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testUser.email);
  });

  it('should login the registered user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password,
      });
    
    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('token');
  });

  it('should fail with invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUser.email,
        password: 'WrongPassword',
      });
    
    expect(res.statusCode).toEqual(401);
    expect(res.body.success).toBe(false);
  });
});
