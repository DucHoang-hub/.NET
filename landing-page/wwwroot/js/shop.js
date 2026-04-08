/* ============================================
   SHOP PAGE - JAVASCRIPT FUNCTIONALITY
   Optimized: All data via REST API calls
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {

    // ========================================
    // API CONFIG
    // ========================================
    const API_BASE = '/api/v1/products';

    // ========================================
    // STATE
    // ========================================
    let products = [];     // Current page products from API
    let state = {
        currentPage: 1,
        itemsPerPage: 15,
        totalCount: 0,
        totalPages: 0,
        sortField: 'createdAt',
        sortDirection: 'desc',
        searchQuery: '',
        filterStatus: '',
        filterCategory: '',
        filterStock: '',
        selectedIds: new Set(),
        visibleColumns: new Set(['code', 'product', 'category', 'stock', 'sku', 'price', 'qty', 'status']),
        isLoading: false
    };

    // ========================================
    // DOM ELEMENTS
    // ========================================
    const tableBody = document.getElementById('productTableBody');
    const searchInput = document.getElementById('searchInput');
    const filterStatus = document.getElementById('filterStatus');
    const filterCategory = document.getElementById('filterCategory');
    const filterStock = document.getElementById('filterStock');
    const itemsPerPage = document.getElementById('itemsPerPage');
    const checkAll = document.getElementById('checkAll');
    const showingInfo = document.getElementById('showingInfo');
    const paginationEl = document.getElementById('pagination');
    const bulkActions = document.getElementById('bulkActions');
    const selectedCount = document.getElementById('selectedCount');
    const btnCopySelected = document.getElementById('btnCopySelected');
    const btnAddProduct = document.getElementById('btnAddProduct');

    // Modals
    const detailModal = document.getElementById('detailModal');
    const editModal = document.getElementById('editModal');
    const shortcutsModal = document.getElementById('shortcutsModal');

    // ========================================
    // API HELPER
    // ========================================
    async function apiCall(url, options = {}) {
        try {
            const response = await fetch(url, {
                headers: { 'Content-Type': 'application/json', ...options.headers },
                ...options
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || errorData.message || `HTTP ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // ========================================
    // FETCH PRODUCTS FROM API
    // ========================================
    async function fetchProducts() {
        if (state.isLoading) return;
        state.isLoading = true;
        showLoadingState();

        try {
            // Build query params
            const params = new URLSearchParams({
                page: state.currentPage,
                pageSize: state.itemsPerPage,
                sortBy: state.sortField || 'createdAt',
                sortDir: state.sortDirection
            });

            if (state.searchQuery) params.set('search', state.searchQuery);
            if (state.filterStatus) params.set('status', state.filterStatus);

            const response = await apiCall(`${API_BASE}?${params.toString()}`);

            // Map API response to local format
            products = (response.data || []).map(p => ({
                id: p.id,
                code: p.code || '',
                name: p.name || '',
                description: p.description || '',
                category: p.category || 'Uncategorized',
                categoryId: p.categoryId,
                image: p.image || '',
                price: p.price || 0,
                stock: p.stock || 0,
                sku: p.sku || '',
                qty: p.qty || 0,
                status: p.status || 'Publish',
                material: p.material || '',
                dimensions: p.dimensions || '',
                color: p.color || '',
                rating: p.rating || 0,
                createdAt: p.createdAt || new Date().toISOString()
            }));

            // Update pagination state from server
            if (response.pagination) {
                state.totalCount = response.pagination.totalCount;
                state.totalPages = response.pagination.totalPages;
                state.currentPage = response.pagination.currentPage;
            }

            // Apply client-side filters that API doesn't support
            let displayProducts = [...products];

            // Category filter (client-side since API uses categoryId)
            if (state.filterCategory) {
                displayProducts = displayProducts.filter(p => p.category === state.filterCategory);
            }

            // Stock filter (client-side)
            if (state.filterStock) {
                if (state.filterStock === 'instock') displayProducts = displayProducts.filter(p => p.stock > 20);
                else if (state.filterStock === 'low') displayProducts = displayProducts.filter(p => p.stock > 0 && p.stock <= 20);
                else if (state.filterStock === 'outofstock') displayProducts = displayProducts.filter(p => p.stock === 0);
            }

            renderTable(displayProducts);
        } catch (error) {
            showToast('Không thể tải dữ liệu sản phẩm: ' + error.message, 'danger');
            renderEmptyState();
        } finally {
            state.isLoading = false;
        }
    }

    // ========================================
    // LOADING STATE
    // ========================================
    function showLoadingState() {
        tableBody.innerHTML = `
            <tr><td colspan="14" class="empty-state">
                <div class="loading-spinner">
                    <i class="fas fa-spinner fa-spin" style="font-size:2rem; color:var(--primary,#7367f0);"></i>
                    <p style="margin-top:0.5rem; color:#a3a4cc;">Đang tải dữ liệu...</p>
                </div>
            </td></tr>`;
    }

    function renderEmptyState() {
        tableBody.innerHTML = `<tr><td colspan="14" class="empty-state"><i class="fas fa-box-open"></i><p>Không tìm thấy sản phẩm</p></td></tr>`;
        showingInfo.textContent = 'No entries found';
        paginationEl.innerHTML = '';
    }

    // ========================================
    // HELPER FUNCTIONS
    // ========================================
    function getCategoryClass(category) {
        const map = {
            'Sofa': 'cat-sofa', 'Table': 'cat-table', 'Bed': 'cat-bed',
            'Chair': 'cat-chair', 'Shelf': 'cat-shelf', 'Cabinet': 'cat-cabinet',
            'Desk': 'cat-desk', 'Lighting': 'cat-lighting', 'Decor': 'cat-decor'
        };
        return map[category] || 'cat-sofa';
    }

    function renderProductImage(image, name) {
        if (image && (image.startsWith('http') || image.startsWith('/'))) {
            return `<img src="${image}" alt="${name}" loading="lazy" onerror="this.parentElement.innerHTML='${name.charAt(0)}'"/>`;
        }
        return image || name.charAt(0);
    }

    function getStockClass(stock) {
        if (stock > 30) return 'stock-high';
        if (stock > 15) return 'stock-medium';
        return 'stock-low';
    }

    function getStatusClass(status) {
        return { 'Publish': 'status-publish', 'Inactive': 'status-inactive', 'Scheduled': 'status-scheduled' }[status] || 'status-publish';
    }

    function formatPrice(price) {
        return '$' + Number(price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function renderStars(rating) {
        let html = '<span class="rating-stars">';
        for (let i = 1; i <= 5; i++) {
            html += i <= Math.round(rating) ? '<i class="fas fa-star"></i>' : '<i class="fas fa-star empty"></i>';
        }
        html += ` (${rating})</span>`;
        return html;
    }

    function showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const icons = { success: 'fas fa-check-circle', warning: 'fas fa-exclamation-triangle', danger: 'fas fa-times-circle', info: 'fas fa-info-circle' };
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `<i class="${icons[type] || icons.info}"></i> <span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('toast-out');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // ========================================
    // RENDER TABLE
    // ========================================
    function renderTable(displayProducts) {
        const items = displayProducts || products;
        const totalItems = state.totalCount;

        // Build table rows
        let html = '';
        if (items.length === 0) {
            html = `<tr><td colspan="14" class="empty-state"><i class="fas fa-box-open"></i><p>Không tìm thấy sản phẩm</p></td></tr>`;
        } else {
            items.forEach(p => {
                const isSelected = state.selectedIds.has(p.id);
                html += `
                <tr class="${isSelected ? 'selected' : ''}" data-id="${p.id}">
                    <td class="th-check">
                        <label class="custom-check">
                            <input type="checkbox" class="row-check" data-id="${p.id}" ${isSelected ? 'checked' : ''} />
                            <span class="checkmark"></span>
                        </label>
                    </td>
                    <td class="col-code" data-column="code"><span class="product-code">${p.code}</span></td>
                    <td class="col-product" data-column="product">
                        <div class="product-cell">
                            <div class="product-image">${renderProductImage(p.image, p.name)}</div>
                            <div class="product-info">
                                <div class="product-name">${p.name}</div>
                                <div class="product-desc">${p.description}</div>
                            </div>
                        </div>
                    </td>
                    <td class="col-category" data-column="category">
                        <span class="category-badge">
                            <span class="category-dot ${getCategoryClass(p.category)}"></span>
                            ${p.category}
                        </span>
                    </td>
                    <td class="col-stock" data-column="stock">
                        <span class="stock-indicator ${getStockClass(p.stock)}"></span>
                    </td>
                    <td class="col-sku" data-column="sku">${p.sku}</td>
                    <td class="col-price" data-column="price">${formatPrice(p.price)}</td>
                    <td class="col-qty" data-column="qty">${Number(p.qty).toLocaleString()}</td>
                    <td class="col-status" data-column="status">
                        <span class="status-badge ${getStatusClass(p.status)}">${p.status}</span>
                    </td>
                    <td class="col-material" data-column="material">${p.material}</td>
                    <td class="col-dimensions" data-column="dimensions">${p.dimensions}</td>
                    <td class="col-color" data-column="color">${p.color}</td>
                    <td class="col-rating" data-column="rating">${renderStars(p.rating)}</td>
                    <td class="th-actions">
                        <div class="action-buttons">
                            <button class="action-btn btn-view" title="View Details" data-id="${p.id}"><i class="fas fa-eye"></i></button>
                            <button class="action-btn btn-edit" title="Edit" data-id="${p.id}"><i class="fas fa-edit"></i></button>
                            <button class="action-btn btn-clone" title="Clone" data-id="${p.id}"><i class="fas fa-copy"></i></button>
                            <button class="action-btn btn-delete" title="Delete" data-id="${p.id}"><i class="fas fa-trash"></i></button>
                        </div>
                    </td>
                </tr>`;
            });
        }

        tableBody.innerHTML = html;
        updateColumnVisibility();

        // Update showing info
        if (totalItems === 0) {
            showingInfo.textContent = 'No entries found';
        } else {
            const startIdx = (state.currentPage - 1) * state.itemsPerPage + 1;
            const endIdx = Math.min(state.currentPage * state.itemsPerPage, totalItems);
            showingInfo.textContent = `Displaying ${startIdx} to ${endIdx} of ${totalItems} entries`;
        }

        renderPagination(state.totalPages);
        updateBulkActions();

        // Update check all
        const pageIds = items.map(p => p.id);
        checkAll.checked = pageIds.length > 0 && pageIds.every(id => state.selectedIds.has(id));

        bindRowEvents();
    }

    // ========================================
    // PAGINATION
    // ========================================
    function renderPagination(totalPages) {
        let html = '';
        html += `<button class="page-btn" ${state.currentPage === 1 ? 'disabled' : ''} data-page="${state.currentPage - 1}">Previous</button>`;

        const maxVisible = 5;
        let start = Math.max(1, state.currentPage - Math.floor(maxVisible / 2));
        let end = Math.min(totalPages, start + maxVisible - 1);
        if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);

        if (start > 1) {
            html += `<button class="page-btn" data-page="1">1</button>`;
            if (start > 2) html += `<span class="page-dots">...</span>`;
        }

        for (let i = start; i <= end; i++) {
            html += `<button class="page-btn ${i === state.currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }

        if (end < totalPages) {
            if (end < totalPages - 1) html += `<span class="page-dots">...</span>`;
            html += `<button class="page-btn" data-page="${totalPages}">${totalPages}</button>`;
        }

        html += `<button class="page-btn" ${state.currentPage === totalPages || totalPages === 0 ? 'disabled' : ''} data-page="${state.currentPage + 1}">Next</button>`;

        paginationEl.innerHTML = html;

        paginationEl.querySelectorAll('.page-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                if (!this.disabled) {
                    state.currentPage = parseInt(this.dataset.page);
                    fetchProducts();
                }
            });
        });
    }

    // ========================================
    // COLUMN VISIBILITY
    // ========================================
    function updateColumnVisibility() {
        const allColumns = ['code', 'product', 'category', 'stock', 'sku', 'price', 'qty', 'status', 'material', 'dimensions', 'color', 'rating'];
        allColumns.forEach(col => {
            const show = state.visibleColumns.has(col);
            document.querySelectorAll(`[data-column="${col}"]`).forEach(el => {
                el.style.display = show ? '' : 'none';
            });
        });
    }

    // ========================================
    // ROW EVENTS
    // ========================================
    function bindRowEvents() {
        // Checkbox
        document.querySelectorAll('.row-check').forEach(cb => {
            cb.addEventListener('change', function () {
                const id = parseInt(this.dataset.id);
                if (this.checked) {
                    state.selectedIds.add(id);
                } else {
                    state.selectedIds.delete(id);
                }
                this.closest('tr').classList.toggle('selected', this.checked);
                updateBulkActions();

                const pageIds = products.map(p => p.id);
                checkAll.checked = pageIds.every(id => state.selectedIds.has(id));
            });
        });

        // View
        document.querySelectorAll('.btn-view').forEach(btn => {
            btn.addEventListener('click', function () {
                openDetailModal(parseInt(this.dataset.id));
            });
        });

        // Edit
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', function () {
                openEditModal(parseInt(this.dataset.id));
            });
        });

        // Clone
        document.querySelectorAll('.btn-clone').forEach(btn => {
            btn.addEventListener('click', function () {
                cloneProduct(parseInt(this.dataset.id));
            });
        });

        // Delete
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', function () {
                deleteProduct(parseInt(this.dataset.id));
            });
        });
    }

    // ========================================
    // BULK ACTIONS
    // ========================================
    function updateBulkActions() {
        const count = state.selectedIds.size;
        selectedCount.textContent = count;
        bulkActions.style.display = count > 0 ? 'flex' : 'none';
        btnCopySelected.disabled = count === 0;
    }

    // ========================================
    // DETAIL MODAL (via API)
    // ========================================
    async function openDetailModal(id) {
        // First try local cache, then fetch from API
        let product = products.find(p => p.id === id);

        if (!product) {
            try {
                const response = await apiCall(`${API_BASE}/${id}`);
                const p = response.data;
                product = {
                    id: p.id, code: p.code, name: p.name, description: p.description,
                    category: p.category?.name || 'Uncategorized', image: p.image,
                    price: p.price, stock: p.stock, sku: p.sku, qty: p.qty,
                    status: p.status, material: p.material, dimensions: p.dimensions,
                    color: p.color, rating: p.rating
                };
            } catch (error) {
                showToast('Không thể tải chi tiết sản phẩm', 'danger');
                return;
            }
        }

        const body = document.getElementById('detailModalBody');
        body.innerHTML = `
            <div class="detail-product-header">
                <div class="detail-product-image">${renderProductImage(product.image, product.name)}</div>
                <div>
                    <div class="detail-product-name">${product.name}</div>
                    <div class="detail-product-code">${product.code}</div>
                </div>
            </div>
            <div class="detail-grid">
                <div class="detail-item full-width">
                    <span class="detail-label">Description</span>
                    <span class="detail-value">${product.description}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Category</span>
                    <span class="detail-value">${product.category}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Price</span>
                    <span class="detail-value">${formatPrice(product.price)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Stock</span>
                    <span class="detail-value">${product.stock} units</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">SKU</span>
                    <span class="detail-value">${product.sku}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Quantity Sold</span>
                    <span class="detail-value">${Number(product.qty).toLocaleString()}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Status</span>
                    <span class="detail-value"><span class="status-badge ${getStatusClass(product.status)}">${product.status}</span></span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Material</span>
                    <span class="detail-value">${product.material}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Dimensions</span>
                    <span class="detail-value">${product.dimensions}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Color</span>
                    <span class="detail-value">${product.color}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Rating</span>
                    <span class="detail-value">${renderStars(product.rating)}</span>
                </div>
            </div>
        `;

        detailModal.classList.add('show');
    }

    // ========================================
    // EDIT / ADD MODAL
    // ========================================
    function openEditModal(id = null) {
        const titleEl = document.getElementById('editModalTitle');
        if (id) {
            const product = products.find(p => p.id === id);
            if (!product) return;
            titleEl.innerHTML = '<i class="fas fa-edit"></i> Edit Product';
            document.getElementById('editId').value = product.id;
            document.getElementById('editCode').value = product.code;
            document.getElementById('editName').value = product.name;
            document.getElementById('editDescription').value = product.description;
            document.getElementById('editCategory').value = product.category;
            document.getElementById('editPrice').value = product.price;
            document.getElementById('editStock').value = product.stock;
            document.getElementById('editSKU').value = product.sku;
            document.getElementById('editQty').value = product.qty;
            document.getElementById('editStatus').value = product.status;
            document.getElementById('editMaterial').value = product.material;
            document.getElementById('editDimensions').value = product.dimensions;
            document.getElementById('editColor').value = product.color;
        } else {
            titleEl.innerHTML = '<i class="fas fa-plus-circle"></i> Add New Product';
            document.getElementById('editForm').reset();
            document.getElementById('editId').value = '';
        }

        editModal.classList.add('show');
    }

    // ========================================
    // SAVE PRODUCT (CREATE / UPDATE via API)
    // ========================================
    async function saveProduct() {
        const id = document.getElementById('editId').value;
        const name = document.getElementById('editName').value.trim();

        if (!name) {
            showToast('Tên sản phẩm là bắt buộc!', 'warning');
            return;
        }

        // Map category name to categoryId
        const categoryName = document.getElementById('editCategory').value;
        const categoryMap = {
            'Sofa': 1, 'Table': 2, 'Bed': 3, 'Chair': 4, 'Shelf': 5,
            'Cabinet': 6, 'Desk': 7, 'Lighting': 8, 'Decor': 9
        };

        const productData = {
            code: document.getElementById('editCode').value.trim(),
            name: name,
            description: document.getElementById('editDescription').value.trim(),
            categoryId: categoryMap[categoryName] || null,
            price: parseFloat(document.getElementById('editPrice').value) || 0,
            stock: parseInt(document.getElementById('editStock').value) || 0,
            sku: document.getElementById('editSKU').value.toString().trim(),
            qty: parseInt(document.getElementById('editQty').value) || 0,
            status: document.getElementById('editStatus').value,
            material: document.getElementById('editMaterial').value.trim(),
            dimensions: document.getElementById('editDimensions').value.trim(),
            color: document.getElementById('editColor').value.trim(),
            rating: 0
        };

        // Show loading on save button
        const saveBtn = document.getElementById('saveEditBtn');
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang lưu...';
        saveBtn.disabled = true;

        try {
            if (id) {
                // UPDATE via PUT API
                await apiCall(`${API_BASE}/${id}`, {
                    method: 'PUT',
                    body: JSON.stringify(productData)
                });
                showToast(`Sản phẩm "${name}" đã được cập nhật!`, 'success');
            } else {
                // CREATE via POST API
                await apiCall(API_BASE, {
                    method: 'POST',
                    body: JSON.stringify(productData)
                });
                showToast(`Sản phẩm "${name}" đã được thêm mới!`, 'success');
            }

            closeModal(editModal);
            await fetchProducts(); // Reload data from API
        } catch (error) {
            showToast('Lỗi khi lưu sản phẩm: ' + error.message, 'danger');
        } finally {
            saveBtn.innerHTML = originalText;
            saveBtn.disabled = false;
        }
    }

    // ========================================
    // CLONE PRODUCT (via API)
    // ========================================
    async function cloneProduct(id) {
        const product = products.find(p => p.id === id);
        if (!product) return;

        const categoryMap = {
            'Sofa': 1, 'Table': 2, 'Bed': 3, 'Chair': 4, 'Shelf': 5,
            'Cabinet': 6, 'Desk': 7, 'Lighting': 8, 'Decor': 9
        };

        try {
            const cloneData = {
                code: product.code + '-C',
                name: product.name + ' (Copy)',
                description: product.description,
                categoryId: product.categoryId || categoryMap[product.category] || null,
                image: product.image,
                price: product.price,
                stock: product.stock,
                sku: product.sku + '-C',
                qty: product.qty,
                status: product.status,
                material: product.material,
                dimensions: product.dimensions,
                color: product.color,
                rating: product.rating
            };

            await apiCall(API_BASE, {
                method: 'POST',
                body: JSON.stringify(cloneData)
            });

            showToast(`Sản phẩm "${product.name}" đã được nhân bản!`, 'success');
            await fetchProducts();
        } catch (error) {
            showToast('Lỗi khi nhân bản sản phẩm: ' + error.message, 'danger');
        }
    }

    async function cloneSelectedProducts() {
        if (state.selectedIds.size === 0) return;

        const ids = Array.from(state.selectedIds);
        let successCount = 0;

        for (const id of ids) {
            try {
                await cloneProduct(id);
                successCount++;
            } catch (e) { /* continue */ }
        }

        state.selectedIds.clear();
        if (successCount > 0) {
            showToast(`${successCount} sản phẩm đã được nhân bản!`, 'success');
        }
        await fetchProducts();
    }

    // ========================================
    // DELETE PRODUCT (via API)
    // ========================================
    async function deleteProduct(id) {
        const product = products.find(p => p.id === id);
        if (!product) return;

        if (!confirm(`Bạn có chắc muốn xóa "${product.name}"?`)) return;

        try {
            await apiCall(`${API_BASE}/${id}`, { method: 'DELETE' });
            state.selectedIds.delete(id);
            showToast(`Sản phẩm "${product.name}" đã được xóa!`, 'danger');
            await fetchProducts();
        } catch (error) {
            showToast('Lỗi khi xóa sản phẩm: ' + error.message, 'danger');
        }
    }

    async function deleteSelectedProducts() {
        if (state.selectedIds.size === 0) return;

        if (!confirm(`Bạn có chắc muốn xóa ${state.selectedIds.size} sản phẩm?`)) return;

        const ids = Array.from(state.selectedIds);
        let successCount = 0;

        for (const id of ids) {
            try {
                await apiCall(`${API_BASE}/${id}`, { method: 'DELETE' });
                successCount++;
            } catch (e) { /* continue */ }
        }

        state.selectedIds.clear();
        showToast(`${successCount} sản phẩm đã được xóa!`, 'danger');
        await fetchProducts();
    }

    // ========================================
    // EXPORT (fetch all for export)
    // ========================================
    async function exportData(format) {
        showToast('Đang chuẩn bị dữ liệu xuất...', 'info');

        try {
            // Fetch all products for export (larger page size)
            const params = new URLSearchParams({
                page: 1,
                pageSize: 10000,
                sortBy: state.sortField || 'createdAt',
                sortDir: state.sortDirection
            });
            if (state.searchQuery) params.set('search', state.searchQuery);
            if (state.filterStatus) params.set('status', state.filterStatus);

            const response = await apiCall(`${API_BASE}?${params.toString()}`);
            let filtered = response.data || [];

            // Apply client-side filters
            if (state.filterCategory) {
                filtered = filtered.filter(p => p.category === state.filterCategory);
            }
            if (state.filterStock) {
                if (state.filterStock === 'instock') filtered = filtered.filter(p => p.stock > 20);
                else if (state.filterStock === 'low') filtered = filtered.filter(p => p.stock > 0 && p.stock <= 20);
                else if (state.filterStock === 'outofstock') filtered = filtered.filter(p => p.stock === 0);
            }

            let content, filename, mimeType;

            switch (format) {
                case 'json':
                    content = JSON.stringify(filtered, null, 2);
                    filename = 'products.json';
                    mimeType = 'application/json';
                    break;

                case 'csv':
                case 'excel':
                    const headers = ['Code', 'Name', 'Description', 'Category', 'Price', 'Stock', 'SKU', 'QTY', 'Status', 'Material', 'Dimensions', 'Color', 'Rating'];
                    let csv = headers.join(',') + '\n';
                    filtered.forEach(p => {
                        csv += [
                            `"${p.code}"`, `"${p.name}"`, `"${p.description || ''}"`, `"${p.category || ''}"`,
                            p.price, p.stock, `"${p.sku}"`, p.qty, `"${p.status}"`,
                            `"${p.material || ''}"`, `"${p.dimensions || ''}"`, `"${p.color || ''}"`, p.rating
                        ].join(',') + '\n';
                    });
                    content = csv;
                    filename = format === 'excel' ? 'products.xlsx' : 'products.csv';
                    mimeType = 'text/csv';
                    break;

                case 'xml':
                    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<Products>\n';
                    filtered.forEach(p => {
                        xml += '  <Product>\n';
                        Object.keys(p).forEach(key => {
                            xml += `    <${key}>${p[key]}</${key}>\n`;
                        });
                        xml += '  </Product>\n';
                    });
                    xml += '</Products>';
                    content = xml;
                    filename = 'products.xml';
                    mimeType = 'application/xml';
                    break;

                case 'pdf':
                    showToast('Xuất PDF cần thư viện server-side. Dữ liệu đã được sao chép vào clipboard.', 'info');
                    navigator.clipboard.writeText(JSON.stringify(filtered, null, 2));
                    return;

                default:
                    return;
            }

            const blob = new Blob([content], { type: mimeType });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.click();
            URL.revokeObjectURL(url);

            showToast(`Dữ liệu đã xuất thành ${filename}!`, 'success');
        } catch (error) {
            showToast('Lỗi khi xuất dữ liệu: ' + error.message, 'danger');
        }
    }

    // ========================================
    // MODAL HELPERS
    // ========================================
    function closeModal(modal) {
        modal.classList.remove('show');
    }

    // Close detail modal
    document.getElementById('closeDetailModal').addEventListener('click', () => closeModal(detailModal));
    document.getElementById('closeDetailBtn').addEventListener('click', () => closeModal(detailModal));

    // Close edit modal
    document.getElementById('closeEditModal').addEventListener('click', () => closeModal(editModal));
    document.getElementById('cancelEditBtn').addEventListener('click', () => closeModal(editModal));
    document.getElementById('saveEditBtn').addEventListener('click', saveProduct);

    // Close shortcuts modal
    document.getElementById('closeShortcutsModal').addEventListener('click', () => closeModal(shortcutsModal));
    document.getElementById('closeShortcutsBtn').addEventListener('click', () => closeModal(shortcutsModal));

    // Close on overlay click
    [detailModal, editModal, shortcutsModal].forEach(modal => {
        modal.addEventListener('click', function (e) {
            if (e.target === this) closeModal(this);
        });
    });

    // ========================================
    // EVENT LISTENERS
    // ========================================

    // Search (debounced API call)
    let searchTimeout;
    searchInput.addEventListener('input', function () {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            state.searchQuery = this.value.trim();
            state.currentPage = 1;
            fetchProducts();
        }, 400);
    });

    // Filters
    filterStatus.addEventListener('change', function () {
        state.filterStatus = this.value;
        state.currentPage = 1;
        fetchProducts();
    });

    filterCategory.addEventListener('change', function () {
        state.filterCategory = this.value;
        state.currentPage = 1;
        fetchProducts();
    });

    filterStock.addEventListener('change', function () {
        state.filterStock = this.value;
        state.currentPage = 1;
        fetchProducts();
    });

    // Items per page
    itemsPerPage.addEventListener('change', function () {
        state.itemsPerPage = parseInt(this.value);
        state.currentPage = 1;
        fetchProducts();
    });

    // Check all
    checkAll.addEventListener('change', function () {
        products.forEach(p => {
            if (this.checked) {
                state.selectedIds.add(p.id);
            } else {
                state.selectedIds.delete(p.id);
            }
        });
        renderTable(products);
    });

    // Sort columns
    document.querySelectorAll('.sortable').forEach(th => {
        th.addEventListener('click', function () {
            const fieldMap = {
                'code': 'code', 'name': 'name', 'category': 'category',
                'sku': 'sku', 'price': 'price', 'qty': 'qty',
                'status': 'status'
            };
            const field = fieldMap[this.dataset.sort] || this.dataset.sort;

            if (state.sortField === field) {
                state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                state.sortField = field;
                state.sortDirection = 'asc';
            }

            document.querySelectorAll('.sortable').forEach(h => h.classList.remove('sort-asc', 'sort-desc'));
            this.classList.add(state.sortDirection === 'asc' ? 'sort-asc' : 'sort-desc');

            fetchProducts();
        });
    });

    // Add product
    btnAddProduct.addEventListener('click', () => window.location.href = '/Shop/AddProduct');

    // Copy selected
    btnCopySelected.addEventListener('click', cloneSelectedProducts);
    document.getElementById('btnBulkCopy').addEventListener('click', cloneSelectedProducts);
    document.getElementById('btnBulkDelete').addEventListener('click', deleteSelectedProducts);
    document.getElementById('btnDeselectAll').addEventListener('click', function () {
        state.selectedIds.clear();
        renderTable(products);
    });

    // ========================================
    // DROPDOWN TOGGLES
    // ========================================
    document.querySelectorAll('.dropdown').forEach(dropdown => {
        const btn = dropdown.querySelector('.btn-toolbar, .btn-export');
        const menu = dropdown.querySelector('.dropdown-menu');

        if (btn && menu) {
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                document.querySelectorAll('.dropdown-menu.show').forEach(d => {
                    if (d !== menu) d.classList.remove('show');
                });
                menu.classList.toggle('show');
            });
        }
    });

    // Close dropdowns on outside click
    document.addEventListener('click', function () {
        document.querySelectorAll('.dropdown-menu.show').forEach(d => d.classList.remove('show'));
    });

    // Prevent close on dropdown menu click
    document.querySelectorAll('.dropdown-menu').forEach(menu => {
        menu.addEventListener('click', e => e.stopPropagation());
    });

    // Export buttons
    document.querySelectorAll('[data-export]').forEach(btn => {
        btn.addEventListener('click', function () {
            exportData(this.dataset.export);
            this.closest('.dropdown-menu').classList.remove('show');
        });
    });

    // Column toggle checkboxes
    document.querySelectorAll('.column-toggle-item input').forEach(cb => {
        cb.addEventListener('change', function () {
            const column = this.dataset.column;
            if (this.checked) {
                state.visibleColumns.add(column);
            } else {
                state.visibleColumns.delete(column);
            }
            updateColumnVisibility();
        });
    });

    // ========================================
    // KEYBOARD SHORTCUTS
    // ========================================
    document.addEventListener('keydown', function (e) {
        if (e.altKey && e.key.toLowerCase() === 'n') {
            e.preventDefault();
            window.location.href = '/Shop/AddProduct';
        }

        if (e.altKey && e.key.toLowerCase() === 's') {
            e.preventDefault();
            if (editModal.classList.contains('show')) saveProduct();
        }

        if (e.altKey && e.key.toLowerCase() === 'h') {
            e.preventDefault();
            const menu = document.getElementById('columnMenu');
            document.querySelectorAll('.dropdown-menu.show').forEach(d => {
                if (d !== menu) d.classList.remove('show');
            });
            menu.classList.toggle('show');
        }

        if (e.altKey && e.key.toLowerCase() === 'f') {
            e.preventDefault();
            searchInput.focus();
        }

        if (e.altKey && e.key.toLowerCase() === 'e') {
            e.preventDefault();
            const menu = document.querySelector('.export-dropdown');
            document.querySelectorAll('.dropdown-menu.show').forEach(d => {
                if (d !== menu) d.classList.remove('show');
            });
            menu.classList.toggle('show');
        }

        if (e.altKey && e.key.toLowerCase() === 'c') {
            e.preventDefault();
            if (state.selectedIds.size > 0) {
                cloneSelectedProducts();
            } else {
                showToast('Chưa chọn sản phẩm nào để sao chép!', 'warning');
            }
        }

        if (e.altKey && e.key.toLowerCase() === 'a') {
            e.preventDefault();
            checkAll.checked = true;
            checkAll.dispatchEvent(new Event('change'));
        }

        if (e.altKey && e.key.toLowerCase() === 'd') {
            e.preventDefault();
            state.selectedIds.clear();
            renderTable(products);
        }

        if (e.key === 'Escape') {
            if (editModal.classList.contains('show')) closeModal(editModal);
            else if (detailModal.classList.contains('show')) closeModal(detailModal);
            else if (shortcutsModal.classList.contains('show')) closeModal(shortcutsModal);
            else { state.selectedIds.clear(); renderTable(products); }
        }

        if (e.key === '?' && !e.altKey && !e.ctrlKey) {
            const tag = document.activeElement.tagName.toLowerCase();
            if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
                e.preventDefault();
                shortcutsModal.classList.add('show');
            }
        }
    });

    // ========================================
    // INITIAL LOAD - FETCH FROM API
    // ========================================
    fetchProducts();

    setTimeout(() => {
        showToast('Nhấn <b>?</b> để xem phím tắt', 'info');
    }, 1500);

});
