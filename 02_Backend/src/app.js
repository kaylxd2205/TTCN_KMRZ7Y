
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { testConnection } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const savingGoalRoutes = require('./routes/savingGoalRoutes');
const reminderRoutes = require('./routes/reminderRoutes');
const backupRoutes = require('./routes/backupRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Kết nối các API xác thực
app.use('/api/auth', authRoutes);

// Kết nối các API danh mục
app.use('/api/categories', categoryRoutes);

// Kết nối các API giao dịch
app.use('/api/transactions', transactionRoutes);

//Kết nối Budget Routes
app.use('/api/budgets', budgetRoutes);

//Saving Goal Routes
app.use('/api/saving-goals', savingGoalRoutes);

//Reminder Routes
app.use('/api/reminders', reminderRoutes);

//Backups Routes
app.use('/api/backups', backupRoutes);

// API kiểm tra trạng thái Backend
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Personal Finance API đang hoạt động!',
        timestamp: new Date()
    });
});

// Khởi động Server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await testConnection();

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Backend đang chạy tại port ${PORT}`);
            console.log(`Health check: http://localhost:${PORT}/api/health`);
        });
    } catch (error) {
        console.error('Không thể khởi động Backend.');
        process.exit(1);
    }
};

startServer();
