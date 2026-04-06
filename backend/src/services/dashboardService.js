'use strict';

const { fn, col, literal, Op } = require('sequelize');
const sequelize = require('../config/database');
const { Record } = require('../models');

/**
 * GET /dashboard/summary
 * Returns totalIncome, totalExpense, netBalance.
 */
const getSummary = async () => {
  const rows = await Record.findAll({
    attributes: [
      'type',
      [fn('SUM', col('amount')), 'total'],
    ],
    group: ['type'],
    raw: true,
  });

  let totalIncome = 0;
  let totalExpense = 0;

  rows.forEach((r) => {
    if (r.type === 'income') totalIncome = parseFloat(r.total) || 0;
    if (r.type === 'expense') totalExpense = parseFloat(r.total) || 0;
  });

  return {
    totalIncome,
    totalExpense,
    netBalance: totalIncome - totalExpense,
  };
};

/**
 * GET /dashboard/categories
 * Returns grouped totals by category.
 */
const getCategories = async () => {
  const rows = await Record.findAll({
    attributes: [
      'category',
      'type',
      [fn('SUM', col('amount')), 'total'],
      [fn('COUNT', col('id')), 'count'],
    ],
    group: ['category', 'type'],
    order: [[literal('total'), 'DESC']],
    raw: true,
  });

  return rows.map((r) => ({
    category: r.category,
    type: r.type,
    total: parseFloat(r.total) || 0,
    count: parseInt(r.count, 10),
  }));
};

/**
 * GET /dashboard/trends?period=monthly|weekly
 * Returns aggregated totals over time.
 */
const getTrends = async (period = 'monthly') => {
  const isSqlite = sequelize.options.dialect === 'sqlite';
  let dateFormat;

  if (period === 'weekly') {
    // ISO week: YYYY-Www
    dateFormat = isSqlite 
      ? "strftime('%Y-W%W', date)" 
      : "DATE_FORMAT(date, '%x-W%v')";
  } else {
    // Monthly: YYYY-MM
    dateFormat = isSqlite 
      ? "strftime('%Y-%m', date)" 
      : "DATE_FORMAT(date, '%Y-%m')";
  }

  const rows = await Record.findAll({
    attributes: [
      [literal(dateFormat), 'period'],
      'type',
      [fn('SUM', col('amount')), 'total'],
    ],
    group: [literal(dateFormat), 'type'],
    order: [[literal('period'), 'ASC']],
    raw: true,
  });

  return rows.map((r) => ({
    period: r.period,
    type: r.type,
    total: parseFloat(r.total) || 0,
  }));
};

/**
 * GET /dashboard/recent?limit=10
 * Returns latest transactions.
 */
const getRecent = async (limit = 10) => {
  const rows = await Record.findAll({
    order: [['date', 'DESC'], ['createdAt', 'DESC']],
    limit: parseInt(limit, 10),
    raw: true,
  });

  return rows.map((r) => ({
    ...r,
    amount: parseFloat(r.amount),
  }));
};

module.exports = { getSummary, getCategories, getTrends, getRecent };
