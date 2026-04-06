'use strict';

const bcrypt = require('bcryptjs');
const { User } = require('../models');

const sanitize = (user) => {
  const { password, ...safe } = user.toJSON ? user.toJSON() : user;
  return safe;
};

const findAll = async () => {
  const users = await User.findAll({ attributes: { exclude: ['password'] } });
  return users.map((u) => u.toJSON());
};

const findById = async (id) => {
  const user = await User.findByPk(id, { attributes: { exclude: ['password'] } });
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return user.toJSON();
};

const create = async ({ name, email, password, role, status }) => {
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    const err = new Error('Email already in use');
    err.statusCode = 409;
    throw err;
  }
  const hashed = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: hashed, role, status });
  return sanitize(user);
};

const update = async (id, fields) => {
  const user = await User.findByPk(id);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  if (fields.password) {
    fields.password = await bcrypt.hash(fields.password, 12);
  }

  await user.update(fields);
  return sanitize(user);
};

const remove = async (id) => {
  const user = await User.findByPk(id);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  await user.destroy();
};

const updateRole = async (id, role) => {
  const user = await User.findByPk(id);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  await user.update({ role });
  return sanitize(user);
};

const updateStatus = async (id, status) => {
  const user = await User.findByPk(id);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  await user.update({ status });
  return sanitize(user);
};

module.exports = { findAll, findById, create, update, remove, updateRole, updateStatus };
