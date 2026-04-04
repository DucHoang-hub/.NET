/* ============================================
   EMAIL APP - JavaScript
   Now fetches data from /api/v1/emails
   ============================================ */

(() => {
    'use strict';

    // ===== CONFIG =====
    const API_BASE = '/api/v1/emails';
    const avatarColors = ['#7367f0', '#28c76f', '#ff9f43', '#ea5455', '#00cfe8', '#a855f7', '#f472b6', '#fb923c'];

    // ===== STATE =====
    let emailData = [];
    let currentFilter = 'inbox';
    let currentEmailId = null;
    let filteredEmails = [];

    // ===== DOM ELEMENTS =====
    const emailList = document.getElementById('emailList');
    const emailListView = document.getElementById('emailListView');
    const emailDetailView = document.getElementById('emailDetailView');
    const emailDetailSubject = document.getElementById('emailDetailSubject');
    const emailDetailLabel = document.getElementById('emailDetailLabel');
    const emailDetailContent = document.getElementById('emailDetailContent');
    const detailPaginationInfo = document.getElementById('detailPaginationInfo');
    const replyToName = document.getElementById('replyToName');
    const paginationInfo = document.getElementById('paginationInfo');
    const emailFilterList = document.getElementById('emailFilterList');
    const emailSidebar = document.getElementById('emailSidebar');
    const emailSidebarOverlay = document.getElementById('emailSidebarOverlay');
    const composeModal = document.getElementById('composeModal');
    const composeOverlay = document.getElementById('composeOverlay');

    // ===== API FUNCTIONS =====
    async function fetchEmails(params = {}) {
        const query = new URLSearchParams(params).toString();
        const url = query ? `${API_BASE}?${query}` : API_BASE;
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const result = await response.json();
            return result.data || [];
        } catch (error) {
            console.error('Error fetching emails:', error);
            return [];
        }
    }

    async function toggleStarApi(id) {
        try {
            const response = await fetch(`${API_BASE}/${id}/star`, { method: 'PATCH' });
            return await response.json();
        } catch (error) {
            console.error('Error toggling star:', error);
        }
    }

    async function markReadApi(id) {
        try {
            await fetch(`${API_BASE}/${id}/read`, { method: 'PATCH' });
        } catch (error) {
            console.error('Error marking read:', error);
        }
    }

    async function deleteEmailApi(id) {
        try {
            await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
        } catch (error) {
            console.error('Error deleting email:', error);
        }
    }

    async function sendEmailApi(emailObj) {
        try {
            const response = await fetch(API_BASE, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(emailObj)
            });
            return await response.json();
        } catch (error) {
            console.error('Error sending email:', error);
        }
    }

    // ===== UTILITY FUNCTIONS =====
    function getInitials(name) {
        return name.split(' ').map(w => w[0]).join('').toUpperCase().substring(0, 2);
    }

    function getAvatarColor(name) {
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        return avatarColors[Math.abs(hash) % avatarColors.length];
    }

    function getLabelColor(label) {
        const colors = {
            'work': '#28c76f',
            'company': '#7367f0',
            'important': '#00cfe8',
            'private': '#ea5455'
        };
        return colors[label] || '#808390';
    }

    function getAttachmentIcon(type) {
        switch (type) {
            case 'doc': return '<i class="fas fa-file-word"></i>';
            case 'img': return '<i class="fas fa-file-image"></i>';
            case 'pdf': return '<i class="fas fa-file-pdf"></i>';
            default: return '<i class="fas fa-file"></i>';
        }
    }

    // ===== LOAD EMAILS FROM API =====
    async function loadEmails() {
        const params = {};

        switch (currentFilter) {
            case 'inbox':
            case 'sent':
            case 'draft':
            case 'spam':
            case 'trash':
                params.folder = currentFilter;
                break;
            case 'starred':
                params.starred = true;
                break;
        }

        emailData = await fetchEmails(params);
        filteredEmails = [...emailData];
        renderEmailList();
    }

    // ===== FILTER EMAILS (client-side search) =====
    function filterEmails() {
        const searchTerm = document.getElementById('emailSearch')?.value.toLowerCase() || '';

        filteredEmails = emailData.filter(email => {
            const matchesSearch = !searchTerm ||
                email.sender.toLowerCase().includes(searchTerm) ||
                email.subject.toLowerCase().includes(searchTerm) ||
                email.preview.toLowerCase().includes(searchTerm);

            return matchesSearch;
        });
    }

    // ===== RENDER EMAIL LIST =====
    function renderEmailList() {
        filterEmails();

        if (filteredEmails.length === 0) {
            emailList.innerHTML = '<div class="email-no-items"><span>No items found.</span></div>';
            paginationInfo.textContent = '0 of 0';
            return;
        }

        paginationInfo.textContent = `1-${filteredEmails.length} of ${filteredEmails.length}`;

        const html = filteredEmails.map(email => {
            const initials = getInitials(email.sender);
            const color = getAvatarColor(email.sender);
            const labels = Array.isArray(email.labels) ? email.labels : [];
            const labelsHtml = labels.map(label =>
                `<span class="email-mini-label" style="background: ${getLabelColor(label)};" title="${label}"></span>`
            ).join('');

            return `
                <div class="email-list-item ${email.unread ? 'unread' : ''}" data-email-id="${email.id}">
                    <div class="email-item-actions">
                        <input type="checkbox" class="email-item-checkbox" data-id="${email.id}" />
                        <button class="email-item-star ${email.starred ? 'starred' : ''}" data-id="${email.id}" title="Star">
                            <i class="fa${email.starred ? 's' : 'r'} fa-star"></i>
                        </button>
                    </div>
                    <div class="email-item-avatar" style="background: ${color};">
                        ${initials}
                    </div>
                    <div class="email-item-info">
                        <div class="email-item-header">
                            <span class="email-sender">${email.sender}</span>
                        </div>
                        <div class="email-preview">
                            <span class="email-preview-subject">${email.subject}</span>
                            <span class="email-preview-text">– ${email.preview}</span>
                        </div>
                    </div>
                    <div class="email-item-meta">
                        <span class="email-item-time">${email.time}</span>
                        <div class="email-item-labels">${labelsHtml}</div>
                    </div>
                </div>
            `;
        }).join('');

        emailList.innerHTML = html;

        // Add click events to list items
        document.querySelectorAll('.email-list-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.email-item-checkbox') || e.target.closest('.email-item-star')) return;
                const emailId = parseInt(item.dataset.emailId);
                openEmail(emailId);
            });
        });

        // Star toggle
        document.querySelectorAll('.email-item-star').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                await toggleStarApi(id);
                // Update local state
                const email = emailData.find(em => em.id === id);
                if (email) {
                    email.starred = !email.starred;
                    renderEmailList();
                }
            });
        });

        // Checkbox events for showing batch actions
        document.querySelectorAll('.email-item-checkbox').forEach(cb => {
            cb.addEventListener('change', () => {
                const anyChecked = document.querySelectorAll('.email-item-checkbox:checked').length > 0;
                document.querySelectorAll('.email-action-btn').forEach(btn => {
                    btn.style.display = anyChecked ? 'flex' : 'none';
                });
            });
        });
    }

    // ===== OPEN EMAIL DETAIL =====
    async function openEmail(emailId) {
        const email = emailData.find(e => e.id === emailId);
        if (!email) return;

        currentEmailId = emailId;

        // Mark as read via API
        if (email.unread) {
            email.unread = false;
            await markReadApi(emailId);
        }

        // Update detail view
        emailDetailSubject.textContent = email.subject;

        // Set label
        const labels = Array.isArray(email.labels) ? email.labels : [];
        if (labels.length > 0) {
            const label = labels[0];
            emailDetailLabel.textContent = label.toUpperCase();
            emailDetailLabel.className = `email-detail-label label-${label}`;
            emailDetailLabel.style.display = 'inline-block';
        } else {
            emailDetailLabel.style.display = 'none';
        }

        // Pagination info
        const idx = filteredEmails.findIndex(e => e.id === emailId);
        detailPaginationInfo.textContent = `${idx + 1} of ${filteredEmails.length}`;

        // Reply to name
        replyToName.textContent = email.sender;

        // Build message thread
        let contentHtml = '';
        contentHtml += '<div class="email-earlier-toggle" id="earlierToggle">1 Earlier Message</div>';

        const initials = getInitials(email.sender);
        const color = getAvatarColor(email.sender);
        const attachments = email.attachments || [];

        contentHtml += `
            <div class="email-message-card">
                <div class="email-message-header">
                    <div class="email-msg-avatar" style="background: ${color};">${initials}</div>
                    <div class="email-msg-info">
                        <div class="email-msg-sender">${email.sender}</div>
                        <div class="email-msg-email">${email.email}</div>
                    </div>
                    <div class="email-msg-meta">
                        <span class="email-msg-date">${email.date}</span>
                        <div class="email-msg-actions">
                            <button class="email-msg-action-btn" title="Reply"><i class="fas fa-reply"></i></button>
                            <button class="email-msg-action-btn" title="Star"><i class="fa${email.starred ? 's' : 'r'} fa-star" style="color:${email.starred ? '#ff9f43' : ''}"></i></button>
                            <button class="email-msg-action-btn" title="More"><i class="fas fa-ellipsis-v"></i></button>
                        </div>
                    </div>
                </div>
                <div class="email-message-body">${email.body}</div>
                ${attachments.length > 0 ? `
                <div class="email-attachments">
                    <div class="email-attachments-label">Attachments</div>
                    <div class="email-attachment-list">
                        ${attachments.map(att => `
                            <div class="email-attachment-item">
                                <div class="email-attachment-icon ${att.type}">
                                    ${getAttachmentIcon(att.type)}
                                </div>
                                <div class="email-attachment-details">
                                    <span class="email-attachment-name">${att.name}</span>
                                    <span class="email-attachment-size">${att.size}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                ` : ''}
            </div>
        `;

        emailDetailContent.innerHTML = contentHtml;

        // Show detail, hide list
        emailListView.style.display = 'none';
        emailDetailView.style.display = 'flex';

        // Close mobile sidebar if open
        closeMobileSidebar();
    }

    // ===== BACK TO LIST =====
    function backToList() {
        emailDetailView.style.display = 'none';
        emailListView.style.display = 'flex';
        currentEmailId = null;
        renderEmailList();
    }

    // ===== NAV EMAILS (PREV/NEXT) =====
    function navigateEmail(direction) {
        if (!currentEmailId) return;
        const idx = filteredEmails.findIndex(e => e.id === currentEmailId);
        const nextIdx = idx + direction;
        if (nextIdx >= 0 && nextIdx < filteredEmails.length) {
            openEmail(filteredEmails[nextIdx].id);
        }
    }

    // ===== COMPOSE =====
    function openCompose() {
        composeModal.classList.add('active');
        composeOverlay.classList.add('active');
        setTimeout(() => document.getElementById('composeTo')?.focus(), 300);
    }

    function closeCompose() {
        composeModal.classList.remove('active', 'fullscreen');
        composeOverlay.classList.remove('active');
    }

    function toggleFullscreenCompose() {
        composeModal.classList.toggle('fullscreen');
    }

    // ===== MOBILE SIDEBAR =====
    function toggleMobileSidebar() {
        emailSidebar.classList.toggle('show');
        emailSidebarOverlay.classList.toggle('active');
    }

    function closeMobileSidebar() {
        emailSidebar.classList.remove('show');
        emailSidebarOverlay.classList.remove('active');
    }

    // ===== REFRESH =====
    async function refreshEmails() {
        const btn = document.getElementById('btnRefresh');
        btn.classList.add('refreshing');
        await loadEmails();
        setTimeout(() => btn.classList.remove('refreshing'), 400);
    }

    // ===== EVENT BINDINGS =====
    function bindEvents() {
        // Back to list
        document.getElementById('btnBackToList')?.addEventListener('click', backToList);

        // Navigate emails
        document.getElementById('btnPrevEmail')?.addEventListener('click', () => navigateEmail(-1));
        document.getElementById('btnNextEmail')?.addEventListener('click', () => navigateEmail(1));

        // Compose
        document.getElementById('btnCompose')?.addEventListener('click', openCompose);
        document.getElementById('btnCloseCompose')?.addEventListener('click', closeCompose);
        document.getElementById('btnFullscreenCompose')?.addEventListener('click', toggleFullscreenCompose);
        document.getElementById('btnMinimizeCompose')?.addEventListener('click', closeCompose);
        document.getElementById('btnDeleteDraft')?.addEventListener('click', closeCompose);
        composeOverlay?.addEventListener('click', closeCompose);

        // Cc/Bcc toggles
        document.getElementById('toggleCc')?.addEventListener('click', () => {
            const field = document.getElementById('composeCcField');
            field.style.display = field.style.display === 'none' ? 'flex' : 'none';
        });
        document.getElementById('toggleBcc')?.addEventListener('click', () => {
            const field = document.getElementById('composeBccField');
            field.style.display = field.style.display === 'none' ? 'flex' : 'none';
        });

        // Send button (compose) — calls API
        document.getElementById('btnSend')?.addEventListener('click', async () => {
            const to = document.getElementById('composeTo')?.value;
            const subject = document.getElementById('composeSubject')?.value;
            const body = document.getElementById('composeEditor')?.innerHTML;

            if (to && subject) {
                await sendEmailApi({
                    sender: 'Me',
                    senderEmail: to,
                    subject: subject,
                    preview: body?.substring(0, 100) || '',
                    body: body || '',
                    time: 'Just now',
                    folder: 'sent',
                    isUnread: false,
                    isStarred: false,
                    labels: ''
                });
            }

            closeCompose();
            document.getElementById('composeTo').value = '';
            document.getElementById('composeSubject').value = '';
            document.getElementById('composeEditor').innerHTML = '';
        });

        // Send reply
        document.getElementById('btnSendReply')?.addEventListener('click', () => {
            const editor = document.getElementById('replyEditor');
            if (editor) {
                editor.innerHTML = '';
            }
        });

        // Filter items — reloads from API
        emailFilterList?.querySelectorAll('.email-filter-item').forEach(item => {
            item.addEventListener('click', () => {
                emailFilterList.querySelectorAll('.email-filter-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                currentFilter = item.dataset.filter;
                emailDetailView.style.display = 'none';
                emailListView.style.display = 'flex';
                currentEmailId = null;
                loadEmails();
                closeMobileSidebar();
            });
        });

        // Label filters
        document.querySelectorAll('.email-label-link').forEach(link => {
            link.addEventListener('click', async () => {
                const label = link.dataset.label;
                emailFilterList.querySelectorAll('.email-filter-item').forEach(i => i.classList.remove('active'));
                emailData = await fetchEmails({ label: label });
                filteredEmails = [...emailData];
                renderEmailList();
                closeMobileSidebar();
            });
        });

        // Search
        document.getElementById('emailSearch')?.addEventListener('input', () => {
            renderEmailList();
        });

        // Refresh
        document.getElementById('btnRefresh')?.addEventListener('click', refreshEmails);

        // Delete selected
        document.getElementById('btnDeleteSelected')?.addEventListener('click', async () => {
            const checked = document.querySelectorAll('.email-item-checkbox:checked');
            for (const cb of checked) {
                const id = parseInt(cb.dataset.id);
                await deleteEmailApi(id);
            }
            await loadEmails();
        });

        // Mobile sidebar toggle
        document.getElementById('emailSidebarToggle')?.addEventListener('click', toggleMobileSidebar);
        emailSidebarOverlay?.addEventListener('click', closeMobileSidebar);

        // Pagination (simplified)
        document.getElementById('btnPrevPage')?.addEventListener('click', () => { /* TODO */ });
        document.getElementById('btnNextPage')?.addEventListener('click', () => { /* TODO */ });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (composeModal.classList.contains('active')) {
                    closeCompose();
                } else if (emailDetailView.style.display !== 'none') {
                    backToList();
                }
            }
        });
    }

    // ===== INIT =====
    async function init() {
        bindEvents();
        await loadEmails();
    }

    // Wait for DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
