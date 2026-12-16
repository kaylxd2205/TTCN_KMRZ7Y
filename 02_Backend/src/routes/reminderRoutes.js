
const express = require('express');
const router = express.Router();

const reminderController = require('../controllers/reminderController');
const { verifyToken } = require('../middleware/authMiddleware');

// Yêu cầu xác thực JWT cho tất cả các API
router.use(verifyToken);

// Lấy danh sách nhắc nhở
router.get('/', reminderController.getAllReminders);

// Lấy chi tiết nhắc nhở
router.get('/:id', reminderController.getReminderById);

// Tạo nhắc nhở mới
router.post('/', reminderController.createReminder);

// Cập nhật nhắc nhở
router.put('/:id', reminderController.updateReminder);

// Xóa nhắc nhở
router.delete('/:id', reminderController.deleteReminder);

module.exports = router;
