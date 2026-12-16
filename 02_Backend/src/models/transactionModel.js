
const { pool } = require('../config/db');

// Lấy danh sách giao dịch của người dùng
const findAllByUserId = async (userId, filters = {}) => {
    let sql = `
        SELECT
            t.transaction_id,
            t.user_id,
            t.category_id,
            c.name AS category_name,
            t.parent_transaction_id,
            t.type,
            t.amount,
            t.transaction_date,
            t.note,
            t.is_recurring,
            t.recurrence_frequency,
            t.recurrence_start_date,
            t.recurrence_end_date,
            t.next_execution_date,
            t.created_at,
            t.updated_at
        FROM transactions t
        INNER JOIN categories c
            ON t.category_id = c.category_id
            AND t.user_id = c.user_id
        WHERE t.user_id = ?
    `;

    const params = [userId];

    if (filters.type) {
        sql += ' AND t.type = ?';
        params.push(filters.type);
    }

    if (filters.categoryId) {
        sql += ' AND t.category_id = ?';
        params.push(filters.categoryId);
    }

    if (filters.dateFrom) {
        sql += ' AND t.transaction_date >= ?';
        params.push(filters.dateFrom);
    }

    if (filters.dateTo) {
        sql += ' AND t.transaction_date <= ?';
        params.push(filters.dateTo);
    }

    sql += ' ORDER BY t.transaction_date DESC, t.transaction_id DESC';

    const [rows] = await pool.execute(sql, params);

    return rows;
};

// Tìm giao dịch theo ID và người dùng
const findByIdAndUserId = async (transactionId, userId) => {
    const sql = `
        SELECT
            t.transaction_id,
            t.user_id,
            t.category_id,
            c.name AS category_name,
            t.parent_transaction_id,
            t.type,
            t.amount,
            t.transaction_date,
            t.note,
            t.is_recurring,
            t.recurrence_frequency,
            t.recurrence_start_date,
            t.recurrence_end_date,
            t.next_execution_date,
            t.created_at,
            t.updated_at
        FROM transactions t
        INNER JOIN categories c
            ON t.category_id = c.category_id
            AND t.user_id = c.user_id
        WHERE t.transaction_id = ?
          AND t.user_id = ?
        LIMIT 1
    `;

    const [rows] = await pool.execute(sql, [
        transactionId,
        userId
    ]);

    return rows[0] || null;
};

// Thêm giao dịch mới
const createTransaction = async (transactionData) => {
    const {
        userId,
        categoryId,
        parentTransactionId,
        type,
        amount,
        transactionDate,
        note,
        isRecurring,
        recurrenceFrequency,
        recurrenceStartDate,
        recurrenceEndDate,
        nextExecutionDate
    } = transactionData;

    const sql = `
        INSERT INTO transactions (
            user_id,
            category_id,
            parent_transaction_id,
            type,
            amount,
            transaction_date,
            note,
            is_recurring,
            recurrence_frequency,
            recurrence_start_date,
            recurrence_end_date,
            next_execution_date
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await pool.execute(sql, [
        userId,
        categoryId,
        parentTransactionId,
        type,
        amount,
        transactionDate,
        note,
        isRecurring,
        recurrenceFrequency,
        recurrenceStartDate,
        recurrenceEndDate,
        nextExecutionDate
    ]);

    return result.insertId;
};

// Cập nhật giao dịch
const updateTransaction = async (
    transactionId,
    userId,
    transactionData
) => {
    const {
        categoryId,
        parentTransactionId,
        type,
        amount,
        transactionDate,
        note,
        isRecurring,
        recurrenceFrequency,
        recurrenceStartDate,
        recurrenceEndDate,
        nextExecutionDate
    } = transactionData;

    const sql = `
        UPDATE transactions
        SET
            category_id = ?,
            parent_transaction_id = ?,
            type = ?,
            amount = ?,
            transaction_date = ?,
            note = ?,
            is_recurring = ?,
            recurrence_frequency = ?,
            recurrence_start_date = ?,
            recurrence_end_date = ?,
            next_execution_date = ?
        WHERE transaction_id = ?
          AND user_id = ?
    `;

    const [result] = await pool.execute(sql, [
        categoryId,
        parentTransactionId,
        type,
        amount,
        transactionDate,
        note,
        isRecurring,
        recurrenceFrequency,
        recurrenceStartDate,
        recurrenceEndDate,
        nextExecutionDate,
        transactionId,
        userId
    ]);

    return result.affectedRows;
};

// Xóa giao dịch
const deleteTransaction = async (transactionId, userId) => {
    const sql = `
        DELETE FROM transactions
        WHERE transaction_id = ?
          AND user_id = ?
    `;

    const [result] = await pool.execute(sql, [
        transactionId,
        userId
    ]);

    return result.affectedRows;
};

module.exports = {
    findAllByUserId,
    findByIdAndUserId,
    createTransaction,
    updateTransaction,
    deleteTransaction
};
