'use strict';

const { Op } = require('sequelize');
const { Record } = require('../models');

/**
 * Build a Sequelize WHERE clause from query filters.
 */
const buildWhere = ({ type, category, startDate, endDate, minAmount, maxAmount, search, userId }) => {
  const where = { userId }; // Ensure scoping

  if (type) where.type = type;
  if (category) where.category = category;

  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date[Op.gte] = startDate;
    if (endDate) where.date[Op.lte] = endDate;
  }

  if (minAmount || maxAmount) {
    where.amount = {};
    if (minAmount) where.amount[Op.gte] = parseFloat(minAmount);
    if (maxAmount) where.amount[Op.lte] = parseFloat(maxAmount);
  }

  if (search) {
    where[Op.or] = [
      { category: { [Op.like]: `%${search}%` } },
      { notes: { [Op.like]: `%${search}%` } },
    ];
  }

  return where;
};

const findAll = async (query) => {
  const { page = 1, limit = 20, ...filters } = query;
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const where = buildWhere(filters);

  const { count, rows } = await Record.findAndCountAll({
    where,
    limit: parseInt(limit, 10),
    offset,
    order: [['date', 'DESC'], ['createdAt', 'DESC']],
  });

  return {
    total: count,
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
    totalPages: Math.ceil(count / parseInt(limit, 10)),
    records: rows.map((r) => r.toJSON()),
  };
};

const findById = async (id, userId) => {
  const record = await Record.findOne({ where: { id, userId } });
  if (!record) {
    const err = new Error('Record not found');
    err.statusCode = 404;
    throw err;
  }
  return record.toJSON();
};

const create = async (data) => {
  const record = await Record.create(data);
  return record.toJSON();
};

const update = async (id, userId, fields) => {
  const record = await Record.findOne({ where: { id, userId } });
  if (!record) {
    const err = new Error('Record not found');
    err.statusCode = 404;
    throw err;
  }
  await record.update(fields);
  return record.toJSON();
};

const remove = async (id, userId) => {
  const record = await Record.findOne({ where: { id, userId } });
  if (!record) {
    const err = new Error('Record not found');
    err.statusCode = 404;
    throw err;
  }
  await record.destroy();
};

module.exports = { findAll, findById, create, update, remove };
