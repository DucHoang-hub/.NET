// ============================================
// INVOICE LIST PAGE - JavaScript
// Now fetches data from /api/v1/invoices
// ============================================

document.addEventListener('DOMContentLoaded', function () {

    // ===== API Config =====
    const API_BASE = '/api/v1/invoices';

    // ===== Invoice Data (loaded from API) =====
    let invoiceData = [];

    // State
    let currentPage = 1;
    let perPage = 10;
    let searchQuery = '';
    let statusFilter = '';
    let sortColumn = 'id';
    let sortDirection = 'desc';
    let filteredData = [];
    let activeDropdown = null;
    let totalFromServer = 0;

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

    // ===== API FUNCTIONS =====
    async function fetchInvoices() {
        const params = new URLSearchParams({
            page: currentPage,
            pageSize: perPage,
            sortBy: sortColumn,
            sortDir: sortDirection
        });

        if (statusFilter) params.append('status', statusFilter);
        if (searchQuery) params.append('search', searchQuery);

        try {
            const response = await fetch(`${API_BASE}?${params}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const result = await response.json();

            // Map API response to match existing rendering format
            invoiceData = (result.data || []).map(inv => ({
                ...inv,
                total: parseFloat(inv.total),
                balance: parseFloat(inv.balance)
            }));

            totalFromServer = result.pagination?.totalCount || invoiceData.length;
            const totalPages = result.pagination?.totalPages || 1;

            renderRows(invoiceData);
            renderPagination(totalPages);

            // Update info text
            const start = totalFromServer === 0 ? 0 : (currentPage - 1) * perPage + 1;
            const end = Math.min(currentPage * perPage, totalFromServer);
            infoText.textContent = `Showing ${start} to ${end} of ${totalFromServer} entries`;

            if (selectAllCheckbox) selectAllCheckbox.checked = false;

        } catch (error) {
            console.error('Error fetching invoices:', error);
            tableBody.innerHTML = `<tr><td colspan="8"><div class="no-results"><i class="fas fa-exclamation-circle"></i><p>Error loading invoices</p></div></td></tr>`;
        }
    }

    async function deleteInvoiceApi(id) {
        try {
            await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
        } catch (error) {
            console.error('Error deleting invoice:', error);
        }
    }

    async function batchDeleteApi(ids) {
        try {
            await fetch(API_BASE, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(ids)
            });
        } catch (error) {
            console.error('Error batch deleting:', error);
        }
    }

    // ===== Render Rows =====
    function renderRows(data) {
        if (data.length === 0) {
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
            return;
        }

        tableBody.innerHTML = data.map(inv => {
            const sc = statusConfig[inv.status] || statusConfig['draft'];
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

    // ===== Dropdown Management =====
    function closeAllDropdowns() {
        document.querySelectorAll('.action-dropdown.show').forEach(d => d.classList.remove('show'));
        activeDropdown = null;
    }

    function toggleDropdown(btn, e) {
        e.preventDefault();
        e.stopPropagation();

        const wrapper = btn.closest('.action-dropdown-wrapper');
        const dropdown = wrapper.querySelector('.action-dropdown');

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

    // ===== Event delegation for table actions =====
    document.addEventListener('click', function (e) {
        const target = e.target.closest('[data-action]');

        if (target) {
            const action = target.dataset.action;
            const id = parseInt(target.dataset.id);

            switch (action) {
                case 'toggle-dropdown':
                    toggleDropdown(target, e);
                    return;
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
                        deleteInvoiceApi(id).then(() => {
                            showToast(`Invoice #${id} deleted`, 'danger');
                            fetchInvoices();
                        });
                    }
                    break;
            }
        }

        if (!e.target.closest('.action-dropdown-wrapper')) {
            closeAllDropdowns();
        }
    });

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
        if (page < 1) return;
        currentPage = page;
        fetchInvoices();
        document.querySelector('.invoice-table-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
            fetchInvoices();
        }, 300);
    });

    // Status filter
    statusSelect.addEventListener('change', function () {
        statusFilter = this.value;
        currentPage = 1;
        fetchInvoices();
    });

    // Entries per page
    entriesSelect.addEventListener('change', function () {
        perPage = parseInt(this.value);
        currentPage = 1;
        fetchInvoices();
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
            fetchInvoices();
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
    window.deleteSelected = async function () {
        const checked = document.querySelectorAll('.row-checkbox:checked');
        if (checked.length === 0) {
            showToast('Please select at least one invoice to delete', 'warning');
            return;
        }
        if (!confirm(`Are you sure you want to delete ${checked.length} invoice(s)?`)) return;

        const ids = Array.from(checked).map(cb => parseInt(cb.value));
        await batchDeleteApi(ids);
        showToast(`Deleted ${ids.length} invoice(s)`, 'danger');
        currentPage = 1;
        fetchInvoices();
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

    // --- EXPORT AS EXCEL (CSV) ---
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
        return [...invoiceData];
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

    async function importInvoiceToApi(inv) {
        try {
            await fetch(API_BASE, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(inv)
            });
        } catch (error) {
            console.error('Error importing invoice:', error);
        }
    }

    async function parseCSV(content, filename) {
        const lines = content.split('\n').filter(l => l.trim());
        if (lines.length < 2) {
            showToast('CSV file is empty or has no data rows', 'warning');
            return;
        }

        const avatarBgs = ['bg-primary', 'bg-success', 'bg-warning', 'bg-info', 'bg-danger'];
        const statuses = ['sent', 'paid', 'draft', 'downloaded', 'partial', 'past-due'];
        let imported = 0;

        for (let i = 1; i < lines.length; i++) {
            const cols = parseCSVLine(lines[i]);
            if (cols.length < 4) continue;

            const client = cols[2] || 'Unknown Client';
            const initials = client.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

            await importInvoiceToApi({
                status: statuses.includes(cols[1]) ? cols[1] : 'draft',
                client: client,
                role: cols[3] || '',
                avatar: initials,
                avatarBg: avatarBgs[Math.floor(Math.random() * avatarBgs.length)],
                total: parseFloat(cols[4]) || 0,
                issuedDate: cols[5] || new Date().toISOString(),
                balance: parseFloat(cols[6]) || 0,
                balanceStatus: (cols[7] || '').trim().toLowerCase() === 'paid' ? 'paid' : 'unpaid'
            });
            imported++;
        }

        showToast(`Imported ${imported} invoice(s) from ${filename}`, 'success');
        currentPage = 1;
        fetchInvoices();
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

    async function parseJSON(content, filename) {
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

        for (const item of data) {
            const client = item.client || 'Unknown Client';
            const initials = client.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

            await importInvoiceToApi({
                status: item.status || 'draft',
                client: client,
                role: item.role || '',
                avatar: item.avatar || initials,
                avatarBg: item.avatarBg || avatarBgs[Math.floor(Math.random() * avatarBgs.length)],
                total: parseFloat(item.total) || 0,
                issuedDate: item.issuedDate || new Date().toISOString(),
                balance: parseFloat(item.balance) || 0,
                balanceStatus: item.balanceStatus || 'unpaid'
            });
            imported++;
        }

        showToast(`Imported ${imported} invoice(s) from ${filename}`, 'success');
        currentPage = 1;
        fetchInvoices();
    }

    async function parseXML(content, filename) {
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

        for (const node of nodes) {
            const getText = tag => {
                const el = node.querySelector(tag);
                return el ? el.textContent.trim() : '';
            };

            const client = getText('client') || 'Unknown Client';
            const initials = client.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

            await importInvoiceToApi({
                status: getText('status') || 'draft',
                client: client,
                role: getText('role') || '',
                avatar: initials,
                avatarBg: avatarBgs[Math.floor(Math.random() * avatarBgs.length)],
                total: parseFloat(getText('total')) || 0,
                issuedDate: getText('issuedDate') || new Date().toISOString(),
                balance: parseFloat(getText('balance')) || 0,
                balanceStatus: getText('balanceStatus') || 'unpaid'
            });
            imported++;
        }

        showToast(`Imported ${imported} invoice(s) from ${filename}`, 'success');
        currentPage = 1;
        fetchInvoices();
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

    const columnMenuEl = document.getElementById('columnMenu');
    if (columnMenuEl) {
        columnMenuEl.addEventListener('click', function (e) {
            e.stopPropagation();
        });
    }

    window.toggleColumn = function (colIndex, visible) {
        const actualCol = colIndex + 1;
        const table = document.querySelector('.invoice-table');
        const ths = table.querySelectorAll(`thead th:nth-child(${actualCol})`);
        ths.forEach(th => th.style.display = visible ? '' : 'none');

        const tds = table.querySelectorAll(`tbody td:nth-child(${actualCol})`);
        tds.forEach(td => td.style.display = visible ? '' : 'none');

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

    // ===== Initial Load from API =====
    fetchInvoices();
});
