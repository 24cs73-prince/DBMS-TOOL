// ============================================
// CUSTOMERS.JS — Customer CRUD
// ============================================

async function loadCustomers() {
    const tbody = document.getElementById('customersTableBody');
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;"><div class="spinner"></div></td></tr>';

    try {
        const { data, error } = await supabase
            .from('customers')
            .select('*')
            .order('id', { ascending: true });

        if (error) throw error;

        if (!data || data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state"><p>No customers found. Add one above!</p></td></tr>';
            return;
        }

        tbody.innerHTML = data.map(c => `
            <tr>
                <td><strong>#${c.id}</strong></td>
                <td>${c.name}</td>
                <td>${c.email}</td>
                <td>${c.phone || '-'}</td>
                <td>${c.city || '-'}</td>
                <td>${formatDate(c.created_at)}</td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Load customers error:', err);
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state"><p>⚠️ Could not load customers. Check Supabase config.</p></td></tr>';
        showToast('Failed to load customers', 'error');
    }
}

async function addCustomer(e) {
    e.preventDefault();

    const name = document.getElementById('custName').value.trim();
    const email = document.getElementById('custEmail').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const city = document.getElementById('custCity').value.trim();
    const address = document.getElementById('custAddress').value.trim();

    if (!name || !email) {
        showToast('Name and email are required', 'warning');
        return;
    }

    try {
        const { error } = await supabase
            .from('customers')
            .insert([{ name, email, phone, city, address }]);

        if (error) throw error;

        showToast('Customer added successfully!', 'success');
        document.getElementById('customerForm').reset();
        document.getElementById('custCity').value = 'Ahmedabad';
        loadCustomers();
    } catch (err) {
        console.error('Add customer error:', err);
        showToast('Failed to add customer: ' + (err.message || 'Unknown error'), 'error');
    }
}
