document.addEventListener('DOMContentLoaded', () => {
    const loginNotice = document.getElementById('login-notice');
    const commentForm = document.getElementById('submit-comment-form');
    const commentsList = document.getElementById('comments-list');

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

    // Xử lý gửi bình luận
    if (commentForm) {
        commentForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const content = document.getElementById('content').value;
            const rating = document.getElementById('rating').value;

            try {
                const response = await fetch('http://localhost:3000/api/comments', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ content, rating }),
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
                console.error('Lỗi gửi bình luận:', error);
                alert('Lỗi server khi gửi bình luận.');
            }
        });
    }
});