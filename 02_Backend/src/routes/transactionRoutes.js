
const express = require('express');
const router = express.Router();

const transactionController = require('../controllers/transactionController');
const { verifyToken } = require('../middleware/authMiddleware');

// Lấy danh sách giao dịch
router.get('/', verifyToken, transactionController.getTransactions);

// Lấy chi tiết giao dịch
router.get('/:id', verifyToken, transactionController.getTransactionById);

// Thêm giao dịch
router.post('/', verifyToken, transactionController.createTransaction);

// Cập nhật giao dịch
router.put('/:id', verifyToken, transactionController.updateTransaction);

// Xóa giao dịch
router.delete('/:id', verifyToken, transactionController.deleteTransaction);

module.exports = router;
