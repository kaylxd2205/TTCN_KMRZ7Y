
const express = require('express');
const router = express.Router();

const savingGoalController = require('../controllers/savingGoalController');
const { verifyToken } = require('../middleware/authMiddleware');

// Tất cả API Saving Goals đều yêu cầu đăng nhập
router.use(verifyToken);

// Lấy danh sách mục tiêu
router.get('/', savingGoalController.getAllGoals);

// Lấy chi tiết mục tiêu
router.get('/:id', savingGoalController.getGoalById);

// Tạo mục tiêu mới
router.post('/', savingGoalController.createGoal);

// Cập nhật tiến độ tiết kiệm
router.patch('/:id/progress', savingGoalController.updateGoalProgress);

// Cập nhật thông tin mục tiêu
router.put('/:id', savingGoalController.updateGoal);

// Xóa mục tiêu
router.delete('/:id', savingGoalController.deleteGoal);

module.exports = router;
