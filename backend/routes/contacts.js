const express = require('express');
const router = express.Router();
const pool = require('../db');

// Gửi liên hệ (cho user)
router.post('/', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'user') {
        return res.status(403).json({ message: 'Chỉ người dùng mới có thể gửi liên hệ.' });
    }

    const { name, email, message } = req.body;
    const userId = req.session.user.id;

    if (!name || !email || !message) {
        return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin.' });
    }

    try {
        await pool.query(
            'INSERT INTO contacts (user_id, name, email, message) VALUES (?, ?, ?, ?)',
            [userId, name, email, message]
        );
        res.status(201).json({ message: 'Gửi liên hệ thành công.' });
    } catch (error) {
        console.error('Lỗi gửi liên hệ:', error);
        res.status(500).json({ message: 'Lỗi server khi gửi liên hệ.' });
    }
});

// Lấy danh sách liên hệ (cho admin)
router.get('/', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.status(403).json({ message: 'Chỉ admin mới có thể xem danh sách liên hệ.' });
    }

    try {
        const [contacts] = await pool.query(`
            SELECT c.id, c.name, c.email, c.message, c.created_at, u.username 
            FROM contacts c 
            JOIN users u ON c.user_id = u.id 
            ORDER BY c.created_at DESC
        `);
        res.status(200).json(contacts);
    } catch (error) {
        console.error('Lỗi lấy danh sách liên hệ:', error);
        res.status(500).json({ message: 'Lỗi server khi lấy danh sách liên hệ.' });
    }
});

module.exports = router;