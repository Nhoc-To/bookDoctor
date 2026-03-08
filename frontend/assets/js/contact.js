document.addEventListener('DOMContentLoaded', () => {
    const loginNotice = document.getElementById('login-notice');
    const contactForm = document.getElementById('contact-form');

    // Xử lý gửi liên hệ
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;

            try {
                const response = await fetch('http://localhost:3000/api/contacts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, message }),
                    credentials: 'include'
                });
                const data = await response.json();
                if (response.ok) {
                    alert(data.message);
                    contactForm.reset();
                } else {
                    alert(data.message);
                }
            } catch (error) {
                console.error('Lỗi gửi liên hệ:', error);
                alert('Lỗi server khi gửi liên hệ.');
            }
        });
    }
});