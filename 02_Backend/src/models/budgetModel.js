
const { pool } = require('../config/db');

// Lấy danh sách ngân sách của người dùng
const findAllByUser = async (userId) => {
    const [rows] = await pool.execute(
        `SELECT
            b.budget_id,
            b.user_id,
            b.category_id,
            c.name AS category_name,
            c.type AS category_type,
            b.period_start,
            b.period_end,
            b.limit_amount,
            b.created_at
        FROM budgets b
        INNER JOIN categories c
            ON b.category_id = c.category_id
            AND b.user_id = c.user_id
        WHERE b.user_id = ?
        ORDER BY b.period_start DESC, b.budget_id DESC`,
        [userId]
    );

    return rows;
};

// Lấy ngân sách theo ID và người dùng
const findById = async (budgetId, userId) => {
    const [rows] = await pool.execute(
        `SELECT
            b.budget_id,
            b.user_id,
            b.category_id,
            c.name AS category_name,
            c.type AS category_type,
            b.period_start,
            b.period_end,
            b.limit_amount,
            b.created_at
        FROM budgets b
        INNER JOIN categories c
            ON b.category_id = c.category_id
            AND b.user_id = c.user_id
        WHERE b.budget_id = ?
          AND b.user_id = ?
        LIMIT 1`,
        [budgetId, userId]
    );

    return rows[0] || null;
};

// Kiểm tra danh mục chi tiêu hợp lệ
const findValidExpenseCategory = async (categoryId, userId) => {
    const [rows] = await pool.execute(
        `SELECT category_id
        FROM categories
        WHERE category_id = ?
          AND user_id = ?
          AND type = 'EXPENSE'
          AND is_active = TRUE
        LIMIT 1`,
        [categoryId, userId]
    );

    return rows[0] || null;
};

// Kiểm tra ngân sách có khoảng thời gian bị trùng
const findOverlappingBudget = async (
    categoryId,
    userId,
    periodStart,
    periodEnd,
    excludeBudgetId = null
) => {
    let sql = `
        SELECT budget_id
        FROM budgets
        WHERE category_id = ?
          AND user_id = ?
          AND period_start <= ?
          AND period_end >= ?
    `;

    const params = [
        categoryId,
        userId,
        periodEnd,
        periodStart
    ];

    if (excludeBudgetId !== null) {
        sql += ' AND budget_id <> ?';
        params.push(excludeBudgetId);
    }

    sql += ' LIMIT 1';

    const [rows] = await pool.execute(sql, params);

    return rows[0] || null;
};

// Tạo ngân sách
const create = async (budgetData) => {
    const {
        userId,
        categoryId,
        periodStart,
        periodEnd,
        limitAmount
    } = budgetData;

    const [result] = await pool.execute(
        `INSERT INTO budgets (
            user_id,
            category_id,
            period_start,
            period_end,
            limit_amount
        ) VALUES (?, ?, ?, ?, ?)`,
        [
            userId,
            categoryId,
            periodStart,
            periodEnd,
            limitAmount
        ]
    );

    return result.insertId;
};

// Cập nhật ngân sách
const update = async (budgetId, userId, budgetData) => {
    const {
        categoryId,
        periodStart,
        periodEnd,
        limitAmount
    } = budgetData;

    const [result] = await pool.execute(
        `UPDATE budgets
        SET
            category_id = ?,
            period_start = ?,
            period_end = ?,
            limit_amount = ?
        WHERE budget_id = ?
          AND user_id = ?`,
        [
            categoryId,
            periodStart,
            periodEnd,
            limitAmount,
            budgetId,
            userId
        ]
    );

    return result.affectedRows;
};

// Xóa ngân sách
const remove = async (budgetId, userId) => {
    const [result] = await pool.execute(
        `DELETE FROM budgets
        WHERE budget_id = ?
          AND user_id = ?`,
        [budgetId, userId]
    );

    return result.affectedRows;
};

// Tính tổng chi tiêu trong kỳ ngân sách
const getTotalSpent = async (budget) => {
    const [rows] = await pool.execute(
        `SELECT
            COALESCE(SUM(amount), 0) AS total_spent
        FROM transactions
        WHERE user_id = ?
          AND category_id = ?
          AND type = 'EXPENSE'
          AND transaction_date BETWEEN ? AND ?`,
        [
            budget.user_id,
            budget.category_id,
            budget.period_start,
            budget.period_end
        ]
    );

    return rows[0].total_spent;
};

module.exports = {
    findAllByUser,
    findById,
    findValidExpenseCategory,
    findOverlappingBudget,
    create,
    update,
    remove,
    getTotalSpent
};
