// ============================================
// FREST ADMIN DASHBOARD - JavaScript
// ============================================

document.addEventListener('DOMContentLoaded', () => {

    const sidebar = document.getElementById('sidebar');
    const mainWrapper = document.getElementById('mainWrapper');
    const sidebarToggler = document.getElementById('sidebarToggler');
    const sidebarPin = document.getElementById('sidebarPin');
    const sidebarOverlay = document.getElementById('sidebarOverlay');

    // --- Sidebar Toggle (Desktop: collapse/expand, Mobile: show/hide) ---
    if (sidebarToggler) {
        sidebarToggler.addEventListener('click', () => {
            if (window.innerWidth > 1199) {
                // Desktop: collapse sidebar
                sidebar.classList.toggle('collapsed');
                document.body.classList.toggle('sidebar-collapsed');
            } else {
                // Mobile: show/hide sidebar
                sidebar.classList.toggle('mobile-open');
                sidebarOverlay.classList.toggle('active');
                document.body.style.overflow = sidebar.classList.contains('mobile-open') ? 'hidden' : '';
            }
        });
    }

    // --- Sidebar Pin Button ---
    if (sidebarPin) {
        sidebarPin.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            document.body.classList.toggle('sidebar-collapsed');
        });
    }

    // --- Close sidebar on overlay click (mobile) ---
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', () => {
            sidebar.classList.remove('mobile-open');
            sidebarOverlay.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    // --- Submenu Toggle ---
    document.querySelectorAll('.menu-item.has-submenu > .menu-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const menuItem = link.closest('.menu-item');
            const isOpen = menuItem.classList.contains('open');

            // Close all other submenus at the same level
            const siblings = menuItem.parentElement.querySelectorAll(':scope > .menu-item.open');
            siblings.forEach(sibling => {
                if (sibling !== menuItem) {
                    sibling.classList.remove('open');
                }
            });

            // Toggle current submenu
            menuItem.classList.toggle('open', !isOpen);
        });
    });

    // --- Keyboard shortcut: Ctrl+/ to focus search ---
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === '/') {
            e.preventDefault();
            const searchInput = document.getElementById('topbarSearch');
            if (searchInput) {
                searchInput.focus();
            }
        }

        // Escape to close mobile sidebar
        if (e.key === 'Escape') {
            sidebar.classList.remove('mobile-open');
            sidebarOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // --- Handle window resize ---
    window.addEventListener('resize', () => {
        if (window.innerWidth > 1199) {
            sidebar.classList.remove('mobile-open');
            sidebarOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // --- Smart topbar search (global suggestions) ---
    initTopbarSmartSearch();

    // --- Active menu item highlight based on current URL ---
    const currentPath = window.location.pathname.toLowerCase();
    document.querySelectorAll('.menu-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href) {
            const linkPath = href.toLowerCase();
            if (currentPath === linkPath || (linkPath !== '/' && currentPath.startsWith(linkPath))) {
                // Remove active from all items
                document.querySelectorAll('.menu-item.active').forEach(item => {
                    item.classList.remove('active');
                });

                // Set active on current item
                link.closest('.menu-item').classList.add('active');

                // Open parent submenu if exists
                const parentSubmenu = link.closest('.submenu');
                if (parentSubmenu) {
                    parentSubmenu.closest('.menu-item').classList.add('open');
                }
            }
        }
    });

    function initTopbarSmartSearch() {
        const searchInput = document.getElementById('topbarSearch');
        if (!searchInput) {
            return;
        }

        const localize = (english, vietnamese) => {
            if (window.FrestUISettings && typeof window.FrestUISettings.t === 'function') {
                return window.FrestUISettings.t(english, vietnamese);
            }

            return english;
        };

        const typeLabels = {
            Navigate: () => localize('Navigate', 'Điều hướng'),
            Product: () => localize('Product', 'Sản phẩm'),
            User: () => localize('User', 'Người dùng'),
            Invoice: () => localize('Invoice', 'Hóa đơn'),
            Email: () => localize('Email', 'Email'),
            Shipment: () => localize('Shipment', 'Lô hàng'),
            Vehicle: () => localize('Vehicle', 'Phương tiện'),
            Kanban: () => localize('Kanban', 'Kanban'),
            Calendar: () => localize('Calendar', 'Lịch')
        };

        const searchContainer = searchInput.closest('.topbar-search');
        if (!searchContainer) {
            return;
        }

        let dropdown = document.getElementById('topbarSearchDropdown');
        if (!dropdown) {
            dropdown = document.createElement('div');
            dropdown.id = 'topbarSearchDropdown';
            dropdown.className = 'topbar-search-dropdown';
            searchContainer.appendChild(dropdown);
        }

        const minQueryLength = 2;
        const maxResults = 10;
        let debounceTimer = null;
        let activeIndex = -1;
        let suggestions = [];
        let abortController = null;
        let currentKeyword = '';

        searchInput.setAttribute('autocomplete', 'off');
        searchInput.setAttribute('aria-autocomplete', 'list');
        searchInput.setAttribute('aria-haspopup', 'listbox');
        searchInput.setAttribute('aria-expanded', 'false');

        const openDropdown = () => {
            dropdown.classList.add('open');
            searchInput.setAttribute('aria-expanded', 'true');
        };

        const closeDropdown = () => {
            dropdown.classList.remove('open');
            searchInput.setAttribute('aria-expanded', 'false');
            activeIndex = -1;
        };

        const escapeHtml = (value) => {
            return String(value ?? '')
                .replaceAll('&', '&amp;')
                .replaceAll('<', '&lt;')
                .replaceAll('>', '&gt;')
                .replaceAll('"', '&quot;')
                .replaceAll("'", '&#39;');
        };

        const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        const highlightText = (text, keyword) => {
            const safeText = escapeHtml(text);
            if (!keyword || keyword.length < minQueryLength) {
                return safeText;
            }

            const pattern = new RegExp(`(${escapeRegExp(keyword)})`, 'ig');
            return safeText.replace(pattern, '<mark>$1</mark>');
        };

        const renderMessage = (cssClass, message) => {
            dropdown.innerHTML = `<div class="${cssClass}">${escapeHtml(message)}</div>`;
            openDropdown();
        };

        const renderSuggestions = () => {
            if (!suggestions.length) {
                renderMessage('topbar-search-empty', localize('No related results found', 'Không tìm thấy kết quả liên quan'));
                return;
            }

            const rows = suggestions.map((item, index) => {
                const iconClass = escapeHtml(item.icon || 'fas fa-search');
                const typeLabelFactory = typeLabels[item.type] || (() => localize(item.type || 'Result', item.type || 'Kết quả'));
                const typeLabel = escapeHtml(typeLabelFactory());
                const activeClass = index === activeIndex ? ' active' : '';
                const title = highlightText(item.title || '', currentKeyword);
                const subtitle = highlightText(item.subtitle || '', currentKeyword);

                return `
                    <button
                        type="button"
                        class="topbar-search-item${activeClass}"
                        data-index="${index}"
                        role="option"
                        aria-selected="${index === activeIndex ? 'true' : 'false'}">
                        <span class="topbar-search-item-icon"><i class="${iconClass}"></i></span>
                        <span class="topbar-search-item-body">
                            <span class="topbar-search-item-title">${title}</span>
                            <span class="topbar-search-item-subtitle">${subtitle}</span>
                        </span>
                        <span class="topbar-search-item-type">${typeLabel}</span>
                    </button>`;
            }).join('');

            dropdown.innerHTML = `
                <div class="topbar-search-meta">${suggestions.length} ${localize('results', 'kết quả')}</div>
                <div class="topbar-search-list" role="listbox">${rows}</div>`;

            openDropdown();

            const activeElement = dropdown.querySelector('.topbar-search-item.active');
            if (activeElement) {
                activeElement.scrollIntoView({ block: 'nearest' });
            }
        };

        const navigateToSuggestion = (index) => {
            const selected = suggestions[index];
            if (!selected || !selected.url) {
                return;
            }

            window.location.href = selected.url;
        };

        const fetchSuggestions = async (keyword) => {
            if (abortController) {
                abortController.abort();
            }

            abortController = new AbortController();
            currentKeyword = keyword;
            renderMessage('topbar-search-loading', localize('Searching...', 'Đang tìm kiếm...'));

            try {
                const response = await fetch(`/api/v1/search/suggestions?q=${encodeURIComponent(keyword)}&limit=${maxResults}`, {
                    signal: abortController.signal,
                    headers: {
                        Accept: 'application/json'
                    }
                });

                if (!response.ok) {
                    throw new Error('Search request failed');
                }

                const payload = await response.json();
                suggestions = Array.isArray(payload.results) ? payload.results : [];
                activeIndex = suggestions.length > 0 ? 0 : -1;
                renderSuggestions();
            } catch (error) {
                if (error instanceof DOMException && error.name === 'AbortError') {
                    return;
                }

                suggestions = [];
                activeIndex = -1;
                renderMessage('topbar-search-error', localize('Unable to load suggestions', 'Không thể tải gợi ý'));
            }
        };

        searchInput.addEventListener('input', () => {
            const keyword = searchInput.value.trim();
            currentKeyword = keyword;
            clearTimeout(debounceTimer);

            if (keyword.length < minQueryLength) {
                suggestions = [];
                activeIndex = -1;

                if (abortController) {
                    abortController.abort();
                }

                closeDropdown();
                return;
            }

            debounceTimer = setTimeout(() => {
                fetchSuggestions(keyword);
            }, 260);
        });

        searchInput.addEventListener('focus', () => {
            if (searchInput.value.trim().length >= minQueryLength && suggestions.length > 0) {
                openDropdown();
            }
        });

        searchInput.addEventListener('keydown', (event) => {
            if (!dropdown.classList.contains('open') || !suggestions.length) {
                if (event.key === 'Escape') {
                    closeDropdown();
                }

                return;
            }

            if (event.key === 'ArrowDown') {
                event.preventDefault();
                activeIndex = (activeIndex + 1) % suggestions.length;
                renderSuggestions();
                return;
            }

            if (event.key === 'ArrowUp') {
                event.preventDefault();
                activeIndex = (activeIndex - 1 + suggestions.length) % suggestions.length;
                renderSuggestions();
                return;
            }

            if (event.key === 'Enter') {
                event.preventDefault();
                navigateToSuggestion(activeIndex >= 0 ? activeIndex : 0);
                return;
            }

            if (event.key === 'Escape') {
                event.preventDefault();
                closeDropdown();
            }
        });

        dropdown.addEventListener('mousedown', (event) => {
            const suggestionElement = event.target.closest('.topbar-search-item');
            if (!suggestionElement) {
                return;
            }

            event.preventDefault();
            const index = Number.parseInt(suggestionElement.dataset.index ?? '-1', 10);
            if (!Number.isNaN(index)) {
                navigateToSuggestion(index);
            }
        });

        dropdown.addEventListener('mouseover', (event) => {
            const suggestionElement = event.target.closest('.topbar-search-item');
            if (!suggestionElement) {
                return;
            }

            const index = Number.parseInt(suggestionElement.dataset.index ?? '-1', 10);
            if (!Number.isNaN(index) && index !== activeIndex) {
                activeIndex = index;
                renderSuggestions();
            }
        });

        document.addEventListener('click', (event) => {
            if (!searchContainer.contains(event.target)) {
                closeDropdown();
            }
        });

        window.addEventListener('frest:language-changed', () => {
            if (!dropdown.classList.contains('open')) {
                return;
            }

            if (!suggestions.length) {
                renderMessage('topbar-search-empty', localize('No related results found', 'Không tìm thấy kết quả liên quan'));
                return;
            }

            renderSuggestions();
        });
    }
});
