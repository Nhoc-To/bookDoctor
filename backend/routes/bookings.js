const express = require('express');
const router = express.Router();
const pool = require('../db');

// Đặt lịch (cho user)
router.post('/', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'user') {
        return res.status(403).json({ message: 'Chỉ người dùng mới có thể đặt lịch.' });
    }

    const { doctorId, bookingDate, bookingTime } = req.body;
    const userId = req.session.user.id;

    // Kiểm tra từng trường cụ thể
    if (!doctorId) {
        return res.status(400).json({ message: 'Vui lòng chọn bác sĩ.' });
    }
    if (!bookingDate) {
        return res.status(400).json({ message: 'Vui lòng chọn ngày khám.' });
    }
    if (!bookingTime) {
        return res.status(400).json({ message: 'Vui lòng chọn thời gian khám.' });
    }

    try {
        const [doctor] = await pool.query('SELECT * FROM doctors WHERE id = ?', [doctorId]);
        if (doctor.length === 0) {
            return res.status(404).json({ message: 'Bác sĩ không tồn tại.' });
        }

        const [existingBooking] = await pool.query(
            'SELECT * FROM bookings WHERE doctor_id = ? AND booking_date = ? AND booking_time = ?',
            [doctorId, bookingDate, bookingTime]
        );

        if (existingBooking.length > 0) {
            return res.status(400).json({ message: 'Khung giờ này đã được đặt. Vui lòng chọn thời gian khác.' });
        }

        await pool.query(
            'INSERT INTO bookings (user_id, doctor_id, booking_date, booking_time) VALUES (?, ?, ?, ?)',
            [userId, doctorId, bookingDate, bookingTime]
        );

        res.status(201).json({ message: 'Đặt lịch thành công.' });
    } catch (error) {
        console.error('Lỗi đặt lịch:', error);
        res.status(500).json({ message: 'Lỗi server khi đặt lịch.' });
    }
});

// Lấy danh sách lịch đã đặt (cho user)
router.get('/', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'user') {
        return res.status(403).json({ message: 'Chỉ người dùng mới có thể xem lịch đã đặt.' });
    }

    const userId = req.session.user.id;

    try {
        const [bookings] = await pool.query(`
            SELECT b.id, b.doctor_id, b.booking_date, b.booking_time, b.created_at, d.name AS doctor_name 
            FROM bookings b 
            JOIN doctors d ON b.doctor_id = d.id 
            WHERE b.user_id = ? 
            ORDER BY b.created_at DESC
        `, [userId]);
        res.status(200).json(bookings);
    } catch (error) {
        console.error('Lỗi lấy danh sách lịch đã đặt:', error);
        res.status(500).json({ message: 'Lỗi server khi lấy danh sách lịch đã đặt.' });
    }
});

// Hủy lịch (cho user)
router.delete('/:id', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'user') {
        return res.status(403).json({ message: 'Chỉ người dùng mới có thể hủy lịch.' });
    }

    const bookingId = req.params.id;
    const userId = req.session.user.id;

    try {
        const [booking] = await pool.query('SELECT * FROM bookings WHERE id = ? AND user_id = ?', [bookingId, userId]);
        if (booking.length === 0) {
            return res.status(404).json({ message: 'Lịch không tồn tại hoặc bạn không có quyền hủy.' });
        }

        await pool.query('DELETE FROM bookings WHERE id = ?', [bookingId]);
        res.status(200).json({ message: 'Hủy lịch thành công.' });
    } catch (error) {
        console.error('Lỗi hủy lịch:', error);
        res.status(500).json({ message: 'Lỗi server khi hủy lịch.' });
    }
});

module.exports = router;