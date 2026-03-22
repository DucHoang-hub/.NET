// ============================================
// INVOICE LIST PAGE - JavaScript
// ============================================

document.addEventListener('DOMContentLoaded', function () {

    // ===== Invoice Data (Mock) =====
    const invoiceData = [
        { id: 5089, status: 'sent', client: 'Jordan Stevenson', role: 'Software Engineer', avatar: 'JS', avatarBg: 'bg-primary', total: 3428, issuedDate: '09 May 2020', balance: 0, balanceStatus: 'paid' },
        { id: 5088, status: 'downloaded', client: 'Stephanie Burns', role: 'UX Designer', avatar: 'SB', avatarBg: 'bg-success', total: 5219, issuedDate: '03 Jul 2020', balance: 724, balanceStatus: 'unpaid' },
        { id: 5087, status: 'paid', client: 'Tony Herrera', role: 'Project Manager', avatar: 'TH', avatarBg: 'bg-warning', total: 3719, issuedDate: '23 Aug 2020', balance: 0, balanceStatus: 'paid' },
        { id: 5086, status: 'draft', client: 'Kevin Patton', role: 'Data Analyst', avatar: 'KP', avatarBg: 'bg-info', total: 4749, issuedDate: '15 Sep 2020', balance: 311, balanceStatus: 'unpaid' },
        { id: 5085, status: 'sent', client: 'Mrs. Julie Murphy', role: 'HR Manager', avatar: 'JM', avatarBg: 'bg-danger', total: 4056, issuedDate: '18 Oct 2020', balance: 0, balanceStatus: 'paid' },
        { id: 5084, status: 'partial', client: 'Thomas Griffin', role: 'Frontend Dev', avatar: 'TG', avatarBg: 'bg-primary', total: 2771, issuedDate: '22 Nov 2020', balance: 985, balanceStatus: 'unpaid' },
        { id: 5083, status: 'past-due', client: 'Emily Johnson', role: 'Marketing Lead', avatar: 'EJ', avatarBg: 'bg-success', total: 1900, issuedDate: '11 Dec 2020', balance: 1900, balanceStatus: 'unpaid' },
        { id: 5082, status: 'paid', client: 'Amanda Brooks', role: 'Account Manager', avatar: 'AB', avatarBg: 'bg-warning', total: 5200, issuedDate: '15 Jan 2021', balance: 0, balanceStatus: 'paid' },
        { id: 5081, status: 'downloaded', client: 'Carlos Rivera', role: 'DevOps Engineer', avatar: 'CR', avatarBg: 'bg-info', total: 3150, issuedDate: '28 Feb 2021', balance: 460, balanceStatus: 'unpaid' },
        { id: 5080, status: 'sent', client: 'Lisa Anderson', role: 'QA Tester', avatar: 'LA', avatarBg: 'bg-danger', total: 6320, issuedDate: '07 Mar 2021', balance: 0, balanceStatus: 'paid' },
        { id: 5079, status: 'paid', client: 'Daniel Cooper', role: 'Team Lead', avatar: 'DC', avatarBg: 'bg-secondary', total: 4890, issuedDate: '14 Apr 2021', balance: 0, balanceStatus: 'paid' },
        { id: 5078, status: 'draft', client: 'Sarah Mitchell', role: 'Graphic Designer', avatar: 'SM', avatarBg: 'bg-primary', total: 2340, issuedDate: '19 May 2021', balance: 2340, balanceStatus: 'unpaid' },
        { id: 5077, status: 'past-due', client: 'Robert Chen', role: 'CTO', avatar: 'RC', avatarBg: 'bg-success', total: 8710, issuedDate: '25 Jun 2021', balance: 8710, balanceStatus: 'unpaid' },
        { id: 5076, status: 'sent', client: 'Patricia Kim', role: 'Business Analyst', avatar: 'PK', avatarBg: 'bg-warning', total: 3670, issuedDate: '01 Jul 2021', balance: 0, balanceStatus: 'paid' },
        { id: 5075, status: 'partial', client: 'Michael Evans', role: 'Full Stack Dev', avatar: 'ME', avatarBg: 'bg-info', total: 5420, issuedDate: '08 Aug 2021', balance: 1200, balanceStatus: 'unpaid' },
        { id: 5074, status: 'paid', client: 'Jennifer White', role: 'Product Manager', avatar: 'JW', avatarBg: 'bg-danger', total: 4100, issuedDate: '16 Sep 2021', balance: 0, balanceStatus: 'paid' },
        { id: 5073, status: 'downloaded', client: 'David Thompson', role: 'iOS Developer', avatar: 'DT', avatarBg: 'bg-primary', total: 7250, issuedDate: '22 Oct 2021', balance: 350, balanceStatus: 'unpaid' },
        { id: 5072, status: 'sent', client: 'Maria Garcia', role: 'Scrum Master', avatar: 'MG', avatarBg: 'bg-success', total: 2980, issuedDate: '30 Nov 2021', balance: 0, balanceStatus: 'paid' },
        { id: 5071, status: 'draft', client: 'James Wilson', role: 'Backend Dev', avatar: 'JW', avatarBg: 'bg-warning', total: 6100, issuedDate: '05 Dec 2021', balance: 6100, balanceStatus: 'unpaid' },
        { id: 5070, status: 'paid', client: 'Anna Martinez', role: 'UI Designer', avatar: 'AM', avatarBg: 'bg-info', total: 3450, issuedDate: '12 Jan 2022', balance: 0, balanceStatus: 'paid' },
        { id: 5069, status: 'past-due', client: 'William Brown', role: 'Cloud Engineer', avatar: 'WB', avatarBg: 'bg-danger', total: 4890, issuedDate: '20 Feb 2022', balance: 4890, balanceStatus: 'unpaid' },
        { id: 5068, status: 'sent', client: 'Elizabeth Taylor', role: 'Data Scientist', avatar: 'ET', avatarBg: 'bg-primary', total: 5670, issuedDate: '28 Mar 2022', balance: 0, balanceStatus: 'paid' },
        { id: 5067, status: 'partial', client: 'Christopher Lee', role: 'Sys Admin', avatar: 'CL', avatarBg: 'bg-success', total: 3210, issuedDate: '04 Apr 2022', balance: 800, balanceStatus: 'unpaid' },
        { id: 5066, status: 'paid', client: 'Jessica Davis', role: 'Tech Writer', avatar: 'JD', avatarBg: 'bg-warning', total: 2150, issuedDate: '11 May 2022', balance: 0, balanceStatus: 'paid' },
        { id: 5065, status: 'downloaded', client: 'Matthew Harris', role: 'Security Analyst', avatar: 'MH', avatarBg: 'bg-info', total: 4320, issuedDate: '18 Jun 2022', balance: 275, balanceStatus: 'unpaid' },
        { id: 5064, status: 'sent', client: 'Ashley Clark', role: 'Content Manager', avatar: 'AC', avatarBg: 'bg-danger', total: 1870, issuedDate: '25 Jul 2022', balance: 0, balanceStatus: 'paid' },
        { id: 5063, status: 'paid', client: 'Andrew Lewis', role: 'Solutions Architect', avatar: 'AL', avatarBg: 'bg-primary', total: 9340, issuedDate: '02 Aug 2022', balance: 0, balanceStatus: 'paid' },
        { id: 5062, status: 'draft', client: 'Megan Walker', role: 'SEO Specialist', avatar: 'MW', avatarBg: 'bg-success', total: 2780, issuedDate: '09 Sep 2022', balance: 2780, balanceStatus: 'unpaid' },
        { id: 5061, status: 'past-due', client: 'Ryan Hall', role: 'Network Engineer', avatar: 'RH', avatarBg: 'bg-warning', total: 6540, issuedDate: '16 Oct 2022', balance: 6540, balanceStatus: 'unpaid' },
        { id: 5060, status: 'sent', client: 'Nicole Allen', role: 'Project Coordinator', avatar: 'NA', avatarBg: 'bg-info', total: 3890, issuedDate: '23 Nov 2022', balance: 0, balanceStatus: 'paid' },
        { id: 5059, status: 'paid', client: 'Brandon Young', role: 'ML Engineer', avatar: 'BY', avatarBg: 'bg-danger', total: 7120, issuedDate: '30 Dec 2022', balance: 0, balanceStatus: 'paid' },
        { id: 5058, status: 'partial', client: 'Rachel King', role: 'VP Engineering', avatar: 'RK', avatarBg: 'bg-primary', total: 4560, issuedDate: '06 Jan 2023', balance: 1500, balanceStatus: 'unpaid' },
        { id: 5057, status: 'downloaded', client: 'Justin Wright', role: 'Mobile Developer', avatar: 'JW', avatarBg: 'bg-success', total: 3340, issuedDate: '13 Feb 2023', balance: 190, balanceStatus: 'unpaid' },
        { id: 5056, status: 'sent', client: 'Samantha Lopez', role: 'Creative Director', avatar: 'SL', avatarBg: 'bg-warning', total: 8200, issuedDate: '20 Mar 2023', balance: 0, balanceStatus: 'paid' },
        { id: 5055, status: 'paid', client: 'Tyler Hill', role: 'Database Admin', avatar: 'TH', avatarBg: 'bg-info', total: 2910, issuedDate: '27 Apr 2023', balance: 0, balanceStatus: 'paid' },
        { id: 5054, status: 'draft', client: 'Olivia Scott', role: 'Recruiter', avatar: 'OS', avatarBg: 'bg-danger', total: 1540, issuedDate: '04 May 2023', balance: 1540, balanceStatus: 'unpaid' },
        { id: 5053, status: 'past-due', client: 'Nathan Green', role: 'Compliance Officer', avatar: 'NG', avatarBg: 'bg-primary', total: 5780, issuedDate: '11 Jun 2023', balance: 5780, balanceStatus: 'unpaid' },
        { id: 5052, status: 'sent', client: 'Diana Adams', role: 'Operations Manager', avatar: 'DA', avatarBg: 'bg-success', total: 4230, issuedDate: '18 Jul 2023', balance: 0, balanceStatus: 'paid' },
        { id: 5051, status: 'paid', client: 'Brian Nelson', role: 'Support Lead', avatar: 'BN', avatarBg: 'bg-warning', total: 3670, issuedDate: '25 Aug 2023', balance: 0, balanceStatus: 'paid' },
        { id: 5050, status: 'partial', client: 'Lauren Carter', role: 'Legal Advisor', avatar: 'LC', avatarBg: 'bg-info', total: 6890, issuedDate: '01 Sep 2023', balance: 2100, balanceStatus: 'unpaid' },
        { id: 5049, status: 'downloaded', client: 'Steven Mitchell', role: 'Automation Eng', avatar: 'SM', avatarBg: 'bg-danger', total: 4120, issuedDate: '08 Oct 2023', balance: 530, balanceStatus: 'unpaid' },
        { id: 5048, status: 'sent', client: 'Kimberly Roberts', role: 'Finance Manager', avatar: 'KR', avatarBg: 'bg-primary', total: 7560, issuedDate: '15 Nov 2023', balance: 0, balanceStatus: 'paid' },
        { id: 5047, status: 'paid', client: 'Patrick Turner', role: 'Risk Analyst', avatar: 'PT', avatarBg: 'bg-success', total: 2450, issuedDate: '22 Dec 2023', balance: 0, balanceStatus: 'paid' },
        { id: 5046, status: 'draft', client: 'Melissa Phillips', role: 'PR Specialist', avatar: 'MP', avatarBg: 'bg-warning', total: 3980, issuedDate: '29 Jan 2024', balance: 3980, balanceStatus: 'unpaid' },
        { id: 5045, status: 'past-due', client: 'Derek Campbell', role: 'IT Manager', avatar: 'DC', avatarBg: 'bg-info', total: 5230, issuedDate: '05 Feb 2024', balance: 5230, balanceStatus: 'unpaid' },
        { id: 5044, status: 'sent', client: 'Christine Parker', role: 'Account Executive', avatar: 'CP', avatarBg: 'bg-danger', total: 1890, issuedDate: '12 Mar 2024', balance: 0, balanceStatus: 'paid' },
        { id: 5043, status: 'paid', client: 'Greg Edwards', role: 'Sales Director', avatar: 'GE', avatarBg: 'bg-primary', total: 8940, issuedDate: '19 Apr 2024', balance: 0, balanceStatus: 'paid' },
        { id: 5042, status: 'partial', client: 'Kelly Collins', role: 'Social Media Mgr', avatar: 'KC', avatarBg: 'bg-success', total: 3560, issuedDate: '26 May 2024', balance: 890, balanceStatus: 'unpaid' },
        { id: 5041, status: 'downloaded', client: 'Russell Stewart', role: 'Embedded Eng', avatar: 'RS', avatarBg: 'bg-warning', total: 4780, issuedDate: '02 Jun 2024', balance: 680, balanceStatus: 'unpaid' },
        { id: 5040, status: 'sent', client: 'Tiffany Morris', role: 'Customer Success', avatar: 'TM', avatarBg: 'bg-info', total: 2340, issuedDate: '09 Jul 2024', balance: 0, balanceStatus: 'paid' },
    ];

    // State
    let currentPage = 1;
    let perPage = 10;
    let searchQuery = '';
    let statusFilter = '';
    let sortColumn = 'id';
    let sortDirection = 'desc';
    let filteredData = [...invoiceData];
    let activeDropdown = null; // Track currently open dropdown

    // DOM Elements
    const tableBody = document.getElementById('invoiceTableBody');
    const entriesSelect = document.getElementById('entriesPerPage');
    const searchInput = document.getElementById('searchInvoice');
    const statusSelect = document.getElementById('statusFilter');
    const infoText = document.getElementById('tableInfo');
    const paginationContainer = document.getElementById('pagination');
    const selectAllCheckbox = document.getElementById('selectAll');

    // Status config
    const statusConfig = {
        'sent': { icon: 'fa-paper-plane', label: 'Sent', class: 'sent' },
        'paid': { icon: 'fa-check-double', label: 'Paid', class: 'paid' },
        'draft': { icon: 'fa-file-alt', label: 'Draft', class: 'draft' },
        'downloaded': { icon: 'fa-arrow-down', label: 'Downloaded', class: 'downloaded' },
        'past-due': { icon: 'fa-exclamation-triangle', label: 'Past Due', class: 'past-due' },
        'partial': { icon: 'fa-clock', label: 'Partial Payment', class: 'partial' },
    };

    // ===== Render Table =====
    function renderTable() {
        // Apply filters
        filteredData = invoiceData.filter(inv => {
            const matchSearch = !searchQuery ||
                inv.id.toString().includes(searchQuery) ||
                inv.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
                inv.total.toString().includes(searchQuery);
            const matchStatus = !statusFilter || inv.status === statusFilter;
            return matchSearch && matchStatus;
        });

        // Apply sort
        filteredData.sort((a, b) => {
            let valA = a[sortColumn];
            let valB = b[sortColumn];
            if (typeof valA === 'string') {
                valA = valA.toLowerCase();
                valB = valB.toLowerCase();
            }
            if (sortDirection === 'asc') return valA > valB ? 1 : -1;
            return valA < valB ? 1 : -1;
        });

        // Pagination
        const totalPages = Math.ceil(filteredData.length / perPage);
        if (currentPage > totalPages) currentPage = totalPages || 1;
        const start = (currentPage - 1) * perPage;
        const end = start + perPage;
        const pageData = filteredData.slice(start, end);

        // Render rows
        if (pageData.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">
                        <div class="no-results">
                            <i class="fas fa-search"></i>
                            <p>No matching invoices found</p>
                        </div>
                    </td>
                </tr>
            `;
        } else {
            tableBody.innerHTML = pageData.map(inv => {
                const sc = statusConfig[inv.status];
                const balanceHtml = inv.balanceStatus === 'paid'
                    ? '<span class="balance-paid">Paid</span>'
                    : `<span class="balance-amount unpaid">$${inv.balance.toLocaleString()}</span>`;

                return `
                    <tr data-id="${inv.id}">
                        <td><input type="checkbox" class="custom-checkbox row-checkbox" value="${inv.id}" /></td>
                        <td><a href="/Invoice/Detail?id=${inv.id}" class="invoice-id">#${inv.id}</a></td>
                        <td>
                            <div class="status-icon-wrapper">
                                <div class="status-icon ${sc.class}">
                                    <i class="fas ${sc.icon}"></i>
                                </div>
                                <span class="tooltip-text">${sc.label}</span>
                            </div>
                        </td>
                        <td>
                            <div class="client-cell">
                                <div class="client-avatar ${inv.avatarBg}">${inv.avatar}</div>
                                <div class="client-info">
                                    <h6>${inv.client}</h6>
                                    <small>${inv.role}</small>
                                </div>
                            </div>
                        </td>
                        <td><span class="total-amount">$${inv.total.toLocaleString()}</span></td>
                        <td>${inv.issuedDate}</td>
                        <td>${balanceHtml}</td>
                        <td>
                            <div class="action-btns">
                                <button class="action-btn send" title="Send Mail" data-action="send" data-id="${inv.id}">
                                    <i class="fas fa-paper-plane"></i>
                                </button>
                                <a href="/Invoice/Detail?id=${inv.id}" class="action-btn view" title="Preview">
                                    <i class="fas fa-eye"></i>
                                </a>
                                <div class="action-dropdown-wrapper">
                                    <button class="action-btn more" title="More options" data-action="toggle-dropdown" data-id="${inv.id}">
                                        <i class="fas fa-ellipsis-v"></i>
                                    </button>
                                    <div class="action-dropdown" data-dropdown-id="${inv.id}">
                                        <a href="#" data-action="duplicate" data-id="${inv.id}"><i class="fas fa-copy"></i> Duplicate</a>
                                        <a href="#" data-action="download-single" data-id="${inv.id}"><i class="fas fa-download"></i> Download</a>
                                        <a href="#" data-action="delete-single" data-id="${inv.id}" style="color: #ea5455;"><i class="fas fa-trash"></i> Delete</a>
                                    </div>
                                </div>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        // Update info
        const totalFiltered = filteredData.length;
        const showingStart = totalFiltered === 0 ? 0 : start + 1;
        const showingEnd = Math.min(end, totalFiltered);
        infoText.textContent = `Showing ${showingStart} to ${showingEnd} of ${totalFiltered} entries`;

        // Update pagination
        renderPagination(totalPages);

        // Reset select all
        if (selectAllCheckbox) selectAllCheckbox.checked = false;

        // Animate rows
        const rows = tableBody.querySelectorAll('tr');
        rows.forEach((row, i) => {
            row.style.opacity = '0';
            row.style.transform = 'translateY(10px)';
            setTimeout(() => {
                row.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                row.style.opacity = '1';
                row.style.transform = 'translateY(0)';
            }, i * 30);
        });
    }

    // ===== Render Pagination =====
    function renderPagination(totalPages) {
        if (totalPages <= 1) {
            paginationContainer.innerHTML = '';
            return;
        }

        let html = `<button class="page-btn prev ${currentPage === 1 ? 'disabled' : ''}" data-page="${currentPage - 1}">
            <i class="fas fa-chevron-left"></i>
        </button>`;

        const maxVisible = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);
        if (endPage - startPage < maxVisible - 1) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }

        if (startPage > 1) {
            html += `<button class="page-btn" data-page="1">1</button>`;
            if (startPage > 2) html += `<span style="padding: 0 0.25rem; color: #b9b9c3;">...</span>`;
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) html += `<span style="padding: 0 0.25rem; color: #b9b9c3;">...</span>`;
            html += `<button class="page-btn" data-page="${totalPages}">${totalPages}</button>`;
        }

        html += `<button class="page-btn next ${currentPage === totalPages ? 'disabled' : ''}" data-page="${currentPage + 1}">
            <i class="fas fa-chevron-right"></i>
        </button>`;

        paginationContainer.innerHTML = html;
    }

    // ===== Dropdown Management (FIX for flickering) =====
    function closeAllDropdowns() {
        document.querySelectorAll('.action-dropdown.show').forEach(d => d.classList.remove('show'));
        activeDropdown = null;
    }

    function toggleDropdown(btn, e) {
        e.preventDefault();
        e.stopPropagation();

        const wrapper = btn.closest('.action-dropdown-wrapper');
        const dropdown = wrapper.querySelector('.action-dropdown');

        // Close all OTHER dropdowns first
        document.querySelectorAll('.action-dropdown.show').forEach(d => {
            if (d !== dropdown) d.classList.remove('show');
        });

        const isOpen = dropdown.classList.contains('show');
        if (isOpen) {
            dropdown.classList.remove('show');
            activeDropdown = null;
        } else {
            dropdown.classList.add('show');
            activeDropdown = dropdown;

            // Check if dropdown goes off screen and flip upward if needed
            const rect = dropdown.getBoundingClientRect();
            if (rect.bottom > window.innerHeight) {
                dropdown.style.top = 'auto';
                dropdown.style.bottom = 'calc(100% + 2px)';
            } else {
                dropdown.style.top = 'calc(100% + 2px)';
                dropdown.style.bottom = 'auto';
            }
        }
    }

    // ===== Event delegation for all table actions =====
    document.addEventListener('click', function (e) {
        const target = e.target.closest('[data-action]');

        if (target) {
            const action = target.dataset.action;
            const id = parseInt(target.dataset.id);

            switch (action) {
                case 'toggle-dropdown':
                    toggleDropdown(target, e);
                    return; // Don't close dropdown
                case 'send':
                    e.preventDefault();
                    showToast(`Mail sent for Invoice #${id}`, 'success');
                    break;
                case 'duplicate':
                    e.preventDefault();
                    showToast(`Invoice #${id} duplicated`, 'info');
                    break;
                case 'download-single':
                    e.preventDefault();
                    showToast(`Invoice #${id} downloaded`, 'success');
                    break;
                case 'delete-single':
                    e.preventDefault();
                    if (confirm(`Are you sure you want to delete Invoice #${id}?`)) {
                        showToast(`Invoice #${id} deleted`, 'danger');
                    }
                    break;
            }
        }

        // Close dropdowns on outside click
        if (!e.target.closest('.action-dropdown-wrapper')) {
            closeAllDropdowns();
        }
    });

    // Prevent dropdown from closing when clicking inside it
    document.addEventListener('mousedown', function (e) {
        if (e.target.closest('.action-dropdown')) {
            e.stopPropagation();
        }
    });

    // ===== Pagination event delegation =====
    paginationContainer.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-page]');
        if (!btn || btn.classList.contains('disabled')) return;
        const page = parseInt(btn.dataset.page);
        const totalPages = Math.ceil(filteredData.length / perPage);
        if (page < 1 || page > totalPages) return;
        currentPage = page;
        renderTable();
        document.querySelector('.invoice-table-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // ===== Toast Notification =====
    function showToast(message, type = 'info') {
        const colors = {
            success: '#28c76f',
            danger: '#ea5455',
            info: '#00cfe8',
            warning: '#ff9f43'
        };

        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 1.5rem;
            right: 1.5rem;
            background: ${colors[type] || colors.info};
            color: #fff;
            padding: 0.875rem 1.5rem;
            border-radius: 0.5rem;
            font-size: 0.875rem;
            font-weight: 500;
            z-index: 9999;
            box-shadow: 0 4px 18px rgba(0,0,0,0.15);
            transform: translateX(120%);
            transition: transform 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            display: flex;
            align-items: center;
            gap: 0.5rem;
            max-width: 400px;
        `;
        toast.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
        document.body.appendChild(toast);

        requestAnimationFrame(() => {
            toast.style.transform = 'translateX(0)';
        });

        setTimeout(() => {
            toast.style.transform = 'translateX(120%)';
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    // ===== Event Listeners =====

    // Search
    let searchTimeout;
    searchInput.addEventListener('input', function () {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            searchQuery = this.value.trim();
            currentPage = 1;
            renderTable();
        }, 300);
    });

    // Status filter
    statusSelect.addEventListener('change', function () {
        statusFilter = this.value;
        currentPage = 1;
        renderTable();
    });

    // Entries per page
    entriesSelect.addEventListener('change', function () {
        perPage = parseInt(this.value);
        currentPage = 1;
        renderTable();
    });

    // Select all checkbox
    selectAllCheckbox.addEventListener('change', function () {
        const checkboxes = document.querySelectorAll('.row-checkbox');
        checkboxes.forEach(cb => cb.checked = this.checked);
    });

    // Sort columns
    document.querySelectorAll('.invoice-table thead th.sortable').forEach(th => {
        th.addEventListener('click', function () {
            const col = this.dataset.sort;
            if (sortColumn === col) {
                sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                sortColumn = col;
                sortDirection = 'asc';
            }
            document.querySelectorAll('.invoice-table thead th.sortable').forEach(h => {
                h.classList.remove('sort-asc', 'sort-desc');
            });
            this.classList.add(sortDirection === 'asc' ? 'sort-asc' : 'sort-desc');
            renderTable();
        });
    });

    // ===== COPY SELECTED INVOICES =====
    window.copySelected = function () {
        const checked = document.querySelectorAll('.row-checkbox:checked');
        if (checked.length === 0) {
            showToast('Please select at least one invoice to copy', 'warning');
            return;
        }
        const ids = Array.from(checked).map(cb => parseInt(cb.value));
        const selectedInvoices = invoiceData.filter(inv => ids.includes(inv.id));
        const text = selectedInvoices.map(inv =>
            `#${inv.id}\t${inv.client}\t$${inv.total.toLocaleString()}\t${inv.issuedDate}\t${inv.balanceStatus === 'paid' ? 'Paid' : '$' + inv.balance}`
        ).join('\n');

        const header = '#ID\tClient\tTotal\tIssued Date\tBalance\n';
        navigator.clipboard.writeText(header + text).then(() => {
            showToast(`Copied ${checked.length} invoice(s) to clipboard`, 'success');
        }).catch(() => {
            // Fallback
            const ta = document.createElement('textarea');
            ta.value = header + text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            showToast(`Copied ${checked.length} invoice(s) to clipboard`, 'success');
        });
    };

    // ===== DELETE SELECTED INVOICES =====
    window.deleteSelected = function () {
        const checked = document.querySelectorAll('.row-checkbox:checked');
        if (checked.length === 0) {
            showToast('Please select at least one invoice to delete', 'warning');
            return;
        }
        if (!confirm(`Are you sure you want to delete ${checked.length} invoice(s)?`)) return;

        const ids = Array.from(checked).map(cb => parseInt(cb.value));
        ids.forEach(id => {
            const idx = invoiceData.findIndex(inv => inv.id === id);
            if (idx > -1) invoiceData.splice(idx, 1);
        });
        showToast(`Deleted ${ids.length} invoice(s)`, 'danger');
        currentPage = 1;
        renderTable();
    };

    // ============================================================
    // EXPORT FUNCTIONS (Excel, JSON, XML)
    // ============================================================

    window.showExportMenu = function (btn, e) {
        e.stopPropagation();
        const menu = document.getElementById('exportMenu');
        const isOpen = menu.classList.contains('show');
        closeAllToolbarDropdowns();
        if (!isOpen) menu.classList.add('show');
    };

    window.showImportMenu = function (btn, e) {
        e.stopPropagation();
        const menu = document.getElementById('importMenu');
        const isOpen = menu.classList.contains('show');
        closeAllToolbarDropdowns();
        if (!isOpen) menu.classList.add('show');
    };

    function closeAllToolbarDropdowns() {
        document.querySelectorAll('.toolbar-dropdown.show').forEach(d => d.classList.remove('show'));
    }

    document.addEventListener('click', function (e) {
        if (!e.target.closest('.toolbar-dropdown-wrapper')) {
            closeAllToolbarDropdowns();
        }
    }, true);

    // --- EXPORT AS EXCEL (CSV with UTF-8 BOM for proper Excel opening) ---
    window.exportExcel = function () {
        const data = getExportData();
        const BOM = '\uFEFF';
        const headers = ['ID', 'Status', 'Client', 'Role', 'Total', 'Issued Date', 'Balance', 'Balance Status'];
        const csvRows = [headers.join(',')];
        data.forEach(inv => {
            csvRows.push([
                inv.id,
                inv.status,
                `"${inv.client}"`,
                `"${inv.role}"`,
                inv.total,
                `"${inv.issuedDate}"`,
                inv.balance,
                inv.balanceStatus
            ].join(','));
        });
        downloadFile(BOM + csvRows.join('\n'), `invoices_${getDateStamp()}.csv`, 'text/csv;charset=utf-8');
        showToast(`Exported ${data.length} invoices as Excel (CSV)`, 'success');
        closeAllToolbarDropdowns();
    };

    // --- EXPORT AS JSON ---
    window.exportJSON = function () {
        const data = getExportData();
        const json = JSON.stringify(data, null, 2);
        downloadFile(json, `invoices_${getDateStamp()}.json`, 'application/json');
        showToast(`Exported ${data.length} invoices as JSON`, 'success');
        closeAllToolbarDropdowns();
    };

    // --- EXPORT AS XML ---
    window.exportXML = function () {
        const data = getExportData();
        let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<invoices>\n';
        data.forEach(inv => {
            xml += '  <invoice>\n';
            xml += `    <id>${inv.id}</id>\n`;
            xml += `    <status>${inv.status}</status>\n`;
            xml += `    <client>${escapeXml(inv.client)}</client>\n`;
            xml += `    <role>${escapeXml(inv.role)}</role>\n`;
            xml += `    <total>${inv.total}</total>\n`;
            xml += `    <issuedDate>${inv.issuedDate}</issuedDate>\n`;
            xml += `    <balance>${inv.balance}</balance>\n`;
            xml += `    <balanceStatus>${inv.balanceStatus}</balanceStatus>\n`;
            xml += '  </invoice>\n';
        });
        xml += '</invoices>';
        downloadFile(xml, `invoices_${getDateStamp()}.xml`, 'application/xml');
        showToast(`Exported ${data.length} invoices as XML`, 'success');
        closeAllToolbarDropdowns();
    };

    function getExportData() {
        const checked = document.querySelectorAll('.row-checkbox:checked');
        if (checked.length > 0) {
            const ids = Array.from(checked).map(cb => parseInt(cb.value));
            return invoiceData.filter(inv => ids.includes(inv.id));
        }
        return [...filteredData];
    }

    function escapeXml(str) {
        return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
    }

    function getDateStamp() {
        const d = new Date();
        return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    }

    function downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // ============================================================
    // IMPORT FUNCTIONS (Excel/CSV, JSON, XML)
    // ============================================================

    window.importExcel = function () {
        openFileDialog('.csv,.xls,.xlsx', parseCSV);
        closeAllToolbarDropdowns();
    };

    window.importJSON = function () {
        openFileDialog('.json', parseJSON);
        closeAllToolbarDropdowns();
    };

    window.importXML = function () {
        openFileDialog('.xml', parseXML);
        closeAllToolbarDropdowns();
    };

    function openFileDialog(accept, parser) {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = accept;
        input.style.display = 'none';
        input.addEventListener('change', function () {
            const file = this.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function (e) {
                try {
                    parser(e.target.result, file.name);
                } catch (err) {
                    showToast('Error parsing file: ' + err.message, 'danger');
                }
            };
            reader.readAsText(file, 'UTF-8');
        });
        document.body.appendChild(input);
        input.click();
        input.remove();
    }

    function parseCSV(content, filename) {
        const lines = content.split('\n').filter(l => l.trim());
        if (lines.length < 2) {
            showToast('CSV file is empty or has no data rows', 'warning');
            return;
        }

        // Skip header row
        const avatarBgs = ['bg-primary', 'bg-success', 'bg-warning', 'bg-info', 'bg-danger'];
        const statuses = ['sent', 'paid', 'draft', 'downloaded', 'partial', 'past-due'];
        let imported = 0;

        for (let i = 1; i < lines.length; i++) {
            const cols = parseCSVLine(lines[i]);
            if (cols.length < 4) continue;

            const id = parseInt(cols[0]) || (Math.max(...invoiceData.map(x => x.id)) + 1);
            if (invoiceData.find(inv => inv.id === id)) continue; // Skip duplicates

            const client = cols[2] || 'Unknown Client';
            const role = cols[3] || '';
            const initials = client.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

            invoiceData.push({
                id: id,
                status: statuses.includes(cols[1]) ? cols[1] : 'draft',
                client: client,
                role: role,
                avatar: initials,
                avatarBg: avatarBgs[Math.floor(Math.random() * avatarBgs.length)],
                total: parseFloat(cols[4]) || 0,
                issuedDate: cols[5] || new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }),
                balance: parseFloat(cols[6]) || 0,
                balanceStatus: (cols[7] || '').trim().toLowerCase() === 'paid' ? 'paid' : 'unpaid'
            });
            imported++;
        }

        showToast(`Imported ${imported} invoice(s) from ${filename}`, 'success');
        currentPage = 1;
        renderTable();
    }

    function parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') {
                inQuotes = !inQuotes;
            } else if (ch === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += ch;
            }
        }
        result.push(current.trim());
        return result;
    }

    function parseJSON(content, filename) {
        let data = JSON.parse(content);
        if (!Array.isArray(data)) {
            if (data.invoices && Array.isArray(data.invoices)) data = data.invoices;
            else {
                showToast('JSON must contain an array of invoices', 'warning');
                return;
            }
        }

        const avatarBgs = ['bg-primary', 'bg-success', 'bg-warning', 'bg-info', 'bg-danger'];
        let imported = 0;

        data.forEach(item => {
            const id = item.id || (Math.max(...invoiceData.map(x => x.id)) + 1);
            if (invoiceData.find(inv => inv.id === id)) return;

            const client = item.client || 'Unknown Client';
            const initials = client.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

            invoiceData.push({
                id: id,
                status: item.status || 'draft',
                client: client,
                role: item.role || '',
                avatar: item.avatar || initials,
                avatarBg: item.avatarBg || avatarBgs[Math.floor(Math.random() * avatarBgs.length)],
                total: parseFloat(item.total) || 0,
                issuedDate: item.issuedDate || new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }),
                balance: parseFloat(item.balance) || 0,
                balanceStatus: item.balanceStatus || 'unpaid'
            });
            imported++;
        });

        showToast(`Imported ${imported} invoice(s) from ${filename}`, 'success');
        currentPage = 1;
        renderTable();
    }

    function parseXML(content, filename) {
        const parser = new DOMParser();
        const xml = parser.parseFromString(content, 'application/xml');
        const parseError = xml.querySelector('parsererror');
        if (parseError) {
            showToast('Invalid XML file', 'danger');
            return;
        }

        const nodes = xml.querySelectorAll('invoice');
        const avatarBgs = ['bg-primary', 'bg-success', 'bg-warning', 'bg-info', 'bg-danger'];
        let imported = 0;

        nodes.forEach(node => {
            const getText = tag => {
                const el = node.querySelector(tag);
                return el ? el.textContent.trim() : '';
            };

            const id = parseInt(getText('id')) || (Math.max(...invoiceData.map(x => x.id)) + 1);
            if (invoiceData.find(inv => inv.id === id)) return;

            const client = getText('client') || 'Unknown Client';
            const initials = client.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

            invoiceData.push({
                id: id,
                status: getText('status') || 'draft',
                client: client,
                role: getText('role') || '',
                avatar: initials,
                avatarBg: avatarBgs[Math.floor(Math.random() * avatarBgs.length)],
                total: parseFloat(getText('total')) || 0,
                issuedDate: getText('issuedDate') || new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }),
                balance: parseFloat(getText('balance')) || 0,
                balanceStatus: getText('balanceStatus') || 'unpaid'
            });
            imported++;
        });

        showToast(`Imported ${imported} invoice(s) from ${filename}`, 'success');
        currentPage = 1;
        renderTable();
    }

    // ===== Animate Summary Cards =====
    function animateCountUp(el, target, prefix = '', suffix = '') {
        let current = 0;
        const duration = 1000;
        const step = target / (duration / 16);
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            if (target >= 1000) {
                el.textContent = prefix + (current / 1000).toFixed(2) + 'k' + suffix;
            } else {
                el.textContent = prefix + Math.floor(current) + suffix;
            }
        }, 16);
    }

    // Count-up animation for stats
    const statNumbers = document.querySelectorAll('.summary-info h3');
    statNumbers.forEach(el => {
        const text = el.textContent;
        const num = parseFloat(text.replace(/[^0-9.]/g, ''));
        if (text.includes('$') && text.includes('k')) {
            animateCountUp(el, num * 1000, '$', '');
        }
    });

    // ============================================================
    // COLUMN FILTER (Toggle visibility of columns)
    // ============================================================

    window.showColumnMenu = function (btn, e) {
        e.stopPropagation();
        const menu = document.getElementById('columnMenu');
        const isOpen = menu.classList.contains('show');
        closeAllToolbarDropdowns();
        if (!isOpen) menu.classList.add('show');
    };

    // Prevent column menu close when clicking inside it
    document.getElementById('columnMenu').addEventListener('click', function (e) {
        e.stopPropagation();
    });

    window.toggleColumn = function (colIndex, visible) {
        // colIndex is 1-based (0 = checkbox column which is always visible)
        // Table columns: 0=checkbox, 1=#ID, 2=Status, 3=Client, 4=Total, 5=Issued Date, 6=Balance, 7=Actions
        const actualCol = colIndex + 1; // +1 because checkbox is col 0 in table

        const table = document.querySelector('.invoice-table');
        // Toggle header
        const ths = table.querySelectorAll(`thead th:nth-child(${actualCol})`);
        ths.forEach(th => th.style.display = visible ? '' : 'none');

        // Toggle body cells
        const tds = table.querySelectorAll(`tbody td:nth-child(${actualCol})`);
        tds.forEach(td => td.style.display = visible ? '' : 'none');

        // Update "Select All" checkbox state
        updateSelectAllColumnState();
    };

    window.toggleAllColumns = function (checkbox) {
        const isChecked = checkbox.checked;
        const colCheckboxes = document.querySelectorAll('#columnMenu input[data-col]');
        colCheckboxes.forEach(cb => {
            cb.checked = isChecked;
            toggleColumn(parseInt(cb.dataset.col), isChecked);
        });
    };

    function updateSelectAllColumnState() {
        const colCheckboxes = document.querySelectorAll('#columnMenu input[data-col]');
        const allChecked = Array.from(colCheckboxes).every(cb => cb.checked);
        const selectAll = document.getElementById('colSelectAll');
        if (selectAll) selectAll.checked = allChecked;
    }

    // Re-apply column visibility after table re-render
    const originalRenderTable = renderTable;
    renderTable = function () {
        originalRenderTable();
        // Re-apply hidden columns after re-render
        const colCheckboxes = document.querySelectorAll('#columnMenu input[data-col]');
        colCheckboxes.forEach(cb => {
            if (!cb.checked) {
                const colIndex = parseInt(cb.dataset.col);
                const actualCol = colIndex + 1;
                const table = document.querySelector('.invoice-table');
                const tds = table.querySelectorAll(`tbody td:nth-child(${actualCol})`);
                tds.forEach(td => td.style.display = 'none');
            }
        });
    };

    // ===== Initial Render =====
    renderTable();
});
