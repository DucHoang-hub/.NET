/* ============================================
   EMAIL APP - Complete JavaScript
   Full CRUD with API integration
   ============================================ */

(() => {
    'use strict';

    // ===== CONFIG =====
    const API_BASE = '/api/v1/emails';
    const avatarColors = ['#7367f0', '#28c76f', '#ff9f43', '#ea5455', '#00cfe8', '#a855f7', '#f472b6', '#fb923c'];

    // ===== STATE =====
    let emailData = [];
    let currentFilter = 'inbox';
    let currentLabelFilter = null;
    let currentEmailId = null;
    let filteredEmails = [];
    let selectedRecipients = [];
    let searchDebounceTimer = null;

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
    const emailToast = document.getElementById('emailToast');
    const emailToastMessage = document.getElementById('emailToastMessage');

    // ===== TOAST NOTIFICATION =====
    function showToast(message, type = 'success') {
        if (!emailToast || !emailToastMessage) return;
        emailToastMessage.textContent = message;
        const icon = emailToast.querySelector('i');
        if (icon) {
            icon.className = type === 'success' ? 'fas fa-check-circle' :
                type === 'error' ? 'fas fa-exclamation-circle' :
                    'fas fa-info-circle';
        }
        emailToast.classList.add('show');
        setTimeout(() => emailToast.classList.remove('show'), 3000);
    }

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
            showToast('Failed to load emails', 'error');
            return [];
        }
    }

    async function fetchEmailCounts() {
        try {
            const response = await fetch(`${API_BASE}/counts`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching counts:', error);
            return null;
        }
    }

    async function toggleStarApi(id) {
        try {
            const response = await fetch(`${API_BASE}/${id}/star`, { method: 'PATCH' });
            return await response.json();
        } catch (error) {
            console.error('Error toggling star:', error);
            showToast('Failed to toggle star', 'error');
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
            const response = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error deleting email:', error);
            showToast('Failed to delete email', 'error');
        }
    }

    async function permanentDeleteApi(id) {
        try {
            const response = await fetch(`${API_BASE}/${id}/permanent`, { method: 'DELETE' });
            return await response.json();
        } catch (error) {
            console.error('Error permanently deleting email:', error);
            showToast('Failed to permanently delete', 'error');
        }
    }

    async function restoreEmailApi(id) {
        try {
            const response = await fetch(`${API_BASE}/${id}/restore`, { method: 'PATCH' });
            return await response.json();
        } catch (error) {
            console.error('Error restoring email:', error);
            showToast('Failed to restore email', 'error');
        }
    }

    async function sendEmailApi(emailObj) {
        try {
            const response = await fetch(API_BASE, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(emailObj)
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to send');
            }
            return await response.json();
        } catch (error) {
            console.error('Error sending email:', error);
            showToast('Failed to send email', 'error');
            return null;
        }
    }

    async function updateEmailApi(id, data) {
        try {
            const response = await fetch(`${API_BASE}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            return await response.json();
        } catch (error) {
            console.error('Error updating email:', error);
            showToast('Failed to update email', 'error');
        }
    }

    async function moveEmailApi(id, folder) {
        try {
            const response = await fetch(`${API_BASE}/${id}/move`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ folder })
            });
            return await response.json();
        } catch (error) {
            console.error('Error moving email:', error);
            showToast('Failed to move email', 'error');
        }
    }

    async function batchDeleteApi(ids) {
        try {
            const response = await fetch(`${API_BASE}/batch-delete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids })
            });
            return await response.json();
        } catch (error) {
            console.error('Error batch deleting:', error);
            showToast('Failed to delete emails', 'error');
        }
    }

    async function batchReadApi(ids) {
        try {
            const response = await fetch(`${API_BASE}/batch-read`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids })
            });
            return await response.json();
        } catch (error) {
            console.error('Error batch marking as read:', error);
        }
    }

    async function batchMoveApi(ids, folder) {
        try {
            const response = await fetch(`${API_BASE}/batch-move`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids, folder })
            });
            return await response.json();
        } catch (error) {
            console.error('Error batch moving:', error);
        }
    }

    async function searchUsersApi(query) {
        try {
            const response = await fetch(`${API_BASE}/users/search?q=${encodeURIComponent(query)}`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const result = await response.json();
            return result.data || [];
        } catch (error) {
            console.error('Error searching users:', error);
            return [];
        }
    }

    // ===== UTILITY FUNCTIONS =====
    function getInitials(name) {
        if (!name) return '?';
        return name.split(' ').map(w => w[0]).join('').toUpperCase().substring(0, 2);
    }

    function getAvatarColor(name) {
        if (!name) return avatarColors[0];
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

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }

    function stripHtml(html) {
        const tmp = document.createElement('div');
        tmp.innerHTML = html || '';
        return tmp.textContent || tmp.innerText || '';
    }

    // ===== UPDATE SIDEBAR COUNTS =====
    async function updateCounts() {
        const counts = await fetchEmailCounts();
        if (!counts) return;

        // Mailbox badges
        updateBadge('badgeInbox', counts.inbox);
        updateBadge('badgeSent', counts.sent);
        updateBadge('badgeDraft', counts.draft);
        updateBadge('badgeStarred', counts.starred);
        updateBadge('badgeSpam', counts.spam);

        // Label counts
        if (counts.labels) {
            updateLabelCount('labelWorkCount', counts.labels.work);
            updateLabelCount('labelCompanyCount', counts.labels.company);
            updateLabelCount('labelImportantCount', counts.labels.important);
            updateLabelCount('labelPrivateCount', counts.labels.private);
        }
    }

    function updateBadge(elementId, count) {
        const el = document.getElementById(elementId);
        if (!el) return;

        if (count > 0) {
            el.textContent = count > 99 ? '99+' : count;
            el.style.display = 'inline-flex';
            // Add animation
            el.classList.remove('badge-bounce');
            void el.offsetWidth; // force reflow
            el.classList.add('badge-bounce');
        } else {
            el.style.display = 'none';
        }
    }

    function updateLabelCount(elementId, count) {
        const el = document.getElementById(elementId);
        if (!el) return;
        el.textContent = count > 0 ? count : '';
    }

    // ===== LOAD EMAILS FROM API =====
    async function loadEmails() {
        // Show loading
        emailList.innerHTML = '<div class="email-loading"><div class="email-loading-spinner"></div></div>';

        const params = {};

        if (currentLabelFilter) {
            params.label = currentLabelFilter;
        } else {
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
        }

        emailData = await fetchEmails(params);
        filteredEmails = [...emailData];
        renderEmailList();
        await updateCounts();
    }

    // ===== FILTER EMAILS (client-side search) =====
    function filterEmails() {
        const searchTerm = document.getElementById('emailSearch')?.value.toLowerCase() || '';

        filteredEmails = emailData.filter(email => {
            const matchesSearch = !searchTerm ||
                (email.sender || '').toLowerCase().includes(searchTerm) ||
                (email.subject || '').toLowerCase().includes(searchTerm) ||
                (email.preview || '').toLowerCase().includes(searchTerm) ||
                (email.recipientName || '').toLowerCase().includes(searchTerm) ||
                (email.recipientEmail || '').toLowerCase().includes(searchTerm);

            return matchesSearch;
        });
    }

    // ===== RENDER EMAIL LIST =====
    function renderEmailList() {
        filterEmails();

        if (filteredEmails.length === 0) {
            const emptyMsg = currentFilter === 'trash' ? 'Trash is empty' :
                currentFilter === 'sent' ? 'No sent emails' :
                    currentFilter === 'draft' ? 'No drafts' :
                        'No emails found';
            emailList.innerHTML = `
                <div class="email-no-items">
                    <div class="email-empty-state">
                        <i class="fas fa-${currentFilter === 'trash' ? 'trash-alt' : currentFilter === 'sent' ? 'paper-plane' : 'envelope-open'}" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 16px;"></i>
                        <span>${emptyMsg}</span>
                    </div>
                </div>
            `;
            paginationInfo.textContent = '0 of 0';
            return;
        }

        paginationInfo.textContent = `1-${filteredEmails.length} of ${filteredEmails.length}`;

        const isTrash = currentFilter === 'trash';

        const html = filteredEmails.map(email => {
            const initials = getInitials(email.sender);
            const color = getAvatarColor(email.sender);
            const labels = Array.isArray(email.labels) ? email.labels : [];
            const labelsHtml = labels.map(label =>
                `<span class="email-mini-label" style="background: ${getLabelColor(label)};" title="${label}"></span>`
            ).join('');

            const avatarHtml = email.avatar
                ? `<img src="${email.avatar}" alt="${escapeHtml(email.sender)}" />`
                : initials;

            return `
                <div class="email-list-item ${email.unread ? 'unread' : ''} ${isTrash ? 'deleted' : ''}" data-email-id="${email.id}">
                    <div class="email-item-actions">
                        <input type="checkbox" class="email-item-checkbox" data-id="${email.id}" />
                        <button class="email-item-star ${email.starred ? 'starred' : ''}" data-id="${email.id}" title="Star">
                            <i class="fa${email.starred ? 's' : 'r'} fa-star"></i>
                        </button>
                    </div>
                    <div class="email-item-avatar" style="background: ${email.avatar ? 'transparent' : color};">
                        ${avatarHtml}
                    </div>
                    <div class="email-item-info">
                        <div class="email-item-header">
                            <span class="email-sender">${escapeHtml(email.sender)}</span>
                            ${email.folder === 'sent' ? `<span class="email-to-badge">To: ${escapeHtml(email.recipientEmail || email.recipientName || '')}</span>` : ''}
                        </div>
                        <div class="email-preview">
                            <span class="email-preview-subject">${escapeHtml(email.subject)}</span>
                            <span class="email-preview-text">– ${escapeHtml(email.preview)}</span>
                        </div>
                    </div>
                    <div class="email-item-meta">
                        <span class="email-item-time">${email.time}</span>
                        <div class="email-item-labels">${labelsHtml}</div>
                        ${isTrash ? `
                            <div class="email-trash-actions">
                                <button class="email-mini-btn restore-btn" data-id="${email.id}" title="Restore">
                                    <i class="fas fa-undo"></i>
                                </button>
                                <button class="email-mini-btn perm-delete-btn" data-id="${email.id}" title="Delete permanently">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');

        emailList.innerHTML = html;
        bindEmailListEvents();
    }

    // ===== BIND EMAIL LIST EVENTS =====
    function bindEmailListEvents() {
        // Click to open email
        document.querySelectorAll('.email-list-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.email-item-checkbox') ||
                    e.target.closest('.email-item-star') ||
                    e.target.closest('.restore-btn') ||
                    e.target.closest('.perm-delete-btn')) return;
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
                const email = emailData.find(em => em.id === id);
                if (email) {
                    email.starred = !email.starred;
                    renderEmailList();
                }
                await updateCounts();
            });
        });

        // Checkbox events for showing batch actions
        document.querySelectorAll('.email-item-checkbox').forEach(cb => {
            cb.addEventListener('change', updateBatchActions);
        });

        // Restore from trash
        document.querySelectorAll('.restore-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                await restoreEmailApi(id);
                showToast('Email restored');
                await loadEmails();
            });
        });

        // Permanent delete
        document.querySelectorAll('.perm-delete-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                if (confirm('Are you sure you want to permanently delete this email?')) {
                    await permanentDeleteApi(id);
                    showToast('Email permanently deleted');
                    await loadEmails();
                }
            });
        });
    }

    // ===== BATCH ACTIONS =====
    function updateBatchActions() {
        const checked = document.querySelectorAll('.email-item-checkbox:checked');
        const anyChecked = checked.length > 0;
        document.querySelectorAll('.email-action-btn').forEach(btn => {
            btn.style.display = anyChecked ? 'flex' : 'none';
        });

        // Update select all checkbox
        const selectAll = document.getElementById('selectAllEmails');
        const allCheckboxes = document.querySelectorAll('.email-item-checkbox');
        if (selectAll && allCheckboxes.length > 0) {
            selectAll.checked = checked.length === allCheckboxes.length;
            selectAll.indeterminate = checked.length > 0 && checked.length < allCheckboxes.length;
        }
    }

    function getSelectedIds() {
        return [...document.querySelectorAll('.email-item-checkbox:checked')].map(cb => parseInt(cb.dataset.id));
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
            await updateCounts();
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
        const initials = getInitials(email.sender);
        const color = getAvatarColor(email.sender);
        const attachments = email.attachments || [];

        const avatarHtml = email.avatar
            ? `<img src="${email.avatar}" alt="${escapeHtml(email.sender)}" />`
            : initials;

        let contentHtml = `
            <div class="email-message-card">
                <div class="email-message-header">
                    <div class="email-msg-avatar" style="background: ${email.avatar ? 'transparent' : color};">${avatarHtml}</div>
                    <div class="email-msg-info">
                        <div class="email-msg-sender">${escapeHtml(email.sender)}</div>
                        <div class="email-msg-email">${escapeHtml(email.senderEmail)}</div>
                        ${email.recipientEmail ? `<div class="email-msg-to">To: ${escapeHtml(email.recipientEmail)}</div>` : ''}
                    </div>
                    <div class="email-msg-meta">
                        <span class="email-msg-date">${email.date}</span>
                        <div class="email-msg-actions">
                            <button class="email-msg-action-btn" title="Reply" data-action="reply"><i class="fas fa-reply"></i></button>
                            <button class="email-msg-action-btn" title="Forward" data-action="forward"><i class="fas fa-share"></i></button>
                            <button class="email-msg-action-btn detail-star-btn" title="Star" data-id="${email.id}">
                                <i class="fa${email.starred ? 's' : 'r'} fa-star" style="color:${email.starred ? '#ff9f43' : ''}"></i>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="email-message-body">${email.body || '<p>' + escapeHtml(email.preview) + '</p>'}</div>
                ${attachments.length > 0 ? `
                <div class="email-attachments">
                    <div class="email-attachments-label">${attachments.length} Attachment${attachments.length > 1 ? 's' : ''}</div>
                    <div class="email-attachment-list">
                        ${attachments.map(att => `
                            <div class="email-attachment-item">
                                <div class="email-attachment-icon ${att.type}">
                                    ${getAttachmentIcon(att.type)}
                                </div>
                                <div class="email-attachment-details">
                                    <span class="email-attachment-name">${escapeHtml(att.name)}</span>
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

        // Bind detail star toggle
        const detailStar = emailDetailContent.querySelector('.detail-star-btn');
        if (detailStar) {
            detailStar.addEventListener('click', async () => {
                await toggleStarApi(email.id);
                email.starred = !email.starred;
                const starIcon = detailStar.querySelector('i');
                starIcon.className = `fa${email.starred ? 's' : 'r'} fa-star`;
                starIcon.style.color = email.starred ? '#ff9f43' : '';
                await updateCounts();
            });
        }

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
    function openCompose(prefillData = null) {
        composeModal.classList.add('active');
        composeOverlay.classList.add('active');

        // Reset form
        selectedRecipients = [];
        const tagsContainer = document.getElementById('composeToTags');
        if (tagsContainer) tagsContainer.innerHTML = '';
        document.getElementById('composeTo').value = '';
        document.getElementById('composeSubject').value = '';
        document.getElementById('composeEditor').innerHTML = '';
        document.getElementById('composeCc').value = '';
        document.getElementById('composeBcc').value = '';
        document.getElementById('composeCcField').style.display = 'none';
        document.getElementById('composeBccField').style.display = 'none';

        // Prefill if replying/forwarding
        if (prefillData) {
            if (prefillData.to) {
                addRecipientTag(prefillData.to, prefillData.toName || prefillData.to);
            }
            if (prefillData.subject) {
                document.getElementById('composeSubject').value = prefillData.subject;
            }
            if (prefillData.body) {
                document.getElementById('composeEditor').innerHTML = prefillData.body;
            }
        }

        setTimeout(() => document.getElementById('composeTo')?.focus(), 300);
    }

    function closeCompose() {
        composeModal.classList.remove('active', 'fullscreen');
        composeOverlay.classList.remove('active');
    }

    function toggleFullscreenCompose() {
        composeModal.classList.toggle('fullscreen');
    }

    // ===== RECIPIENT TAG MANAGEMENT =====
    function addRecipientTag(email, name) {
        if (selectedRecipients.find(r => r.email === email)) return;

        selectedRecipients.push({ email, name });
        renderRecipientTags();
    }

    function removeRecipientTag(email) {
        selectedRecipients = selectedRecipients.filter(r => r.email !== email);
        renderRecipientTags();
    }

    function renderRecipientTags() {
        const tagsContainer = document.getElementById('composeToTags');
        if (!tagsContainer) return;

        tagsContainer.innerHTML = selectedRecipients.map(r => `
            <span class="compose-tag">
                <span class="compose-tag-name">${escapeHtml(r.name || r.email)}</span>
                <button class="compose-tag-remove" data-email="${escapeHtml(r.email)}">&times;</button>
            </span>
        `).join('');

        // Bind remove events
        tagsContainer.querySelectorAll('.compose-tag-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                removeRecipientTag(btn.dataset.email);
            });
        });
    }

    // ===== AUTOCOMPLETE FOR COMPOSE =====
    async function handleComposeToInput() {
        const input = document.getElementById('composeTo');
        const autocomplete = document.getElementById('composeAutocomplete');
        if (!input || !autocomplete) return;

        const query = input.value.trim();

        if (query.length < 1) {
            autocomplete.style.display = 'none';
            return;
        }

        const users = await searchUsersApi(query);

        if (users.length === 0) {
            // Allow manual email entry
            autocomplete.innerHTML = `
                <div class="autocomplete-item manual-entry" data-email="${escapeHtml(query)}">
                    <div class="autocomplete-avatar" style="background: var(--text-muted);">
                        <i class="fas fa-plus"></i>
                    </div>
                    <div class="autocomplete-info">
                        <div class="autocomplete-name">Add "${escapeHtml(query)}"</div>
                        <div class="autocomplete-email">Press Enter to add manually</div>
                    </div>
                </div>
            `;
        } else {
            autocomplete.innerHTML = users.map(user => `
                <div class="autocomplete-item" data-email="${escapeHtml(user.email)}" data-name="${escapeHtml(user.name)}">
                    <div class="autocomplete-avatar" style="background: ${getAvatarColor(user.name)};">
                        ${user.avatar ? `<img src="${user.avatar}" alt="" />` : getInitials(user.name)}
                    </div>
                    <div class="autocomplete-info">
                        <div class="autocomplete-name">${escapeHtml(user.name)}</div>
                        <div class="autocomplete-email">${escapeHtml(user.email)}${user.department ? ` • ${escapeHtml(user.department)}` : ''}</div>
                    </div>
                </div>
            `).join('');
        }

        autocomplete.style.display = 'block';

        // Bind click events
        autocomplete.querySelectorAll('.autocomplete-item').forEach(item => {
            item.addEventListener('click', () => {
                const email = item.dataset.email;
                const name = item.dataset.name || email;
                addRecipientTag(email, name);
                input.value = '';
                autocomplete.style.display = 'none';
                input.focus();
            });
        });
    }

    // ===== SEND EMAIL =====
    async function sendEmail() {
        const toInput = document.getElementById('composeTo');
        const subject = document.getElementById('composeSubject')?.value?.trim();
        const body = document.getElementById('composeEditor')?.innerHTML;
        const cc = document.getElementById('composeCc')?.value?.trim();
        const bcc = document.getElementById('composeBcc')?.value?.trim();

        // Add any text in the To field as a recipient if not yet added
        const pendingTo = toInput?.value?.trim();
        if (pendingTo && pendingTo.includes('@')) {
            addRecipientTag(pendingTo, pendingTo);
            toInput.value = '';
        }

        // Validate
        if (selectedRecipients.length === 0) {
            showToast('Please add at least one recipient', 'error');
            toInput?.focus();
            return;
        }
        if (!subject) {
            showToast('Please enter a subject', 'error');
            document.getElementById('composeSubject')?.focus();
            return;
        }

        const recipientEmail = selectedRecipients.map(r => r.email).join(', ');
        const recipientName = selectedRecipients.map(r => r.name).join(', ');

        const result = await sendEmailApi({
            sender: 'Me',
            senderEmail: 'me@company.com',
            recipientName: recipientName,
            recipientEmail: recipientEmail,
            ccEmails: cc || null,
            bccEmails: bcc || null,
            subject: subject,
            body: body || '',
            folder: 'sent'
        });

        if (result) {
            showToast('Email sent successfully!');
            closeCompose();

            // If currently viewing sent folder, reload
            if (currentFilter === 'sent') {
                await loadEmails();
            } else {
                await updateCounts();
            }
        }
    }

    // ===== SAVE AS DRAFT =====
    async function saveDraft() {
        const subject = document.getElementById('composeSubject')?.value?.trim() || '(No subject)';
        const body = document.getElementById('composeEditor')?.innerHTML;
        const recipientEmail = selectedRecipients.map(r => r.email).join(', ');
        const recipientName = selectedRecipients.map(r => r.name).join(', ');

        const result = await sendEmailApi({
            sender: 'Me',
            senderEmail: 'me@company.com',
            recipientName: recipientName || null,
            recipientEmail: recipientEmail || null,
            subject: subject,
            body: body || '',
            folder: 'draft'
        });

        if (result) {
            showToast('Draft saved');
            closeCompose();
            if (currentFilter === 'draft') {
                await loadEmails();
            } else {
                await updateCounts();
            }
        }
    }

    // ===== SEND REPLY =====
    async function sendReply() {
        const editor = document.getElementById('replyEditor');
        const replyBody = editor?.innerHTML?.trim();

        if (!replyBody || replyBody === '<br>') {
            showToast('Please write a message', 'error');
            return;
        }

        const email = emailData.find(e => e.id === currentEmailId);
        if (!email) return;

        const result = await sendEmailApi({
            sender: 'Me',
            senderEmail: 'me@company.com',
            recipientName: email.sender,
            recipientEmail: email.senderEmail,
            subject: `Re: ${email.subject}`,
            body: replyBody,
            folder: 'sent'
        });

        if (result) {
            showToast('Reply sent!');
            editor.innerHTML = '';
            await updateCounts();
        }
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
        showToast('Emails refreshed');
    }

    // ===== DROPDOWN HELPERS =====
    function toggleDropdown(dropdownId) {
        const dropdown = document.getElementById(dropdownId);
        if (!dropdown) return;

        // Close all other dropdowns first
        document.querySelectorAll('.email-move-dropdown, .email-detail-more-dropdown, .email-detail-folder-dropdown, .email-detail-label-dropdown')
            .forEach(d => {
                if (d.id !== dropdownId) d.style.display = 'none';
            });

        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
    }

    function closeAllDropdowns() {
        document.querySelectorAll('.email-move-dropdown, .email-detail-more-dropdown, .email-detail-folder-dropdown, .email-detail-label-dropdown')
            .forEach(d => d.style.display = 'none');
    }

    // ===== EVENT BINDINGS =====
    function bindEvents() {
        // Back to list
        document.getElementById('btnBackToList')?.addEventListener('click', backToList);

        // Navigate emails
        document.getElementById('btnPrevEmail')?.addEventListener('click', () => navigateEmail(-1));
        document.getElementById('btnNextEmail')?.addEventListener('click', () => navigateEmail(1));

        // Compose
        document.getElementById('btnCompose')?.addEventListener('click', () => openCompose());
        document.getElementById('btnCloseCompose')?.addEventListener('click', closeCompose);
        document.getElementById('btnFullscreenCompose')?.addEventListener('click', toggleFullscreenCompose);
        document.getElementById('btnMinimizeCompose')?.addEventListener('click', closeCompose);
        document.getElementById('btnDeleteDraft')?.addEventListener('click', closeCompose);
        composeOverlay?.addEventListener('click', closeCompose);

        // Save as draft
        document.getElementById('btnSaveDraft')?.addEventListener('click', saveDraft);

        // Cc/Bcc toggles
        document.getElementById('toggleCc')?.addEventListener('click', () => {
            const field = document.getElementById('composeCcField');
            field.style.display = field.style.display === 'none' ? 'flex' : 'none';
        });
        document.getElementById('toggleBcc')?.addEventListener('click', () => {
            const field = document.getElementById('composeBccField');
            field.style.display = field.style.display === 'none' ? 'flex' : 'none';
        });

        // Compose To autocomplete
        const composeToInput = document.getElementById('composeTo');
        if (composeToInput) {
            composeToInput.addEventListener('input', () => {
                clearTimeout(searchDebounceTimer);
                searchDebounceTimer = setTimeout(handleComposeToInput, 300);
            });

            composeToInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const val = composeToInput.value.trim();
                    if (val) {
                        // Check if autocomplete has a highlighted item
                        const autocomplete = document.getElementById('composeAutocomplete');
                        const firstItem = autocomplete?.querySelector('.autocomplete-item');
                        if (firstItem) {
                            firstItem.click();
                        } else if (val.includes('@')) {
                            addRecipientTag(val, val);
                            composeToInput.value = '';
                            autocomplete.style.display = 'none';
                        }
                    }
                }
                if (e.key === 'Backspace' && !composeToInput.value && selectedRecipients.length > 0) {
                    removeRecipientTag(selectedRecipients[selectedRecipients.length - 1].email);
                }
            });

            composeToInput.addEventListener('blur', () => {
                setTimeout(() => {
                    const autocomplete = document.getElementById('composeAutocomplete');
                    if (autocomplete) autocomplete.style.display = 'none';
                }, 200);
            });
        }

        // Send button (compose)
        document.getElementById('btnSend')?.addEventListener('click', sendEmail);

        // Send reply
        document.getElementById('btnSendReply')?.addEventListener('click', sendReply);

        // Select all checkbox
        document.getElementById('selectAllEmails')?.addEventListener('change', (e) => {
            document.querySelectorAll('.email-item-checkbox').forEach(cb => {
                cb.checked = e.target.checked;
            });
            updateBatchActions();
        });

        // Filter items — reloads from API
        emailFilterList?.querySelectorAll('.email-filter-item').forEach(item => {
            item.addEventListener('click', () => {
                emailFilterList.querySelectorAll('.email-filter-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                currentFilter = item.dataset.filter;
                currentLabelFilter = null;

                // Remove label active state
                document.querySelectorAll('.email-label-link').forEach(l => l.classList.remove('active'));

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
                currentLabelFilter = label;

                // Update active states
                emailFilterList?.querySelectorAll('.email-filter-item').forEach(i => i.classList.remove('active'));
                document.querySelectorAll('.email-label-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');

                emailDetailView.style.display = 'none';
                emailListView.style.display = 'flex';
                currentEmailId = null;

                await loadEmails();
                closeMobileSidebar();
            });
        });

        // Search
        document.getElementById('emailSearch')?.addEventListener('input', () => {
            renderEmailList();
        });

        // Refresh
        document.getElementById('btnRefresh')?.addEventListener('click', refreshEmails);

        // Batch delete
        document.getElementById('btnDeleteSelected')?.addEventListener('click', async () => {
            const ids = getSelectedIds();
            if (ids.length === 0) return;

            if (currentFilter === 'trash') {
                // In trash, batch permanent delete
                if (confirm(`Permanently delete ${ids.length} email(s)?`)) {
                    for (const id of ids) {
                        await permanentDeleteApi(id);
                    }
                    showToast(`${ids.length} email(s) permanently deleted`);
                }
            } else {
                await batchDeleteApi(ids);
                showToast(`${ids.length} email(s) moved to trash`);
            }
            await loadEmails();
        });

        // Batch mark as read
        document.getElementById('btnMarkRead')?.addEventListener('click', async () => {
            const ids = getSelectedIds();
            if (ids.length === 0) return;
            await batchReadApi(ids);
            showToast(`${ids.length} email(s) marked as read`);
            await loadEmails();
        });

        // Batch move
        document.getElementById('btnMoveSelected')?.addEventListener('click', () => {
            toggleDropdown('moveDropdown');
        });

        document.querySelectorAll('#moveDropdown .email-move-dropdown-item').forEach(item => {
            item.addEventListener('click', async () => {
                const folder = item.dataset.folder;
                const ids = getSelectedIds();
                if (ids.length === 0) return;
                await batchMoveApi(ids, folder);
                showToast(`${ids.length} email(s) moved to ${folder}`);
                closeAllDropdowns();
                await loadEmails();
            });
        });

        // Detail view actions
        document.getElementById('btnDetailDelete')?.addEventListener('click', async () => {
            if (!currentEmailId) return;
            if (currentFilter === 'trash') {
                if (confirm('Permanently delete this email?')) {
                    await permanentDeleteApi(currentEmailId);
                    showToast('Email permanently deleted');
                }
            } else {
                await deleteEmailApi(currentEmailId);
                showToast('Email moved to trash');
            }
            backToList();
            await loadEmails();
        });

        document.getElementById('btnDetailToggleRead')?.addEventListener('click', async () => {
            if (!currentEmailId) return;
            await markReadApi(currentEmailId);
            const email = emailData.find(e => e.id === currentEmailId);
            if (email) email.unread = !email.unread;
            showToast(email?.unread ? 'Marked as unread' : 'Marked as read');
            await updateCounts();
        });

        // Detail folder dropdown
        document.getElementById('btnDetailFolder')?.addEventListener('click', () => {
            toggleDropdown('detailFolderDropdown');
        });

        document.querySelectorAll('#detailFolderDropdown .dropdown-item').forEach(item => {
            item.addEventListener('click', async () => {
                const folder = item.dataset.folder;
                if (!currentEmailId) return;
                await moveEmailApi(currentEmailId, folder);
                showToast(`Email moved to ${folder}`);
                closeAllDropdowns();
                backToList();
                await loadEmails();
            });
        });

        // Detail label dropdown
        document.getElementById('btnDetailLabel')?.addEventListener('click', () => {
            toggleDropdown('detailLabelDropdown');
        });

        document.querySelectorAll('#detailLabelDropdown .dropdown-item').forEach(item => {
            item.addEventListener('click', async () => {
                const label = item.dataset.label;
                if (!currentEmailId) return;
                const email = emailData.find(e => e.id === currentEmailId);
                if (!email) return;

                const currentLabels = Array.isArray(email.labels) ? [...email.labels] : [];
                const labelIdx = currentLabels.indexOf(label);
                if (labelIdx >= 0) {
                    currentLabels.splice(labelIdx, 1);
                } else {
                    currentLabels.push(label);
                }

                await updateEmailApi(currentEmailId, { labels: currentLabels });
                email.labels = currentLabels;
                showToast(`Label "${label}" ${labelIdx >= 0 ? 'removed' : 'added'}`);
                closeAllDropdowns();

                // Update label display in detail view
                if (currentLabels.length > 0) {
                    emailDetailLabel.textContent = currentLabels[0].toUpperCase();
                    emailDetailLabel.className = `email-detail-label label-${currentLabels[0]}`;
                    emailDetailLabel.style.display = 'inline-block';
                } else {
                    emailDetailLabel.style.display = 'none';
                }

                await updateCounts();
            });
        });

        // Detail more dropdown
        document.getElementById('btnDetailMore')?.addEventListener('click', () => {
            toggleDropdown('detailMoreDropdown');
        });

        document.querySelectorAll('#detailMoreDropdown .dropdown-item').forEach(item => {
            item.addEventListener('click', async () => {
                const action = item.dataset.action;
                if (!currentEmailId) return;

                switch (action) {
                    case 'mark-unread':
                        await markReadApi(currentEmailId);
                        showToast('Marked as unread');
                        break;
                    case 'move-spam':
                        await moveEmailApi(currentEmailId, 'spam');
                        showToast('Moved to spam');
                        backToList();
                        await loadEmails();
                        break;
                    case 'delete':
                        await deleteEmailApi(currentEmailId);
                        showToast('Email moved to trash');
                        backToList();
                        await loadEmails();
                        break;
                    case 'add-label':
                        toggleDropdown('detailLabelDropdown');
                        break;
                }
                closeAllDropdowns();
            });
        });

        // Print email
        document.getElementById('btnPrintEmail')?.addEventListener('click', () => {
            window.print();
        });

        // Mobile sidebar toggle
        document.getElementById('emailSidebarToggle')?.addEventListener('click', toggleMobileSidebar);
        emailSidebarOverlay?.addEventListener('click', closeMobileSidebar);

        // Close dropdowns on click outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.email-detail-more-wrap') &&
                !e.target.closest('.email-detail-folder-wrap') &&
                !e.target.closest('.email-detail-label-wrap') &&
                !e.target.closest('#btnMoveSelected') &&
                !e.target.closest('.email-move-dropdown')) {
                closeAllDropdowns();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (composeModal.classList.contains('active')) {
                    closeCompose();
                } else if (emailDetailView.style.display !== 'none') {
                    backToList();
                }
                closeAllDropdowns();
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
