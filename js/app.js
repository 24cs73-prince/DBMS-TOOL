// ============================================
// APP.JS — SPA Navigation, Toasts, Stats
// ============================================

// ---- SPA Navigation ----
function navigateTo(page) {
    // Hide all sections
    document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
    // Show target
    const target = document.getElementById('page-' + page);
    if (target) target.classList.add('active');

    // Update nav links
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    const activeLink = document.querySelector(`.nav-links a[data-page="${page}"]`);
    if (activeLink) activeLink.classList.add('active');

    // Close mobile nav
    document.getElementById('navLinks').classList.remove('show');

    // Load page data
    switch (page) {
        case 'home': loadHomeStats(); break;
        case 'customers': loadCustomers(); break;
        case 'products': loadProducts(); break;
        case 'orders': loadOrderPage(); break;
        case 'dashboard': loadDashboard(); break;
        case 'queries': initQueries(); break;
    }
}

// ---- Mobile Nav Toggle ----
function toggleMobileNav() {
    document.getElementById('navLinks').classList.toggle('show');
}

// ---- Toast Notifications ----
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> <span>${message}</span>`;
    
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ---- Home Stats ----
async function loadHomeStats() {
    try {
        const [custRes, prodRes, orderRes] = await Promise.all([
            supabase.from('customers').select('id', { count: 'exact', head: true }),
            supabase.from('products').select('id', { count: 'exact', head: true }),
            supabase.from('orders').select('id, total_amount')
        ]);

        document.getElementById('stat-customers').textContent = custRes.count || 0;
        document.getElementById('stat-products').textContent = prodRes.count || 0;
        
        const orders = orderRes.data || [];
        document.getElementById('stat-orders').textContent = orders.length;
        const revenue = orders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);
        document.getElementById('stat-revenue').textContent = '₹' + revenue.toLocaleString('en-IN');
    } catch (err) {
        console.error('Stats error:', err);
        showToast('Could not load stats. Check Supabase config.', 'warning');
    }
}

// ---- Format Date ----
function formatDate(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTime(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
           ' ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
    loadHomeStats();
});
