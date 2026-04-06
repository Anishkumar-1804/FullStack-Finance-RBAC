'use strict';

// Load environment variables from .env
require('dotenv').config();


const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');
// Import models so associations are registered before sync
require('./models');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');

const app = express();
const PORT = process.env.PORT || 1567;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(apiLimiter);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', timestamp: new Date().toISOString() });
});

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use(errorHandler);

// ── Database Sync & Server Start ──────────────────────────────────────────────
const start = async () => {
  try {
    await sequelize.authenticate();
    console.log('[DB] Connection established successfully.');

    // Safe sync only creates tables if they don't exist
    await sequelize.sync();
    console.log('[DB] Models synchronized.');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`[Server] Running on http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err.message);
    process.exit(1);
  }
};

start();
