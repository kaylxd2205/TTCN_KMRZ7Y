
const mysql = require('mysql2/promise');
require('dotenv').config();

// Cấu hình kết nối MySQL bằng Connection Pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    charset: 'utf8mb4',

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Kiểm tra kết nối MySQL
const testConnection = async () => {
    try {
        const connection = await pool.getConnection();

        console.log('Kết nối MySQL thành công!');
        console.log('Database:', process.env.DB_NAME);

        connection.release();
    } catch (error) {
        console.error('Kết nối MySQL thất bại:', error.message);
        throw error;
    }
};

module.exports = {
    pool,
    testConnection
};
