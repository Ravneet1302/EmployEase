const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  register,
  login,
  dashboard,
  getProfile,
  updateProfile,
  getAttendance
} = require('../controllers/employeeController');

// ✅ Import Salary model (correct filename / case)
const Salary = require('../models/salary');

// ==================== PUBLIC ROUTES ====================
router.post('/register', register);
router.post('/login', login);

// ==================== PROTECTED ROUTES ====================

// Get salary details for logged-in employee
router.get('/salary', auth, async (req, res) => {
  try {
    const salaries = await Salary.find({ employeeId: req.user.id })
      .populate('addedBy', 'username email')
      .sort({ month: -1 });
    res.json(salaries);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/dashboard', auth, dashboard);
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.get('/attendance', auth, getAttendance);

module.exports = router;
