
const { pool } = require('../config/db');

// Tìm tài khoản theo username hoặc email
const findByUsernameOrEmail = async (username, email) => {
    const sql = `
        SELECT
            user_id,
            username,
            email,
            password_hash,
            display_name,
            default_currency,
            created_at,
            is_active
        FROM users
        WHERE username = ? OR email = ?
        LIMIT 1
    `;

    const [rows] = await pool.execute(sql, [username, email]);

    return rows[0] || null;
};


// Tìm tài khoản theo user_id
const findById = async (userId) => {
    const sql = `
        SELECT
            user_id,
            username,
            email,
            display_name,
            default_currency,
            created_at
        FROM users
        WHERE user_id = ?
        LIMIT 1
    `;

    const [rows] = await pool.execute(sql, [userId]);

    return rows[0] || null;
};


// Tạo tài khoản mới
const createUser = async (userData) => {
    const {
        username,
        email,
        passwordHash,
        displayName,
        defaultCurrency
    } = userData;

    const sql = `
        INSERT INTO users (
            username,
            email,
            password_hash,
            display_name,
            default_currency
        )
        VALUES (?, ?, ?, ?, ?)
    `;

    const [result] = await pool.execute(sql, [
        username,
        email,
        passwordHash,
        displayName,
        defaultCurrency
    ]);

    // Trả về kết quả INSERT, bao gồm insertId
    return result;
};


// Xuất các hàm
module.exports = {
    findByUsernameOrEmail,
    findById,
    createUser
};
