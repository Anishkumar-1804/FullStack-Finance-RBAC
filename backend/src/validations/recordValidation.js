'use strict';

const Joi = require('joi');
const { error } = require('../utils/response');

const createRecordSchema = Joi.object({
  amount: Joi.number().positive().required().messages({
    'number.positive': 'amount must be greater than 0',
    'any.required': 'amount is required',
  }),
  type: Joi.string().valid('income', 'expense').required(),
  category: Joi.string().min(1).max(100).required(),
  date: Joi.string().isoDate().required(),
  notes: Joi.string().max(1000).optional().allow('', null),
});

const updateRecordSchema = Joi.object({
  amount: Joi.number().positive().optional(),
  type: Joi.string().valid('income', 'expense').optional(),
  category: Joi.string().min(1).max(100).optional(),
  date: Joi.string().isoDate().optional(),
  notes: Joi.string().max(1000).optional().allow('', null),
}).min(1); // at least one field required for update

const validate = (schema) => (req, res, next) => {
  const { error: validationError } = schema.validate(req.body, { abortEarly: false });
  if (validationError) {
    const messages = validationError.details.map((d) => d.message).join(', ');
    return error(res, messages, 400);
  }
  next();
};

module.exports = {
  validateCreateRecord: validate(createRecordSchema),
  validateUpdateRecord: validate(updateRecordSchema),
};
