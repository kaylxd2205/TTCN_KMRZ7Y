
const transactionModel = require('../models/transactionModel');
const categoryModel = require('../models/categoryModel');

// Kiểm tra ngày theo định dạng YYYY-MM-DD
const isValidDate = (value) => {
    if (typeof value !== 'string') return false;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
};

// Kiểm tra dữ liệu giao dịch
const validateTransaction = (data) => {
    const {
        categoryId,
        type,
        amount,
        transactionDate,
        isRecurring = false,
        recurrenceFrequency,
        recurrenceStartDate,
        recurrenceEndDate,
        nextExecutionDate
    } = data;

    if (!categoryId || !Number.isInteger(Number(categoryId)) ||
        Number(categoryId) <= 0) {
        return 'ID danh mục không hợp lệ!';
    }

    if (!['INCOME', 'EXPENSE'].includes(type)) {
        return 'Loại giao dịch phải là INCOME hoặc EXPENSE!';
    }

    if (
        amount === undefined ||
        amount === null ||
        !/^\d+(\.\d{1,2})?$/.test(String(amount)) ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0 ||
        Number(amount) > 9999999999999.99
    ) {
        return 'Số tiền phải lớn hơn 0 và có tối đa 2 chữ số thập phân!';
    }

    if (!isValidDate(transactionDate)) {
        return 'Ngày giao dịch không hợp lệ! Định dạng YYYY-MM-DD.';
    }

    if (typeof isRecurring !== 'boolean' &&
        ![0, 1].includes(isRecurring)) {
        return 'Trạng thái định kỳ không hợp lệ!';
    }

    if (isRecurring) {
        if (!['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY']
            .includes(recurrenceFrequency)) {
            return 'Tần suất định kỳ không hợp lệ!';
        }

        if (!isValidDate(recurrenceStartDate)) {
            return 'Ngày bắt đầu định kỳ không hợp lệ!';
        }

        if (!isValidDate(nextExecutionDate)) {
            return 'Ngày thực hiện tiếp theo không hợp lệ!';
        }

        if (
            recurrenceEndDate !== undefined &&
            recurrenceEndDate !== null &&
            !isValidDate(recurrenceEndDate)
        ) {
            return 'Ngày kết thúc định kỳ không hợp lệ!';
        }

        if (
            recurrenceEndDate &&
            recurrenceEndDate < recurrenceStartDate
        ) {
            return 'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu!';
        }

        if (nextExecutionDate < recurrenceStartDate) {
            return 'Ngày thực hiện tiếp theo phải sau hoặc bằng ngày bắt đầu!';
        }

        if (recurrenceEndDate && nextExecutionDate > recurrenceEndDate) {
            return 'Ngày thực hiện tiếp theo không được sau ngày kết thúc!';
        }
    }

    return null;
};

// Chuẩn hóa dữ liệu giao dịch
const normalizeTransaction = (data) => {
    const isRecurring = Boolean(data.isRecurring);

    return {
        categoryId: Number(data.categoryId),
        parentTransactionId: data.parentTransactionId
            ? Number(data.parentTransactionId)
            : null,
        type: data.type,
        amount: String(data.amount),
        transactionDate: data.transactionDate,
        note: data.note ?? null,
        isRecurring,
        recurrenceFrequency: isRecurring
            ? data.recurrenceFrequency
            : null,
        recurrenceStartDate: isRecurring
            ? data.recurrenceStartDate
            : null,
        recurrenceEndDate: isRecurring
            ? data.recurrenceEndDate ?? null
            : null,
        nextExecutionDate: isRecurring
            ? data.nextExecutionDate
            : null
    };
};

// Kiểm tra danh mục thuộc người dùng và đúng loại giao dịch
const validateCategory = async (categoryId, userId, type) => {
    const category = await categoryModel.findByIdAndUserId(
        categoryId,
        userId
    );

    if (!category || !category.is_active) {
        return 'Danh mục không tồn tại hoặc đã ngừng sử dụng!';
    }

    if (category.type !== type) {
        return 'Loại danh mục không khớp với loại giao dịch!';
    }

    return null;
};

// Kiểm tra giao dịch cha
const validateParentTransaction = async (parentId, userId) => {
    if (!parentId) return null;

    if (!Number.isInteger(parentId) || parentId <= 0) {
        return 'ID giao dịch cha không hợp lệ!';
    }

    const parent = await transactionModel.findByIdAndUserId(
        parentId,
        userId
    );

    if (!parent) {
        return 'Không tìm thấy giao dịch cha!';
    }

    return null;
};

// Lấy danh sách giao dịch
const getTransactions = async (req, res) => {
    try {
        const filters = {
            type: req.query.type,
            categoryId: req.query.categoryId,
            dateFrom: req.query.dateFrom,
            dateTo: req.query.dateTo
        };

        if (
            filters.type &&
            !['INCOME', 'EXPENSE'].includes(filters.type)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Loại giao dịch lọc không hợp lệ!'
            });
        }

        if (
            filters.categoryId &&
            (!/^\d+$/.test(filters.categoryId) ||
                Number(filters.categoryId) <= 0)
        ) {
            return res.status(400).json({
                success: false,
                message: 'ID danh mục lọc không hợp lệ!'
            });
        }

        if (
            filters.dateFrom &&
            !isValidDate(filters.dateFrom)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Ngày bắt đầu lọc không hợp lệ!'
            });
        }

        if (
            filters.dateTo &&
            !isValidDate(filters.dateTo)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Ngày kết thúc lọc không hợp lệ!'
            });
        }

        if (
            filters.dateFrom &&
            filters.dateTo &&
            filters.dateFrom > filters.dateTo
        ) {
            return res.status(400).json({
                success: false,
                message: 'Khoảng ngày lọc không hợp lệ!'
            });
        }

        const transactions = await transactionModel.findAllByUserId(
            req.user.userId,
            filters
        );

        return res.status(200).json({
            success: true,
            message: 'Lấy danh sách giao dịch thành công!',
            data: transactions
        });

    } catch (error) {
        console.error('Lỗi lấy danh sách giao dịch:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi lấy danh sách giao dịch!'
        });
    }
};

// Lấy chi tiết giao dịch
const getTransactionById = async (req, res) => {
    try {
        const transactionId = Number(req.params.id);

        if (!Number.isSafeInteger(transactionId) || transactionId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID giao dịch không hợp lệ!'
            });
        }

        const transaction = await transactionModel.findByIdAndUserId(
            transactionId,
            req.user.userId
        );

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy giao dịch!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Lấy thông tin giao dịch thành công!',
            data: transaction
        });

    } catch (error) {
        console.error('Lỗi lấy chi tiết giao dịch:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi lấy chi tiết giao dịch!'
        });
    }
};

// Thêm giao dịch
const createTransaction = async (req, res) => {
    try {
        const validationError = validateTransaction(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const data = normalizeTransaction(req.body);

        const categoryError = await validateCategory(
            data.categoryId,
            req.user.userId,
            data.type
        );

        if (categoryError) {
            return res.status(400).json({
                success: false,
                message: categoryError
            });
        }

        const parentError = await validateParentTransaction(
            data.parentTransactionId,
            req.user.userId
        );

        if (parentError) {
            return res.status(400).json({
                success: false,
                message: parentError
            });
        }

        const transactionId = await transactionModel.createTransaction({
            userId: req.user.userId,
            ...data
        });

        return res.status(201).json({
            success: true,
            message: 'Thêm giao dịch thành công!',
            data: {
                transaction_id: transactionId,
                ...data
            }
        });

    } catch (error) {
        console.error('Lỗi thêm giao dịch:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi thêm giao dịch!'
        });
    }
};

// Cập nhật giao dịch
const updateTransaction = async (req, res) => {
    try {
        const transactionId = Number(req.params.id);

        if (!Number.isSafeInteger(transactionId) || transactionId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID giao dịch không hợp lệ!'
            });
        }

        const existingTransaction =
            await transactionModel.findByIdAndUserId(
                transactionId,
                req.user.userId
            );

        if (!existingTransaction) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy giao dịch để cập nhật!'
            });
        }

        const validationError = validateTransaction(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const data = normalizeTransaction(req.body);

        const categoryError = await validateCategory(
            data.categoryId,
            req.user.userId,
            data.type
        );

        if (categoryError) {
            return res.status(400).json({
                success: false,
                message: categoryError
            });
        }

        if (data.parentTransactionId === transactionId) {
            return res.status(400).json({
                success: false,
                message: 'Giao dịch không thể là giao dịch cha của chính nó!'
            });
        }

        const parentError = await validateParentTransaction(
            data.parentTransactionId,
            req.user.userId
        );

        if (parentError) {
            return res.status(400).json({
                success: false,
                message: parentError
            });
        }

        const affectedRows = await transactionModel.updateTransaction(
            transactionId,
            req.user.userId,
            data
        );

        if (affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không thể cập nhật giao dịch!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Cập nhật giao dịch thành công!'
        });

    } catch (error) {
        console.error('Lỗi cập nhật giao dịch:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi cập nhật giao dịch!'
        });
    }
};

// Xóa giao dịch
const deleteTransaction = async (req, res) => {
    try {
        const transactionId = Number(req.params.id);

        if (!Number.isSafeInteger(transactionId) || transactionId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID giao dịch không hợp lệ!'
            });
        }

        const existingTransaction =
            await transactionModel.findByIdAndUserId(
                transactionId,
                req.user.userId
            );

        if (!existingTransaction) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy giao dịch để xóa!'
            });
        }

        const affectedRows = await transactionModel.deleteTransaction(
            transactionId,
            req.user.userId
        );

        if (affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không thể xóa giao dịch!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Xóa giao dịch thành công!'
        });

    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                success: false,
                message: 'Không thể xóa giao dịch đang có giao dịch con!'
            });
        }

        console.error('Lỗi xóa giao dịch:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi xóa giao dịch!'
        });
    }
};

module.exports = {
    getTransactions,
    getTransactionById,
    createTransaction,
    updateTransaction,
    deleteTransaction
};
