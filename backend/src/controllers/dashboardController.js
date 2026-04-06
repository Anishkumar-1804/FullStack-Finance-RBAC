'use strict';

const dashboardService = require('../services/dashboardService');
const { success } = require('../utils/response');

const getSummary = async (req, res, next) => {
  try {
    const data = await dashboardService.getSummary();
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const data = await dashboardService.getCategories();
    return success(res, { categories: data });
  } catch (err) {
    next(err);
  }
};

const getTrends = async (req, res, next) => {
  try {
    const { period } = req.query;
    const data = await dashboardService.getTrends(period);
    return success(res, { period: period || 'monthly', trends: data });
  } catch (err) {
    next(err);
  }
};

const getRecent = async (req, res, next) => {
  try {
    const { limit } = req.query;
    const data = await dashboardService.getRecent(limit);
    return success(res, { transactions: data });
  } catch (err) {
    next(err);
  }
};

module.exports = { getSummary, getCategories, getTrends, getRecent };
