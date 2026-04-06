'use strict';

const userService = require('../services/userService');
const { success } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const users = await userService.findAll();
    return success(res, { users });
  } catch (err) {
    next(err);
  }
};

const getOne = async (req, res, next) => {
  try {
    const user = await userService.findById(req.params.id);
    return success(res, { user });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const user = await userService.create(req.body);
    return success(res, { user }, 'User created', 201);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const user = await userService.update(req.params.id, req.body);
    return success(res, { user }, 'User updated');
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await userService.remove(req.params.id);
    return success(res, {}, 'User deleted');
  } catch (err) {
    next(err);
  }
};

const updateRole = async (req, res, next) => {
  try {
    const user = await userService.updateRole(req.params.id, req.body.role);
    return success(res, { user }, 'Role updated');
  } catch (err) {
    next(err);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const user = await userService.updateStatus(req.params.id, req.body.status);
    return success(res, { user }, 'Status updated');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getOne, create, update, remove, updateRole, updateStatus };
