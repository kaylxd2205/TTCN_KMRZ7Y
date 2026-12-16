
const { pool } = require('../config/db');

// Lấy danh sách mục tiêu tiết kiệm của người dùng
const findAllByUser = async (userId) => {
    const [rows] = await pool.execute(
        `SELECT
            goal_id,
            user_id,
            name,
            target_amount,
            saved_amount,
            target_date,
            status,
            created_at,
            updated_at
         FROM saving_goals
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [userId]
    );

    return rows;
};

// Lấy chi tiết một mục tiêu
const findById = async (goalId, userId) => {
    const [rows] = await pool.execute(
        `SELECT
            goal_id,
            user_id,
            name,
            target_amount,
            saved_amount,
            target_date,
            status,
            created_at,
            updated_at
         FROM saving_goals
         WHERE goal_id = ? AND user_id = ?
         LIMIT 1`,
        [goalId, userId]
    );

    return rows[0] || null;
};

// Tạo mục tiêu tiết kiệm
const create = async (goalData) => {
    const {
        userId,
        name,
        targetAmount,
        savedAmount,
        targetDate,
        status
    } = goalData;

    const [result] = await pool.execute(
        `INSERT INTO saving_goals (
            user_id,
            name,
            target_amount,
            saved_amount,
            target_date,
            status
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
            userId,
            name,
            targetAmount,
            savedAmount,
            targetDate,
            status
        ]
    );

    return findById(result.insertId, userId);
};

// Cập nhật mục tiêu tiết kiệm
const update = async (goalId, userId, goalData) => {
    const {
        name,
        targetAmount,
        savedAmount,
        targetDate,
        status
    } = goalData;

    await pool.execute(
        `UPDATE saving_goals
         SET
            name = ?,
            target_amount = ?,
            saved_amount = ?,
            target_date = ?,
            status = ?
         WHERE goal_id = ? AND user_id = ?`,
        [
            name,
            targetAmount,
            savedAmount,
            targetDate,
            status,
            goalId,
            userId
        ]
    );

    return findById(goalId, userId);
};

// Cập nhật tiến độ tiết kiệm
const updateProgress = async (goalId, userId, savedAmount) => {
    await pool.execute(
        `UPDATE saving_goals
         SET saved_amount = ?,
             status = CASE
                 WHEN ? >= target_amount THEN 'COMPLETED'
                 WHEN status = 'COMPLETED' THEN 'IN_PROGRESS'
                 ELSE status
             END
         WHERE goal_id = ? AND user_id = ?`,
        [
            savedAmount,
            savedAmount,
            goalId,
            userId
        ]
    );

    return findById(goalId, userId);
};

// Xóa mục tiêu tiết kiệm
const remove = async (goalId, userId) => {
    const [result] = await pool.execute(
        `DELETE FROM saving_goals
         WHERE goal_id = ? AND user_id = ?`,
        [goalId, userId]
    );

    return result.affectedRows > 0;
};

module.exports = {
    findAllByUser,
    findById,
    create,
    update,
    updateProgress,
    remove
};
