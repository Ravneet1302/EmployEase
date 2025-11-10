const Admin = require('../models/Admin');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Salary = require('../models/salary');
const jwt = require('jsonwebtoken');

// =================== REGISTER ADMIN ===================
const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const existingAdmin = await Admin.findOne({ $or: [{ email }, { username }] });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin already exists' });
    }
    const admin = new Admin({ username, email, password });
    await admin.save();
    res.status(201).json({ message: 'Admin registered successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// =================== LOGIN ADMIN ===================
const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: admin._id, username: admin.username, role: admin.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '1h' }
    );

    res.json({
      message: 'Login successful',
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// =================== GET ALL EMPLOYEES ===================
const getAllEmployees = async (req, res) => {
  try {
    const employees = await Employee.find().select('-password');
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// =================== DELETE EMPLOYEE ===================
const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findByIdAndDelete(id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// =================== MARK ATTENDANCE ===================
// =================== MARK ATTENDANCE ===================
const markAttendance = async (req, res) => {
  try {
    const { employeeId, date, time, status } = req.body;

    if (!employeeId || !date || !status) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const employee = await Employee.findById(employeeId);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    // Normalize date to ignore time difference
    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);

    const existing = await Attendance.findOne({
      employeeId,
      date: attendanceDate
    });

    if (existing) {
      return res
        .status(400)
        .json({ message: 'Attendance already marked for this employee on this date' });
    }

    const attendance = new Attendance({
      employeeId,
      date: attendanceDate,
      time: time || new Date().toLocaleTimeString(),
      status,
      markedBy: req.user.id
    });

    await attendance.save();
    res.status(201).json({ message: 'Attendance marked successfully', attendance });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// =================== ADD SALARY ===================
const addSalary = async (req, res) => {
  try {
    const { employeeId, month, amount } = req.body;

    if (!employeeId || !month || !amount) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const salary = new Salary({
      employeeId,
      month,
      amount,
      addedBy: req.user.id
    });

    await salary.save();
    res.status(201).json({ message: 'Salary added successfully', salary });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// =================== EXPORTS ===================
module.exports = {
  register,
  login,
  getAllEmployees,
  deleteEmployee,
  markAttendance,
  addSalary
};
