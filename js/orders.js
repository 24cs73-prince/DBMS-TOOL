// ============================================
// ORDERS.JS — Place Order Flow
// ============================================

let orderCart = {}; // { productId: { name, price, qty } }
let orderProductsList = [];

async function loadOrderPage() {
    try {
        // Load customers dropdown
        const { data: customers } = await supabase.from('customers').select('id, name').order('name');
        const select = document.getElementById('orderCustomer');
        select.innerHTML = '<option value="">-- Choose customer --</option>';
        (customers || []).forEach(c => {
            select.innerHTML += `<option value="${c.id}">${c.name}</option>`;
        });

        // Load products list
        const { data: products } = await supabase.from('products').select('id, name, price, unit, stock_qty').order('name');
        orderProductsList = products || [];
        renderOrderProducts(orderProductsList);
    } catch (err) {
        console.error('Load order page error:', err);
        showToast('Failed to load order page data', 'error');
    }
}

function filterOrderProducts() {
    const search = document.getElementById('orderProductSearch').value.toLowerCase();
    const filtered = orderProductsList.filter(p => p.name.toLowerCase().includes(search));
    renderOrderProducts(filtered);
}

function renderOrderProducts(products) {
    const container = document.getElementById('orderProductList');
    
    if (!products || products.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted); text-align:center; padding:2rem;">No products found</p>';
        return;
    }

    container.innerHTML = products.map(p => {
        const qty = orderCart[p.id]?.qty || 0;
        return `
        <div class="order-item-row">
            <div class="order-item-info">
                <span>${p.name}</span>
                <span style="color:var(--green-primary); font-weight:600; font-size:0.85rem;">₹${parseFloat(p.price).toFixed(2)}</span>
            </div>
            <div class="qty-controls">
                <button onclick="updateCart(${p.id}, '${p.name.replace(/'/g, "\\'")}', ${p.price}, -1)">−</button>
                <span class="qty-value">${qty}</span>
                <button onclick="updateCart(${p.id}, '${p.name.replace(/'/g, "\\'")}', ${p.price}, 1)">+</button>
            </div>
        </div>`;
    }).join('');
}

function updateCart(productId, name, price, delta) {
    if (!orderCart[productId]) {
        orderCart[productId] = { name, price: parseFloat(price), qty: 0 };
    }
    orderCart[productId].qty = Math.max(0, orderCart[productId].qty + delta);
    
    if (orderCart[productId].qty === 0) {
        delete orderCart[productId];
    }

    // Re-render product list to update quantities
    const search = document.getElementById('orderProductSearch').value.toLowerCase();
    const filtered = search 
        ? orderProductsList.filter(p => p.name.toLowerCase().includes(search))
        : orderProductsList;
    renderOrderProducts(filtered);
    updateOrderSummary();
}

function updateOrderSummary() {
    const summaryDiv = document.getElementById('orderSummaryItems');
    const items = Object.values(orderCart);

    if (items.length === 0) {
        summaryDiv.innerHTML = '<p style="color:var(--text-muted); font-size:0.85rem; text-align:center; padding:1rem;">No items selected</p>';
        document.getElementById('orderTotal').textContent = '₹0.00';
        return;
    }

    let total = 0;
    summaryDiv.innerHTML = items.map(item => {
        const subtotal = item.price * item.qty;
        total += subtotal;
        return `<div class="summary-row">
            <span>${item.name} × ${item.qty}</span>
            <span>₹${subtotal.toFixed(2)}</span>
        </div>`;
    }).join('');

    document.getElementById('orderTotal').textContent = '₹' + total.toFixed(2);
}

async function placeOrder() {
    const customerId = document.getElementById('orderCustomer').value;
    const paymentMethod = document.getElementById('orderPayment').value;
    const items = Object.entries(orderCart);

    if (!customerId) {
        showToast('Please select a customer', 'warning');
        return;
    }
    if (items.length === 0) {
        showToast('Please add items to the order', 'warning');
        return;
    }

    const totalAmount = Object.values(orderCart).reduce((sum, i) => sum + (i.price * i.qty), 0);

    try {
        // Insert order
        const { data: orderData, error: orderErr } = await supabase
            .from('orders')
            .insert([{
                customer_id: parseInt(customerId),
                status: 'pending',
                total_amount: totalAmount
            }])
            .select('id')
            .single();

        if (orderErr) throw orderErr;

        const orderId = orderData.id;

        // Insert order items
        const orderItems = items.map(([prodId, item]) => ({
            order_id: orderId,
            product_id: parseInt(prodId),
            quantity: item.qty,
            unit_price: item.price
        }));

        const { error: itemsErr } = await supabase.from('order_items').insert(orderItems);
        if (itemsErr) throw itemsErr;

        // Insert payment
        const { error: payErr } = await supabase.from('payments').insert([{
            order_id: orderId,
            amount: totalAmount,
            payment_method: paymentMethod,
            status: 'pending'
        }]);
        if (payErr) throw payErr;

        showToast(`Order #${orderId} placed successfully!`, 'success');
        orderCart = {};
        updateOrderSummary();
        renderOrderProducts(orderProductsList);
    } catch (err) {
        console.error('Place order error:', err);
        showToast('Failed to place order: ' + (err.message || 'Unknown error'), 'error');
    }
}
