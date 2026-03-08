document.addEventListener('DOMContentLoaded', () => {
    const loginNotice = document.getElementById('login-notice');
    const bookingForm = document.getElementById('submit-booking-form');
    const doctorSelect = document.getElementById('doctor-id');
    const bookingsList = document.getElementById('bookings-list');

    // Load danh sách bác sĩ vào select
    fetch('http://localhost:3000/api/doctors', { credentials: 'include' })
        .then(response => response.json())
        .then(doctors => {
            doctors.forEach(doctor => {
                const option = document.createElement('option');
                option.value = doctor.id;
                option.textContent = `${doctor.name} - ${doctor.specialty}`;
                doctorSelect.appendChild(option);
            });
        })
        .catch(error => console.error('Lỗi tải danh sách bác sĩ:', error));

    // Xử lý đặt lịch
    if (bookingForm) {
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const doctorId = document.getElementById('doctor-id').value;
            const bookingDate = document.getElementById('booking-date').value;
            const bookingTime = document.getElementById('booking-time').value;

            // Kiểm tra dữ liệu trước khi gửi
            if (!doctorId || doctorId === "") {
                alert('Vui lòng chọn bác sĩ.');
                return;
            }
            if (!bookingDate) {
                alert('Vui lòng chọn ngày khám.');
                return;
            }
            if (!bookingTime || bookingTime === "") {
                alert('Vui lòng chọn thời gian khám.');
                return;
            }

            try {
                const response = await fetch('http://localhost:3000/api/bookings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ doctorId, bookingDate, bookingTime }),
                    credentials: 'include'
                });
                const data = await response.json();
                if (response.ok) {
                    alert(data.message);
                    window.location.reload();
                } else {
                    alert(data.message);
                }
            } catch (error) {
                console.error('Lỗi đặt lịch:', error);
                alert('Lỗi server khi đặt lịch.');
            }
        });
    }

    // Load danh sách lịch đã đặt
    async function loadBookings() {
        try {
            const response = await fetch('http://localhost:3000/api/bookings', { credentials: 'include' });
            const bookings = await response.json();
            if (response.ok) {
                bookingsList.innerHTML = bookings.map(booking => {
                    const date = new Date(booking.booking_date);
                    const formattedDate = `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
                    return `
                        <div class="booking">
                            <p><strong>Bác sĩ:</strong> ${booking.doctor_name}</p>
                            <p><strong>Ngày khám:</strong> ${formattedDate}</p>
                            <p><strong>Thời gian:</strong> ${booking.booking_time}</p>
                            <p><strong>Thời gian đặt:</strong> ${new Date(booking.created_at).toLocaleString()}</p>
                            <button onclick="cancelBooking(${booking.id})">Hủy Lịch</button>
                        </div>
                    `;
                }).join('');
            } else {
                bookingsList.innerHTML = '<p>Không thể tải danh sách lịch đã đặt.</p>';
            }
        } catch (error) {
            console.error('Lỗi tải danh sách lịch đã đặt:', error);
            bookingsList.innerHTML = '<p>Lỗi tải danh sách lịch đã đặt.</p>';
        }
    }

    // Gọi hàm loadBookings nếu người dùng đã đăng nhập (được xử lý trong utils.js)
    loadBookings();

    // Hủy lịch
    window.cancelBooking = async (bookingId) => {
        if (confirm('Bạn có chắc chắn muốn hủy lịch này?')) {
            try {
                const response = await fetch(`http://localhost:3000/api/bookings/${bookingId}`, {
                    method: 'DELETE',
                    credentials: 'include'
                });
                const data = await response.json();
                if (response.ok) {
                    alert(data.message);
                    window.location.reload();
                } else {
                    alert(data.message);
                }
            } catch (error) {
                console.error('Lỗi hủy lịch:', error);
                alert('Lỗi server khi hủy lịch.');
            }
        }
    };
});