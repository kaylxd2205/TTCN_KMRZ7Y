
const budgetModel = require('../models/budgetModel');

const MAX_AMOUNT = 9999999999999.99;

// Kiểm tra ID hợp lệ
const isValidId = (id) => {
    return Number.isSafeInteger(id) && id > 0;
};

// Kiểm tra ngày theo định dạng YYYY-MM-DD
const isValidDate = (date) => {
    if (
        typeof date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00Z`);

    return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
    );
};

// Chuẩn hóa dữ liệu ngân sách
const normalizeBudget = (data) => ({
    categoryId: Number(data.categoryId),
    periodStart: data.periodStart,
    periodEnd: data.periodEnd,
    limitAmount: String(data.limitAmount)
});

// Kiểm tra dữ liệu ngân sách
const validateBudget = async (
    budgetData,
    userId,
    excludeBudgetId = null
) => {
    const {
        categoryId,
        periodStart,
        periodEnd,
        limitAmount
    } = budgetData;

    // Kiểm tra ID danh mục
    if (!isValidId(categoryId)) {
        return 'ID danh mục không hợp lệ!';
    }

    // Kiểm tra ngày bắt đầu
    if (!isValidDate(periodStart)) {
        return 'Ngày bắt đầu không hợp lệ!';
    }

    // Kiểm tra ngày kết thúc
    if (!isValidDate(periodEnd)) {
        return 'Ngày kết thúc không hợp lệ!';
    }

    if (periodEnd < periodStart) {
        return 'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu!';
    }

    // Kiểm tra số tiền ngân sách
    const amount = Number(limitAmount);

    if (
        limitAmount === undefined ||
        limitAmount === null ||
        limitAmount.trim() === '' ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > MAX_AMOUNT ||
        !/^\d+(\.\d{1,2})?$/.test(limitAmount)
    ) {
        return 'Số tiền ngân sách phải lớn hơn 0, không vượt quá giới hạn và có tối đa 2 chữ số thập phân!';
    }

    // Kiểm tra danh mục chi tiêu
    const category = await budgetModel.findValidExpenseCategory(
        categoryId,
        userId
    );

    if (!category) {
        return 'Danh mục không tồn tại, không hoạt động hoặc không phải danh mục chi tiêu!';
    }

    // Kiểm tra khoảng thời gian ngân sách bị trùng
    const overlappingBudget = await budgetModel.findOverlappingBudget(
        categoryId,
        userId,
        periodStart,
        periodEnd,
        excludeBudgetId
    );

    if (overlappingBudget) {
        return 'Khoảng thời gian ngân sách bị trùng với ngân sách đã tồn tại!';
    }

    return null;
};

// Lấy danh sách ngân sách
const getAllBudgets = async (req, res) => {
    try {
        const userId = req.user.userId;

        const budgets = await budgetModel.findAllByUser(userId);

        return res.status(200).json({
            success: true,
            message: 'Lấy danh sách ngân sách thành công!',
            data: budgets
        });
    } catch (error) {
        console.error('getAllBudgets error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi lấy danh sách ngân sách!'
        });
    }
};

// Lấy chi tiết ngân sách
const getBudgetById = async (req, res) => {
    try {
        const userId = req.user.userId;
        const budgetId = Number(req.params.id);

        if (!isValidId(budgetId)) {
            return res.status(400).json({
                success: false,
                message: 'ID ngân sách không hợp lệ!'
            });
        }

        const budget = await budgetModel.findById(budgetId, userId);

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy ngân sách!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Lấy chi tiết ngân sách thành công!',
            data: budget
        });
    } catch (error) {
        console.error('getBudgetById error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi lấy chi tiết ngân sách!'
        });
    }
};

// Tạo ngân sách
const createBudget = async (req, res) => {
    try {
        const userId = req.user.userId;

        if (
            !req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Dữ liệu ngân sách không hợp lệ!'
            });
        }

        const budgetData = normalizeBudget(req.body);

        const validationError = await validateBudget(
            budgetData,
            userId
        );

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const budgetId = await budgetModel.create({
            userId,
            ...budgetData
        });

        const newBudget = await budgetModel.findById(
            budgetId,
            userId
        );

        return res.status(201).json({
            success: true,
            message: 'Tạo ngân sách thành công!',
            data: newBudget
        });
    } catch (error) {
        console.error('createBudget error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi tạo ngân sách!'
        });
    }
};

// Cập nhật ngân sách
const updateBudget = async (req, res) => {
    try {
        const userId = req.user.userId;
        const budgetId = Number(req.params.id);

        if (!isValidId(budgetId)) {
            return res.status(400).json({
                success: false,
                message: 'ID ngân sách không hợp lệ!'
            });
        }

        const existingBudget = await budgetModel.findById(
            budgetId,
            userId
        );

        if (!existingBudget) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy ngân sách!'
            });
        }

        if (
            !req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Dữ liệu ngân sách không hợp lệ!'
            });
        }

        const budgetData = normalizeBudget(req.body);

        const validationError = await validateBudget(
            budgetData,
            userId,
            budgetId
        );

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        await budgetModel.update(
            budgetId,
            userId,
            budgetData
        );

        const updatedBudget = await budgetModel.findById(
            budgetId,
            userId
        );

        return res.status(200).json({
            success: true,
            message: 'Cập nhật ngân sách thành công!',
            data: updatedBudget
        });
    } catch (error) {
        console.error('updateBudget error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi cập nhật ngân sách!'
        });
    }
};

// Xóa ngân sách
const deleteBudget = async (req, res) => {
    try {
        const userId = req.user.userId;
        const budgetId = Number(req.params.id);

        if (!isValidId(budgetId)) {
            return res.status(400).json({
                success: false,
                message: 'ID ngân sách không hợp lệ!'
            });
        }

        const existingBudget = await budgetModel.findById(
            budgetId,
            userId
        );

        if (!existingBudget) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy ngân sách!'
            });
        }

        await budgetModel.remove(budgetId, userId);

        return res.status(200).json({
            success: true,
            message: 'Xóa ngân sách thành công!'
        });
    } catch (error) {
        console.error('deleteBudget error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi xóa ngân sách!'
        });
    }
};

// Lấy báo cáo tình hình sử dụng ngân sách
const getBudgetSummary = async (req, res) => {
    try {
        const userId = req.user.userId;
        const budgetId = Number(req.params.id);

        if (!isValidId(budgetId)) {
            return res.status(400).json({
                success: false,
                message: 'ID ngân sách không hợp lệ!'
            });
        }

        const budget = await budgetModel.findById(
            budgetId,
            userId
        );

        if (!budget) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy ngân sách!'
            });
        }

        const totalSpent = Number(
            await budgetModel.getTotalSpent(budget)
        );

        const limitAmount = Number(budget.limit_amount);
        const remainingAmount = limitAmount - totalSpent;
        const usagePercentage = (totalSpent / limitAmount) * 100;

        return res.status(200).json({
            success: true,
            message: 'Lấy báo cáo ngân sách thành công!',
            data: {
                budget_id: budget.budget_id,
                category_id: budget.category_id,
                category_name: budget.category_name,
                period_start: budget.period_start,
                period_end: budget.period_end,
                limit_amount: limitAmount,
                total_spent: totalSpent,
                remaining_amount: remainingAmount,
                usage_percentage: Number(
                    usagePercentage.toFixed(2)
                ),
                is_over_budget: totalSpent > limitAmount
            }
        });
    } catch (error) {
        console.error('getBudgetSummary error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi lấy báo cáo ngân sách!'
        });
    }
};

module.exports = {
    getAllBudgets,
    getBudgetById,
    createBudget,
    updateBudget,
    deleteBudget,
    getBudgetSummary
};
