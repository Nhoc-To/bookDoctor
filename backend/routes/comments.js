const express = require('express');
const router = express.Router();
const pool = require('../db');

const bannedWords = ['dm', 'nhu l', 'chó', 'ngu', 'sv', 'rác', 'đit', 'l', 'vcl', 'cc', 'vl', 'đm mày'];

function containsBannedWords(content) {
    const lowerContent = content.toLowerCase();
    return bannedWords.some(word => lowerContent.includes(word));
}

// Gửi bình luận (cho user)
router.post('/', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'user') {
        return res.status(403).json({ message: 'Chỉ người dùng mới có thể gửi bình luận.' });
    }

    const { content, rating } = req.body;
    const userId = req.session.user.id;

    if (!content || !rating || rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Vui lòng điền đầy đủ nội dung và xếp hạng (1-5 sao).' });
    }

    if (containsBannedWords(content)) {
        return res.status(400).json({ message: 'Bình luận chứa từ ngữ không phù hợp.' });
    }

    try {
        await pool.query(
            'INSERT INTO comments (user_id, content, rating) VALUES (?, ?, ?)',
            [userId, content, rating]
        );
        res.status(201).json({ message: 'Gửi bình luận thành công.' });
    } catch (error) {
        console.error('Lỗi gửi bình luận:', error);
        res.status(500).json({ message: 'Lỗi server khi gửi bình luận.' });
    }
});

// Lấy danh sách bình luận
router.get('/', async (req, res) => {
    try {
        const [comments] = await pool.query(`
            SELECT c.id, c.user_id, c.content, c.rating, c.created_at, u.name, u.email 
            FROM comments c 
            JOIN users u ON c.user_id = u.id 
            ORDER BY c.created_at DESC
        `);
        res.status(200).json(comments);
    } catch (error) {
        console.error('Lỗi lấy danh sách bình luận:', error);
        res.status(500).json({ message: 'Lỗi server khi lấy danh sách bình luận.' });
    }
});

// Xóa bình luận (cho admin)
router.delete('/:id', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.status(403).json({ message: 'Chỉ admin mới có thể xóa bình luận.' });
    }

    const commentId = req.params.id;

    try {
        const [comment] = await pool.query('SELECT * FROM comments WHERE id = ?', [commentId]);
        if (comment.length === 0) {
            return res.status(404).json({ message: 'Bình luận không tồn tại.' });
        }

        await pool.query('DELETE FROM comments WHERE id = ?', [commentId]);
        res.status(200).json({ message: 'Xóa bình luận thành công.' });
    } catch (error) {
        console.error('Lỗi xóa bình luận:', error);
        res.status(500).json({ message: 'Lỗi server khi xóa bình luận.' });
    }
});

module.exports = router;