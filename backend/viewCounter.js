const pool = require('./db');
const viewCounterMiddleware = async (req, res, next) => {
    if (!req.session.viewCounted) {
        try {
            const [rows] = await pool.query('SELECT view_count FROM site_views WHERE main = "view" LIMIT 1');
            if (rows.length === 0) {
                await pool.query('INSERT INTO site_views (main , view_count) VALUES ("view" , 1)');
                console.log('Khởi tạo bộ đếm lượt xem');

            } else {
                const currView = rows[0].view_count;
                const newView = currView + 1;
                await pool.query(' UPDATE site_views SET view_count = ? WHERE main = "view"' , [newView]);
                console.log('Đã thay đổi giá trị bộ đếm');
            }
            req.session.viewCounted = true;
        } catch (err) {
            console.error('Lỗi khi đếm view:', err);
        }
    } else {
        console.log('Session đã tồn tại, không tăng view.');
    }

    next();
};

module.exports = viewCounterMiddleware;