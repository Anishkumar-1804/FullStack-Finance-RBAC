'use strict';

const { fn, col } = require('sequelize');
const { Record } = require('../models');

/**
 * GET /insights/health
 * Computes savings rate and returns a score (0–100) with a message.
 */
const getHealthScore = async () => {
  const rows = await Record.findAll({
    attributes: [
      'type',
      [fn('SUM', col('amount')), 'total'],
    ],
    group: ['type'],
    raw: true,
  });

  let income = 0;
  let expense = 0;

  rows.forEach((r) => {
    if (r.type === 'income') income = parseFloat(r.total) || 0;
    if (r.type === 'expense') expense = parseFloat(r.total) || 0;
  });

  if (income === 0) {
    return { score: 0, savingsRate: 0, message: 'No income recorded yet.' };
  }

  const savingsRate = (income - expense) / income; // can be negative
  // Map savingsRate [-1, 1] → score [0, 100]
  const score = Math.max(0, Math.min(100, Math.round(savingsRate * 100)));

  let message;
  if (score >= 80) message = 'Excellent! You are saving a large portion of your income.';
  else if (score >= 50) message = 'Good financial health. Keep it up!';
  else if (score >= 20) message = 'Fair. Consider reducing expenses.';
  else if (score >= 0) message = 'Low savings rate. Review your spending habits.';
  else message = 'Expenses exceed income. Immediate attention needed.';

  return {
    score,
    savingsRate: parseFloat((savingsRate * 100).toFixed(2)),
    totalIncome: income,
    totalExpense: expense,
    message,
  };
};

/**
 * GET /insights/top-category
 * Returns the highest expense category.
 */
const getTopCategory = async () => {
  const row = await Record.findOne({
    attributes: [
      'category',
      [fn('SUM', col('amount')), 'total'],
    ],
    where: { type: 'expense' },
    group: ['category'],
    order: [[fn('SUM', col('amount')), 'DESC']],
    raw: true,
  });

  if (!row) {
    return { category: null, total: 0, message: 'No expense records found.' };
  }

  return {
    category: row.category,
    total: parseFloat(row.total) || 0,
    message: `Your top spending category is "${row.category}".`,
  };
};

module.exports = { getHealthScore, getTopCategory };
