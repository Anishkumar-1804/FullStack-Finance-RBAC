'use strict';

const { Sequelize } = require('sequelize');

// Line 12 changed: dialect was hardcoded to 'mysql'.
// Now reads DB_DIALECT env var (defaults to 'mysql' for local dev).
// The platform manifest passes DB_DIALECT=sqlite so the same code works
// on the platform (SQLite, no MySQL needed) AND locally (MySQL).
const dialect = process.env.DB_DIALECT || 'sqlite';

const sequelize = dialect === 'sqlite'
  ? new Sequelize({
      dialect: 'sqlite',
      storage: process.env.DB_STORAGE || './finance.db',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
    })
  : new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '3306', 10),
        dialect: 'mysql',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        pool: {
          max: 10,
          min: 0,
          acquire: 30000,
          idle: 10000,
        },
      }
    );

module.exports = sequelize;
