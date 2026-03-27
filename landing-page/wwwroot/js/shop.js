/* ============================================
   SHOP PAGE - JAVASCRIPT FUNCTIONALITY
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {

    // ========================================
    // DATA & STATE
    // ========================================
    let products = [];
    try {
        products = JSON.parse(JSON.stringify(serverProducts)).map(p => ({
            id: p.Id || p.id,
            code: p.Code || p.code || '',
            name: p.Name || p.name || '',
            description: p.Description || p.description || '',
            category: p.Category || p.category || '',
            image: p.Image || p.image || '📦',
            price: p.Price || p.price || 0,
            stock: p.Stock || p.stock || 0,
            sku: p.SKU || p.sku || p.Sku || 0,
            qty: p.Qty || p.qty || 0,
            status: p.Status || p.status || 'Active',
            material: p.Material || p.material || '',
            dimensions: p.Dimensions || p.dimensions || '',
            color: p.Color || p.color || '',
            rating: p.Rating || p.rating || 0,
            createdDate: p.CreatedDate || p.createdDate || new Date().toISOString()
        }));
    } catch (e) {
        console.error('Error parsing products:', e);
    }

    let state = {
        currentPage: 1,
        itemsPerPage: 15,
        sortField: null,
        sortDirection: 'asc',
        searchQuery: '',
        filterStatus: '',
        filterCategory: '',
        filterStock: '',
        selectedIds: new Set(),
        visibleColumns: new Set(['code', 'product', 'category', 'stock', 'sku', 'price', 'qty', 'status']),
        nextId: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1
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
    // HELPER FUNCTIONS
    // ========================================
    function getCategoryClass(category) {
        const map = {
            'Sofa': 'cat-sofa',
            'Table': 'cat-table',
            'Bed': 'cat-bed',
            'Chair': 'cat-chair',
            'Shelf': 'cat-shelf',
            'Cabinet': 'cat-cabinet',
            'Desk': 'cat-desk',
            'Lighting': 'cat-lighting',
            'Decor': 'cat-decor'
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
        const map = {
            'Publish': 'status-publish',
            'Inactive': 'status-inactive',
            'Scheduled': 'status-scheduled'
        };
        return map[status] || 'status-publish';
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
        const icons = {
            success: 'fas fa-check-circle',
            warning: 'fas fa-exclamation-triangle',
            danger: 'fas fa-times-circle',
            info: 'fas fa-info-circle'
        };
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
    // FILTERING & SORTING
    // ========================================
    function getFilteredProducts() {
        let filtered = [...products];

        // Search
        if (state.searchQuery) {
            const q = state.searchQuery.toLowerCase();
            filtered = filtered.filter(p =>
                p.name.toLowerCase().includes(q) ||
                p.description.toLowerCase().includes(q) ||
                p.code.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q) ||
                p.material.toLowerCase().includes(q) ||
                p.color.toLowerCase().includes(q) ||
                String(p.sku).includes(q)
            );
        }

        // Status filter
        if (state.filterStatus) {
            filtered = filtered.filter(p => p.status === state.filterStatus);
        }

        // Category filter
        if (state.filterCategory) {
            filtered = filtered.filter(p => p.category === state.filterCategory);
        }

        // Stock filter
        if (state.filterStock) {
            if (state.filterStock === 'instock') filtered = filtered.filter(p => p.stock > 20);
            else if (state.filterStock === 'low') filtered = filtered.filter(p => p.stock > 0 && p.stock <= 20);
            else if (state.filterStock === 'outofstock') filtered = filtered.filter(p => p.stock === 0);
        }

        // Sort
        if (state.sortField) {
            filtered.sort((a, b) => {
                let aVal = a[state.sortField];
                let bVal = b[state.sortField];
                if (typeof aVal === 'string') aVal = aVal.toLowerCase();
                if (typeof bVal === 'string') bVal = bVal.toLowerCase();
                if (aVal < bVal) return state.sortDirection === 'asc' ? -1 : 1;
                if (aVal > bVal) return state.sortDirection === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return filtered;
    }

    // ========================================
    // RENDER TABLE
    // ========================================
    function renderTable() {
        const filtered = getFilteredProducts();
        const totalItems = filtered.length;
        const totalPages = Math.ceil(totalItems / state.itemsPerPage);
        if (state.currentPage > totalPages) state.currentPage = Math.max(1, totalPages);

        const startIndex = (state.currentPage - 1) * state.itemsPerPage;
        const endIndex = Math.min(startIndex + state.itemsPerPage, totalItems);
        const pageItems = filtered.slice(startIndex, endIndex);

        // Build table rows
        let html = '';
        if (pageItems.length === 0) {
            html = `<tr><td colspan="14" class="empty-state"><i class="fas fa-box-open"></i><p>No products found</p></td></tr>`;
        } else {
            pageItems.forEach(p => {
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
                    <td class="col-qty" data-column="qty">${p.qty.toLocaleString()}</td>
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

        // Update column visibility
        updateColumnVisibility();

        // Update showing info
        if (totalItems === 0) {
            showingInfo.textContent = 'No entries found';
        } else {
            showingInfo.textContent = `Displaying ${startIndex + 1} to ${endIndex} of ${totalItems} entries`;
        }

        // Render pagination
        renderPagination(totalPages);

        // Update bulk actions
        updateBulkActions();

        // Update check all
        const pageIds = pageItems.map(p => p.id);
        const allChecked = pageIds.length > 0 && pageIds.every(id => state.selectedIds.has(id));
        checkAll.checked = allChecked;

        // Bind row events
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

        // Bind pagination events
        paginationEl.querySelectorAll('.page-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                if (!this.disabled) {
                    state.currentPage = parseInt(this.dataset.page);
                    renderTable();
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

                const filtered = getFilteredProducts();
                const startIndex = (state.currentPage - 1) * state.itemsPerPage;
                const endIndex = Math.min(startIndex + state.itemsPerPage, filtered.length);
                const pageItems = filtered.slice(startIndex, endIndex);
                const pageIds = pageItems.map(p => p.id);
                checkAll.checked = pageIds.every(id => state.selectedIds.has(id));
            });
        });

        // View
        document.querySelectorAll('.btn-view').forEach(btn => {
            btn.addEventListener('click', function () {
                const id = parseInt(this.dataset.id);
                openDetailModal(id);
            });
        });

        // Edit
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', function () {
                const id = parseInt(this.dataset.id);
                openEditModal(id);
            });
        });

        // Clone
        document.querySelectorAll('.btn-clone').forEach(btn => {
            btn.addEventListener('click', function () {
                const id = parseInt(this.dataset.id);
                cloneProduct(id);
            });
        });

        // Delete
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', function () {
                const id = parseInt(this.dataset.id);
                deleteProduct(id);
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
    // DETAIL MODAL
    // ========================================
    function openDetailModal(id) {
        const product = products.find(p => p.id === id);
        if (!product) return;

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
                    <span class="detail-value">${product.qty.toLocaleString()}</span>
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
            document.getElementById('editCode').value = 'FRN-' + String(state.nextId).padStart(3, '0');
        }

        editModal.classList.add('show');
    }

    function saveProduct() {
        const id = document.getElementById('editId').value;
        const productData = {
            code: document.getElementById('editCode').value.trim(),
            name: document.getElementById('editName').value.trim(),
            description: document.getElementById('editDescription').value.trim(),
            category: document.getElementById('editCategory').value,
            price: parseFloat(document.getElementById('editPrice').value) || 0,
            stock: parseInt(document.getElementById('editStock').value) || 0,
            sku: parseInt(document.getElementById('editSKU').value) || 0,
            qty: parseInt(document.getElementById('editQty').value) || 0,
            status: document.getElementById('editStatus').value,
            material: document.getElementById('editMaterial').value.trim(),
            dimensions: document.getElementById('editDimensions').value.trim(),
            color: document.getElementById('editColor').value.trim()
        };

        if (!productData.name) {
            showToast('Product name is required!', 'warning');
            return;
        }

        if (id) {
            // Update existing
            const idx = products.findIndex(p => p.id === parseInt(id));
            if (idx !== -1) {
                Object.assign(products[idx], productData);
                showToast(`Product "${productData.name}" updated successfully!`, 'success');
            }
        } else {
            // Add new
            const newProduct = {
                ...productData,
                id: state.nextId++,
                image: '',
                rating: 0,
                createdDate: new Date().toISOString()
            };
            products.push(newProduct);
            showToast(`Product "${productData.name}" added successfully!`, 'success');
        }

        closeModal(editModal);
        renderTable();
    }

    // ========================================
    // CLONE PRODUCT
    // ========================================
    function cloneProduct(id) {
        const product = products.find(p => p.id === id);
        if (!product) return;

        const clone = {
            ...product,
            id: state.nextId++,
            code: 'FRN-' + String(state.nextId - 1).padStart(3, '0'),
            name: product.name + ' (Copy)'
        };
        products.push(clone);
        showToast(`Product "${product.name}" cloned successfully!`, 'success');
        renderTable();
    }

    function cloneSelectedProducts() {
        if (state.selectedIds.size === 0) return;

        const ids = Array.from(state.selectedIds);
        let count = 0;
        ids.forEach(id => {
            const product = products.find(p => p.id === id);
            if (product) {
                const clone = {
                    ...product,
                    id: state.nextId++,
                    code: 'FRN-' + String(state.nextId - 1).padStart(3, '0'),
                    name: product.name + ' (Copy)'
                };
                products.push(clone);
                count++;
            }
        });

        state.selectedIds.clear();
        showToast(`${count} product(s) cloned successfully!`, 'success');
        renderTable();
    }

    // ========================================
    // DELETE PRODUCT
    // ========================================
    function deleteProduct(id) {
        const product = products.find(p => p.id === id);
        if (!product) return;

        if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
            products = products.filter(p => p.id !== id);
            state.selectedIds.delete(id);
            showToast(`Product "${product.name}" deleted!`, 'danger');
            renderTable();
        }
    }

    function deleteSelectedProducts() {
        if (state.selectedIds.size === 0) return;

        if (confirm(`Are you sure you want to delete ${state.selectedIds.size} product(s)?`)) {
            const count = state.selectedIds.size;
            products = products.filter(p => !state.selectedIds.has(p.id));
            state.selectedIds.clear();
            showToast(`${count} product(s) deleted!`, 'danger');
            renderTable();
        }
    }

    // ========================================
    // EXPORT
    // ========================================
    function exportData(format) {
        const filtered = getFilteredProducts();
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
                        `"${p.code}"`, `"${p.name}"`, `"${p.description}"`, `"${p.category}"`,
                        p.price, p.stock, p.sku, p.qty, `"${p.status}"`,
                        `"${p.material}"`, `"${p.dimensions}"`, `"${p.color}"`, p.rating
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
                showToast('PDF export requires a server-side library. Data copied to clipboard instead.', 'info');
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

        showToast(`Data exported as ${filename}!`, 'success');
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

    // Search
    let searchTimeout;
    searchInput.addEventListener('input', function () {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            state.searchQuery = this.value.trim();
            state.currentPage = 1;
            renderTable();
        }, 300);
    });

    // Filters
    filterStatus.addEventListener('change', function () {
        state.filterStatus = this.value;
        state.currentPage = 1;
        renderTable();
    });

    filterCategory.addEventListener('change', function () {
        state.filterCategory = this.value;
        state.currentPage = 1;
        renderTable();
    });

    filterStock.addEventListener('change', function () {
        state.filterStock = this.value;
        state.currentPage = 1;
        renderTable();
    });

    // Items per page
    itemsPerPage.addEventListener('change', function () {
        state.itemsPerPage = parseInt(this.value);
        state.currentPage = 1;
        renderTable();
    });

    // Check all
    checkAll.addEventListener('change', function () {
        const filtered = getFilteredProducts();
        const startIndex = (state.currentPage - 1) * state.itemsPerPage;
        const endIndex = Math.min(startIndex + state.itemsPerPage, filtered.length);
        const pageItems = filtered.slice(startIndex, endIndex);

        pageItems.forEach(p => {
            if (this.checked) {
                state.selectedIds.add(p.id);
            } else {
                state.selectedIds.delete(p.id);
            }
        });
        renderTable();
    });

    // Sort columns
    document.querySelectorAll('.sortable').forEach(th => {
        th.addEventListener('click', function () {
            const field = this.dataset.sort;
            if (state.sortField === field) {
                state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                state.sortField = field;
                state.sortDirection = 'asc';
            }

            document.querySelectorAll('.sortable').forEach(h => h.classList.remove('sort-asc', 'sort-desc'));
            this.classList.add(state.sortDirection === 'asc' ? 'sort-asc' : 'sort-desc');

            renderTable();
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
        renderTable();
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
                // Close other dropdowns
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
        // Alt + N: Add new product
        if (e.altKey && e.key.toLowerCase() === 'n') {
            e.preventDefault();
            window.location.href = '/Shop/AddProduct';
        }

        // Alt + S: Save (when edit modal is open)
        if (e.altKey && e.key.toLowerCase() === 's') {
            e.preventDefault();
            if (editModal.classList.contains('show')) {
                saveProduct();
            }
        }

        // Alt + H: Toggle column visibility dropdown
        if (e.altKey && e.key.toLowerCase() === 'h') {
            e.preventDefault();
            const menu = document.getElementById('columnMenu');
            document.querySelectorAll('.dropdown-menu.show').forEach(d => {
                if (d !== menu) d.classList.remove('show');
            });
            menu.classList.toggle('show');
        }

        // Alt + F: Focus search
        if (e.altKey && e.key.toLowerCase() === 'f') {
            e.preventDefault();
            searchInput.focus();
        }

        // Alt + E: Open export dropdown
        if (e.altKey && e.key.toLowerCase() === 'e') {
            e.preventDefault();
            const menu = document.querySelector('.export-dropdown');
            document.querySelectorAll('.dropdown-menu.show').forEach(d => {
                if (d !== menu) d.classList.remove('show');
            });
            menu.classList.toggle('show');
        }

        // Alt + C: Copy selected
        if (e.altKey && e.key.toLowerCase() === 'c') {
            e.preventDefault();
            if (state.selectedIds.size > 0) {
                cloneSelectedProducts();
            } else {
                showToast('No products selected to copy!', 'warning');
            }
        }

        // Alt + A: Select all on current page
        if (e.altKey && e.key.toLowerCase() === 'a') {
            e.preventDefault();
            checkAll.checked = true;
            checkAll.dispatchEvent(new Event('change'));
        }

        // Alt + D: Deselect all
        if (e.altKey && e.key.toLowerCase() === 'd') {
            e.preventDefault();
            state.selectedIds.clear();
            renderTable();
        }

        // Escape: Close modals / deselect
        if (e.key === 'Escape') {
            if (editModal.classList.contains('show')) {
                closeModal(editModal);
            } else if (detailModal.classList.contains('show')) {
                closeModal(detailModal);
            } else if (shortcutsModal.classList.contains('show')) {
                closeModal(shortcutsModal);
            } else {
                state.selectedIds.clear();
                renderTable();
            }
        }

        // ? key: Show shortcuts help
        if (e.key === '?' && !e.altKey && !e.ctrlKey) {
            const tag = document.activeElement.tagName.toLowerCase();
            if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
                e.preventDefault();
                shortcutsModal.classList.add('show');
            }
        }
    });

    // ========================================
    // INITIAL RENDER
    // ========================================
    renderTable();

    // Show keyboard shortcuts hint
    setTimeout(() => {
        showToast('Press <b>?</b> to view keyboard shortcuts', 'info');
    }, 1500);

});
