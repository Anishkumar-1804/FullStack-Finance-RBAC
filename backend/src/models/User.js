'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define(
  'User',
  {
    id: {
      // Changed INTEGER.UNSIGNED → INTEGER: SQLite ignores UNSIGNED and Sequelize
      // emits deprecation warnings for it with the sqlite dialect.
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    role: {
      // Changed ENUM → STRING + validate.isIn: SQLite has no native ENUM type.
      // Sequelize's isIn validator enforces the same constraint at the ORM layer,
      // which works identically on both SQLite and MySQL.
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'VIEWER',
      validate: { isIn: [['VIEWER', 'ANALYST', 'ADMIN']] },
    },
    status: {
      // Same ENUM → STRING + isIn fix as role above.
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'ACTIVE',
      validate: { isIn: [['ACTIVE', 'INACTIVE']] },
    },
  },
  {
    tableName: 'users',
    timestamps: true,
    paranoid: true,
  }
);

module.exports = User;
