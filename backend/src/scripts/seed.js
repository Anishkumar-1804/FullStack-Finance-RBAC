'use strict';

/**
 * Seed script — creates the first ADMIN user so you can log in immediately.
 * Run once after DB setup:
 *   node backend/src/scripts/seed.js
 *
 * Override defaults with env vars:
 *   SEED_NAME="Alice" SEED_EMAIL="alice@example.com" SEED_PASSWORD="secret123" node backend/src/scripts/seed.js
 */

// Load .env from backend folder if present (local dev only)
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const sequelize = require('../config/database');
require('../models'); // register associations
const bcrypt = require('bcryptjs');
const { User } = require('../models');

const SEED_NAME     = process.env.SEED_NAME     || 'System Administrator';
const SEED_EMAIL    = process.env.SEED_EMAIL    || 'admin@finance.local';
const SEED_PASSWORD = process.env.SEED_PASSWORD || 'Admin@123';

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('[Seed] DB connected.');

    // force: true drops existing tables to ensure a clean slate with valid data
    await sequelize.sync({ force: true });
    console.log('[Seed] Tables synced.');

    const existing = await User.findOne({ where: { email: SEED_EMAIL } });
    if (existing) {
      console.log(`[Seed] User ${SEED_EMAIL} already exists — skipping.`);
      process.exit(0);
    }

    const hashed = await bcrypt.hash(SEED_PASSWORD, 12);
    await User.create({
      name:     SEED_NAME,
      email:    SEED_EMAIL,
      password: hashed,
      role:     'ADMIN',
      status:   'ACTIVE',
    });

    console.log('');
    console.log('✅  Admin user created successfully!');
    console.log('──────────────────────────────────────');
    console.log(`   Email    : ${SEED_EMAIL}`);
    console.log(`   Password : ${SEED_PASSWORD}`);
    console.log(`   Role     : ADMIN`);
    console.log('──────────────────────────────────────');
    console.log('Login at http://localhost:1566/login');
    console.log('');
    process.exit(0);
  } catch (err) {
    console.error('[Seed] Failed:', err.message);
    process.exit(1);
  }
}

seed();
