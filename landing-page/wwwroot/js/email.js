/* ============================================
   EMAIL APP - JavaScript
   Frest Admin Template Style
   ============================================ */

(() => {
    'use strict';

    // ===== EMAIL DATA =====
    const avatarColors = ['#7367f0', '#28c76f', '#ff9f43', '#ea5455', '#00cfe8', '#a855f7', '#f472b6', '#fb923c'];

    const emailData = [
        {
            id: 1,
            sender: 'Chandler Bing',
            email: 'chandler@email.com',
            avatar: null,
            subject: 'Focused impactful open issues from the project of GitHub',
            preview: 'Hey Katy, Focused impactful open issues from the project of GitHub that need attention...',
            body: `<p>Greetings!</p>
                   <p>It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less normal distribution of letters, as opposed to using 'Content here, content here', making it look like readable English.</p>
                   <p>There are many variations of passages of Lorem Ipsum available, but the majority have suffered alteration in some form, by injected humour, or randomised words which don't look even slightly believable.</p>
                   <p class="email-signature">Sincerely yours,<br>Envato Design Team</p>`,
            time: '08:40 AM',
            date: 'June 20th 2020, 08:40 AM',
            unread: true,
            starred: false,
            labels: ['private'],
            folder: 'inbox',
            attachments: [
                { name: 'Project-report.doc', size: '2.5 MB', type: 'doc' },
                { name: 'Screenshot.png', size: '1.2 MB', type: 'img' }
            ]
        },
        {
            id: 2,
            sender: 'Ross Geller',
            email: 'ross@email.com',
            avatar: null,
            subject: 'Dessert soufflé recipe collection',
            preview: 'Hey Katy, Dessert soufflé tootsie roll soufflé carrot cake halvah jelly.',
            body: `<p>Greetings!</p>
                   <p>It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less normal distribution of letters, as opposed to using 'Content here, content here', making it look like readable English.</p>
                   <p>There are many variations of passages of Lorem Ipsum available, but the majority have suffered alteration in some form, by injected humour, or randomised words which don't look even slightly believable.</p>
                   <p class="email-signature">Sincerely yours,<br>Envato Design Team</p>`,
            time: '10:12 AM',
            date: 'June 20th 2020, 10:12 AM',
            unread: true,
            starred: true,
            labels: ['work', 'important'],
            folder: 'inbox',
            attachments: []
        },
        {
            id: 3,
            sender: 'Barney Stinson',
            email: 'barney@email.com',
            avatar: null,
            subject: 'Soufflé apple pie caramels',
            preview: 'Hey Katy, Soufflé apple pie caramels soufflé tiramisu bear claw.',
            body: `<p>Hi there!</p>
                   <p>Soufflé apple pie caramels soufflé tiramisu bear claw. Pastry sesame snaps lemon drops candy lollipop brownie. Topping cotton candy marshmallow halvah dessert.</p>
                   <p>Sweet roll pudding toffee chocolate cake pie. Tart wafer chocolate bar.</p>
                   <p class="email-signature">Best regards,<br>Barney Stinson</p>`,
            time: '12:44 AM',
            date: 'June 19th 2020, 12:44 AM',
            unread: false,
            starred: false,
            labels: ['company'],
            folder: 'inbox',
            attachments: [
                { name: 'Budget-2024.pdf', size: '3.8 MB', type: 'pdf' }
            ]
        },
        {
            id: 4,
            sender: 'Pheobe Buffay',
            email: 'pheobe@email.com',
            avatar: null,
            subject: 'Tart croissant jujubes gummies',
            preview: 'Hey Katy, Tart croissant jujubes gummies macaroon Icing sweet.',
            body: `<p>Hello!</p>
                   <p>Tart croissant jujubes gummies macaroon. Icing sweet roll danish powder cupcake caramels. Chocolate bar tart bonbon pastry.</p>
                   <p>Bear claw chocolate cake danish pastry. Marshmallow candy dessert soufflé lollipop sugar plum.</p>
                   <p class="email-signature">Warm regards,<br>Pheobe Buffay</p>`,
            time: 'Yesterday',
            date: 'June 18th 2020',
            unread: false,
            starred: true,
            labels: ['work'],
            folder: 'inbox',
            attachments: []
        },
        {
            id: 5,
            sender: 'Ted Mosby',
            email: 'ted@email.com',
            avatar: null,
            subject: 'Pudding cookie chocolate sweet tiramisu',
            preview: 'Hey Katy, I love Pudding cookie chocolate sweet tiramisu jujubes I love danish.',
            body: `<p>Dear Katy,</p>
                   <p>I love pudding cookie chocolate sweet tiramisu jujubes. Danish toffee dessert caramels pastry biscuit dragée sweet roll.</p>
                   <p>Candy canes brownie chupa chups gummi bears oat cake marshmallow sugar plum.</p>
                   <p class="email-signature">Architecture is awesome,<br>Ted Mosby</p>`,
            time: 'Yesterday',
            date: 'June 18th 2020',
            unread: true,
            starred: false,
            labels: ['important'],
            folder: 'inbox',
            attachments: []
        },
        {
            id: 6,
            sender: 'Stacy Cooper',
            email: 'stacy@email.com',
            avatar: null,
            subject: 'Danish cupcake love carrot cake',
            preview: 'Hey Katy, I love danish. Cupcake I love carrot cake sugar plum I love.',
            body: `<p>Hi Katy!</p>
                   <p>I love Danish cupcake carrot cake sugar plum. Brownie chocolate cake jelly beans gummies halvah. Oat cake lollipop dragée cotton candy.</p>
                   <p class="email-signature">Cheers,<br>Stacy Cooper</p>`,
            time: '5 May',
            date: 'May 5th 2020',
            unread: false,
            starred: false,
            labels: ['company'],
            folder: 'inbox',
            attachments: []
        },
        {
            id: 7,
            sender: 'Rachel Green',
            email: 'rachel@email.com',
            avatar: null,
            subject: 'Chocolate cake pudding chocolate bar',
            preview: 'Hey Katy, Chocolate cake pudding chocolate bar ice cream bonbon lollipop.',
            body: `<p>Hey Katy!</p>
                   <p>Chocolate cake pudding chocolate bar ice cream bonbon lollipop. Tiramisu marshmallow dessert dragée gummies wafer jelly.</p>
                   <p>Pie jelly-o chupa chups biscuit sweet roll. Fruitcake toffee candy tart dragée candy.</p>
                   <p class="email-signature">XOXO,<br>Rachel Green</p>`,
            time: '15 May',
            date: 'May 15th 2020',
            unread: false,
            starred: true,
            labels: ['private'],
            folder: 'inbox',
            attachments: [
                { name: 'Fashion-catalog.pdf', size: '5.1 MB', type: 'pdf' },
                { name: 'Design-mockup.png', size: '2.3 MB', type: 'img' }
            ]
        },
        {
            id: 8,
            sender: 'Grace Shelby',
            email: 'grace@email.com',
            avatar: null,
            subject: 'Icing gummi bears ice cream croissant',
            preview: 'Hey Katy, Icing gummi bears ice cream croissant dessert wafer.',
            body: `<p>Dear Katy,</p>
                   <p>Icing gummi bears ice cream croissant dessert wafer. Sugar plum bear claw lemon drops oat cake bonbon.</p>
                   <p class="email-signature">Kind regards,<br>Grace Shelby</p>`,
            time: '20 Apr',
            date: 'April 20th 2020',
            unread: false,
            starred: false,
            labels: ['work'],
            folder: 'inbox',
            attachments: []
        },
        {
            id: 9,
            sender: 'Jacob Frye',
            email: 'jacob@email.com',
            avatar: null,
            subject: 'Chocolate cake pudding chocolate bar Sweet',
            preview: 'Hey Katy, Chocolate cake pudding chocolate bar ice cream Sweet.',
            body: `<p>Hello Katy,</p>
                   <p>Chocolate cake pudding chocolate bar ice cream. Sweet roll brownie gummies marshmallow tart halvah pudding.</p>
                   <p class="email-signature">Stay sharp,<br>Jacob Frye</p>`,
            time: '25 Mar',
            date: 'March 25th 2020',
            unread: false,
            starred: false,
            labels: [],
            folder: 'inbox',
            attachments: []
        },
        {
            id: 10,
            sender: 'Alistair Crowley',
            email: 'alistair@email.com',
            avatar: null,
            subject: 'Danish cupcake carrot cake sugar plum',
            preview: 'Hey Katy, I love danish. Cupcake I love carrot cake sugar plum I love.',
            body: `<p>Hi Katy,</p>
                   <p>I love Danish cupcake carrot cake sugar plum. Brownie oat cake jelly beans halvah lollipop. Cotton candy dessert dragée pastry.</p>
                   <p class="email-signature">Best,<br>Alistair Crowley</p>`,
            time: '25 Feb',
            date: 'February 25th 2020',
            unread: false,
            starred: true,
            labels: ['work', 'company'],
            folder: 'inbox',
            attachments: [
                { name: 'Report-Q1.doc', size: '1.8 MB', type: 'doc' }
            ]
        },
        {
            id: 11,
            sender: 'Monica Geller',
            email: 'monica@email.com',
            avatar: null,
            subject: 'Cooking competition updates',
            preview: 'Hi! The cooking competition results are in and you won\'t believe...',
            body: `<p>Hi!</p>
                   <p>The cooking competition results are in and you won't believe what happened. We got first place in the dessert category!</p>
                   <p class="email-signature">Chef Monica</p>`,
            time: '20 Feb',
            date: 'February 20th 2020',
            unread: false,
            starred: false,
            labels: ['work'],
            folder: 'sent',
            attachments: []
        },
        {
            id: 12,
            sender: 'Joey Tribbiani',
            email: 'joey@email.com',
            avatar: null,
            subject: 'How you doin? Pizza night!',
            preview: 'Hey, How you doin? Let\'s plan a pizza night this weekend...',
            body: `<p>Hey!</p>
                   <p>How you doin'? Let's plan a pizza night this weekend. I found this amazing new place.</p>
                   <p class="email-signature">Joey doesn't share food!</p>`,
            time: '15 Feb',
            date: 'February 15th 2020',
            unread: false,
            starred: true,
            labels: ['private'],
            folder: 'starred',
            attachments: []
        },
        {
            id: 13,
            sender: 'Marketing Team',
            email: 'marketing@company.com',
            avatar: null,
            subject: 'Weekly marketing report draft',
            preview: 'Please review the attached marketing report draft for this week...',
            body: `<p>Hello,</p>
                   <p>Please review the attached marketing report draft for this week. We need your feedback by Friday.</p>
                   <p class="email-signature">Marketing Team</p>`,
            time: '10 Feb',
            date: 'February 10th 2020',
            unread: false,
            starred: false,
            labels: ['company'],
            folder: 'draft',
            attachments: [
                { name: 'Marketing-Report.doc', size: '4.2 MB', type: 'doc' }
            ]
        }
    ];

    // ===== STATE =====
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

    // ===== FILTER EMAILS =====
    function filterEmails() {
        const searchTerm = document.getElementById('emailSearch')?.value.toLowerCase() || '';

        filteredEmails = emailData.filter(email => {
            let matchesFilter = false;

            switch (currentFilter) {
                case 'inbox':
                    matchesFilter = email.folder === 'inbox';
                    break;
                case 'sent':
                    matchesFilter = email.folder === 'sent';
                    break;
                case 'draft':
                    matchesFilter = email.folder === 'draft';
                    break;
                case 'starred':
                    matchesFilter = email.starred;
                    break;
                case 'spam':
                    matchesFilter = email.folder === 'spam';
                    break;
                case 'trash':
                    matchesFilter = email.folder === 'trash';
                    break;
                default:
                    matchesFilter = email.folder === 'inbox';
            }

            const matchesSearch = !searchTerm ||
                email.sender.toLowerCase().includes(searchTerm) ||
                email.subject.toLowerCase().includes(searchTerm) ||
                email.preview.toLowerCase().includes(searchTerm);

            return matchesFilter && matchesSearch;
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

        paginationInfo.textContent = `1-${filteredEmails.length} of ${emailData.length}`;

        const html = filteredEmails.map(email => {
            const initials = getInitials(email.sender);
            const color = getAvatarColor(email.sender);
            const labelsHtml = email.labels.map(label =>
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
                // Don't open email if clicking checkbox or star
                if (e.target.closest('.email-item-checkbox') || e.target.closest('.email-item-star')) return;
                const emailId = parseInt(item.dataset.emailId);
                openEmail(emailId);
            });
        });

        // Star toggle
        document.querySelectorAll('.email-item-star').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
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
    function openEmail(emailId) {
        const email = emailData.find(e => e.id === emailId);
        if (!email) return;

        currentEmailId = emailId;
        email.unread = false;

        // Update detail view
        emailDetailSubject.textContent = email.subject;

        // Set label
        if (email.labels.length > 0) {
            const label = email.labels[0];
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

        // Build message thread (simulate with current email + an "earlier" one from same thread)
        let contentHtml = '';

        // Earlier message toggle
        contentHtml += '<div class="email-earlier-toggle" id="earlierToggle">1 Earlier Message</div>';

        // Main message(s)
        const initials = getInitials(email.sender);
        const color = getAvatarColor(email.sender);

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
                ${email.attachments.length > 0 ? `
                <div class="email-attachments">
                    <div class="email-attachments-label">Attachments</div>
                    <div class="email-attachment-list">
                        ${email.attachments.map(att => `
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
        // Focus the "To" field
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
    function refreshEmails() {
        const btn = document.getElementById('btnRefresh');
        btn.classList.add('refreshing');
        setTimeout(() => {
            btn.classList.remove('refreshing');
            renderEmailList();
        }, 800);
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

        // Send button (compose)
        document.getElementById('btnSend')?.addEventListener('click', () => {
            closeCompose();
            // Clear compose fields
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

        // Filter items
        emailFilterList?.querySelectorAll('.email-filter-item').forEach(item => {
            item.addEventListener('click', () => {
                // Update active state
                emailFilterList.querySelectorAll('.email-filter-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');

                currentFilter = item.dataset.filter;
                backToList();
                closeMobileSidebar();
            });
        });

        // Label filters
        document.querySelectorAll('.email-label-link').forEach(link => {
            link.addEventListener('click', () => {
                const label = link.dataset.label;
                // Filter emails by label
                emailFilterList.querySelectorAll('.email-filter-item').forEach(i => i.classList.remove('active'));
                currentFilter = 'inbox'; // Reset to show filtered by label
                filterEmails();
                filteredEmails = filteredEmails.filter(e => e.labels.includes(label));
                renderFilteredList();
                closeMobileSidebar();
            });
        });

        // Search
        document.getElementById('emailSearch')?.addEventListener('input', () => {
            renderEmailList();
        });

        // Refresh
        document.getElementById('btnRefresh')?.addEventListener('click', refreshEmails);

        // Mobile sidebar toggle
        document.getElementById('emailSidebarToggle')?.addEventListener('click', toggleMobileSidebar);
        emailSidebarOverlay?.addEventListener('click', closeMobileSidebar);

        // Pagination (simplified)
        document.getElementById('btnPrevPage')?.addEventListener('click', () => { /* TODO */ });
        document.getElementById('btnNextPage')?.addEventListener('click', () => { /* TODO */ });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Escape to close compose or go back
            if (e.key === 'Escape') {
                if (composeModal.classList.contains('active')) {
                    closeCompose();
                } else if (emailDetailView.style.display !== 'none') {
                    backToList();
                }
            }
        });
    }

    function renderFilteredList() {
        if (filteredEmails.length === 0) {
            emailList.innerHTML = '<div class="email-no-items"><span>No items found.</span></div>';
            paginationInfo.textContent = '0 of 0';
            return;
        }

        paginationInfo.textContent = `1-${filteredEmails.length} of ${emailData.length}`;

        const html = filteredEmails.map(email => {
            const initials = getInitials(email.sender);
            const color = getAvatarColor(email.sender);
            const labelsHtml = email.labels.map(label =>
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

        // Re-bind click events
        document.querySelectorAll('.email-list-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.email-item-checkbox') || e.target.closest('.email-item-star')) return;
                const emailId = parseInt(item.dataset.emailId);
                openEmail(emailId);
            });
        });

        document.querySelectorAll('.email-item-star').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                const email = emailData.find(em => em.id === id);
                if (email) {
                    email.starred = !email.starred;
                    renderEmailList();
                }
            });
        });
    }

    // ===== INIT =====
    function init() {
        bindEvents();
        renderEmailList();
    }

    // Wait for DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
