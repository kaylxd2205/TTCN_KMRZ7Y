
const { pool } = require('../config/db');

// Lấy danh sách danh mục của người dùng
const findAllByUserId = async (userId) => {
    const sql = `
        SELECT category_id, user_id, name, type,
               is_active, created_at
        FROM categories
        WHERE user_id = ?
          AND is_active = TRUE
        ORDER BY type, name
    `;

    const [rows] = await pool.execute(sql, [userId]);

    return rows;
};

// Tìm danh mục theo ID và người dùng
const findByIdAndUserId = async (categoryId, userId) => {
    const sql = `
        SELECT category_id, user_id, name, type,
               is_active, created_at
        FROM categories
        WHERE category_id = ?
          AND user_id = ?
        LIMIT 1
    `;

    const [rows] = await pool.execute(sql, [
        categoryId,
        userId
    ]);

    return rows[0] || null;
};

// Thêm danh mục mới
const createCategory = async (categoryData) => {
    const {
        userId,
        name,
        type
    } = categoryData;

    const sql = `
        INSERT INTO categories (
            user_id,
            name,
            type,
            is_active
        )
        VALUES (?, ?, ?, TRUE)
    `;

    const [result] = await pool.execute(sql, [
        userId,
        name,
        type
    ]);

    return result.insertId;
};

// Cập nhật tên danh mục
const updateCategory = async (categoryId, userId, name) => {
    const sql = `
        UPDATE categories
        SET name = ?
        WHERE category_id = ?
          AND user_id = ?
          AND is_active = TRUE
    `;

    const [result] = await pool.execute(sql, [
        name,
        categoryId,
        userId
    ]);

    return result.affectedRows;
};

// Ngừng sử dụng danh mục
const deactivateCategory = async (categoryId, userId) => {
    const sql = `
        UPDATE categories
        SET is_active = FALSE
        WHERE category_id = ?
          AND user_id = ?
          AND is_active = TRUE
    `;

    const [result] = await pool.execute(sql, [
        categoryId,
        userId
    ]);

    return result.affectedRows;
};

module.exports = {
    findAllByUserId,
    findByIdAndUserId,
    createCategory,
    updateCategory,
    deactivateCategory
};
