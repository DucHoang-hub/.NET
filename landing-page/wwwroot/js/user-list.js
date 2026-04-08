/* ============================================
   USER LIST - JavaScript
   Full CRUD with API integration
   ============================================ */

(() => {
    'use strict';

    const API = '/api/v1/users';
    const avatarColors = ['#7367f0', '#28c76f', '#ff9f43', '#ea5455', '#00cfe8', '#a855f7', '#f472b6', '#fb923c'];

    // State
    let currentPage = 1;
    let pageSize = 10;
    let totalUsers = 0;
    let totalPages = 0;
    let deleteTargetId = null;
    let roles = [];
    let searchDebounce = null;

    // DOM
    const userTableBody = document.getElementById('userTableBody');
    const paginationInfo = document.getElementById('paginationInfo');
    const paginationControls = document.getElementById('paginationControls');
    const toast = document.getElementById('userToast');
    const toastMsg = document.getElementById('userToastMessage');

    // ===== Helpers =====
    function getInitials(name) {
        if (!name) return '?';
        return name.split(' ').map(w => w[0]).join('').toUpperCase().substring(0, 2);
    }

    function getAvatarColor(name) {
        if (!name) return avatarColors[0];
        let hash = 0;
        for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
        return avatarColors[Math.abs(hash) % avatarColors.length];
    }

    function escapeHtml(t) {
        const d = document.createElement('div');
        d.textContent = t || '';
        return d.innerHTML;
    }

    function showToast(msg) {
        if (!toast || !toastMsg) return;
        toastMsg.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    function getRoleIcon(role) {
        const r = (role || '').toLowerCase();
        const map = {
            admin: { icon: 'fas fa-user-shield', cls: 'role-admin' },
            editor: { icon: 'fas fa-edit', cls: 'role-editor' },
            user: { icon: 'fas fa-user', cls: 'role-user' },
            manager: { icon: 'fas fa-user-tie', cls: 'role-manager' },
            maintainer: { icon: 'fas fa-wrench', cls: 'role-maintainer' },
            subscriber: { icon: 'fas fa-user-check', cls: 'role-subscriber' },
            author: { icon: 'fas fa-pencil-alt', cls: 'role-author' }
        };
        return map[r] || { icon: 'fas fa-user', cls: 'role-user' };
    }

    // ===== API Calls =====
    async function fetchUsers() {
        const role = document.getElementById('filterRole')?.value || '';
        const plan = document.getElementById('filterPlan')?.value || '';
        const status = document.getElementById('filterStatus')?.value || '';
        const search = document.getElementById('userSearch')?.value || '';

        const params = new URLSearchParams({ page: currentPage, pageSize });
        if (role) params.append('role', role);
        if (plan) params.append('plan', plan);
        if (status) params.append('status', status);
        if (search) params.append('search', search);

        try {
            userTableBody.innerHTML = '<tr><td colspan="6"><div class="table-loading"><div class="table-loading-spinner"></div></div></td></tr>';
            const res = await fetch(`${API}?${params}`);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            totalUsers = data.total;
            totalPages = data.totalPages;
            renderTable(data.data);
            renderPagination();
        } catch (err) {
            console.error('Error loading users:', err);
            userTableBody.innerHTML = '<tr><td colspan="6"><div class="table-empty"><i class="fas fa-exclamation-circle"></i>Failed to load users</div></td></tr>';
        }
    }

    async function fetchStats() {
        try {
            const res = await fetch(`${API}/stats`);
            const data = await res.json();
            document.getElementById('statTotal').textContent = data.total.toLocaleString();
            document.getElementById('statActive').textContent = data.active.toLocaleString();
            document.getElementById('statPending').textContent = data.pending.toLocaleString();
            document.getElementById('statInactive').textContent = data.inactive.toLocaleString();
        } catch (err) {
            console.error('Error loading stats:', err);
        }
    }

    async function fetchRoles() {
        try {
            const res = await fetch(`${API}/roles`);
            const data = await res.json();
            roles = data.data || [];

            // Populate filter and form dropdowns
            const filterRole = document.getElementById('filterRole');
            const inputRole = document.getElementById('inputRole');

            roles.forEach(role => {
                if (filterRole) {
                    const opt = document.createElement('option');
                    opt.value = role.name;
                    opt.textContent = role.name;
                    filterRole.appendChild(opt);
                }
                if (inputRole) {
                    const opt = document.createElement('option');
                    opt.value = role.id;
                    opt.textContent = role.name;
                    inputRole.appendChild(opt);
                }
            });
        } catch (err) {
            console.error('Error loading roles:', err);
        }
    }

    async function createUser(formData) {
        const res = await fetch(API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'Failed to create user');
        }
        return await res.json();
    }

    async function updateUser(id, formData) {
        const res = await fetch(`${API}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'Failed to update user');
        }
        return await res.json();
    }

    async function deleteUser(id) {
        const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete');
        return await res.json();
    }

    // ===== Render Table =====
    function renderTable(users) {
        if (!users || users.length === 0) {
            userTableBody.innerHTML = `
                <tr><td colspan="6">
                    <div class="table-empty">
                        <i class="fas fa-users"></i>
                        <div>No users found</div>
                    </div>
                </td></tr>`;
            paginationInfo.textContent = 'Showing 0 to 0 of 0 entries';
            return;
        }

        const start = (currentPage - 1) * pageSize + 1;
        const end = Math.min(currentPage * pageSize, totalUsers);
        paginationInfo.textContent = `Showing ${start} to ${end} of ${totalUsers} entries`;

        userTableBody.innerHTML = users.map(u => {
            const displayName = u.fullName || u.username;
            const initials = getInitials(displayName);
            const color = getAvatarColor(displayName);
            const roleInfo = getRoleIcon(u.role);
            const statusCls = (u.status || 'active').toLowerCase();

            const avatarHtml = u.avatar
                ? `<img src="${u.avatar}" alt="${escapeHtml(displayName)}" />`
                : initials;

            return `
                <tr data-user-id="${u.id}">
                    <td>
                        <div class="user-cell">
                            <div class="user-avatar" style="background: ${u.avatar ? 'transparent' : color};">${avatarHtml}</div>
                            <div class="user-info">
                                <span class="user-name">${escapeHtml(displayName)}</span>
                                <span class="user-email">${escapeHtml(u.email)}</span>
                            </div>
                        </div>
                    </td>
                    <td>
                        <div class="role-cell">
                            <div class="role-icon ${roleInfo.cls}"><i class="${roleInfo.icon}"></i></div>
                            <span>${escapeHtml(u.role || 'N/A')}</span>
                        </div>
                    </td>
                    <td>${escapeHtml(u.plan || 'N/A')}</td>
                    <td>${escapeHtml(u.billing || 'N/A')}</td>
                    <td><span class="status-badge status-${statusCls}">${escapeHtml(u.status || 'Active')}</span></td>
                    <td>
                        <div class="action-btns">
                            <button class="action-btn btn-edit" data-id="${u.id}" title="Edit">
                                <i class="fas fa-pen"></i>
                            </button>
                            <button class="action-btn btn-delete" data-id="${u.id}" title="Delete">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        // Bind row actions
        userTableBody.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', () => openEditUser(parseInt(btn.dataset.id)));
        });

        userTableBody.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', () => confirmDelete(parseInt(btn.dataset.id)));
        });
    }

    // ===== Pagination =====
    function renderPagination() {
        if (totalPages <= 1) {
            paginationControls.innerHTML = '';
            return;
        }

        let html = '';
        html += `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">
            <i class="fas fa-chevron-left"></i>
        </button>`;

        const maxVisible = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);
        if (endPage - startPage < maxVisible - 1) startPage = Math.max(1, endPage - maxVisible + 1);

        if (startPage > 1) {
            html += `<button class="page-btn" data-page="1">1</button>`;
            if (startPage > 2) html += `<span style="padding:0 4px;color:var(--text-muted);">...</span>`;
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) html += `<span style="padding:0 4px;color:var(--text-muted);">...</span>`;
            html += `<button class="page-btn" data-page="${totalPages}">${totalPages}</button>`;
        }

        html += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">
            <i class="fas fa-chevron-right"></i>
        </button>`;

        paginationControls.innerHTML = html;

        paginationControls.querySelectorAll('.page-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = parseInt(btn.dataset.page);
                if (page && page !== currentPage && page >= 1 && page <= totalPages) {
                    currentPage = page;
                    fetchUsers();
                }
            });
        });
    }

    // ===== Offcanvas =====
    function openAddUser() {
        document.getElementById('offcanvasTitle').textContent = 'Add User';
        document.getElementById('editUserId').value = '';
        document.getElementById('addUserForm').reset();
        document.getElementById('addUserPanel').classList.add('active');
        document.getElementById('offcanvasOverlay').classList.add('active');
    }

    async function openEditUser(id) {
        try {
            const res = await fetch(`${API}/${id}`);
            const result = await res.json();
            const u = result.data;

            document.getElementById('offcanvasTitle').textContent = 'Edit User';
            document.getElementById('editUserId').value = u.id;
            document.getElementById('inputFullName').value = u.fullName || '';
            document.getElementById('inputEmail').value = u.email || '';
            document.getElementById('inputPhone').value = u.phone || '';
            document.getElementById('inputCompany').value = u.company || '';
            document.getElementById('inputCountry').value = u.country || '';
            document.getElementById('inputRole').value = u.roleId || '';
            document.getElementById('inputPlan').value = u.plan || 'Basic';

            document.getElementById('addUserPanel').classList.add('active');
            document.getElementById('offcanvasOverlay').classList.add('active');
        } catch (err) {
            showToast('Failed to load user data');
        }
    }

    function closeOffcanvas() {
        document.getElementById('addUserPanel').classList.remove('active');
        document.getElementById('offcanvasOverlay').classList.remove('active');
    }

    // ===== Delete =====
    function confirmDelete(id) {
        deleteTargetId = id;
        document.getElementById('deleteModalOverlay').style.display = 'flex';
    }

    function closeDeleteModal() {
        deleteTargetId = null;
        document.getElementById('deleteModalOverlay').style.display = 'none';
    }

    // ===== Form Submit =====
    async function handleFormSubmit(e) {
        e.preventDefault();

        const editId = document.getElementById('editUserId').value;
        const formData = {
            fullName: document.getElementById('inputFullName').value.trim(),
            email: document.getElementById('inputEmail').value.trim(),
            phone: document.getElementById('inputPhone').value.trim() || null,
            company: document.getElementById('inputCompany').value.trim() || null,
            country: document.getElementById('inputCountry').value || null,
            roleId: parseInt(document.getElementById('inputRole').value) || null,
            plan: document.getElementById('inputPlan').value || 'Basic'
        };

        if (!formData.fullName || !formData.email) {
            showToast('Full name and email are required');
            return;
        }

        try {
            if (editId) {
                await updateUser(editId, formData);
                showToast('User updated successfully');
            } else {
                await createUser(formData);
                showToast('User created successfully');
            }
            closeOffcanvas();
            await fetchUsers();
            await fetchStats();
        } catch (err) {
            showToast(err.message);
        }
    }

    // ===== Export =====
    function exportData(type) {
        // Simple CSV export
        if (type === 'print') {
            window.print();
            return;
        }

        // For CSV: collect visible table data
        const rows = userTableBody.querySelectorAll('tr');
        let csv = 'Name,Email,Role,Plan,Billing,Status\n';
        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            if (cells.length >= 5) {
                const name = cells[0]?.querySelector('.user-name')?.textContent || '';
                const email = cells[0]?.querySelector('.user-email')?.textContent || '';
                const role = cells[1]?.textContent?.trim() || '';
                const plan = cells[2]?.textContent?.trim() || '';
                const billing = cells[3]?.textContent?.trim() || '';
                const status = cells[4]?.textContent?.trim() || '';
                csv += `"${name}","${email}","${role}","${plan}","${billing}","${status}"\n`;
            }
        });

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `user-list.${type === 'excel' ? 'csv' : type}`;
        a.click();
        URL.revokeObjectURL(url);
    }

    // ===== Events =====
    function bindEvents() {
        // Add user
        document.getElementById('btnAddUser')?.addEventListener('click', openAddUser);
        document.getElementById('btnCloseOffcanvas')?.addEventListener('click', closeOffcanvas);
        document.getElementById('btnCancelUser')?.addEventListener('click', closeOffcanvas);
        document.getElementById('offcanvasOverlay')?.addEventListener('click', closeOffcanvas);

        // Form submit
        document.getElementById('addUserForm')?.addEventListener('submit', handleFormSubmit);

        // Delete
        document.getElementById('btnConfirmDelete')?.addEventListener('click', async () => {
            if (deleteTargetId) {
                try {
                    await deleteUser(deleteTargetId);
                    showToast('User deleted successfully');
                    closeDeleteModal();
                    await fetchUsers();
                    await fetchStats();
                } catch (err) {
                    showToast('Failed to delete user');
                }
            }
        });
        document.getElementById('btnCancelDelete')?.addEventListener('click', closeDeleteModal);

        // Filters
        document.getElementById('filterRole')?.addEventListener('change', () => { currentPage = 1; fetchUsers(); });
        document.getElementById('filterPlan')?.addEventListener('change', () => { currentPage = 1; fetchUsers(); });
        document.getElementById('filterStatus')?.addEventListener('change', () => { currentPage = 1; fetchUsers(); });

        // Page size
        document.getElementById('pageSize')?.addEventListener('change', (e) => {
            pageSize = parseInt(e.target.value);
            currentPage = 1;
            fetchUsers();
        });

        // Search with debounce
        document.getElementById('userSearch')?.addEventListener('input', () => {
            clearTimeout(searchDebounce);
            searchDebounce = setTimeout(() => { currentPage = 1; fetchUsers(); }, 400);
        });

        // Export
        document.getElementById('btnExport')?.addEventListener('click', () => {
            const dd = document.getElementById('exportDropdown');
            dd.style.display = dd.style.display === 'none' ? 'block' : 'none';
        });

        document.querySelectorAll('.export-item').forEach(item => {
            item.addEventListener('click', () => {
                exportData(item.dataset.type);
                document.getElementById('exportDropdown').style.display = 'none';
            });
        });

        // Close dropdowns on outside click
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.export-dropdown-wrap')) {
                document.getElementById('exportDropdown').style.display = 'none';
            }
        });

        // Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeOffcanvas();
                closeDeleteModal();
            }
        });
    }

    // ===== Init =====
    async function init() {
        bindEvents();
        await fetchRoles();
        await fetchStats();
        await fetchUsers();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
