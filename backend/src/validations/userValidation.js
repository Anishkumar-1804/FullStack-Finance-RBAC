'use strict';

const Joi = require('joi');
const { error } = require('../utils/response');

const createUserSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email({ tlds: { allow: false } }).required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('VIEWER', 'ANALYST', 'ADMIN').optional(),
  status: Joi.string().valid('ACTIVE', 'INACTIVE').optional(),
});

const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email({ tlds: { allow: false } }).optional(),
  password: Joi.string().min(6).optional(),
}).min(1);

const roleSchema = Joi.object({
  role: Joi.string().valid('VIEWER', 'ANALYST', 'ADMIN').required(),
});

const statusSchema = Joi.object({
  status: Joi.string().valid('ACTIVE', 'INACTIVE').required(),
});

const validate = (schema) => (req, res, next) => {
  const { error: validationError } = schema.validate(req.body, { abortEarly: false });
  if (validationError) {
    const messages = validationError.details.map((d) => d.message).join(', ');
    return error(res, messages, 400);
  }
  next();
};

module.exports = {
  validateCreateUser: validate(createUserSchema),
  validateUpdateUser: validate(updateUserSchema),
  validateRole: validate(roleSchema),
  validateStatus: validate(statusSchema),
};
