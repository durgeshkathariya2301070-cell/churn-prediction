/* ══════════════════════════════════════════════
   ChurnGuard AI — Authentication Module
   ══════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const mobileLogoutBtn = document.getElementById('mobile-logout-btn');

    // Login
    loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        setButtonLoading(loginBtn, true);

        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value.trim();

        if (!username || !password) {
            showToast('Please enter both username and password', 'error');
            setButtonLoading(loginBtn, false);
            return;
        }

        try {
            const data = await apiCall('/api/login', {
                method: 'POST',
                body: JSON.stringify({ username, password })
            });

            setAuth(data.token, data.username);
            showToast(`Welcome back, ${data.username}!`, 'success');
            showApp();
            loginForm.reset();
        } catch (err) {
            showToast(err.message || 'Login failed', 'error');
        } finally {
            setButtonLoading(loginBtn, false);
        }
    });

    // Logout
    function handleLogout() {
        clearAuth();
        showLogin();
        showToast('Logged out successfully', 'info');
    }

    logoutBtn?.addEventListener('click', handleLogout);
    mobileLogoutBtn?.addEventListener('click', handleLogout);
});
