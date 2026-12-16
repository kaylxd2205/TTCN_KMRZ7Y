
const savingGoalModel = require('../models/savingGoalModel');

// Kiểm tra ID mục tiêu
const validateGoalId = (id) => {
    return Number.isInteger(Number(id)) && Number(id) > 0;
};

// Kiểm tra dữ liệu mục tiêu
const validateGoalData = (data) => {
    const {
        name,
        targetAmount,
        savedAmount,
        targetDate,
        status
    } = data;

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        name.trim().length > 150
    ) {
        return 'Tên mục tiêu phải có từ 1 đến 150 ký tự!';
    }

    const target = Number(targetAmount);
    const saved = Number(savedAmount);

    if (
        targetAmount === undefined ||
        targetAmount === null ||
        targetAmount === '' ||
        !Number.isFinite(target) ||
        target <= 0 ||
        !/^\d+(\.\d{1,2})?$/.test(String(targetAmount))
    ) {
        return 'Số tiền mục tiêu phải lớn hơn 0 và có tối đa 2 chữ số thập phân!';
    }

    if (
        savedAmount === undefined ||
        savedAmount === null ||
        savedAmount === '' ||
        !Number.isFinite(saved) ||
        saved < 0 ||
        !/^\d+(\.\d{1,2})?$/.test(String(savedAmount))
    ) {
        return 'Số tiền đã tiết kiệm phải lớn hơn hoặc bằng 0 và có tối đa 2 chữ số thập phân!';
    }

    if (saved > target) {
        return 'Số tiền đã tiết kiệm không được lớn hơn số tiền mục tiêu!';
    }

    if (
        targetDate !== undefined &&
        targetDate !== null &&
        targetDate !== ''
    ) {
        if (
            typeof targetDate !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(targetDate)
        ) {
            return 'Ngày mục tiêu không hợp lệ!';
        }

        const date = new Date(`${targetDate}T00:00:00.000Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== targetDate
        ) {
            return 'Ngày mục tiêu không hợp lệ!';
        }
    }

    const validStatuses = [
        'IN_PROGRESS',
        'COMPLETED',
        'CANCELLED'
    ];

    if (status !== undefined && !validStatuses.includes(status)) {
        return 'Trạng thái mục tiêu không hợp lệ!';
    }

    if (status === 'COMPLETED' && saved < target) {
        return 'Không thể hoàn thành mục tiêu khi chưa đạt số tiền mục tiêu!';
    }

    return null;
};

// Chuẩn hóa dữ liệu
const normalizeGoal = (data) => {
    return {
        name: data.name.trim(),
        targetAmount: Number(data.targetAmount).toFixed(2),
        savedAmount: Number(data.savedAmount).toFixed(2),
        targetDate: data.targetDate || null,
        status: data.status || (
            Number(data.savedAmount) >= Number(data.targetAmount)
                ? 'COMPLETED'
                : 'IN_PROGRESS'
        )
    };
};

// Lấy danh sách mục tiêu
const getAllGoals = async (req, res) => {
    try {
        const goals = await savingGoalModel.findAllByUser(req.user.userId);

        return res.status(200).json({
            success: true,
            message: 'Lấy danh sách mục tiêu tiết kiệm thành công!',
            data: goals
        });
    } catch (error) {
        console.error('getAllGoals error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi lấy danh sách mục tiêu tiết kiệm!'
        });
    }
};

// Lấy chi tiết mục tiêu
const getGoalById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validateGoalId(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID mục tiêu không hợp lệ!'
            });
        }

        const goal = await savingGoalModel.findById(
            Number(id),
            req.user.userId
        );

        if (!goal) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy mục tiêu tiết kiệm!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Lấy chi tiết mục tiêu tiết kiệm thành công!',
            data: goal
        });
    } catch (error) {
        console.error('getGoalById error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi lấy chi tiết mục tiêu tiết kiệm!'
        });
    }
};

// Tạo mục tiêu
const createGoal = async (req, res) => {
    try {
        const validationError = validateGoalData(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const goalData = {
            userId: req.user.userId,
            ...normalizeGoal(req.body)
        };

        const goal = await savingGoalModel.create(goalData);

        return res.status(201).json({
            success: true,
            message: 'Tạo mục tiêu tiết kiệm thành công!',
            data: goal
        });
    } catch (error) {
        console.error('createGoal error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi tạo mục tiêu tiết kiệm!'
        });
    }
};

// Cập nhật mục tiêu
const updateGoal = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validateGoalId(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID mục tiêu không hợp lệ!'
            });
        }

        const existingGoal = await savingGoalModel.findById(
            Number(id),
            req.user.userId
        );

        if (!existingGoal) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy mục tiêu tiết kiệm!'
            });
        }

        const inputData = {
            name: req.body.name ?? existingGoal.name,
            targetAmount: req.body.targetAmount ?? existingGoal.target_amount,
            savedAmount: req.body.savedAmount ?? existingGoal.saved_amount,
            targetDate: req.body.targetDate !== undefined
                ? req.body.targetDate
                : existingGoal.target_date
                    ? new Date(existingGoal.target_date).toISOString().slice(0, 10)
                    : null,
            status: req.body.status ?? existingGoal.status
        };

        const validationError = validateGoalData(inputData);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const goal = await savingGoalModel.update(
            Number(id),
            req.user.userId,
            normalizeGoal(inputData)
        );

        return res.status(200).json({
            success: true,
            message: 'Cập nhật mục tiêu tiết kiệm thành công!',
            data: goal
        });
    } catch (error) {
        console.error('updateGoal error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi cập nhật mục tiêu tiết kiệm!'
        });
    }
};

// Cập nhật tiến độ tiết kiệm
const updateGoalProgress = async (req, res) => {
    try {
        const { id } = req.params;
        const { savedAmount } = req.body;

        if (!validateGoalId(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID mục tiêu không hợp lệ!'
            });
        }

        if (
            savedAmount === undefined ||
            savedAmount === null ||
            savedAmount === '' ||
            !Number.isFinite(Number(savedAmount)) ||
            Number(savedAmount) < 0 ||
            !/^\d+(\.\d{1,2})?$/.test(String(savedAmount))
        ) {
            return res.status(400).json({
                success: false,
                message: 'Số tiền đã tiết kiệm không hợp lệ!'
            });
        }

        const existingGoal = await savingGoalModel.findById(
            Number(id),
            req.user.userId
        );

        if (!existingGoal) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy mục tiêu tiết kiệm!'
            });
        }

        if (Number(savedAmount) > Number(existingGoal.target_amount)) {
            return res.status(400).json({
                success: false,
                message: 'Số tiền đã tiết kiệm không được lớn hơn số tiền mục tiêu!'
            });
        }

        if (existingGoal.status === 'CANCELLED') {
            return res.status(400).json({
                success: false,
                message: 'Không thể cập nhật tiến độ mục tiêu đã hủy!'
            });
        }

        const goal = await savingGoalModel.updateProgress(
            Number(id),
            req.user.userId,
            Number(savedAmount).toFixed(2)
        );

        return res.status(200).json({
            success: true,
            message: 'Cập nhật tiến độ tiết kiệm thành công!',
            data: goal
        });
    } catch (error) {
        console.error('updateGoalProgress error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi cập nhật tiến độ tiết kiệm!'
        });
    }
};

// Xóa mục tiêu
const deleteGoal = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validateGoalId(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID mục tiêu không hợp lệ!'
            });
        }

        const deleted = await savingGoalModel.remove(
            Number(id),
            req.user.userId
        );

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy mục tiêu tiết kiệm!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Xóa mục tiêu tiết kiệm thành công!'
        });
    } catch (error) {
        console.error('deleteGoal error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi xóa mục tiêu tiết kiệm!'
        });
    }
};

module.exports = {
    getAllGoals,
    getGoalById,
    createGoal,
    updateGoal,
    updateGoalProgress,
    deleteGoal
};
