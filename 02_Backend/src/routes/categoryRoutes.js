
const express = require('express');
const router = express.Router();

const categoryController = require('../controllers/categoryController');
const { verifyToken } = require('../middleware/authMiddleware');

// Lấy danh sách danh mục
router.get('/', verifyToken, categoryController.getCategories);

// Lấy chi tiết danh mục
router.get('/:id', verifyToken, categoryController.getCategoryById);

// Thêm danh mục
router.post('/', verifyToken, categoryController.createCategory);

// Cập nhật danh mục
router.put('/:id', verifyToken, categoryController.updateCategory);

// Ngừng sử dụng danh mục
router.delete('/:id', verifyToken, categoryController.deleteCategory);

module.exports = router;
