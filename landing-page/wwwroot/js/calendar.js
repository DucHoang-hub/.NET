/* ============================================
   CALENDAR APP - JavaScript
   Frest Admin Template Style
   ============================================ */

(() => {
    'use strict';

    // ===== LABEL COLORS =====
    const labelColors = {
        personal: '#ea5455',
        business: '#7367f0',
        family: '#ff9f43',
        holiday: '#28c76f',
        etc: '#00cfe8'
    };

    // ===== EVENTS DATA =====
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();

    let events = [
        {
            id: 1,
            title: 'Design Review',
            start: new Date(y, m, 8, 20, 10),
            end: new Date(y, m, 9, 20, 10),
            label: 'business',
            allDay: false,
            url: 'https://www.google.com',
            location: 'Office',
            description: 'Review the design for the new project'
        },
        {
            id: 2,
            title: 'Meeting With Client',
            start: new Date(y, m, 20, 10, 0),
            end: new Date(y, m, 20, 11, 30),
            label: 'business',
            allDay: false,
            url: '',
            location: 'Conference Room',
            description: ''
        },
        {
            id: 3,
            title: 'Family Trip',
            start: new Date(y, m, 22),
            end: new Date(y, m, 24),
            label: 'family',
            allDay: true,
            url: '',
            location: 'Beach Resort',
            description: 'Annual family vacation'
        },
        {
            id: 4,
            title: 'Dinner',
            start: new Date(y, m, 18, 12, 0),
            end: new Date(y, m, 18, 14, 0),
            label: 'personal',
            allDay: false,
            url: '',
            location: 'Restaurant',
            description: 'Dinner with friends'
        },
        {
            id: 5,
            title: "Dart Game?",
            start: new Date(y, m, 18, 15, 0),
            end: new Date(y, m, 18, 17, 0),
            label: 'etc',
            allDay: false,
            url: '',
            location: 'Game Center',
            description: ''
        },
        {
            id: 6,
            title: "Doctor's Appointment",
            start: new Date(y, m, 20, 12, 0),
            end: new Date(y, m, 20, 13, 0),
            label: 'personal',
            allDay: false,
            url: '',
            location: 'City Hospital',
            description: 'Annual checkup'
        },
        {
            id: 7,
            title: 'Monthly Meeting',
            start: new Date(y, m + 1, 1, 10, 0),
            end: new Date(y, m + 1, 1, 12, 0),
            label: 'business',
            allDay: false,
            url: '',
            location: 'Board Room',
            description: 'Monthly team sync'
        },
        {
            id: 8,
            title: 'Birthday Party',
            start: new Date(y, m, 18, 18, 0),
            end: new Date(y, m, 18, 22, 0),
            label: 'personal',
            allDay: false,
            url: '',
            location: 'Home',
            description: ''
        },
        {
            id: 9,
            title: 'National Holiday',
            start: new Date(y, m, 25),
            end: new Date(y, m, 25),
            label: 'holiday',
            allDay: true,
            url: '',
            location: '',
            description: 'Public holiday'
        }
    ];

    // ===== STATE =====
    let currentDate = new Date();
    let currentView = 'month';
    let miniCalDate = new Date();
    let editingEventId = null;
    let activeFilters = ['personal', 'business', 'family', 'holiday', 'etc'];
    let nextId = 10;

    // ===== MONTHS & DAYS =====
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayNamesShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // ===== DOM =====
    const calDaysGrid = document.getElementById('calDaysGrid');
    const calendarTitle = document.getElementById('calendarTitle');
    const miniCalDays = document.getElementById('miniCalDays');
    const miniCalTitle = document.getElementById('miniCalTitle');
    const eventSidebar = document.getElementById('eventSidebar');
    const eventSidebarOverlay = document.getElementById('eventSidebarOverlay');
    const eventForm = document.getElementById('eventForm');
    const calendarSidebar = document.getElementById('calendarSidebar');
    const calendarSidebarOverlay = document.getElementById('calendarSidebarOverlay');

    // ===== UTILITY =====
    function formatTime(date) {
        if (!date) return '';
        const h = date.getHours();
        const min = date.getMinutes();
        const ampm = h >= 12 ? 'p' : 'a';
        const hour = h % 12 || 12;
        return min === 0 ? `${hour}${ampm}` : `${hour}:${min.toString().padStart(2, '0')}${ampm}`;
    }

    function formatTimeHHMM(date) {
        if (!date) return '';
        const h = date.getHours();
        const min = date.getMinutes();
        const ampm = h >= 12 ? 'PM' : 'AM';
        const hour = h % 12 || 12;
        return `${hour}:${min.toString().padStart(2, '0')} ${ampm}`;
    }

    function isSameDay(a, b) {
        return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    }

    function toLocalDatetimeString(date) {
        const d = new Date(date);
        d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
        return d.toISOString().slice(0, 16);
    }

    function getFilteredEvents() {
        return events.filter(e => activeFilters.includes(e.label));
    }

    function getEventsForDate(date) {
        return getFilteredEvents().filter(e => {
            const start = new Date(e.start);
            const end = new Date(e.end);
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);
            const d = new Date(date);
            d.setHours(0, 0, 0, 0);
            return d >= start && d <= end;
        });
    }

    // ===== RENDER MINI CALENDAR =====
    function renderMiniCalendar() {
        const year = miniCalDate.getFullYear();
        const month = miniCalDate.getMonth();

        miniCalTitle.textContent = `${monthNames[month]}  ${year}`;

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        let html = '';

        // Previous month days
        for (let i = firstDay - 1; i >= 0; i--) {
            const day = daysInPrevMonth - i;
            html += `<span class="mini-cal-day other-month">${day}</span>`;
        }

        // Current month days
        const today = new Date();
        for (let d = 1; d <= daysInMonth; d++) {
            const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
            const isSelected = d === currentDate.getDate() && month === currentDate.getMonth() && year === currentDate.getFullYear();
            let cls = 'mini-cal-day';
            if (isToday) cls += ' today';
            else if (isSelected) cls += ' selected';
            html += `<span class="${cls}" data-date="${d}" data-month="${month}" data-year="${year}">${d}</span>`;
        }

        // Next month days
        const totalCells = firstDay + daysInMonth;
        const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
        for (let i = 1; i <= remaining; i++) {
            html += `<span class="mini-cal-day other-month">${i}</span>`;
        }

        miniCalDays.innerHTML = html;

        // Click handlers
        miniCalDays.querySelectorAll('.mini-cal-day:not(.other-month)').forEach(el => {
            el.addEventListener('click', () => {
                const d = parseInt(el.dataset.date);
                const m = parseInt(el.dataset.month);
                const yr = parseInt(el.dataset.year);
                currentDate = new Date(yr, m, d);
                renderAll();
            });
        });
    }

    // ===== RENDER MONTH VIEW =====
    function renderMonthView() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        calendarTitle.textContent = `${monthNames[month]} ${year}`;

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        let html = '';
        const today = new Date();

        // Previous month
        for (let i = firstDay - 1; i >= 0; i--) {
            const day = daysInPrevMonth - i;
            const cellDate = new Date(year, month - 1, day);
            const dayEvents = getEventsForDate(cellDate);
            html += renderDayCell(day, cellDate, dayEvents, true);
        }

        // Current month
        for (let d = 1; d <= daysInMonth; d++) {
            const cellDate = new Date(year, month, d);
            const isToday = isSameDay(cellDate, today);
            const dayEvents = getEventsForDate(cellDate);
            html += renderDayCell(d, cellDate, dayEvents, false, isToday);
        }

        // Next month
        const totalCells = firstDay + daysInMonth;
        const rows = Math.ceil(totalCells / 7);
        const remaining = rows * 7 - totalCells;
        for (let i = 1; i <= remaining; i++) {
            const cellDate = new Date(year, month + 1, i);
            const dayEvents = getEventsForDate(cellDate);
            html += renderDayCell(i, cellDate, dayEvents, true);
        }

        calDaysGrid.innerHTML = html;

        // Bind event clicks
        calDaysGrid.querySelectorAll('.cal-event').forEach(el => {
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(el.dataset.eventId);
                openEditEvent(id);
            });
        });

        // Bind cell clicks for adding events
        calDaysGrid.querySelectorAll('.cal-day-cell').forEach(cell => {
            cell.addEventListener('click', () => {
                const date = cell.dataset.date;
                if (date) openAddEvent(new Date(date));
            });
        });
    }

    function renderDayCell(day, date, dayEvents, isOtherMonth, isToday = false) {
        let cls = 'cal-day-cell';
        if (isOtherMonth) cls += ' other-month';
        if (isToday) cls += ' today';

        const maxVisible = 3;
        let eventsHtml = '';

        dayEvents.slice(0, maxVisible).forEach(ev => {
            const isMultiDay = !isSameDay(new Date(ev.start), new Date(ev.end));
            const multiClass = isMultiDay ? ' multi-day' : '';
            const timeStr = ev.allDay ? '' : formatTime(new Date(ev.start)) + ' ';
            eventsHtml += `<div class="cal-event label-${ev.label}${multiClass}" data-event-id="${ev.id}" title="${ev.title}">${timeStr}${ev.title}</div>`;
        });

        if (dayEvents.length > maxVisible) {
            eventsHtml += `<div class="cal-more-events">+${dayEvents.length - maxVisible} more</div>`;
        }

        return `<div class="${cls}" data-date="${date.toISOString()}">
            <span class="cal-day-number">${day}</span>
            ${eventsHtml}
        </div>`;
    }

    // ===== RENDER WEEK VIEW =====
    function renderWeekView() {
        const today = new Date();
        const weekStart = new Date(currentDate);
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());

        calendarTitle.textContent = `${monthNames[weekStart.getMonth()]} ${weekStart.getFullYear()}`;

        // Header
        let headerHtml = '<div class="week-header-cell"></div>';
        for (let i = 0; i < 7; i++) {
            const d = new Date(weekStart);
            d.setDate(d.getDate() + i);
            const isToday = isSameDay(d, today);
            headerHtml += `<div class="week-header-cell ${isToday ? 'today-col' : ''}">
                ${dayNamesShort[i]}
                <span class="week-day-num">${d.getDate()}</span>
            </div>`;
        }
        document.getElementById('weekHeader').innerHTML = headerHtml;

        // Body - time slots
        let bodyHtml = '';
        for (let h = 0; h < 24; h++) {
            const timeStr = h === 0 ? '12 AM' : h < 12 ? `${h} AM` : h === 12 ? '12 PM' : `${h - 12} PM`;
            bodyHtml += `<div class="week-time-label">${timeStr}</div>`;
            for (let i = 0; i < 7; i++) {
                const d = new Date(weekStart);
                d.setDate(d.getDate() + i);
                d.setHours(h, 0, 0, 0);

                const dayEvents = getFilteredEvents().filter(ev => {
                    const start = new Date(ev.start);
                    return isSameDay(start, d) && start.getHours() === h;
                });

                let evHtml = '';
                dayEvents.forEach(ev => {
                    evHtml += `<div class="week-event cal-event label-${ev.label}" data-event-id="${ev.id}" style="top:0;min-height:22px;">${ev.title}</div>`;
                });

                bodyHtml += `<div class="week-time-slot" data-date="${d.toISOString()}">${evHtml}</div>`;
            }
        }
        document.getElementById('weekBody').innerHTML = bodyHtml;

        // Bind events
        document.querySelectorAll('#weekBody .week-event').forEach(el => {
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                openEditEvent(parseInt(el.dataset.eventId));
            });
        });

        document.querySelectorAll('#weekBody .week-time-slot').forEach(cell => {
            cell.addEventListener('click', () => {
                openAddEvent(new Date(cell.dataset.date));
            });
        });
    }

    // ===== RENDER DAY VIEW =====
    function renderDayView() {
        const today = new Date();
        calendarTitle.textContent = `${monthNames[currentDate.getMonth()]} ${currentDate.getDate()}, ${currentDate.getFullYear()}`;

        document.getElementById('dayHeader').innerHTML = `<div class="day-header-title">${dayNames[currentDate.getDay()]}, ${monthNames[currentDate.getMonth()]} ${currentDate.getDate()}</div>`;

        let bodyHtml = '';
        for (let h = 0; h < 24; h++) {
            const timeStr = h === 0 ? '12 AM' : h < 12 ? `${h} AM` : h === 12 ? '12 PM' : `${h - 12} PM`;
            const slotDate = new Date(currentDate);
            slotDate.setHours(h, 0, 0, 0);

            const hourEvents = getFilteredEvents().filter(ev => {
                const start = new Date(ev.start);
                return isSameDay(start, currentDate) && start.getHours() === h;
            });

            let evHtml = '';
            hourEvents.forEach(ev => {
                evHtml += `<div class="day-event cal-event label-${ev.label}" data-event-id="${ev.id}">${formatTimeHHMM(new Date(ev.start))} - ${ev.title}</div>`;
            });

            bodyHtml += `<div class="day-time-row">
                <div class="day-time-label">${timeStr}</div>
                <div class="day-time-content" data-date="${slotDate.toISOString()}">${evHtml}</div>
            </div>`;
        }
        document.getElementById('dayBody').innerHTML = bodyHtml;

        document.querySelectorAll('#dayBody .day-event').forEach(el => {
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                openEditEvent(parseInt(el.dataset.eventId));
            });
        });

        document.querySelectorAll('#dayBody .day-time-content').forEach(cell => {
            cell.addEventListener('click', () => {
                openAddEvent(new Date(cell.dataset.date));
            });
        });
    }

    // ===== RENDER LIST VIEW =====
    function renderListView() {
        const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        calendarTitle.textContent = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;

        const filteredEvents = getFilteredEvents().filter(ev => {
            const start = new Date(ev.start);
            return start >= monthStart && start <= monthEnd;
        }).sort((a, b) => new Date(a.start) - new Date(b.start));

        if (filteredEvents.length === 0) {
            document.getElementById('listBody').innerHTML = '<div class="list-no-events">No events to display</div>';
            return;
        }

        let html = '';
        let lastDate = '';

        filteredEvents.forEach(ev => {
            const start = new Date(ev.start);
            const dateStr = `${dayNames[start.getDay()]}, ${monthNames[start.getMonth()]} ${start.getDate()}, ${start.getFullYear()}`;

            if (dateStr !== lastDate) {
                html += `<div class="list-date-header">${dateStr}</div>`;
                lastDate = dateStr;
            }

            const timeStr = ev.allDay ? 'All Day' : formatTimeHHMM(start);
            html += `<div class="list-event-item" data-event-id="${ev.id}">
                <span class="list-event-time">${timeStr}</span>
                <span class="list-event-dot" style="background: ${labelColors[ev.label]};"></span>
                <span class="list-event-title">${ev.title}</span>
            </div>`;
        });

        document.getElementById('listBody').innerHTML = html;

        document.querySelectorAll('.list-event-item').forEach(el => {
            el.addEventListener('click', () => {
                openEditEvent(parseInt(el.dataset.eventId));
            });
        });
    }

    // ===== VIEW SWITCHING =====
    function switchView(view) {
        currentView = view;

        document.querySelectorAll('.cal-view-btn').forEach(b => b.classList.remove('active'));
        document.querySelector(`.cal-view-btn[data-view="${view}"]`)?.classList.add('active');

        document.getElementById('monthView').style.display = view === 'month' ? 'flex' : 'none';
        document.getElementById('weekView').style.display = view === 'week' ? 'flex' : 'none';
        document.getElementById('dayView').style.display = view === 'day' ? 'flex' : 'none';
        document.getElementById('listView').style.display = view === 'list' ? 'block' : 'none';

        renderCurrentView();
    }

    function renderCurrentView() {
        switch (currentView) {
            case 'month': renderMonthView(); break;
            case 'week': renderWeekView(); break;
            case 'day': renderDayView(); break;
            case 'list': renderListView(); break;
        }
    }

    // ===== NAVIGATION =====
    function navigate(dir) {
        switch (currentView) {
            case 'month':
                currentDate.setMonth(currentDate.getMonth() + dir);
                break;
            case 'week':
                currentDate.setDate(currentDate.getDate() + dir * 7);
                break;
            case 'day':
                currentDate.setDate(currentDate.getDate() + dir);
                break;
            case 'list':
                currentDate.setMonth(currentDate.getMonth() + dir);
                break;
        }
        miniCalDate = new Date(currentDate);
        renderAll();
    }

    // ===== EVENT SIDEBAR =====
    function openAddEvent(date) {
        editingEventId = null;
        document.getElementById('eventSidebarTitle').textContent = 'Add Event';
        document.getElementById('btnEventSubmit').textContent = 'Add';
        document.getElementById('btnEventDelete').style.display = 'none';

        eventForm.reset();
        document.getElementById('eventStartDate').value = toLocalDatetimeString(date || new Date());
        const endDate = new Date(date || new Date());
        endDate.setHours(endDate.getHours() + 1);
        document.getElementById('eventEndDate').value = toLocalDatetimeString(endDate);

        updateLabelDot();
        showEventSidebar();
    }

    function openEditEvent(id) {
        const ev = events.find(e => e.id === id);
        if (!ev) return;

        editingEventId = id;
        document.getElementById('eventSidebarTitle').textContent = 'Update Event';
        document.getElementById('btnEventSubmit').textContent = 'Update';
        document.getElementById('btnEventDelete').style.display = 'inline-block';

        document.getElementById('eventTitle').value = ev.title;
        document.getElementById('eventLabel').value = ev.label;
        document.getElementById('eventStartDate').value = toLocalDatetimeString(ev.start);
        document.getElementById('eventEndDate').value = toLocalDatetimeString(ev.end);
        document.getElementById('eventUrl').value = ev.url || '';
        document.getElementById('eventLocation').value = ev.location || '';
        document.getElementById('eventDescription').value = ev.description || '';
        document.getElementById('eventGuests').value = '';

        const toggle = document.getElementById('eventAllDayToggle');
        if (ev.allDay) toggle.classList.add('active');
        else toggle.classList.remove('active');

        updateLabelDot();
        showEventSidebar();
    }

    function showEventSidebar() {
        eventSidebar.classList.add('active');
        eventSidebarOverlay.classList.add('active');
    }

    function closeEventSidebar() {
        eventSidebar.classList.remove('active');
        eventSidebarOverlay.classList.remove('active');
    }

    function updateLabelDot() {
        const val = document.getElementById('eventLabel').value;
        const dot = document.getElementById('eventLabelDot');
        dot.style.background = labelColors[val] || '#808390';
    }

    // ===== SAVE EVENT =====
    function saveEvent(e) {
        e.preventDefault();

        const title = document.getElementById('eventTitle').value.trim();
        if (!title) return;

        const label = document.getElementById('eventLabel').value;
        const startDate = new Date(document.getElementById('eventStartDate').value);
        const endDate = new Date(document.getElementById('eventEndDate').value);
        const allDay = document.getElementById('eventAllDayToggle').classList.contains('active');
        const url = document.getElementById('eventUrl').value;
        const location = document.getElementById('eventLocation').value;
        const description = document.getElementById('eventDescription').value;

        if (editingEventId) {
            const ev = events.find(e => e.id === editingEventId);
            if (ev) {
                ev.title = title;
                ev.label = label;
                ev.start = startDate;
                ev.end = endDate;
                ev.allDay = allDay;
                ev.url = url;
                ev.location = location;
                ev.description = description;
            }
        } else {
            events.push({
                id: nextId++,
                title, label, start: startDate, end: endDate,
                allDay, url, location, description
            });
        }

        closeEventSidebar();
        renderAll();
    }

    function deleteEvent() {
        if (editingEventId) {
            events = events.filter(e => e.id !== editingEventId);
            editingEventId = null;
            closeEventSidebar();
            renderAll();
        }
    }

    // ===== FILTERS =====
    function updateFilters() {
        const allCheckbox = document.getElementById('filterAll');
        const filterCheckboxes = document.querySelectorAll('.filter-checkbox:not(.filter-all)');

        activeFilters = [];
        filterCheckboxes.forEach(cb => {
            if (cb.checked) activeFilters.push(cb.dataset.filter);
        });

        allCheckbox.checked = activeFilters.length === 5;
        renderCurrentView();
    }

    function toggleAllFilters() {
        const allChecked = document.getElementById('filterAll').checked;
        document.querySelectorAll('.filter-checkbox:not(.filter-all)').forEach(cb => {
            cb.checked = allChecked;
        });
        updateFilters();
    }

    // ===== MOBILE SIDEBAR =====
    function toggleCalendarSidebar() {
        calendarSidebar.classList.toggle('show');
        calendarSidebarOverlay.classList.toggle('active');
    }

    function closeCalendarSidebar() {
        calendarSidebar.classList.remove('show');
        calendarSidebarOverlay.classList.remove('active');
    }

    // ===== RENDER ALL =====
    function renderAll() {
        renderMiniCalendar();
        renderCurrentView();
    }

    // ===== EVENT BINDINGS =====
    function bindEvents() {
        // Navigation
        document.getElementById('calPrev')?.addEventListener('click', () => navigate(-1));
        document.getElementById('calNext')?.addEventListener('click', () => navigate(1));

        // Mini calendar nav
        document.getElementById('miniCalPrev')?.addEventListener('click', () => {
            miniCalDate.setMonth(miniCalDate.getMonth() - 1);
            renderMiniCalendar();
        });
        document.getElementById('miniCalNext')?.addEventListener('click', () => {
            miniCalDate.setMonth(miniCalDate.getMonth() + 1);
            renderMiniCalendar();
        });

        // View buttons
        document.querySelectorAll('.cal-view-btn').forEach(btn => {
            btn.addEventListener('click', () => switchView(btn.dataset.view));
        });

        // Add Event
        document.getElementById('btnAddEvent')?.addEventListener('click', () => {
            openAddEvent(new Date());
            closeCalendarSidebar();
        });

        // Event sidebar
        document.getElementById('eventSidebarClose')?.addEventListener('click', closeEventSidebar);
        eventSidebarOverlay?.addEventListener('click', closeEventSidebar);

        // Event form
        eventForm?.addEventListener('submit', saveEvent);
        document.getElementById('btnEventDelete')?.addEventListener('click', deleteEvent);
        document.getElementById('btnEventReset')?.addEventListener('click', () => eventForm.reset());

        // Label dropdown
        document.getElementById('eventLabel')?.addEventListener('change', updateLabelDot);

        // All Day toggle
        document.getElementById('eventAllDayToggle')?.addEventListener('click', function () {
            this.classList.toggle('active');
        });

        // Filters
        document.getElementById('filterAll')?.addEventListener('change', toggleAllFilters);
        document.querySelectorAll('.filter-checkbox:not(.filter-all)').forEach(cb => {
            cb.addEventListener('change', updateFilters);
        });

        // Mobile sidebar
        document.getElementById('calendarSidebarToggle')?.addEventListener('click', toggleCalendarSidebar);
        calendarSidebarOverlay?.addEventListener('click', closeCalendarSidebar);

        // Keyboard
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (eventSidebar.classList.contains('active')) closeEventSidebar();
            }
        });
    }

    // ===== INIT =====
    function init() {
        bindEvents();
        renderAll();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
