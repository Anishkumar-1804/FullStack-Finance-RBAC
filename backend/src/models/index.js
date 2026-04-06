'use strict';

const User = require('./User');
const Record = require('./Record');

// Associations
User.hasMany(Record, { foreignKey: 'userId', as: 'records', onDelete: 'CASCADE' });
Record.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = { User, Record };
