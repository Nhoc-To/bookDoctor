document.addEventListener('DOMContentLoaded', () => {
    const usersList = document.getElementById('users-list');

    // Load danh sách user
    async function loadUsers() {
        try {
            const response = await fetch('http://localhost:3000/api/users', { credentials: 'include' });
            const users = await response.json();
            if (response.ok) {
                usersList.innerHTML = users.map(user => `
                    <div class="user">
                        <p><strong>Tên:</strong> ${user.name}</p>
                        <p><strong>Username:</strong> ${user.username}</p>
                        <p><strong>Email:</strong> ${user.email}</p>
                        <p><strong>Vai trò:</strong> ${user.role}</p>
                        ${user.role !== 'admin' ? `<button onclick="deleteUser(${user.id})">Xóa</button>` : ''}
                    </div>
                `).join('');
            } else {
                usersList.innerHTML = '<p>Không thể tải danh sách user.</p>';
            }
        } catch (error) {
            console.error('Lỗi tải danh sách user:', error);
            usersList.innerHTML = '<p>Lỗi tải danh sách user.</p>';
        }
    }

    // Xóa user
    window.deleteUser = async (userId) => {
        if (confirm('Bạn có chắc chắn muốn xóa user này?')) {
            try {
                const response = await fetch(`http://localhost:3000/api/users/${userId}`, {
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
                console.error('Lỗi xóa user:', error);
                alert('Lỗi server khi xóa user.');
            }
        }
    };

    // Load danh sách user
    loadUsers();
});