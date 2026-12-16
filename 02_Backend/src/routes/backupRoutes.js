
const express = require('express');
const router = express.Router();

const backupController = require('../controllers/backupController');
const { verifyToken } = require('../middleware/authMiddleware');

// Yêu cầu đăng nhập cho tất cả API Backups
router.use(verifyToken);

// Lấy danh sách bản sao lưu
router.get('/', backupController.getAllBackups);

// Lấy chi tiết bản sao lưu
router.get('/:id', backupController.getBackupById);

// Tạo bản ghi sao lưu
router.post('/', backupController.createBackup);

// Cập nhật trạng thái bản sao lưu
router.patch('/:id/status', backupController.updateBackupStatus);

// Xóa bản ghi sao lưu
router.delete('/:id', backupController.deleteBackup);

module.exports = router;
