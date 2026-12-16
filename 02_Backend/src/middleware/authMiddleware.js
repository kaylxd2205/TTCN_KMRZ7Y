const jwt = require('jsonwebtoken');

// Middleware xác thực JWT
const verifyToken = (req, res, next) => {
    try {
        // Lấy Token từ Header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Bạn chưa đăng nhập!'
            });
        }

        const token = authHeader.split(' ')[1];

        // Kiểm tra Token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Lưu thông tin người dùng vào request
        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Token không hợp lệ hoặc đã hết hạn!'
        });
    }
};

module.exports = {
    verifyToken
};