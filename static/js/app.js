/* ══════════════════════════════════════════════
   ChurnGuard AI — Core App Logic
   SPA router, toast, CSV download, utilities
   ══════════════════════════════════════════════ */

const API_BASE = '';

// ——— State ———
let authToken = localStorage.getItem('churnguard_token') || null;
let currentUser = localStorage.getItem('churnguard_user') || null;

// ——— API Helper ———
async function apiCall(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {}),
        ...options.headers
    };

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || `Request failed with status ${response.status}`);
        }

        return data;
    } catch (err) {
        if (err.message.includes('Failed to fetch')) {
            throw new Error('Unable to reach server. Please check your connection.');
        }
        throw err;
    }
}

// ——— Toast Notifications ———
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const icons = {
        success: 'bi-check-circle-fill',
        error: 'bi-exclamation-circle-fill',
        info: 'bi-info-circle-fill'
    };

    const toast = document.createElement('div');
    toast.className = `toast custom-toast ${type} show`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="toast-body d-flex align-items-center gap-2">
            <i class="bi ${icons[type] || icons.info}" style="font-size:18px;color:var(--${type === 'error' ? 'danger' : type});"></i>
            <span>${message}</span>
        </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ——— SPA Navigation ———
function navigateTo(page) {
    // Hide all content pages
    document.querySelectorAll('.content-page').forEach(p => p.classList.remove('active'));

    // Show target page
    const targetPage = document.getElementById(`page-${page}`);
    if (targetPage) targetPage.classList.add('active');

    // Update sidebar active state
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.page === page);
    });

    // Close mobile sidebar
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('sidebar-overlay')?.classList.remove('active');

    // Trigger page-specific data loading
    if (page === 'dashboard') loadDashboard();
    if (page === 'customers') loadCustomers();
    if (page === 'history') loadHistory();
}

// ——— Auth State ———
function setAuth(token, username) {
    authToken = token;
    currentUser = username;
    localStorage.setItem('churnguard_token', token);
    localStorage.setItem('churnguard_user', username);
}

function clearAuth() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('churnguard_token');
    localStorage.removeItem('churnguard_user');
}

function showApp() {
    document.getElementById('login-page').classList.remove('active');
    document.getElementById('app-layout').classList.remove('d-none');
    document.getElementById('sidebar-username').textContent = currentUser || 'Admin';
    navigateTo('dashboard');
}

function showLogin() {
    document.getElementById('app-layout').classList.add('d-none');
    document.getElementById('login-page').classList.add('active');
}

// ——— Button Loading State ———
function setButtonLoading(btn, loading) {
    const text = btn.querySelector('.btn-text');
    const loader = btn.querySelector('.btn-loader');
    if (text && loader) {
        text.classList.toggle('d-none', loading);
        loader.classList.toggle('d-none', !loading);
    }
    btn.disabled = loading;
}

// ——— CSV Download ———
function downloadCSV(data, filename) {
    if (!data || data.length === 0) {
        showToast('No data to export', 'error');
        return;
    }

    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    data.forEach(row => {
        const values = headers.map(h => {
            const val = row[h] ?? '';
            return `"${String(val).replace(/"/g, '""')}"`;
        });
        csvRows.push(values.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    showToast('CSV downloaded successfully!', 'success');
}

// ——— Init on DOM Ready ———
document.addEventListener('DOMContentLoaded', () => {
    // Sidebar navigation
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.addEventListener('click', () => navigateTo(item.dataset.page));
    });

    // Mobile menu
    document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
        document.getElementById('sidebar').classList.add('open');
        document.getElementById('sidebar-overlay').classList.add('active');
    });

    document.getElementById('sidebar-overlay')?.addEventListener('click', () => {
        document.getElementById('sidebar').classList.remove('open');
        document.getElementById('sidebar-overlay').classList.remove('active');
    });

    // Check if already logged in
    if (authToken) {
        showApp();
    } else {
        showLogin();
    }
});
