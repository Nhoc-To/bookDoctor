const express = require('express');
const router = express.Router();
const pool = require('../db');
const path = require('path');
const fs = require('fs').promises;

// Lấy danh sách bác sĩ
router.get('/', async (req, res) => {
    try {
        const [doctors] = await pool.query('SELECT * FROM doctors ORDER BY id DESC');
        res.status(200).json(doctors);
    } catch (error) {
        console.error('Lỗi lấy danh sách bác sĩ:', error);
        res.status(500).json({ message: 'Lỗi server khi lấy danh sách bác sĩ.' });
    }
});

// Thêm bác sĩ (cho admin)
router.post('/', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.status(403).json({ message: 'Chỉ admin mới có thể thêm bác sĩ.' });
    }

    console.log('Dữ liệu nhận được:', req.body, req.files);

    const { name, specialty, experience } = req.body;
    let imagePath = null;

    if (!name || !specialty || !experience) {
        return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin.' });
    }

    try {
        const imageFile = req.files && req.files.image;
        if (imageFile) {
            const uploadDir = path.join(__dirname, '../frontend/assets/images/doctors');
            await fs.mkdir(uploadDir, { recursive: true });

            // Giữ nguyên tên file ban đầu
            const fileName = imageFile.name;
            const filePath = path.join(uploadDir, fileName);

            // Ghi đè nếu file đã tồn tại
            await imageFile.mv(filePath);
            imagePath = `doctors/${fileName}`;
        }

        await pool.query(
            'INSERT INTO doctors (name, specialty, experience, image_path) VALUES (?, ?, ?, ?)',
            [name, specialty, experience, imagePath]
        );

        res.status(201).json({ message: 'Thêm bác sĩ thành công.' });
    } catch (error) {
        console.error('Lỗi thêm bác sĩ:', error);
        res.status(500).json({ message: 'Lỗi server khi thêm bác sĩ.' });
    }
});

// Xóa bác sĩ (cho admin)
router.delete('/:id', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.status(403).json({ message: 'Chỉ admin mới có thể xóa bác sĩ.' });
    }

    const doctorId = req.params.id;

    try {
        const [doctor] = await pool.query('SELECT * FROM doctors WHERE id = ?', [doctorId]);
        if (doctor.length === 0) {
            return res.status(404).json({ message: 'Bác sĩ không tồn tại.' });
        }

        if (doctor[0].image_path) {
            const imagePath = path.join(__dirname, '../frontend/assets/images', doctor[0].image_path);
            try {
                await fs.unlink(imagePath);
            } catch (err) {
                console.error('Lỗi xóa hình ảnh:', err);
            }
        }

        await pool.query('DELETE FROM bookings WHERE doctor_id = ?', [doctorId]);
        await pool.query('DELETE FROM doctors WHERE id = ?', [doctorId]);

        res.status(200).json({ message: 'Xóa bác sĩ thành công.' });
    } catch (error) {
        console.error('Lỗi xóa bác sĩ:', error);
        res.status(500).json({ message: 'Lỗi server khi xóa bác sĩ.' });
    }
});

module.exports = router;