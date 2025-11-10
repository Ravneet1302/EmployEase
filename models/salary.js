// models/Salary.js
const mongoose = require('mongoose');

const SalarySchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  month: { type: String, required: true },
  amount: { type: Number, required: true },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  dateAdded: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Salary', SalarySchema);
