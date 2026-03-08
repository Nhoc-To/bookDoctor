document.addEventListener('DOMContentLoaded', () => {
    const popup = document.getElementById('welcome-popup');
    const closePopupBtn = document.getElementById('close-popup');

    // Hiển thị popup sau 1 phút nếu người dùng đã đăng nhập với vai trò user
    function showPopup() {
        setTimeout(() => {
            popup.style.display = 'flex';
        }, 60 * 1000);
    }

    // Đóng popup
    closePopupBtn.addEventListener('click', () => {
        popup.style.display = 'none';
    });

    // Đóng popup khi nhấp ra ngoài nội dung popup
    popup.addEventListener('click', (e) => {
        if (e.target === popup) {
            popup.style.display = 'none';
        }
    });
});