const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

// API đăng ký tài khoản
router.post('/register', authController.register);

// API đăng nhập tài khoản
router.post('/login', authController.login);

// API lấy thông tin tài khoản (yêu cầu JWT)
router.get('/me', verifyToken, authController.getProfile);

module.exports = router;