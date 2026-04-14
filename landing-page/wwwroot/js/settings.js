// ============================================
// FREST GLOBAL SETTINGS - THEME + LANGUAGE
// ============================================

(() => {
    const STORAGE_KEY = 'frest.ui.settings.v1';
    const DEFAULT_SETTINGS = {
        theme: 'light',
        language: 'en'
    };

    const TEXT_ATTRS = ['placeholder', 'title', 'aria-label', 'value'];

    const exactTranslationsVi = {
        'home': 'Trang chu',
        'features': 'Tinh nang',
        'team': 'Doi ngu',
        'faq': 'Cau hoi thuong gap',
        'contact us': 'Lien he',
        'pages': 'Trang',
        'pricing': 'Bang gia',
        'payment': 'Thanh toan',
        'checkout': 'Thanh toan',
        'help center': 'Trung tam ho tro',
        'login': 'Dang nhap',
        'register': 'Dang ky',
        'forgot password': 'Quen mat khau',
        'reset password': 'Dat lai mat khau',
        'login / register': 'Dang nhap / Dang ky',
        'language': 'Ngon ngu',
        'theme': 'Giao dien',
        'theme settings': 'Cai dat giao dien',
        'language settings': 'Cai dat ngon ngu',
        'global search': 'Tim kiem toan cuc',
        'search (ctrl+/)': 'Tim kiem (Ctrl+/)',
        'toggle sidebar': 'Thu gon thanh ben',
        'dashboards': 'Bang dieu khien',
        'analytics': 'Phan tich',
        'front pages': 'Trang ngoai',
        'landing': 'Trang gioi thieu',
        'apps & pages': 'Ung dung & trang',
        'email': 'Email',
        'calendar': 'Lich',
        'kanban': 'Kanban',
        'ecommerce': 'Thuong mai dien tu',
        'shop': 'Cua hang',
        'products': 'San pham',
        'product list': 'Danh sach san pham',
        'add product': 'Them san pham',
        'wishlist': 'Yeu thich',
        'check out': 'Thanh toan',
        'logistics': 'Van chuyen',
        'dashboard': 'Bang dieu khien',
        'fleet': 'Doi xe',
        'invoice': 'Hoa don',
        'users': 'Nguoi dung',
        'list': 'Danh sach',
        'view': 'Xem',
        'roles & permissions': 'Vai tro & quyen',
        'roles': 'Vai tro',
        'permissions': 'Quyen',
        'account settings': 'Cai dat tai khoan',
        'profile': 'Ho so',
        'grid': 'Luoi',
        'notifications': 'Thong bao',
        'searching...': 'Dang tim kiem...',
        'no related results found': 'Khong tim thay ket qua lien quan',
        'unable to load suggestions': 'Khong the tai goi y',
        'results': 'ket qua',
        'remember me': 'Ghi nho dang nhap',
        'sign in': 'Dang nhap',
        'sign up': 'Dang ky',
        'sign in instead': 'Dang nhap thay the',
        'new on our platform?': 'Moi tren nen tang cua chung toi?',
        'create an account': 'Tao tai khoan',
        'already have an account?': 'Da co tai khoan?',
        'forgot password?': 'Quen mat khau?',
        'back to login': 'Quay lai dang nhap',
        'set new password': 'Dat mat khau moi',
        'send reset link': 'Gui lien ket dat lai',
        'email or username': 'Email hoac ten dang nhap',
        'password': 'Mat khau',
        'new password': 'Mat khau moi',
        'confirm password': 'Xac nhan mat khau',
        'welcome to frest! 👋': 'Chao mung den voi Frest! 👋',
        "please sign-in to your account and start the adventure": 'Vui long dang nhap vao tai khoan de bat dau hanh trinh',
        'adventure starts here 🚀': 'Hanh trinh bat dau tai day 🚀',
        'make your app management easy and fun!': 'Giup viec quan ly ung dung tro nen de dang va thu vi!',
        "enter your email and we'll send you instructions to reset your password": 'Nhap email va chung toi se gui huong dan dat lai mat khau',
        'one dashboard to manage': 'Mot bang dieu khien de quan ly',
        'all your businesses': 'toan bo doanh nghiep cua ban',
        'production-ready & easy to use admin template': 'Mau quan tri san sang van hanh & de su dung',
        'for reliability and customizability.': 'de dam bao on dinh va de tuy bien.',
        'get early access': 'Nhan truy cap som',
        'everything you need to start your next project': 'Moi thu ban can de bat dau du an tiep theo',
        'not just a set of tools, the package includes ready-to-deploy conceptual application.': 'Khong chi la bo cong cu, goi nay con co ung dung mau san sang trien khai.',
        'real customers reviews': 'Danh gia tu khach hang that',
        'what people say': 'Khach hang noi gi',
        'see what our customers have to say about their experience.': 'Xem khach hang chia se trai nghiem cua ho.',
        'our great team': 'Doi ngu tuyet voi',
        'supported by real people': 'Duoc van hanh boi doi ngu that',
        'who is behind these great-looking interfaces?': 'Ai dang dung sau nhung giao dien dep nay?',
        'pricing plans': 'Goi gia',
        'tailored pricing plans designed for you': 'Goi gia duoc thiet ke rieng cho ban',
        'all plans include 40+ advanced tools and features to boost your product.': 'Tat ca goi deu co hon 40 cong cu va tinh nang nang cao.',
        'choose the best plan to fit your needs.': 'Chon goi phu hop nhat voi nhu cau cua ban.',
        'monthly': 'Hang thang',
        'annual': 'Hang nam',
        'save up to 10%': 'Tiet kiem toi da 10%',
        'frequently asked questions': 'Cau hoi thuong gap',
        'browse through these faqs to find answers to commonly asked questions.': 'Xem cac cau hoi de tim cau tra loi nhanh.',
        'ready to get started?': 'San sang bat dau?',
        'start your project with a 14-day free trial': 'Bat dau du an voi 14 ngay dung thu mien phi',
        "let's work together": 'Hay cung hop tac',
        'any question or remark? just write us a message.': 'Co cau hoi hoac de xuat? Hay gui tin nhan cho chung toi.',
        'phone': 'Dien thoai',
        'send a message': 'Gui tin nhan',
        "if you would like to discuss anything related to payment, account, licensing, partnerships, or have pre-sales questions, you're at the right place.": 'Neu ban muon trao doi ve thanh toan, tai khoan, ban quyen, hop tac hoac cau hoi truoc ban hang, day la noi danh cho ban.',
        'first name': 'Ten',
        'last name': 'Ho',
        'message': 'Noi dung',
        'write your message here...': 'Viet noi dung tai day...',
        'send inquiry': 'Gui yeu cau',
        'most developer friendly & highly customisable admin dashboard template.': 'Mau dashboard than thien voi lap trinh vien va de tuy bien cao.',
        'download on the': 'Tai tren',
        'get it on': 'TAI VE TREN',
        'vertical layout': 'Bo cuc doc',
        'horizontal layout': 'Bo cuc ngang',
        'bordered layout': 'Bo cuc co vien',
        'semi dark layout': 'Bo cuc nua toi',
        'dark layout': 'Bo cuc toi',
        'or': 'hoac',
        'navigate': 'Dieu huong',
        'product': 'San pham',
        'user': 'Nguoi dung',
        'shipment': 'Lo hang',
        'vehicle': 'Phuong tien',
        'calendar event meeting schedule appointment': 'lich su kien cuoc hop lich hen',
        'open analytics overview': 'Mo tong quan phan tich',
        'open mailbox and conversations': 'Mo hop thu va hoi thoai',
        'open meetings and events': 'Mo cuoc hop va su kien',
        'open project board': 'Mo bang cong viec',
        'open product list': 'Mo danh sach san pham',
        'open invoice list': 'Mo danh sach hoa don',
        'open user directory': 'Mo danh ba nguoi dung',
        'open shipments dashboard': 'Mo dashboard lo hang',
        'open fleet and vehicles': 'Mo doi xe va phuong tien'
    };

    const regexTranslationsVi = [
        {
            pattern: /^(\d+)\s+results$/i,
            replacer: (_, count) => `${count} ket qua`
        },
        {
            pattern: /^status:\s*(.+)$/i,
            replacer: (_, value) => `Trang thai: ${value}`
        },
        {
            pattern: /^total:\s*(.+)$/i,
            replacer: (_, value) => `Tong: ${value}`
        },
        {
            pattern: /^folder:\s*(.+)$/i,
            replacer: (_, value) => `Thu muc: ${value}`
        },
        {
            pattern: /^invoice\s+(.+)$/i,
            replacer: (_, value) => `Hoa don ${value}`
        }
    ];

    const wordTranslationsVi = {
        'home': 'trang chu',
        'feature': 'tinh nang',
        'features': 'tinh nang',
        'team': 'doi ngu',
        'contact': 'lien he',
        'dashboard': 'bang dieu khien',
        'analytics': 'phan tich',
        'report': 'bao cao',
        'reports': 'bao cao',
        'total': 'tong',
        'revenue': 'doanh thu',
        'new': 'moi',
        'customers': 'khach hang',
        'orders': 'don hang',
        'price': 'gia',
        'month': 'thang',
        'year': 'nam',
        'start': 'bat dau',
        'project': 'du an',
        'settings': 'cai dat',
        'notification': 'thong bao',
        'notifications': 'thong bao',
        'search': 'tim kiem',
        'language': 'ngon ngu',
        'theme': 'giao dien',
        'light': 'sang',
        'dark': 'toi',
        'email': 'email',
        'calendar': 'lich',
        'kanban': 'kanban',
        'logistics': 'van chuyen',
        'invoice': 'hoa don',
        'users': 'nguoi dung',
        'roles': 'vai tro',
        'permissions': 'quyen',
        'profile': 'ho so',
        'list': 'danh sach',
        'view': 'xem',
        'add': 'them',
        'product': 'san pham',
        'shop': 'cua hang',
        'fleet': 'doi xe',
        'status': 'trang thai',
        'open': 'mo',
        'loading': 'dang tai',
        'error': 'loi'
    };

    const originalTextNodes = new WeakMap();
    const originalAttributes = new WeakMap();
    const trackedTextNodes = new Set();
    const trackedElements = new Set();
    const translationCache = new Map();

    let settings = loadSettings();
    let languageMenu = null;
    let activeLanguageTrigger = null;
    let observer = null;
    let isApplyingLanguage = false;
    let mutationQueued = false;

    function loadSettings() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return { ...DEFAULT_SETTINGS };
            }

            const parsed = JSON.parse(raw);
            const theme = parsed?.theme === 'dark' ? 'dark' : 'light';
            const language = parsed?.language === 'vi' ? 'vi' : 'en';
            return { theme, language };
        } catch {
            return { ...DEFAULT_SETTINGS };
        }
    }

    function saveSettings() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    }

    function t(englishText, vietnameseText) {
        return settings.language === 'vi' ? vietnameseText : englishText;
    }

    function applyTheme(theme) {
        settings.theme = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', settings.theme);
        saveSettings();
        updateThemeTriggers();

        window.dispatchEvent(new CustomEvent('frest:theme-changed', {
            detail: { theme: settings.theme }
        }));
    }

    function applyLanguage(language) {
        settings.language = language === 'vi' ? 'vi' : 'en';
        document.documentElement.setAttribute('data-language', settings.language);
        document.documentElement.setAttribute('lang', settings.language);

        saveSettings();
        updateLanguageTriggers();
        updateLanguageMenuOptions();
        applyLanguageToTrackedNodes();

        window.dispatchEvent(new CustomEvent('frest:language-changed', {
            detail: { language: settings.language }
        }));
    }

    function toggleTheme() {
        applyTheme(settings.theme === 'dark' ? 'light' : 'dark');
    }

    function onThemeTriggerClick(event) {
        event.preventDefault();
        toggleTheme();
    }

    function onLanguageTriggerClick(event) {
        event.preventDefault();
        const trigger = event.currentTarget;

        if (!languageMenu) {
            createLanguageMenu();
        }

        if (languageMenu.classList.contains('open') && activeLanguageTrigger === trigger) {
            closeLanguageMenu();
            return;
        }

        activeLanguageTrigger = trigger;
        positionLanguageMenu(trigger);
        updateLanguageMenuOptions();
        languageMenu.classList.add('open');
    }

    function updateThemeTriggers() {
        const isDark = settings.theme === 'dark';

        document.querySelectorAll('[data-theme-trigger]').forEach(trigger => {
            trigger.setAttribute('title', t('Theme', 'Giao diện'));
            trigger.setAttribute('aria-label', t('Theme settings', 'Cài đặt giao diện'));

            const icon = trigger.querySelector('i');
            if (icon) {
                icon.classList.remove('fa-sun', 'fa-moon');
                icon.classList.add(isDark ? 'fa-moon' : 'fa-sun');
            }
        });
    }

    function updateLanguageTriggers() {
        const code = settings.language.toUpperCase();

        document.querySelectorAll('[data-language-trigger]').forEach(trigger => {
            trigger.setAttribute('data-lang-code', code);
            trigger.setAttribute('title', t('Language', 'Ngôn ngữ'));
            trigger.setAttribute('aria-label', t('Language settings', 'Cài đặt ngôn ngữ'));
        });
    }

    function createLanguageMenu() {
        languageMenu = document.createElement('div');
        languageMenu.className = 'frest-language-menu';
        languageMenu.setAttribute('role', 'menu');
        languageMenu.innerHTML = `
            <button type="button" class="frest-language-option" data-language-option="en" role="menuitem">
                <span>English</span>
                <i class="fas fa-check"></i>
            </button>
            <button type="button" class="frest-language-option" data-language-option="vi" role="menuitem">
                <span>Tiếng Việt</span>
                <i class="fas fa-check"></i>
            </button>`;

        languageMenu.addEventListener('click', event => {
            const button = event.target.closest('[data-language-option]');
            if (!button) {
                return;
            }

            const language = button.getAttribute('data-language-option');
            applyLanguage(language);
            closeLanguageMenu();
        });

        document.body.appendChild(languageMenu);
    }

    function updateLanguageMenuOptions() {
        if (!languageMenu) {
            return;
        }

        languageMenu.querySelectorAll('[data-language-option]').forEach(button => {
            const option = button.getAttribute('data-language-option');
            button.classList.toggle('active', option === settings.language);
        });
    }

    function positionLanguageMenu(trigger) {
        const triggerRect = trigger.getBoundingClientRect();
        const menuWidth = 178;
        const menuHeight = 106;

        let left = triggerRect.right - menuWidth;
        let top = triggerRect.bottom + 8;

        left = Math.max(8, Math.min(left, window.innerWidth - menuWidth - 8));
        top = Math.max(8, Math.min(top, window.innerHeight - menuHeight - 8));

        languageMenu.style.left = `${left}px`;
        languageMenu.style.top = `${top}px`;
    }

    function closeLanguageMenu() {
        if (!languageMenu) {
            return;
        }

        languageMenu.classList.remove('open');
        activeLanguageTrigger = null;
    }

    function bindTriggers() {
        document.querySelectorAll('[data-theme-trigger]').forEach(trigger => {
            trigger.removeEventListener('click', onThemeTriggerClick);
            trigger.addEventListener('click', onThemeTriggerClick);
        });

        document.querySelectorAll('[data-language-trigger]').forEach(trigger => {
            trigger.removeEventListener('click', onLanguageTriggerClick);
            trigger.addEventListener('click', onLanguageTriggerClick);
        });
    }

    function shouldTranslateText(value) {
        if (!value || !value.trim()) {
            return false;
        }

        const trimmed = value.trim();
        if (!/[A-Za-z]/.test(trimmed)) {
            return false;
        }

        if (/^https?:\/\//i.test(trimmed)) {
            return false;
        }

        return true;
    }

    function canTranslateAttribute(element, attrName) {
        if (attrName !== 'value') {
            return true;
        }

        if (element.tagName !== 'INPUT') {
            return false;
        }

        const inputType = (element.getAttribute('type') || '').toLowerCase();
        return inputType === 'submit' || inputType === 'button' || inputType === 'reset';
    }

    function registerNodeForTranslation(node) {
        if (!node || node.nodeType !== Node.ELEMENT_NODE) {
            return;
        }

        const root = node;

        if (root.matches('script, style, noscript, svg') || root.closest('[data-i18n-ignore]')) {
            return;
        }

        collectTextNodes(root);
        collectAttributes(root);
    }

    function collectTextNodes(root) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode(textNode) {
                if (!textNode || !textNode.parentElement) {
                    return NodeFilter.FILTER_REJECT;
                }

                const parent = textNode.parentElement;
                if (parent.closest('script, style, noscript, svg, [data-i18n-ignore]')) {
                    return NodeFilter.FILTER_REJECT;
                }

                if (!shouldTranslateText(textNode.nodeValue || '')) {
                    return NodeFilter.FILTER_REJECT;
                }

                return NodeFilter.FILTER_ACCEPT;
            }
        });

        while (walker.nextNode()) {
            const textNode = walker.currentNode;

            if (!originalTextNodes.has(textNode)) {
                originalTextNodes.set(textNode, textNode.nodeValue || '');
            }

            trackedTextNodes.add(textNode);
        }
    }

    function collectAttributes(root) {
        const elements = [root, ...root.querySelectorAll('*')];

        for (const element of elements) {
            if (element.closest('script, style, noscript, svg, [data-i18n-ignore]')) {
                continue;
            }

            let attrs = originalAttributes.get(element);
            if (!attrs) {
                attrs = {};
            }

            let hasAnyAttr = false;
            for (const attrName of TEXT_ATTRS) {
                if (!element.hasAttribute(attrName)) {
                    continue;
                }

                if (!canTranslateAttribute(element, attrName)) {
                    continue;
                }

                const raw = element.getAttribute(attrName) || '';
                if (!shouldTranslateText(raw)) {
                    continue;
                }

                if (!(attrName in attrs)) {
                    attrs[attrName] = raw;
                }

                hasAnyAttr = true;
            }

            if (hasAnyAttr) {
                originalAttributes.set(element, attrs);
                trackedElements.add(element);
            }
        }
    }

    function normalizeKey(value) {
        return value.trim().replace(/\s+/g, ' ').toLowerCase();
    }

    function escapeRegExp(value) {
        return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function applyCase(source, translated) {
        if (source.toUpperCase() === source) {
            return translated.toUpperCase();
        }

        const first = source.charAt(0);
        if (first && first === first.toUpperCase()) {
            return translated.charAt(0).toUpperCase() + translated.slice(1);
        }

        return translated;
    }

    function translateEnglishToVietnamese(text) {
        const trimmed = text.trim();
        const normalized = normalizeKey(trimmed);

        if (exactTranslationsVi[normalized]) {
            return exactTranslationsVi[normalized];
        }

        for (const rule of regexTranslationsVi) {
            if (rule.pattern.test(trimmed)) {
                return trimmed.replace(rule.pattern, rule.replacer);
            }
        }

        let output = trimmed;
        const entries = Object.entries(wordTranslationsVi)
            .sort((a, b) => b[0].length - a[0].length);

        for (const [word, translatedWord] of entries) {
            const regex = new RegExp(`\\b${escapeRegExp(word)}\\b`, 'gi');
            output = output.replace(regex, match => applyCase(match, translatedWord));
        }

        return output;
    }

    function translateBySettings(sourceText) {
        if (settings.language !== 'vi') {
            return sourceText;
        }

        const cacheKey = `vi|${sourceText}`;
        if (translationCache.has(cacheKey)) {
            return translationCache.get(cacheKey);
        }

        if (!shouldTranslateText(sourceText)) {
            translationCache.set(cacheKey, sourceText);
            return sourceText;
        }

        const leading = sourceText.match(/^\s*/)?.[0] ?? '';
        const trailing = sourceText.match(/\s*$/)?.[0] ?? '';
        const core = sourceText.trim();

        const translatedCore = translateEnglishToVietnamese(core);
        const translated = `${leading}${translatedCore}${trailing}`;

        translationCache.set(cacheKey, translated);
        return translated;
    }

    function applyLanguageToTrackedNodes() {
        if (isApplyingLanguage) {
            return;
        }

        isApplyingLanguage = true;

        try {
            trackedTextNodes.forEach(textNode => {
                if (!textNode.isConnected) {
                    trackedTextNodes.delete(textNode);
                    return;
                }

                const original = originalTextNodes.get(textNode);
                if (typeof original !== 'string') {
                    return;
                }

                const nextValue = settings.language === 'vi'
                    ? translateBySettings(original)
                    : original;

                if (textNode.nodeValue !== nextValue) {
                    textNode.nodeValue = nextValue;
                }
            });

            trackedElements.forEach(element => {
                if (!element.isConnected) {
                    trackedElements.delete(element);
                    return;
                }

                const attrs = originalAttributes.get(element);
                if (!attrs) {
                    return;
                }

                Object.entries(attrs).forEach(([attrName, original]) => {
                    const translated = settings.language === 'vi'
                        ? translateBySettings(original)
                        : original;

                    if (element.getAttribute(attrName) !== translated) {
                        element.setAttribute(attrName, translated);
                    }
                });
            });
        } finally {
            isApplyingLanguage = false;
        }
    }

    function scheduleMutationRefresh() {
        if (mutationQueued) {
            return;
        }

        mutationQueued = true;
        requestAnimationFrame(() => {
            mutationQueued = false;
            bindTriggers();
            updateLanguageTriggers();
            updateThemeTriggers();
            if (settings.language === 'vi') {
                applyLanguageToTrackedNodes();
            }
        });
    }

    function observeDomChanges() {
        if (observer) {
            observer.disconnect();
        }

        observer = new MutationObserver(mutations => {
            if (isApplyingLanguage) {
                return;
            }

            for (const mutation of mutations) {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach(added => {
                        if (added.nodeType === Node.ELEMENT_NODE) {
                            registerNodeForTranslation(added);
                        }
                    });
                }
            }

            scheduleMutationRefresh();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: false
        });
    }

    function closeMenusOnGlobalEvents() {
        document.addEventListener('click', event => {
            if (!languageMenu || !languageMenu.classList.contains('open')) {
                return;
            }

            const clickedInsideMenu = languageMenu.contains(event.target);
            const clickedTrigger = event.target.closest('[data-language-trigger]');

            if (!clickedInsideMenu && !clickedTrigger) {
                closeLanguageMenu();
            }
        });

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                closeLanguageMenu();
            }
        });

        window.addEventListener('resize', () => {
            if (activeLanguageTrigger && languageMenu && languageMenu.classList.contains('open')) {
                positionLanguageMenu(activeLanguageTrigger);
            }
        });

        window.addEventListener('scroll', () => {
            if (activeLanguageTrigger && languageMenu && languageMenu.classList.contains('open')) {
                positionLanguageMenu(activeLanguageTrigger);
            }
        }, true);
    }

    function init() {
        applyTheme(settings.theme);

        registerNodeForTranslation(document.body);
        bindTriggers();
        updateThemeTriggers();
        updateLanguageTriggers();
        applyLanguage(settings.language);

        observeDomChanges();
        closeMenusOnGlobalEvents();
    }

    window.FrestUISettings = {
        getSettings: () => ({ ...settings }),
        setTheme: applyTheme,
        setLanguage: applyLanguage,
        toggleTheme,
        translate: translateBySettings,
        t
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
