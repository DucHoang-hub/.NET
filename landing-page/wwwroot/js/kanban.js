/* ============================================
   KANBAN APP - JavaScript
   Frest Admin Template Style
   ============================================ */

(() => {
    'use strict';

    // ===== AVATAR COLORS =====
    const avatarColors = ['#7367f0', '#28c76f', '#ff9f43', '#ea5455', '#00cfe8', '#a855f7'];

    // ===== LABEL CONFIG =====
    const labelConfig = {
        'UX': { bg: 'rgba(115,103,240,0.12)', color: '#7367f0', class: 'label-ux' },
        'App': { bg: 'rgba(0,207,232,0.12)', color: '#00cfe8', class: 'label-app' },
        'Info': { bg: 'rgba(40,199,111,0.12)', color: '#28c76f', class: 'label-info' },
        'Images': { bg: 'rgba(255,159,67,0.12)', color: '#ff9f43', class: 'label-images' },
        'Code Review': { bg: 'rgba(234,84,85,0.12)', color: '#ea5455', class: 'label-code-review' },
        'Charts & Maps': { bg: 'rgba(0,207,232,0.12)', color: '#00cfe8', class: 'label-charts-maps' }
    };

    // ===== BOARD DATA =====
    let nextTaskId = 100;
    let nextColumnId = 10;

    let boardData = [
        {
            id: 1,
            title: 'In Progress',
            tasks: [
                {
                    id: 1,
                    title: 'Research FAQ page UX',
                    label: 'UX',
                    image: null,
                    views: 4,
                    comments: 12,
                    assignees: ['JD', 'AK'],
                    assigneeColors: ['#7367f0', '#28c76f'],
                    dueDate: '2026-04-05',
                    description: ''
                },
                {
                    id: 2,
                    title: 'Review Javascript code',
                    label: 'Code Review',
                    image: null,
                    views: 2,
                    comments: 8,
                    assignees: ['MR', 'LP'],
                    assigneeColors: ['#ff9f43', '#ea5455'],
                    dueDate: '2026-04-10',
                    description: ''
                }
            ]
        },
        {
            id: 2,
            title: 'In Review',
            tasks: [
                {
                    id: 3,
                    title: 'Review completed Apps',
                    label: 'Info',
                    image: null,
                    views: 8,
                    comments: 17,
                    assignees: ['SK', 'TN'],
                    assigneeColors: ['#00cfe8', '#a855f7'],
                    dueDate: '2026-03-28',
                    description: ''
                },
                {
                    id: 4,
                    title: 'Find new images for pages',
                    label: 'Images',
                    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=250&fit=crop',
                    views: 10,
                    comments: 18,
                    assignees: ['JD', 'AK', 'MR', 'LP'],
                    assigneeColors: ['#7367f0', '#28c76f', '#ff9f43', '#ea5455'],
                    dueDate: '2026-04-15',
                    description: ''
                }
            ]
        },
        {
            id: 3,
            title: 'Done',
            tasks: [
                {
                    id: 5,
                    title: 'Forms & Tables section',
                    label: 'App',
                    image: null,
                    views: 1,
                    comments: 4,
                    assignees: ['JD', 'AK', 'SK', 'TN'],
                    assigneeColors: ['#7367f0', '#28c76f', '#00cfe8', '#a855f7'],
                    dueDate: '2026-03-15',
                    description: ''
                },
                {
                    id: 6,
                    title: 'Completed Charts & Maps',
                    label: 'Charts & Maps',
                    image: null,
                    views: 6,
                    comments: 21,
                    assignees: ['MR'],
                    assigneeColors: ['#ff9f43'],
                    dueDate: '2026-03-20',
                    description: ''
                }
            ]
        }
    ];

    // ===== ACTIVITY DATA =====
    const activityData = [
        { user: 'Jordan', initials: 'JD', color: '#7367f0', action: 'moved task to <strong>In Review</strong>', time: '2 hours ago' },
        { user: 'Anna', initials: 'AK', color: '#28c76f', action: 'added a comment on this task', time: '5 hours ago' },
        { user: 'Mike', initials: 'MR', color: '#ff9f43', action: 'changed the due date to <strong>April 5</strong>', time: 'Yesterday' },
        { user: 'Sarah', initials: 'SK', color: '#00cfe8', action: 'attached a file <strong>design-v2.fig</strong>', time: '2 days ago' },
        { user: 'Jordan', initials: 'JD', color: '#7367f0', action: 'created this task', time: '5 days ago' }
    ];

    // ===== STATE =====
    let editingTaskId = null;
    let editingColumnId = null;
    let draggedCard = null;
    let draggedTaskId = null;
    let draggedFromColumnId = null;

    // ===== DOM =====
    const kanbanBoard = document.getElementById('kanbanBoard');
    const kanbanSidebar = document.getElementById('kanbanSidebar');
    const kanbanSidebarOverlay = document.getElementById('kanbanSidebarOverlay');
    const taskForm = document.getElementById('taskForm');

    // ===== RENDER BOARD =====
    function renderBoard() {
        kanbanBoard.innerHTML = boardData.map(col => renderColumn(col)).join('');
        bindCardEvents();
        bindColumnEvents();
        bindDragDrop();
    }

    function renderColumn(col) {
        const tasksHtml = col.tasks.map(task => renderCard(task, col.id)).join('');
        return `
            <div class="kanban-column" data-column-id="${col.id}">
                <div class="kanban-column-header">
                    <h5 class="kanban-column-title">${col.title}</h5>
                    <div class="kanban-column-menu-wrapper" style="position:relative;">
                        <button class="kanban-column-menu" data-col-id="${col.id}">
                            <i class="fas fa-ellipsis-v"></i>
                        </button>
                        <div class="kanban-column-dropdown" id="colDropdown${col.id}">
                            <button class="kanban-dropdown-item rename-col" data-col-id="${col.id}">
                                <i class="fas fa-edit"></i> Rename
                            </button>
                            <button class="kanban-dropdown-item danger delete-col" data-col-id="${col.id}">
                                <i class="fas fa-trash-alt"></i> Delete
                            </button>
                        </div>
                    </div>
                </div>
                <div class="kanban-column-body" data-column-id="${col.id}">
                    ${tasksHtml}
                </div>
                <div class="kanban-add-item">
                    <button class="btn-add-item" data-col-id="${col.id}">
                        <i class="fas fa-plus"></i> Add New Item
                    </button>
                </div>
            </div>
        `;
    }

    function renderCard(task, columnId) {
        const lbl = labelConfig[task.label] || labelConfig['UX'];
        const labelClass = lbl.class;

        const imageHtml = task.image
            ? `<div class="kanban-card-image"><img src="${task.image}" alt="${task.title}" loading="lazy" /></div>`
            : '';

        const avatarsHtml = task.assignees.map((a, i) =>
            `<div class="kanban-avatar" style="background:${task.assigneeColors[i] || avatarColors[i % avatarColors.length]};">${a}</div>`
        ).join('');

        return `
            <div class="kanban-card" data-task-id="${task.id}" data-column-id="${columnId}" draggable="true">
                <span class="kanban-card-label ${labelClass}">${task.label}</span>
                ${imageHtml}
                <div class="kanban-card-title">${task.title}</div>
                <div class="kanban-card-footer">
                    <div class="kanban-card-stats">
                        <span class="kanban-card-stat"><i class="far fa-eye"></i> ${task.views}</span>
                        <span class="kanban-card-stat"><i class="far fa-comment"></i> ${task.comments}</span>
                    </div>
                    <div class="kanban-card-avatars">${avatarsHtml}</div>
                </div>
            </div>
        `;
    }

    // ===== BIND EVENTS =====
    function bindCardEvents() {
        document.querySelectorAll('.kanban-card').forEach(card => {
            card.addEventListener('click', () => {
                const taskId = parseInt(card.dataset.taskId);
                const colId = parseInt(card.dataset.columnId);
                openEditTask(taskId, colId);
            });
        });
    }

    function bindColumnEvents() {
        // Column menu toggle
        document.querySelectorAll('.kanban-column-menu').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const colId = btn.dataset.colId;
                const dropdown = document.getElementById(`colDropdown${colId}`);
                // Close all others
                document.querySelectorAll('.kanban-column-dropdown.show').forEach(d => {
                    if (d !== dropdown) d.classList.remove('show');
                });
                dropdown.classList.toggle('show');
            });
        });

        // Close dropdowns on outside click
        document.addEventListener('click', () => {
            document.querySelectorAll('.kanban-column-dropdown.show').forEach(d => d.classList.remove('show'));
        });

        // Delete column
        document.querySelectorAll('.delete-col').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const colId = parseInt(btn.dataset.colId);
                boardData = boardData.filter(c => c.id !== colId);
                renderBoard();
            });
        });

        // Rename column
        document.querySelectorAll('.rename-col').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const colId = parseInt(btn.dataset.colId);
                const col = boardData.find(c => c.id === colId);
                if (!col) return;
                const titleEl = btn.closest('.kanban-column').querySelector('.kanban-column-title');
                const newTitle = prompt('Rename board:', col.title);
                if (newTitle && newTitle.trim()) {
                    col.title = newTitle.trim();
                    titleEl.textContent = col.title;
                }
                document.querySelectorAll('.kanban-column-dropdown.show').forEach(d => d.classList.remove('show'));
            });
        });

        // Add new item
        document.querySelectorAll('.btn-add-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const colId = parseInt(btn.dataset.colId);
                openAddTask(colId);
            });
        });
    }

    // ===== DRAG & DROP =====
    function bindDragDrop() {
        document.querySelectorAll('.kanban-card').forEach(card => {
            card.addEventListener('dragstart', (e) => {
                draggedCard = card;
                draggedTaskId = parseInt(card.dataset.taskId);
                draggedFromColumnId = parseInt(card.dataset.columnId);
                card.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', draggedTaskId);
            });

            card.addEventListener('dragend', () => {
                card.classList.remove('dragging');
                document.querySelectorAll('.kanban-column-body').forEach(b => b.classList.remove('drag-over'));
                draggedCard = null;
            });
        });

        document.querySelectorAll('.kanban-column-body').forEach(body => {
            body.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                body.classList.add('drag-over');
            });

            body.addEventListener('dragleave', (e) => {
                if (!body.contains(e.relatedTarget)) {
                    body.classList.remove('drag-over');
                }
            });

            body.addEventListener('drop', (e) => {
                e.preventDefault();
                body.classList.remove('drag-over');

                const targetColId = parseInt(body.dataset.columnId);
                if (draggedTaskId === null || draggedFromColumnId === null) return;

                // Find and move task
                const fromCol = boardData.find(c => c.id === draggedFromColumnId);
                const toCol = boardData.find(c => c.id === targetColId);
                if (!fromCol || !toCol) return;

                const taskIdx = fromCol.tasks.findIndex(t => t.id === draggedTaskId);
                if (taskIdx === -1) return;

                const [task] = fromCol.tasks.splice(taskIdx, 1);
                toCol.tasks.push(task);

                draggedTaskId = null;
                draggedFromColumnId = null;
                renderBoard();
            });
        });
    }

    // ===== TASK SIDEBAR =====
    function openEditTask(taskId, colId) {
        const col = boardData.find(c => c.id === colId);
        if (!col) return;
        const task = col.tasks.find(t => t.id === taskId);
        if (!task) return;

        editingTaskId = taskId;
        editingColumnId = colId;

        document.getElementById('kanbanSidebarTitle').textContent = 'Edit Task';
        document.getElementById('btnTaskUpdate').textContent = 'Update';
        document.getElementById('btnTaskDelete').style.display = 'inline-block';

        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDueDate').value = task.dueDate || '';
        document.getElementById('taskLabel').value = task.label;
        document.getElementById('taskComment').value = '';

        updateLabelPreview(task.label);
        renderAssignees(task);
        renderActivity();

        showSidebar();
    }

    function openAddTask(colId) {
        editingTaskId = null;
        editingColumnId = colId;

        document.getElementById('kanbanSidebarTitle').textContent = 'Add Task';
        document.getElementById('btnTaskUpdate').textContent = 'Add';
        document.getElementById('btnTaskDelete').style.display = 'none';

        taskForm.reset();
        updateLabelPreview('UX');
        document.getElementById('taskAssigned').innerHTML = `
            <button class="kanban-add-assignee" type="button"><i class="fas fa-plus"></i></button>
        `;
        renderActivity();

        showSidebar();
    }

    function showSidebar() {
        kanbanSidebar.classList.add('active');
        kanbanSidebarOverlay.classList.add('active');
        // Switch to edit tab
        switchTab('edit');
    }

    function closeSidebar() {
        kanbanSidebar.classList.remove('active');
        kanbanSidebarOverlay.classList.remove('active');
    }

    function updateLabelPreview(labelName) {
        const preview = document.getElementById('taskLabelPreview');
        const cfg = labelConfig[labelName];
        if (cfg) {
            preview.textContent = labelName;
            preview.style.background = cfg.bg;
            preview.style.color = cfg.color;
        }
    }

    function renderAssignees(task) {
        const container = document.getElementById('taskAssigned');
        let html = task.assignees.map((a, i) =>
            `<div class="kanban-assigned-avatar" style="background:${task.assigneeColors[i] || avatarColors[i % avatarColors.length]};">${a}</div>`
        ).join('');
        html += `<button class="kanban-add-assignee" type="button"><i class="fas fa-plus"></i></button>`;
        container.innerHTML = html;
    }

    function renderActivity() {
        const container = document.getElementById('activityList');
        container.innerHTML = activityData.map(act => `
            <div class="kanban-activity-item">
                <div class="kanban-activity-avatar" style="background:${act.color};">${act.initials}</div>
                <div class="kanban-activity-info">
                    <div class="kanban-activity-text"><strong>${act.user}</strong> ${act.action}</div>
                    <div class="kanban-activity-time">${act.time}</div>
                </div>
            </div>
        `).join('');
    }

    // ===== TABS =====
    function switchTab(tabName) {
        document.querySelectorAll('.kanban-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.kanban-tab-content').forEach(c => c.classList.remove('active'));

        document.querySelector(`.kanban-tab[data-tab="${tabName}"]`)?.classList.add('active');
        document.getElementById(tabName === 'edit' ? 'editContent' : 'activityContent')?.classList.add('active');
    }

    // ===== SAVE TASK =====
    function saveTask(e) {
        e.preventDefault();

        const title = document.getElementById('taskTitle').value.trim();
        if (!title) return;

        const label = document.getElementById('taskLabel').value;
        const dueDate = document.getElementById('taskDueDate').value;

        if (editingTaskId) {
            // Update existing
            const col = boardData.find(c => c.id === editingColumnId);
            if (!col) return;
            const task = col.tasks.find(t => t.id === editingTaskId);
            if (!task) return;

            task.title = title;
            task.label = label;
            task.dueDate = dueDate;
        } else {
            // Add new
            const col = boardData.find(c => c.id === editingColumnId);
            if (!col) return;

            col.tasks.push({
                id: nextTaskId++,
                title,
                label,
                image: null,
                views: 0,
                comments: 0,
                assignees: ['U'],
                assigneeColors: [avatarColors[Math.floor(Math.random() * avatarColors.length)]],
                dueDate,
                description: ''
            });
        }

        closeSidebar();
        renderBoard();
    }

    function deleteTask() {
        if (editingTaskId && editingColumnId) {
            const col = boardData.find(c => c.id === editingColumnId);
            if (col) {
                col.tasks = col.tasks.filter(t => t.id !== editingTaskId);
            }
            editingTaskId = null;
            editingColumnId = null;
            closeSidebar();
            renderBoard();
        }
    }

    // ===== ADD COLUMN =====
    function openAddColumnModal() {
        document.getElementById('addColumnModal').classList.add('active');
        document.getElementById('addColumnModalOverlay').classList.add('active');
        document.getElementById('newColumnTitle').value = '';
        setTimeout(() => document.getElementById('newColumnTitle').focus(), 300);
    }

    function closeAddColumnModal() {
        document.getElementById('addColumnModal').classList.remove('active');
        document.getElementById('addColumnModalOverlay').classList.remove('active');
    }

    function addColumn() {
        const title = document.getElementById('newColumnTitle').value.trim();
        if (!title) return;

        boardData.push({
            id: nextColumnId++,
            title,
            tasks: []
        });

        closeAddColumnModal();
        renderBoard();
    }

    // ===== EVENT BINDINGS =====
    function bindEvents() {
        // Sidebar
        document.getElementById('kanbanSidebarClose')?.addEventListener('click', closeSidebar);
        kanbanSidebarOverlay?.addEventListener('click', closeSidebar);

        // Task form
        taskForm?.addEventListener('submit', saveTask);
        document.getElementById('btnTaskDelete')?.addEventListener('click', deleteTask);

        // Label change
        document.getElementById('taskLabel')?.addEventListener('change', function () {
            updateLabelPreview(this.value);
        });

        // Tabs
        document.querySelectorAll('.kanban-tab').forEach(tab => {
            tab.addEventListener('click', () => switchTab(tab.dataset.tab));
        });

        // Add column
        document.getElementById('addColumnBtn')?.addEventListener('click', openAddColumnModal);
        document.getElementById('closeColumnModal')?.addEventListener('click', closeAddColumnModal);
        document.getElementById('addColumnModalOverlay')?.addEventListener('click', closeAddColumnModal);
        document.getElementById('btnAddColumn')?.addEventListener('click', addColumn);
        document.getElementById('btnCancelColumn')?.addEventListener('click', closeAddColumnModal);

        // Enter key in add column input
        document.getElementById('newColumnTitle')?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addColumn();
            }
        });

        // Keyboard
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (kanbanSidebar.classList.contains('active')) closeSidebar();
                else if (document.getElementById('addColumnModal').classList.contains('active')) closeAddColumnModal();
            }
        });
    }

    // ===== INIT =====
    function init() {
        bindEvents();
        renderBoard();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
