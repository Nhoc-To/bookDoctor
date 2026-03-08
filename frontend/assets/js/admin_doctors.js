document.addEventListener('DOMContentLoaded', () => {
    const doctorForm = document.getElementById('doctor-form');
    const doctorsList = document.getElementById('doctors-list');

    // Xử lý thêm bác sĩ
    doctorForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(doctorForm);
        const name = formData.get('name');
        const specialty = formData.get('specialty');
        const experience = formData.get('experience');
        const image = formData.get('image');

        const data = new FormData();
        data.append('name', name);
        data.append('specialty', specialty);
        data.append('experience', experience);
        if (image && image.size > 0) {
            data.append('image', image);
        }

        console.log('Dữ liệu gửi lên:', { name, specialty, experience, image });

        try {
            const response = await fetch('http://localhost:3000/api/doctors', {
                method: 'POST',
                body: data,
                credentials: 'include'
            });
            const result = await response.json();
            console.log('Kết quả từ backend:', result);
            if (response.ok) {
                alert(result.message);
                window.location.reload();
            } else {
                alert(result.message);
            }
        } catch (error) {
            console.error('Lỗi thêm bác sĩ:', error);
            alert('Lỗi server khi thêm bác sĩ.');
        }
    });

    // Load danh sách bác sĩ
    async function loadDoctors() {
        try {
            const response = await fetch('http://localhost:3000/api/doctors', { credentials: 'include' });
            const doctors = await response.json();
            if (response.ok) {
                doctorsList.innerHTML = doctors.map(doctor => `
                    <div class="doctor">
                        ${doctor.image_path ? `<img src="../assets/images/${doctor.image_path}" alt="${doctor.name}">` : ''}
                        <p><strong>Tên:</strong> ${doctor.name}</p>
                        <p><strong>Chuyên khoa:</strong> ${doctor.specialty}</p>
                        <p><strong>Kinh nghiệm:</strong> ${doctor.experience} năm</p>
                        <button onclick="deleteDoctor(${doctor.id})">Xóa</button>
                    </div>
                `).join('');
            } else {
                doctorsList.innerHTML = '<p>Không thể tải danh sách bác sĩ.</p>';
            }
        } catch (error) {
            console.error('Lỗi tải danh sách bác sĩ:', error);
            doctorsList.innerHTML = '<p>Lỗi tải danh sách bác sĩ.</p>';
        }
    }

    // Xóa bác sĩ
    window.deleteDoctor = async (doctorId) => {
        if (confirm('Bạn có chắc chắn muốn xóa bác sĩ này?')) {
            try {
                const response = await fetch(`http://localhost:3000/api/doctors/${doctorId}`, {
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
                console.error('Lỗi xóa bác sĩ:', error);
                alert('Lỗi server khi xóa bác sĩ.');
            }
        }
    };

    // Load danh sách bác sĩ
    loadDoctors();
});