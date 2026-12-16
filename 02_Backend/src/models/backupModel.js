
const { pool } = require('../config/db');

// Lấy danh sách bản sao lưu của người dùng
const findAllByUser = async (userId) => {
    const [rows] = await pool.execute(
        `SELECT *
         FROM backups
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [userId]
    );

    return rows;
};

// Lấy chi tiết một bản sao lưu
const findById = async (backupId, userId) => {
    const [rows] = await pool.execute(
        `SELECT *
         FROM backups
         WHERE backup_id = ? AND user_id = ?`,
        [backupId, userId]
    );

    return rows[0] || null;
};

// Tạo bản ghi sao lưu mới
const create = async (backupData) => {
    const {
        userId,
        fileName,
        filePath,
        status
    } = backupData;

    const [result] = await pool.execute(
        `INSERT INTO backups (
            user_id,
            file_name,
            file_path,
            status
        )
        VALUES (?, ?, ?, ?)`,
        [
            userId,
            fileName,
            filePath,
            status ?? 'PENDING'
        ]
    );

    return findById(result.insertId, userId);
};

// Cập nhật trạng thái bản sao lưu
const updateStatus = async (backupId, userId, status) => {
    await pool.execute(
        `UPDATE backups
         SET status = ?
         WHERE backup_id = ? AND user_id = ?`,
        [status, backupId, userId]
    );

    return findById(backupId, userId);
};

// Xóa bản ghi sao lưu
const remove = async (backupId, userId) => {
    const [result] = await pool.execute(
        `DELETE FROM backups
         WHERE backup_id = ? AND user_id = ?`,
        [backupId, userId]
    );

    return result.affectedRows > 0;
};

module.exports = {
    findAllByUser,
    findById,
    create,
    updateStatus,
    remove
};
