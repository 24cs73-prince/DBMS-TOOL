// ============================================
// DASHBOARD.JS — Orders Dashboard
// ============================================

async function loadDashboard() {
    try {
        // Load all orders with customer name and items
        const { data: orders, error } = await supabase
            .from('orders')
            .select(`
                *,
                customers(name),
                order_items(*, products(name)),
                payments(payment_method, status)
            `)
            .order('order_date', { ascending: false });

        if (error) throw error;

        const allOrders = orders || [];

        // Update status counts
        const counts = { pending: 0, confirmed: 0, delivered: 0, cancelled: 0 };
        allOrders.forEach(o => { if (counts[o.status] !== undefined) counts[o.status]++; });

        document.getElementById('dash-pending').textContent = counts.pending;
        document.getElementById('dash-confirmed').textContent = counts.confirmed;
        document.getElementById('dash-delivered').textContent = counts.delivered;
        document.getElementById('dash-cancelled').textContent = counts.cancelled;

        // Render order cards
        renderOrderCards(allOrders);
    } catch (err) {
        console.error('Dashboard error:', err);
        document.getElementById('orderCardsContainer').innerHTML = '<div class="empty-state"><div class="empty-icon">⚠️</div><p>Could not load orders. Check Supabase config.</p></div>';
        showToast('Failed to load dashboard', 'error');
    }
}

function renderOrderCards(orders) {
    const container = document.getElementById('orderCardsContainer');

    if (!orders || orders.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">📊</div><p>No orders yet</p></div>';
        return;
    }

    container.innerHTML = orders.map(o => {
        const payment = o.payments?.[0];
        const items = o.order_items || [];

        return `
        <div class="order-card">
            <div class="order-card-top">
                <span class="order-id">Order #${o.id}</span>
                <span class="badge badge-${o.status}">${o.status}</span>
            </div>
            <div class="order-card-details">
                <div>
                    <div class="detail-label">Customer</div>
                    <div class="detail-value">${o.customers?.name || 'Unknown'}</div>
                </div>
                <div>
                    <div class="detail-label">Date</div>
                    <div class="detail-value">${formatDateTime(o.order_date)}</div>
                </div>
                <div>
                    <div class="detail-label">Total</div>
                    <div class="detail-value" style="color:var(--green-primary); font-weight:700;">₹${parseFloat(o.total_amount).toFixed(2)}</div>
                </div>
                <div>
                    <div class="detail-label">Payment</div>
                    <div class="detail-value">${payment ? payment.payment_method : '-'} <span class="badge badge-${payment?.status || 'pending'}" style="font-size:0.65rem;">${payment?.status || '-'}</span></div>
                </div>
            </div>
            ${items.length > 0 ? `
            <div class="order-card-items">
                <h5>Items (${items.length})</h5>
                <ul>
                    ${items.map(item => `
                        <li>
                            <span>${item.products?.name || 'Product'} × ${item.quantity}</span>
                            <span>₹${parseFloat(item.subtotal || item.unit_price * item.quantity).toFixed(2)}</span>
                        </li>
                    `).join('')}
                </ul>
            </div>` : ''}
        </div>`;
    }).join('');
}
