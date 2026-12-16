
const express = require('express');
const router = express.Router();

const budgetController = require('../controllers/budgetController');
const { verifyToken } = require('../middleware/authMiddleware');

// Tất cả API ngân sách đều yêu cầu đăng nhập
router.use(verifyToken);

// Lấy danh sách ngân sách
router.get('/', budgetController.getAllBudgets);

// Lấy báo cáo sử dụng ngân sách
router.get('/:id/summary', budgetController.getBudgetSummary);

// Lấy chi tiết ngân sách
router.get('/:id', budgetController.getBudgetById);

// Tạo ngân sách mới
router.post('/', budgetController.createBudget);

// Cập nhật ngân sách
router.put('/:id', budgetController.updateBudget);

// Xóa ngân sách
router.delete('/:id', budgetController.deleteBudget);

module.exports = router;
