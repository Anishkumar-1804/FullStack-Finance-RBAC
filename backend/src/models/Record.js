'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Record = sequelize.define(
  'Record',
  {
    id: {
      // Changed INTEGER.UNSIGNED → INTEGER for SQLite compatibility (same as User model).
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      validate: { min: 0.01 },
    },
    type: {
      // Changed ENUM → STRING + validate.isIn for SQLite compatibility (same as User.role).
      type: DataTypes.STRING(10),
      allowNull: false,
      validate: { isIn: [['income', 'expense']] },
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    userId: {
      // Changed INTEGER.UNSIGNED → INTEGER for SQLite compatibility.
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'records',
    timestamps: true,
    paranoid: true,
  }
);

module.exports = Record;
