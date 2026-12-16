
const backupModel = require('../models/backupModel');

// Kiểm tra ID hợp lệ
const isValidId = (id) => {
    return Number.isInteger(Number(id)) && Number(id) > 0;
};

// Lấy danh sách bản sao lưu
const getAllBackups = async (req, res) => {
    try {
        const userId = req.user.userId;

        const backups = await backupModel.findAllByUser(userId);

        return res.status(200).json({
            success: true,
            message: 'Lấy danh sách bản sao lưu thành công!',
            data: backups
        });
    } catch (error) {
        console.error('Get backups error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy danh sách bản sao lưu!'
        });
    }
};

// Lấy chi tiết bản sao lưu
const getBackupById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID bản sao lưu không hợp lệ!'
            });
        }

        const backup = await backupModel.findById(id, userId);

        if (!backup) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy bản sao lưu!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Lấy chi tiết bản sao lưu thành công!',
            data: backup
        });
    } catch (error) {
        console.error('Get backup error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy chi tiết bản sao lưu!'
        });
    }
};

// Tạo bản ghi sao lưu
const createBackup = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { fileName, filePath, status } = req.body;

        if (
            typeof fileName !== 'string' ||
            fileName.trim().length < 1 ||
            fileName.trim().length > 255
        ) {
            return res.status(400).json({
                success: false,
                message: 'Tên file sao lưu phải có từ 1 đến 255 ký tự!'
            });
        }

        if (
            typeof filePath !== 'string' ||
            filePath.trim().length < 1 ||
            filePath.trim().length > 500
        ) {
            return res.status(400).json({
                success: false,
                message: 'Đường dẫn file sao lưu phải có từ 1 đến 500 ký tự!'
            });
        }

        const validStatuses = ['PENDING', 'COMPLETED', 'FAILED'];

        if (
            status !== undefined &&
            !validStatuses.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Trạng thái bản sao lưu không hợp lệ!'
            });
        }

        const backup = await backupModel.create({
            userId,
            fileName: fileName.trim(),
            filePath: filePath.trim(),
            status: status ?? 'PENDING'
        });

        return res.status(201).json({
            success: true,
            message: 'Tạo bản ghi sao lưu thành công!',
            data: backup
        });
    } catch (error) {
        console.error('Create backup error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi khi tạo bản ghi sao lưu!'
        });
    }
};

// Cập nhật trạng thái bản sao lưu
const updateBackupStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const userId = req.user.userId;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID bản sao lưu không hợp lệ!'
            });
        }

        const validStatuses = ['PENDING', 'COMPLETED', 'FAILED'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Trạng thái bản sao lưu không hợp lệ!'
            });
        }

        const existingBackup = await backupModel.findById(id, userId);

        if (!existingBackup) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy bản sao lưu!'
            });
        }

        const backup = await backupModel.updateStatus(
            id,
            userId,
            status
        );

        return res.status(200).json({
            success: true,
            message: 'Cập nhật trạng thái sao lưu thành công!',
            data: backup
        });
    } catch (error) {
        console.error('Update backup error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi khi cập nhật trạng thái sao lưu!'
        });
    }
};

// Xóa bản ghi sao lưu
const deleteBackup = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID bản sao lưu không hợp lệ!'
            });
        }

        const deleted = await backupModel.remove(id, userId);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy bản sao lưu!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Xóa bản ghi sao lưu thành công!'
        });
    } catch (error) {
        console.error('Delete backup error:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi khi xóa bản ghi sao lưu!'
        });
    }
};

module.exports = {
    getAllBackups,
    getBackupById,
    createBackup,
    updateBackupStatus,
    deleteBackup
};
