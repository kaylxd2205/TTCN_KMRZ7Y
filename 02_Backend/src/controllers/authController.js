
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userModel = require('../models/userModel');

// Đăng ký tài khoản
const register = async (req, res) => {
    try {
        // Kiểm tra request body
        if (
            !req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Dữ liệu đăng ký không hợp lệ!'
            });
        }

        const {
            username,
            email,
            password,
            displayName
        } = req.body;

        // Kiểm tra kiểu dữ liệu
        if (
            typeof username !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            typeof displayName !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Dữ liệu đăng ký không hợp lệ!'
            });
        }

        // Chuẩn hóa dữ liệu
        const normalizedUsername = username.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedDisplayName = displayName.trim();

        // Kiểm tra dữ liệu bắt buộc
        if (
            !normalizedUsername ||
            !normalizedEmail ||
            !password ||
            !normalizedDisplayName
        ) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập đầy đủ thông tin!'
            });
        }

        // Kiểm tra độ dài username
        if (normalizedUsername.length > 50) {
            return res.status(400).json({
                success: false,
                message: 'Username không được vượt quá 50 ký tự!'
            });
        }

        // Kiểm tra email
        if (
            normalizedEmail.length > 150 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Email không hợp lệ hoặc vượt quá 150 ký tự!'
            });
        }

        // Kiểm tra độ dài mật khẩu
        if (
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu phải có ít nhất 8 ký tự và không vượt quá 72 byte!'
            });
        }

        // Kiểm tra tên hiển thị
        if (normalizedDisplayName.length > 100) {
            return res.status(400).json({
                success: false,
                message: 'Tên hiển thị không được vượt quá 100 ký tự!'
            });
        }

        // Kiểm tra tài khoản đã tồn tại
        const existingUser = await userModel.findByUsernameOrEmail(
            normalizedUsername,
            normalizedEmail
        );

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Username hoặc email đã được sử dụng!'
            });
        }

        // Mã hóa mật khẩu
        const passwordHash = await bcrypt.hash(password, 10);

        // Tạo tài khoản
        const newUser = await userModel.createUser({
            username: normalizedUsername,
            email: normalizedEmail,
            passwordHash,
            displayName: normalizedDisplayName,
            defaultCurrency: 'VND'
        });

        const userId = newUser.insertId;

        return res.status(201).json({
            success: true,
            message: 'Đăng ký tài khoản thành công!',
            data: {
                user_id: userId,
                username: normalizedUsername,
                email: normalizedEmail,
                display_name: normalizedDisplayName,
                default_currency: 'VND'
            }
        });

    } catch (error) {
        console.error('Lỗi đăng ký:', error);

        // Xử lý trường hợp trùng username hoặc email
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Username hoặc email đã được sử dụng!'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi đăng ký tài khoản!'
        });
    }
};


// Đăng nhập tài khoản
const login = async (req, res) => {
    try {
        // Kiểm tra request body
        if (
            !req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Dữ liệu đăng nhập không hợp lệ!'
            });
        }

        const { usernameOrEmail, password } = req.body;

        // Kiểm tra kiểu dữ liệu
        if (
            typeof usernameOrEmail !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Dữ liệu đăng nhập không hợp lệ!'
            });
        }

        const normalizedIdentifier = usernameOrEmail.trim();

        // Kiểm tra dữ liệu bắt buộc
        if (!normalizedIdentifier || !password) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập tên đăng nhập/email và mật khẩu!'
            });
        }

        // Kiểm tra giới hạn mật khẩu đầu vào
        if (Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu không hợp lệ!'
            });
        }

        // Tìm tài khoản
        const user = await userModel.findByUsernameOrEmail(
            normalizedIdentifier,
            normalizedIdentifier
        );

        // Kiểm tra tài khoản tồn tại và đang hoạt động
        if (!user || !user.is_active) {
            return res.status(401).json({
                success: false,
                message: 'Thông tin đăng nhập không chính xác hoặc tài khoản đã bị vô hiệu hóa!'
            });
        }

        // Kiểm tra mật khẩu
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Thông tin đăng nhập không chính xác!'
            });
        }

        // Kiểm tra JWT_SECRET
        if (!process.env.JWT_SECRET) {
            console.error('Thiếu JWT_SECRET trong file .env');

            return res.status(500).json({
                success: false,
                message: 'Máy chủ chưa được cấu hình xác thực!'
            });
        }

        // Tạo JWT
        const token = jwt.sign(
            { userId: user.user_id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.status(200).json({
            success: true,
            message: 'Đăng nhập thành công!',
            data: {
                token,
                user: {
                    user_id: user.user_id,
                    username: user.username,
                    email: user.email,
                    display_name: user.display_name,
                    default_currency: user.default_currency
                }
            }
        });

    } catch (error) {
        console.error('Lỗi đăng nhập:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi đăng nhập!'
        });
    }
};


// Lấy thông tin tài khoản đang đăng nhập
const getProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy tài khoản!'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Lấy thông tin tài khoản thành công!',
            data: user
        });

    } catch (error) {
        console.error('Lỗi lấy thông tin tài khoản:', error);

        return res.status(500).json({
            success: false,
            message: 'Lỗi máy chủ khi lấy thông tin tài khoản!'
        });
    }
};


// Xuất các hàm
module.exports = {
    register,
    login,
    getProfile
};
