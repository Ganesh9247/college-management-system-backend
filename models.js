const { Sequelize, DataTypes } = require('sequelize');
const sequelize = new Sequelize('college_db', 'root', 'root', { dialect: 'mysql', host: 'mysql' }); // changed host!

const User = sequelize.define('User', {
  username: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false }
}, { tableName: 'users' });

const Course = sequelize.define('Course', {
  name: { type: DataTypes.STRING, allowNull: false },
  particulars: { type: DataTypes.TEXT }
}, { tableName: 'courses' });

const Fee = sequelize.define('Fee', {
  paid: { type: DataTypes.FLOAT, defaultValue: 0 },
  due: { type: DataTypes.FLOAT, defaultValue: 0 }
}, { tableName: 'fees' });

// Relationships
User.hasMany(Fee, { foreignKey: 'userId' });
Fee.belongsTo(User, { foreignKey: 'userId' });

module.exports = { sequelize, User, Course, Fee };
