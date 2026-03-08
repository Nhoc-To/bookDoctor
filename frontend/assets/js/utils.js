document.addEventListener('DOMContentLoaded', async () => {
    const scrollToTopBtn = document.getElementById('scroll-to-top');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            scrollToTopBtn.classList.add('show');
        } else {
            scrollToTopBtn.classList.remove('show');
        }
    });

    scrollToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Hàm nhúng header
    async function loadHeader() {
        try {
            const response = await fetch('../partials/header.html');
            if (response.ok) {
                const headerContent = await response.text();
                const headerElement = document.createElement('div');
                headerElement.innerHTML = headerContent;
                document.body.insertBefore(headerElement.firstChild, document.body.firstChild);

                const hamburger = document.querySelector('.hamburger');
                const menu = document.querySelector('.menu');
                hamburger.addEventListener('click', () => {
                    menu.classList.toggle('active');
                });

                const menuItems = document.querySelectorAll('.menu .nav-links li');
                menuItems.forEach(item => {
                    item.addEventListener('click', () => {
                        menuItems.forEach(i => i.classList.remove('active'));
                        item.classList.toggle('active');
                    });
                });

                const logoutLink = document.getElementById('logout-link');
                logoutLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    fetch('http://localhost:3000/api/users/logout', { method: 'POST', credentials: 'include' })
                        .then(() => {
                            window.location.href = 'login.html';
                        })
                        .catch(error => console.error('Lỗi đăng xuất:', error));
                });
            } else {
                console.error('Lỗi tải header:', response.statusText);
            }
        } catch (error) {
            console.error('Lỗi tải header:', error);
        }
    }

    // Hàm nhúng footer
    async function loadFooter() {
        try {
            const response = await fetch('../partials/footer.html');
            if (response.ok) {
                const footerContent = await response.text();
                const footerElement = document.createElement('div');
                footerElement.innerHTML = footerContent;
                document.body.appendChild(footerElement.firstChild);
            } else {
                console.error('Lỗi tải footer:', response.statusText);
            }
        } catch (error) {
            console.error('Lỗi tải footer:', error);
        }
    }

    // Hàm cập nhật trạng thái đăng nhập
    async function updateAuthStatus() {
        try {
            const response = await fetch('http://localhost:3000/api/users/check-session', { credentials: 'include' });
            if (response.ok) {
                const data = await response.json();
                const userEmail = document.getElementById('user-email');
                const emailDisplay = document.getElementById('email-display');
                const loginLink = document.getElementById('login-link');
                const registerLink = document.getElementById('register-link');
                const logoutLink = document.getElementById('logout-link');
                const adminMenu = document.getElementById('admin-menu');
                const loginNotice = document.getElementById('login-notice');
                const footerEmail = document.getElementById('footer-email');
                const bookingForm = document.getElementById('submit-booking-form');
                const commentForm = document.getElementById('submit-comment-form');
                const contactForm = document.getElementById('contact-form');

                if (data.loggedIn) {
                    userEmail.style.display = 'inline';
                    emailDisplay.textContent = data.user.email;
                    loginLink.style.display = 'none';
                    registerLink.style.display = 'none';
                    logoutLink.style.display = 'inline';
                    if (loginNotice) {
                        loginNotice.style.display = 'none';
                    }
                    if (data.user.role === 'admin') {
                        adminMenu.style.display = 'block';
                    }
                    if (data.user.role === 'user') {
                        if (bookingForm) {
                            bookingForm.style.display = 'block';
                            if (typeof loadBookings === 'function') {
                                loadBookings();
                            }
                        }
                        if (commentForm) {
                            commentForm.style.display = 'block';
                        }
                        if (contactForm) {
                            contactForm.style.display = 'block';
                        }
                    }
                    if (footerEmail) {
                        footerEmail.textContent = data.user.email;
                    }
                } else {
                    if (loginNotice) {
                        loginNotice.style.display = 'block';
                    }
                    if (bookingForm) {
                        bookingForm.style.display = 'none';
                    }
                    if (commentForm) {
                        commentForm.style.display = 'none';
                    }
                    if (contactForm) {
                        contactForm.style.display = 'none';
                    }
                    if (footerEmail) {
                        footerEmail.textContent = 'lienhe@benhvien.com';
                    }
                }
            } else {
                console.error('Lỗi kiểm tra đăng nhập:', response.statusText);
            }
        } catch (error) {
            console.error('Lỗi kiểm tra đăng nhập:', error);
        }
    }

    // Gọi hàm nhúng header và footer, sau đó cập nhật trạng thái đăng nhập
    await loadHeader();
    await loadFooter();
    await updateAuthStatus();
});