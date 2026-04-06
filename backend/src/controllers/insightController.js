'use strict';

const insightService = require('../services/insightService');
const { success } = require('../utils/response');

const getHealthScore = async (req, res, next) => {
  try {
    const data = await insightService.getHealthScore();
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

const getTopCategory = async (req, res, next) => {
  try {
    const data = await insightService.getTopCategory();
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getHealthScore, getTopCategory };
