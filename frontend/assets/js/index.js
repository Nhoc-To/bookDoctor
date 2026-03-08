document.addEventListener('DOMContentLoaded', () => {
    const doctorsList = document.getElementById('doctors-list');
    const commentsList = document.getElementById('comments-list');
    const popup = document.getElementById('welcome-popup');
    const closePopupBtn = document.getElementById('close-popup');

    // Kiểm tra xem các phần tử popup có tồn tại không
    if (!popup || !closePopupBtn) {
        console.error('Không tìm thấy phần tử popup hoặc closePopupBtn');
        return;
    }

    // Hàm kiểm tra cookie
    function getCookie(name) {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(';').shift();
        return null;
    }

    // Hàm thiết lập cookie
    function setCookie(name, value, days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        const expires = `expires=${date.toUTCString()}`;
        document.cookie = `${name}=${value};${expires};path=/`;
    }

    // Load danh sách bác sĩ
    fetch('http://localhost:3000/api/doctors', { credentials: 'include' })
        .then(response => response.json())
        .then(doctors => {
            doctorsList.innerHTML = doctors.map(doctor => `
                <div class="doctor">
                    ${doctor.image_path ? `<img src="../assets/images/${doctor.image_path}" alt="${doctor.name}">` : ''}
                    <p><strong>Tên:</strong> ${doctor.name}</p>
                    <p><strong>Chuyên khoa:</strong> ${doctor.specialty}</p>
                    <p><strong>Kinh nghiệm:</strong> ${doctor.experience} năm</p>
                </div>
            `).join('');
        })
        .catch(error => {
            console.error('Lỗi tải danh sách bác sĩ:', error);
            doctorsList.innerHTML = '<p>Không thể tải danh sách bác sĩ.</p>';
        });

    // Load danh sách bình luận
    fetch('http://localhost:3000/api/comments', { credentials: 'include' })
        .then(response => response.json())
        .then(comments => {
            commentsList.innerHTML = comments.map(comment => `
                <div class="comment">
                    <p class="name">${comment.name}</p>
                    <p class="email">${comment.email}</p>
                    <p>${comment.content}</p>
                    <p class="rating">${'★'.repeat(comment.rating)}${'☆'.repeat(5 - comment.rating)}</p>
                    <p><strong>Thời gian:</strong> ${new Date(comment.created_at).toLocaleString()}</p>
                </div>
            `).join('');
        })
        .catch(error => {
            console.error('Lỗi tải danh sách bình luận:', error);
            commentsList.innerHTML = '<p>Không thể tải danh sách bình luận.</p>';
        });

    // Kiểm tra trạng thái đăng nhập để hiển thị popup
    fetch('http://localhost:3000/api/users/check-session', { credentials: 'include' })
        .then(response => response.json())
        .then(data => {
            if (data.loggedIn && data.user.role === 'user') {
                const popupShown = getCookie('popupShown');
                if (!popupShown) {
                    setTimeout(() => {
                        console.log('Hiển thị popup sau 60 giây');
                        popup.style.display = 'flex';
                    }, 60 * 1000);
                }
            }
        })
        .catch(error => {
            console.error('Lỗi kiểm tra trạng thái đăng nhập:', error);
        });

    // Hàm đóng popup
    const closePopupHandler = () => {
        console.log('Đóng popup');
        popup.style.display = 'none';
        setCookie('popupShown', 'true', 1);
    };

    // Gắn sự kiện đóng popup bằng nút
    closePopupBtn.addEventListener('click', closePopupHandler);

    // Gắn sự kiện đóng popup khi nhấp ra ngoài nội dung
    popup.addEventListener('click', (e) => {
        if (e.target === popup) {
            closePopupHandler();
        }
    });
});