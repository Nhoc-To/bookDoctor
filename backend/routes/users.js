const express = require('express');
const router = express.Router();
const pool = require('../db');

// Đăng ký user
router.post('/register', async (req, res) => {
    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
        return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin.' });
    }

    try {
        const [existingUsers] = await pool.query(
            'SELECT * FROM users WHERE username = ? OR email = ?',
            [username, email]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({ message: 'Username hoặc email đã tồn tại.' });
        }

        await pool.query(
            'INSERT INTO users (name, username, email, password, role) VALUES (?, ?, ?, ?, ?)',
            [name, username, email, password, 'user']
        );

        res.status(201).json({ message: 'Đăng ký thành công. Vui lòng đăng nhập.' });
    } catch (error) {
        console.error('Lỗi đăng ký:', error);
        res.status(500).json({ message: 'Lỗi server khi đăng ký.' });
    }
});

// Đăng nhập
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin.' });
    }

    try {
        const [users] = await pool.query(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({ message: 'Username hoặc mật khẩu không đúng.' });
        }

        const user = users[0];
        if (password !== user.password) {
            return res.status(401).json({ message: 'Username hoặc mật khẩu không đúng.' });
        }

        req.session.user = {
            id: user.id,
            email: user.email,
            role: user.role
        };

        console.log('Session sau khi đăng nhập:', req.session); // Debug: Kiểm tra session
        res.status(200).json({ message: 'Đăng nhập thành công.', user: req.session.user });
    } catch (error) {
        console.error('Lỗi đăng nhập:', error);
        res.status(500).json({ message: 'Lỗi server khi đăng nhập.' });
    }
});

// Đăng xuất
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Lỗi đăng xuất:', err);
            return res.status(500).json({ message: 'Lỗi server khi đăng xuất.' });
        }
        res.status(200).json({ message: 'Đăng xuất thành công.' });
    });
});

// Kiểm tra trạng thái đăng nhập
router.get('/check-session', (req, res) => {
    console.log('Session trong check-session:', req.session); // Debug: Kiểm tra session
    if (req.session.user) {
        res.status(200).json({ loggedIn: true, user: req.session.user });
    } else {
        res.status(200).json({ loggedIn: false });
    }
});

// Lấy danh sách user (cho admin)
router.get('/', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.status(403).json({ message: 'Chỉ admin mới có thể xem danh sách user.' });
    }

    try {
        const [users] = await pool.query('SELECT id, name, username, email, role FROM users');
        res.status(200).json(users);
    } catch (error) {
        console.error('Lỗi lấy danh sách user:', error);
        res.status(500).json({ message: 'Lỗi server khi lấy danh sách user.' });
    }
});

// Xóa user (cho admin)
router.delete('/:id', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.status(403).json({ message: 'Chỉ admin mới có thể xóa user.' });
    }

    const userId = req.params.id;

    try {
        const [user] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
        if (user.length === 0) {
            return res.status(404).json({ message: 'User không tồn tại.' });
        }

        if (user[0].role === 'admin') {
            return res.status(403).json({ message: 'Không thể xóa tài khoản admin.' });
        }

        await pool.query('DELETE FROM comments WHERE user_id = ?', [userId]);
        await pool.query('DELETE FROM bookings WHERE user_id = ?', [userId]);
        await pool.query('DELETE FROM contacts WHERE user_id = ?', [userId]);
        await pool.query('DELETE FROM users WHERE id = ?', [userId]);

        res.status(200).json({ message: 'Xóa user thành công.' });
    } catch (error) {
        console.error('Lỗi xóa user:', error);
        res.status(500).json({ message: 'Lỗi server khi xóa user.' });
    }
});

module.exports = router;