const express = require('express');
const router = express.Router();
const pool = require('../db');

// Lấy số lượng view
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT view_count FROM site_views LIMIT 1');
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Không tìm thấy số lượng view.' });
        }
        res.status(200).json({ view_count: rows[0].view_count });
    } catch (error) {
        console.error('Lỗi lấy số lượng view:', error);
        res.status(500).json({ message: 'Lỗi server khi lấy số lượng view.' });
    }
});

module.exports = router;