
const categoryModel = require('../models/categoryModel');

// Lấy danh sách danh mục
const getCategories = async (req, res) => {
    try {
        const categories = await categoryModel.findAllByUserId(
            req.user.userId
        );

        return res.status(200).json({
            success: true,
            message: 'Lấy danh sách danh mục thành công!',
            data: categories
        });

    } catch (error) {
        console.error('Lỗi lấy danh sách danh mục:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi lấy danh sách danh mục!'
        });
    }
};

// Lấy chi tiết danh mục
const getCategoryById = async (req, res) => {
    try {
        const categoryId = Number(req.params.id);

        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID danh mục không hợp lệ!'
            });
        }

        const category = await categoryModel.findByIdAndUserId(
            categoryId,
            req.user.userId
        );

        if (!category || !category.is_active) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy danh mục!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Lấy thông tin danh mục thành công!',
            data: category
        });

    } catch (error) {
        console.error('Lỗi lấy chi tiết danh mục:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi lấy chi tiết danh mục!'
        });
    }
};

// Thêm danh mục
const createCategory = async (req, res) => {
    try {
        const { name, type } = req.body;

        if (!name || !name.trim() || !type) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập tên và loại danh mục!'
            });
        }

        const normalizedType = String(type).trim().toUpperCase();

        if (!['INCOME', 'EXPENSE'].includes(normalizedType)) {
            return res.status(400).json({
                success: false,
                message: 'Loại danh mục phải là INCOME hoặc EXPENSE!'
            });
        }

        const categoryId = await categoryModel.createCategory({
            userId: req.user.userId,
            name: name.trim(),
            type: normalizedType
        });

        return res.status(201).json({
            success: true,
            message: 'Thêm danh mục thành công!',
            data: {
                category_id: categoryId,
                name: name.trim(),
                type: normalizedType
            }
        });

    } catch (error) {
        console.error('Lỗi thêm danh mục:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi thêm danh mục!'
        });
    }
};

// Cập nhật danh mục
const updateCategory = async (req, res) => {
    try {
        const categoryId = Number(req.params.id);
        const { name } = req.body;

        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID danh mục không hợp lệ!'
            });
        }

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Tên danh mục không được để trống!'
            });
        }

        const affectedRows = await categoryModel.updateCategory(
            categoryId,
            req.user.userId,
            name.trim()
        );

        if (affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy danh mục để cập nhật!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Cập nhật danh mục thành công!'
        });

    } catch (error) {
        console.error('Lỗi cập nhật danh mục:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi cập nhật danh mục!'
        });
    }
};

// Ngừng sử dụng danh mục
const deleteCategory = async (req, res) => {
    try {
        const categoryId = Number(req.params.id);

        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID danh mục không hợp lệ!'
            });
        }

        const affectedRows = await categoryModel.deactivateCategory(
            categoryId,
            req.user.userId
        );

        if (affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy danh mục để ngừng sử dụng!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Ngừng sử dụng danh mục thành công!'
        });

    } catch (error) {
        console.error('Lỗi ngừng sử dụng danh mục:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi ngừng sử dụng danh mục!'
        });
    }
};

module.exports = {
    getCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
};
