
const { pool } = require('../config/db');

// Lấy danh sách nhắc nhở của người dùng
const findAllByUser = async (userId) => {
    const [rows] = await pool.execute(
        `SELECT *
         FROM reminders
         WHERE user_id = ?
         ORDER BY due_at ASC`,
        [userId]
    );

    return rows;
};

// Lấy chi tiết một nhắc nhở
const findById = async (reminderId, userId) => {
    const [rows] = await pool.execute(
        `SELECT *
         FROM reminders
         WHERE reminder_id = ? AND user_id = ?`,
        [reminderId, userId]
    );

    return rows[0] || null;
};

// Tạo nhắc nhở mới
const create = async (reminderData) => {
    const {
        userId,
        title,
        description,
        dueAt,
        repeatRule,
        isEnabled
    } = reminderData;

    const [result] = await pool.execute(
        `INSERT INTO reminders (
            user_id,
            title,
            description,
            due_at,
            repeat_rule,
            is_enabled
        )
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            userId,
            title,
            description ?? null,
            dueAt,
            repeatRule ?? null,
            isEnabled ?? 1
        ]
    );

    return findById(result.insertId, userId);
};

// Cập nhật nhắc nhở
const update = async (reminderId, userId, reminderData) => {
    const {
        title,
        description,
        dueAt,
        repeatRule,
        isEnabled
    } = reminderData;

    await pool.execute(
        `UPDATE reminders
         SET title = ?,
             description = ?,
             due_at = ?,
             repeat_rule = ?,
             is_enabled = ?
         WHERE reminder_id = ? AND user_id = ?`,
        [
            title,
            description ?? null,
            dueAt,
            repeatRule ?? null,
            isEnabled,
            reminderId,
            userId
        ]
    );

    return findById(reminderId, userId);
};

// Xóa nhắc nhở
const remove = async (reminderId, userId) => {
    const [result] = await pool.execute(
        `DELETE FROM reminders
         WHERE reminder_id = ? AND user_id = ?`,
        [reminderId, userId]
    );

    return result.affectedRows > 0;
};

module.exports = {
    findAllByUser,
    findById,
    create,
    update,
    remove
};
