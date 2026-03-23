// ============================================
// PRODUCTS.JS — Product Catalog
// ============================================

let allProducts = [];
let allCategories = [];
let currentCategory = 'all';

async function loadProducts() {
    try {
        // Load categories
        const { data: cats } = await supabase.from('categories').select('*').order('name');
        allCategories = cats || [];
        renderCategoryPills();

        // Load products with category name
        const { data, error } = await supabase
            .from('products')
            .select('*, categories(name)')
            .order('name');

        if (error) throw error;
        allProducts = data || [];
        renderProducts(allProducts);
    } catch (err) {
        console.error('Load products error:', err);
        document.getElementById('productGrid').innerHTML = '<div class="empty-state"><div class="empty-icon">⚠️</div><p>Could not load products. Check Supabase config.</p></div>';
        showToast('Failed to load products', 'error');
    }
}

function renderCategoryPills() {
    const container = document.getElementById('categoryPills');
    let html = '<button class="category-pill active" data-cat="all" onclick="filterByCategory(\'all\')">All</button>';
    allCategories.forEach(cat => {
        html += `<button class="category-pill" data-cat="${cat.id}" onclick="filterByCategory(${cat.id})">${cat.name}</button>`;
    });
    container.innerHTML = html;
}

function filterByCategory(catId) {
    currentCategory = catId;
    // Update pills
    document.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
    document.querySelector(`.category-pill[data-cat="${catId}"]`).classList.add('active');

    let filtered = allProducts;
    if (catId !== 'all') {
        filtered = allProducts.filter(p => p.category_id === catId);
    }

    // Also apply search
    const search = document.getElementById('productSearch').value.toLowerCase();
    if (search) {
        filtered = filtered.filter(p => p.name.toLowerCase().includes(search));
    }

    renderProducts(filtered);
}

function filterProducts() {
    const search = document.getElementById('productSearch').value.toLowerCase();
    let filtered = allProducts;
    
    if (currentCategory !== 'all') {
        filtered = filtered.filter(p => p.category_id === currentCategory);
    }
    if (search) {
        filtered = filtered.filter(p => p.name.toLowerCase().includes(search));
    }

    renderProducts(filtered);
}

function renderProducts(products) {
    const grid = document.getElementById('productGrid');
    
    if (!products || products.length === 0) {
        grid.innerHTML = '<div class="empty-state"><div class="empty-icon">📦</div><p>No products found</p></div>';
        return;
    }

    grid.innerHTML = products.map(p => `
        <div class="product-card">
            <div class="product-card-img">
                <img src="${p.image_url || 'https://cdn-icons-png.flaticon.com/512/3081/3081559.png'}" alt="${p.name}" onerror="this.src='https://cdn-icons-png.flaticon.com/512/3081/3081559.png'">
            </div>
            <div class="product-card-body">
                <h4>${p.name}</h4>
                <span class="product-unit">${p.categories?.name || 'Uncategorized'} · ${p.unit}</span>
                <div class="product-meta">
                    <span class="product-price">₹${parseFloat(p.price).toFixed(2)}</span>
                    <span class="product-stock">${p.stock_qty} in stock</span>
                </div>
            </div>
        </div>
    `).join('');
}
