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
});
