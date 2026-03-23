// ============================================
// QUERIES.JS — 14 DBMS Queries with Run Buttons
// ============================================

const DBMS_QUERIES = [
    {
        id: 1,
        title: 'Orders with Customer Names',
        tag: 'INNER JOIN',
        sql: `SELECT o.id, c.name, o.total_amount, o.status
FROM orders o
INNER JOIN customers c ON o.customer_id = c.id;`,
        run: async () => {
            const { data, error } = await supabase
                .from('orders')
                .select('id, total_amount, status, customers(name)');
            if (error) throw error;
            return (data || []).map(r => ({
                'ID': r.id,
                'Customer': r.customers?.name,
                'Amount': '₹' + parseFloat(r.total_amount).toFixed(2),
                'Status': r.status
            }));
        }
    },
    {
        id: 2,
        title: 'Products with Category Name',
        tag: 'LEFT JOIN',
        sql: `SELECT p.name, p.price, COALESCE(c.name, 'None') AS category
FROM products p
LEFT JOIN categories c ON p.category_id = c.id;`,
        run: async () => {
            const { data, error } = await supabase
                .from('products')
                .select('name, price, categories(name)');
            if (error) throw error;
            return (data || []).map(r => ({
                'Product': r.name,
                'Price': '₹' + parseFloat(r.price).toFixed(2),
                'Category': r.categories?.name || 'None'
            }));
        }
    },
    {
        id: 3,
        title: 'Revenue per Customer',
        tag: 'GROUP BY + SUM',
        sql: `SELECT c.name, SUM(o.total_amount) AS total_spent
FROM orders o
JOIN customers c ON o.customer_id = c.id
GROUP BY c.name;`,
        run: async () => {
            const { data, error } = await supabase
                .from('orders')
                .select('total_amount, customers(name)');
            if (error) throw error;
            const grouped = {};
            (data || []).forEach(r => {
                const name = r.customers?.name || 'Unknown';
                grouped[name] = (grouped[name] || 0) + parseFloat(r.total_amount);
            });
            return Object.entries(grouped).map(([name, total]) => ({
                'Customer': name,
                'Total Spent': '₹' + total.toFixed(2)
            }));
        }
    },
    {
        id: 4,
        title: 'Customers Spent More Than ₹500',
        tag: 'HAVING',
        sql: `SELECT c.name, SUM(o.total_amount) AS total
FROM orders o
JOIN customers c ON o.customer_id = c.id
GROUP BY c.name
HAVING SUM(o.total_amount) > 500;`,
        run: async () => {
            const { data, error } = await supabase
                .from('orders')
                .select('total_amount, customers(name)');
            if (error) throw error;
            const grouped = {};
            (data || []).forEach(r => {
                const name = r.customers?.name || 'Unknown';
                grouped[name] = (grouped[name] || 0) + parseFloat(r.total_amount);
            });
            return Object.entries(grouped)
                .filter(([, t]) => t > 500)
                .map(([name, total]) => ({
                    'Customer': name,
                    'Total': '₹' + total.toFixed(2)
                }));
        }
    },
    {
        id: 5,
        title: 'Orders per Status',
        tag: 'COUNT + GROUP BY',
        sql: `SELECT status, COUNT(*) AS total
FROM orders
GROUP BY status;`,
        run: async () => {
            const { data, error } = await supabase.from('orders').select('status');
            if (error) throw error;
            const grouped = {};
            (data || []).forEach(r => { grouped[r.status] = (grouped[r.status] || 0) + 1; });
            return Object.entries(grouped).map(([s, c]) => ({
                'Status': s,
                'Count': c
            }));
        }
    },
    {
        id: 6,
        title: 'Average Order Value',
        tag: 'AVG + ROUND',
        sql: `SELECT ROUND(AVG(total_amount), 2) AS avg_value
FROM orders;`,
        run: async () => {
            const { data, error } = await supabase.from('orders').select('total_amount');
            if (error) throw error;
            const amounts = (data || []).map(o => parseFloat(o.total_amount));
            const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
            return [{ 'Average Order Value': '₹' + avg.toFixed(2) }];
        }
    },
    {
        id: 7,
        title: 'Product Price Range',
        tag: 'MAX + MIN',
        sql: `SELECT MAX(price) AS highest, MIN(price) AS lowest
FROM products;`,
        run: async () => {
            const { data, error } = await supabase.from('products').select('price');
            if (error) throw error;
            const prices = (data || []).map(p => parseFloat(p.price));
            return [{
                'Highest Price': '₹' + Math.max(...prices).toFixed(2),
                'Lowest Price': '₹' + Math.min(...prices).toFixed(2)
            }];
        }
    },
    {
        id: 8,
        title: 'Top 3 Expensive Products',
        tag: 'ORDER BY + LIMIT',
        sql: `SELECT name, price
FROM products
ORDER BY price DESC
LIMIT 3;`,
        run: async () => {
            const { data, error } = await supabase
                .from('products')
                .select('name, price')
                .order('price', { ascending: false })
                .limit(3);
            if (error) throw error;
            return (data || []).map(p => ({
                'Product': p.name,
                'Price': '₹' + parseFloat(p.price).toFixed(2)
            }));
        }
    },
    {
        id: 9,
        title: 'Orders in Date Range',
        tag: 'BETWEEN',
        sql: `SELECT id, order_date, total_amount
FROM orders
WHERE order_date BETWEEN '2026-03-01' AND '2026-03-15';`,
        run: async () => {
            const { data, error } = await supabase
                .from('orders')
                .select('id, order_date, total_amount')
                .gte('order_date', '2026-03-01')
                .lte('order_date', '2026-03-15T23:59:59');
            if (error) throw error;
            return (data || []).map(r => ({
                'Order ID': r.id,
                'Date': new Date(r.order_date).toLocaleDateString('en-IN'),
                'Amount': '₹' + parseFloat(r.total_amount).toFixed(2)
            }));
        }
    },
    {
        id: 10,
        title: 'Search Product by Name',
        tag: 'LIKE',
        sql: `SELECT name, price
FROM products
WHERE name ILIKE '%milk%';`,
        run: async () => {
            const { data, error } = await supabase
                .from('products')
                .select('name, price')
                .ilike('name', '%milk%');
            if (error) throw error;
            return (data || []).map(p => ({
                'Product': p.name,
                'Price': '₹' + parseFloat(p.price).toFixed(2)
            }));
        }
    },
    {
        id: 11,
        title: 'Unique Customer Cities',
        tag: 'DISTINCT',
        sql: `SELECT DISTINCT city FROM customers;`,
        run: async () => {
            const { data, error } = await supabase.from('customers').select('city');
            if (error) throw error;
            const cities = [...new Set((data || []).map(c => c.city))];
            return cities.map(c => ({ 'City': c }));
        }
    },
    {
        id: 12,
        title: 'Products Never Ordered',
        tag: 'SUBQUERY (NOT IN)',
        sql: `SELECT name, price FROM products
WHERE id NOT IN (SELECT DISTINCT product_id FROM order_items);`,
        run: async () => {
            const { data: items } = await supabase.from('order_items').select('product_id');
            const ids = new Set((items || []).map(i => i.product_id));
            const { data, error } = await supabase.from('products').select('id, name, price');
            if (error) throw error;
            return (data || []).filter(p => !ids.has(p.id)).map(p => ({
                'Product': p.name,
                'Price': '₹' + parseFloat(p.price).toFixed(2)
            }));
        }
    },
    {
        id: 13,
        title: 'Order Size Label',
        tag: 'CASE WHEN',
        sql: `SELECT id, total_amount,
  CASE
    WHEN total_amount < 400 THEN 'Small'
    WHEN total_amount < 800 THEN 'Medium'
    ELSE 'Large'
  END AS size
FROM orders;`,
        run: async () => {
            const { data, error } = await supabase.from('orders').select('id, total_amount');
            if (error) throw error;
            return (data || []).map(r => {
                const amt = parseFloat(r.total_amount);
                let size = amt < 400 ? 'Small' : amt < 800 ? 'Medium' : 'Large';
                return { 'Order ID': r.id, 'Amount': '₹' + amt.toFixed(2), 'Size': size };
            });
        }
    },
    {
        id: 14,
        title: 'Order Details with Payment',
        tag: 'MULTI JOIN',
        sql: `SELECT o.id, c.name, o.total_amount, p.payment_method
FROM orders o
JOIN customers c ON o.customer_id = c.id
JOIN payments p ON o.id = p.order_id;`,
        run: async () => {
            const { data, error } = await supabase
                .from('orders')
                .select('id, total_amount, customers(name), payments(payment_method)');
            if (error) throw error;
            return (data || []).map(r => ({
                'Order ID': r.id,
                'Customer': r.customers?.name,
                'Amount': '₹' + parseFloat(r.total_amount).toFixed(2),
                'Payment': r.payments?.[0]?.payment_method || '-'
            }));
        }
    }
];

// ---- Highlight SQL Keywords ----
function highlightSQL(sql) {
    const keywords = ['SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'JOIN', 'ON',
        'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'AND', 'OR', 'NOT', 'IN', 'AS',
        'BETWEEN', 'LIKE', 'ILIKE', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'DISTINCT',
        'COALESCE', 'DESC', 'ASC'];
    const functions = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND'];

    let h = sql.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    h = h.replace(/'([^']*)'/g, '<span class="string-val">\'$1\'</span>');
    functions.forEach(fn => {
        h = h.replace(new RegExp(`\\b(${fn})\\s*\\(`, 'gi'), '<span class="function-name">$1</span>(');
    });
    keywords.sort((a, b) => b.length - a.length);
    keywords.forEach(kw => {
        h = h.replace(new RegExp(`\\b(${kw})\\b`, 'gi'), m => `<span class="keyword">${m.toUpperCase()}</span>`);
    });
    h = h.replace(/(--.*)/g, '<span style="color:var(--text-muted)">$1</span>');
    return h;
}

// ---- Render Queries ----
function initQueries() {
    const container = document.getElementById('queriesList');
    container.innerHTML = DBMS_QUERIES.map(q => `
        <div class="query-card" id="query-card-${q.id}">
            <div class="query-card-header">
                <span class="query-number">${q.id}</span>
                <span class="query-title">${q.title}</span>
                <span class="query-tag">${q.tag}</span>
            </div>
            <pre class="query-sql">${highlightSQL(q.sql)}</pre>
            <div class="query-actions">
                <button class="btn btn-primary btn-sm" id="run-btn-${q.id}" onclick="runQuery(${q.id})">
                    ▶ Run Query
                </button>
                <span id="query-status-${q.id}" style="color:var(--text-muted); font-size:0.8rem;"></span>
            </div>
            <div class="query-results" id="query-results-${q.id}"></div>
        </div>
    `).join('');
}

// ---- Run Query ----
async function runQuery(id) {
    const query = DBMS_QUERIES.find(q => q.id === id);
    if (!query) return;

    const btn = document.getElementById(`run-btn-${id}`);
    const status = document.getElementById(`query-status-${id}`);
    const resultsDiv = document.getElementById(`query-results-${id}`);

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Running...';
    status.textContent = '';
    resultsDiv.classList.remove('show');

    try {
        const start = performance.now();
        const results = await query.run();
        const ms = (performance.now() - start).toFixed(0);

        if (!results || results.length === 0) {
            resultsDiv.innerHTML = '<div class="no-data">No results found</div>';
        } else {
            const cols = Object.keys(results[0]);
            resultsDiv.innerHTML = `
                <div class="result-info">${results.length} row(s) · ${ms}ms</div>
                <div class="table-wrapper">
                    <table>
                        <thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead>
                        <tbody>${results.map(row => `<tr>${cols.map(c => `<td>${row[c] ?? '-'}</td>`).join('')}</tr>`).join('')}</tbody>
                    </table>
                </div>`;
        }
        resultsDiv.classList.add('show');
        status.textContent = `✅ ${ms}ms`;
        status.style.color = 'var(--green-primary)';
    } catch (err) {
        resultsDiv.innerHTML = `<div class="no-data" style="color:var(--red);">❌ ${err.message || 'Failed'}</div>`;
        resultsDiv.classList.add('show');
        status.textContent = '❌ Failed';
        status.style.color = 'var(--red)';
    } finally {
        btn.disabled = false;
        btn.innerHTML = '▶ Run Query';
    }
}
