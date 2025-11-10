const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  register,
  login,
  getAllEmployees,
  deleteEmployee,
  markAttendance,
  addSalary
} = require('../controllers/adminController');

// Public Routes
router.post('/register', register);
router.post('/login', login);

// Protected Routes
router.get('/employees', auth, getAllEmployees);
router.delete('/employees/:id', auth, deleteEmployee);
router.post('/attendance', auth, markAttendance);
router.post('/salary', auth, addSalary);

module.exports = router;
