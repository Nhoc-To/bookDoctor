document.addEventListener('DOMContentLoaded', () => {
    const contactsList = document.getElementById('contacts-list');

    // Load danh sách liên hệ
    async function loadContacts() {
        try {
            const response = await fetch('http://localhost:3000/api/contacts', { credentials: 'include' });
            const contacts = await response.json();
            if (response.ok) {
                contactsList.innerHTML = contacts.map(contact => `
                    <div class="contact">
                        <p><strong>Họ Tên:</strong> ${contact.name}</p>
                        <p><strong>Email:</strong> ${contact.email}</p>
                        <p><strong>Tin Nhắn:</strong> ${contact.message}</p>
                        <p><strong>Thời gian:</strong> ${new Date(contact.created_at).toLocaleString()}</p>
                    </div>
                `).join('');
            } else {
                contactsList.innerHTML = '<p>Không thể tải danh sách liên hệ.</p>';
            }
        } catch (error) {
            console.error('Lỗi tải danh sách liên hệ:', error);
            contactsList.innerHTML = '<p>Lỗi tải danh sách liên hệ.</p>';
        }
    }

    // Load danh sách liên hệ
    loadContacts();
});