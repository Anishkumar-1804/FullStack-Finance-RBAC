'use strict';

const recordService = require('../services/recordService');
const { success } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const result = await recordService.findAll({ ...req.query, userId: req.user.id });
    return success(res, result);
  } catch (err) {
    next(err);
  }
};

const getOne = async (req, res, next) => {
  try {
    const record = await recordService.findById(req.params.id, req.user.id);
    return success(res, { record });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    // Attach the authenticated user's id to the record
    const record = await recordService.create({ ...req.body, userId: req.user.id });
    return success(res, { record }, 'Record created', 201);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const record = await recordService.update(req.params.id, req.user.id, req.body);
    return success(res, { record }, 'Record updated');
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await recordService.remove(req.params.id, req.user.id);
    return success(res, {}, 'Record deleted');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getOne, create, update, remove };
