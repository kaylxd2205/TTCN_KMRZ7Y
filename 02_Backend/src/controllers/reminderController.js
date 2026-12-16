
const reminderModel = require('../models/reminderModel');

// Kiểm tra ID hợp lệ
const isValidId = (id) => {
    return Number.isInteger(Number(id)) && Number(id) > 0;
};

// Kiểm tra ngày giờ hợp lệ

const isValidDateTime = (value) => {
    if (value instanceof Date) {
        return !Number.isNaN(value.getTime());
    }

    if (typeof value !== 'string') return false;

    const match = value.match(
        /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})?$/
    );

    if (!match) return false;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const second = Number(match[6] || 0);

    const daysInMonth = new Date(
        Date.UTC(year, month, 0)
    ).getUTCDate();

    if (
        month < 1 ||
        month > 12 ||
        day < 1 ||
        day > daysInMonth ||
        hour > 23 ||
        minute > 59 ||
        second > 59
    ) {
        return false;
    }

    return !Number.isNaN(new Date(value).getTime());
};

// Lấy danh sách nhắc nhở
const getAllReminders = async (req, res) => {
    try {
        const userId = req.user.userId;

        const reminders = await reminderModel.findAllByUser(userId);

        return res.status(200).json({
            success: true,
            message: 'Lấy danh sách nhắc nhở thành công!',
            data: reminders
        });
    } catch (error) {
        console.error('Get reminders error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy danh sách nhắc nhở!'
        });
    }
};

// Lấy chi tiết nhắc nhở
const getReminderById = async (req, res) => {
    try {
        const userId = req.user.userId;
        const reminderId = Number(req.params.id);

        if (!isValidId(reminderId)) {
            return res.status(400).json({
                success: false,
                message: 'ID nhắc nhở không hợp lệ!'
            });
        }

        const reminder = await reminderModel.findById(reminderId, userId);

        if (!reminder) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy nhắc nhở!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Lấy chi tiết nhắc nhở thành công!',
            data: reminder
        });
    } catch (error) {
        console.error('Get reminder error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy chi tiết nhắc nhở!'
        });
    }
};

// Tạo nhắc nhở
const createReminder = async (req, res) => {
    try {
        const userId = req.user.userId;

        const {
            title,
            description,
            dueAt,
            repeatRule,
            isEnabled
        } = req.body;

        if (
            typeof title !== 'string' ||
            title.trim().length < 1 ||
            title.trim().length > 150
        ) {
            return res.status(400).json({
                success: false,
                message: 'Tiêu đề phải có từ 1 đến 150 ký tự!'
            });
        }

        if (!isValidDateTime(dueAt)) {
            return res.status(400).json({
                success: false,
                message: 'Ngày giờ nhắc nhở không hợp lệ!'
            });
        }

        if (
            description !== undefined &&
            description !== null &&
            typeof description !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Mô tả phải là chuỗi ký tự!'
            });
        }

        if (
            repeatRule !== undefined &&
            repeatRule !== null &&
            (
                typeof repeatRule !== 'string' ||
                repeatRule.trim().length < 1 ||
                repeatRule.trim().length > 50
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'Quy tắc lặp phải có từ 1 đến 50 ký tự!'
            });
        }

        if (
            isEnabled !== undefined &&
            ![0, 1, true, false].includes(isEnabled)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Trạng thái nhắc nhở không hợp lệ!'
            });
        }

        const reminder = await reminderModel.create({
            userId,
            title: title.trim(),
            description: description?.trim() || null,
            dueAt,
            repeatRule: repeatRule?.trim() || null,
            isEnabled: isEnabled === undefined
                ? 1
                : Number(isEnabled)
        });

        return res.status(201).json({
            success: true,
            message: 'Tạo nhắc nhở thành công!',
            data: reminder
        });
    } catch (error) {
        console.error('Create reminder error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi khi tạo nhắc nhở!'
        });
    }
};

// Cập nhật nhắc nhở
const updateReminder = async (req, res) => {
    try {
        const userId = req.user.userId;
        const reminderId = Number(req.params.id);

        if (!isValidId(reminderId)) {
            return res.status(400).json({
                success: false,
                message: 'ID nhắc nhở không hợp lệ!'
            });
        }

        const existingReminder = await reminderModel.findById(
            reminderId,
            userId
        );

        if (!existingReminder) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy nhắc nhở!'
            });
        }

        const {
            title,
            description,
            dueAt,
            repeatRule,
            isEnabled
        } = req.body;

        const newTitle = title === undefined
            ? existingReminder.title
            : title;

        const newDescription = description === undefined
            ? existingReminder.description
            : description;

        const newDueAt = dueAt === undefined
            ? existingReminder.due_at
            : dueAt;

        const newRepeatRule = repeatRule === undefined
            ? existingReminder.repeat_rule
            : repeatRule;

        const newIsEnabled = isEnabled === undefined
            ? existingReminder.is_enabled
            : isEnabled;

        if (
            typeof newTitle !== 'string' ||
            newTitle.trim().length < 1 ||
            newTitle.trim().length > 150
        ) {
            return res.status(400).json({
                success: false,
                message: 'Tiêu đề phải có từ 1 đến 150 ký tự!'
            });
        }

        if (!isValidDateTime(newDueAt)) {
            return res.status(400).json({
                success: false,
                message: 'Ngày giờ nhắc nhở không hợp lệ!'
            });
        }

        if (
            newDescription !== null &&
            typeof newDescription !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Mô tả phải là chuỗi ký tự!'
            });
        }

        if (
            newRepeatRule !== null &&
            (
                typeof newRepeatRule !== 'string' ||
                newRepeatRule.trim().length < 1 ||
                newRepeatRule.trim().length > 50
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'Quy tắc lặp phải có từ 1 đến 50 ký tự!'
            });
        }

        if (![0, 1, true, false].includes(newIsEnabled)) {
            return res.status(400).json({
                success: false,
                message: 'Trạng thái nhắc nhở không hợp lệ!'
            });
        }

        const reminder = await reminderModel.update(
            reminderId,
            userId,
            {
                title: newTitle.trim(),
                description: newDescription?.trim() || null,
                dueAt: newDueAt,
                repeatRule: newRepeatRule?.trim() || null,
                isEnabled: Number(newIsEnabled)
            }
        );

        return res.status(200).json({
            success: true,
            message: 'Cập nhật nhắc nhở thành công!',
            data: reminder
        });
    } catch (error) {
        console.error('Update reminder error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi khi cập nhật nhắc nhở!'
        });
    }
};

// Xóa nhắc nhở
const deleteReminder = async (req, res) => {
    try {
        const userId = req.user.userId;
        const reminderId = Number(req.params.id);

        if (!isValidId(reminderId)) {
            return res.status(400).json({
                success: false,
                message: 'ID nhắc nhở không hợp lệ!'
            });
        }

        const deleted = await reminderModel.remove(reminderId, userId);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy nhắc nhở!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Xóa nhắc nhở thành công!'
        });
    } catch (error) {
        console.error('Delete reminder error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi khi xóa nhắc nhở!'
        });
    }
};

module.exports = {
    getAllReminders,
    getReminderById,
    createReminder,
    updateReminder,
    deleteReminder
};
