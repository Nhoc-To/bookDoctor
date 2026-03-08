document.addEventListener('DOMContentLoaded', () => {
    const commentsList = document.getElementById('comments-list');

    // Load danh sách bình luận
    async function loadComments() {
        try {
            const response = await fetch('http://localhost:3000/api/comments', { credentials: 'include' });
            const comments = await response.json();
            if (response.ok) {
                commentsList.innerHTML = comments.map(comment => `
                    <div class="comment">
                        <p class="name">${comment.name}</p>
                        <p class="email">${comment.email}</p>
                        <p>${comment.content}</p>
                        <p class="rating">${'★'.repeat(comment.rating)}${'☆'.repeat(5 - comment.rating)}</p>
                        <p><strong>Thời gian:</strong> ${new Date(comment.created_at).toLocaleString()}</p>
                        <button onclick="deleteComment(${comment.id})">Xóa</button>
                    </div>
                `).join('');
            } else {
                commentsList.innerHTML = '<p>Không thể tải danh sách bình luận.</p>';
            }
        } catch (error) {
            console.error('Lỗi tải danh sách bình luận:', error);
            commentsList.innerHTML = '<p>Lỗi tải danh sách bình luận.</p>';
        }
    }

    // Xóa bình luận
    window.deleteComment = async (commentId) => {
        if (confirm('Bạn có chắc chắn muốn xóa bình luận này?')) {
            try {
                const response = await fetch(`http://localhost:3000/api/comments/${commentId}`, {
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
                console.error('Lỗi xóa bình luận:', error);
                alert('Lỗi server khi xóa bình luận.');
            }
        }
    };

    // Load danh sách bình luận
    loadComments();
});