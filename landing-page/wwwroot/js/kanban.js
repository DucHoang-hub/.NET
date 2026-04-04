/* ============================================
   KANBAN APP - JavaScript
   Now fetches data from /api/v1/kanban
   ============================================ */

(() => {
    'use strict';

    // ===== API CONFIG =====
    const API_BASE = '/api/v1/kanban';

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

    // ===== BOARD DATA (loaded from API) =====
    let boardData = [];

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

    // ===== API FUNCTIONS =====
    async function fetchBoard() {
        try {
            const response = await fetch(`${API_BASE}/board`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const result = await response.json();
            boardData = result.data || [];
            renderBoard();
        } catch (error) {
            console.error('Error fetching kanban board:', error);
            kanbanBoard.innerHTML = '<div style="padding:2rem;text-align:center;color:#ea5455;">Error loading board data</div>';
        }
    }

    async function createColumnApi(title) {
        try {
            const response = await fetch(`${API_BASE}/columns`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title })
            });
            return await response.json();
        } catch (error) {
            console.error('Error creating column:', error);
        }
    }

    async function updateColumnApi(id, title) {
        try {
            await fetch(`${API_BASE}/columns/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title })
            });
        } catch (error) {
            console.error('Error updating column:', error);
        }
    }

    async function deleteColumnApi(id) {
        try {
            await fetch(`${API_BASE}/columns/${id}`, { method: 'DELETE' });
        } catch (error) {
            console.error('Error deleting column:', error);
        }
    }

    async function createTaskApi(taskData) {
        try {
            const response = await fetch(`${API_BASE}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(taskData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error creating task:', error);
        }
    }

    async function updateTaskApi(id, taskData) {
        try {
            await fetch(`${API_BASE}/tasks/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(taskData)
            });
        } catch (error) {
            console.error('Error updating task:', error);
        }
    }

    async function moveTaskApi(id, targetColumnId) {
        try {
            await fetch(`${API_BASE}/tasks/${id}/move`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ targetColumnId })
            });
        } catch (error) {
            console.error('Error moving task:', error);
        }
    }

    async function deleteTaskApi(id) {
        try {
            await fetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE' });
        } catch (error) {
            console.error('Error deleting task:', error);
        }
    }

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

        const assignees = Array.isArray(task.assignees) ? task.assignees : [];
        const assigneeColors = Array.isArray(task.assigneeColors) ? task.assigneeColors : [];

        const imageHtml = task.image
            ? `<div class="kanban-card-image"><img src="${task.image}" alt="${task.title}" loading="lazy" /></div>`
            : '';

        const avatarsHtml = assignees.map((a, i) =>
            `<div class="kanban-avatar" style="background:${assigneeColors[i] || avatarColors[i % avatarColors.length]};">${a}</div>`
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

        // Delete column (via API)
        document.querySelectorAll('.delete-col').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const colId = parseInt(btn.dataset.colId);
                await deleteColumnApi(colId);
                await fetchBoard();
            });
        });

        // Rename column (via API)
        document.querySelectorAll('.rename-col').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const colId = parseInt(btn.dataset.colId);
                const col = boardData.find(c => c.id === colId);
                if (!col) return;
                const newTitle = prompt('Rename board:', col.title);
                if (newTitle && newTitle.trim()) {
                    await updateColumnApi(colId, newTitle.trim());
                    await fetchBoard();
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

            body.addEventListener('drop', async (e) => {
                e.preventDefault();
                body.classList.remove('drag-over');

                const targetColId = parseInt(body.dataset.columnId);
                if (draggedTaskId === null || draggedFromColumnId === null) return;

                // Call API to move task
                await moveTaskApi(draggedTaskId, targetColId);

                draggedTaskId = null;
                draggedFromColumnId = null;

                // Refresh board from API
                await fetchBoard();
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
        const assignees = Array.isArray(task.assignees) ? task.assignees : [];
        const assigneeColors = Array.isArray(task.assigneeColors) ? task.assigneeColors : [];

        let html = assignees.map((a, i) =>
            `<div class="kanban-assigned-avatar" style="background:${assigneeColors[i] || avatarColors[i % avatarColors.length]};">${a}</div>`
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

    // ===== SAVE TASK (via API) =====
    async function saveTask(e) {
        e.preventDefault();

        const title = document.getElementById('taskTitle').value.trim();
        if (!title) return;

        const label = document.getElementById('taskLabel').value;
        const dueDate = document.getElementById('taskDueDate').value;

        if (editingTaskId) {
            // Update existing via API
            await updateTaskApi(editingTaskId, {
                title,
                label,
                dueDate: dueDate || null,
                columnId: editingColumnId
            });
        } else {
            // Create new via API
            await createTaskApi({
                title,
                label,
                dueDate: dueDate || null,
                columnId: editingColumnId,
                assignees: 'U',
                assigneeColors: avatarColors[Math.floor(Math.random() * avatarColors.length)]
            });
        }

        closeSidebar();
        await fetchBoard();
    }

    async function deleteTask() {
        if (editingTaskId) {
            await deleteTaskApi(editingTaskId);
            editingTaskId = null;
            editingColumnId = null;
            closeSidebar();
            await fetchBoard();
        }
    }

    // ===== ADD COLUMN (via API) =====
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

    async function addColumn() {
        const title = document.getElementById('newColumnTitle').value.trim();
        if (!title) return;

        await createColumnApi(title);
        closeAddColumnModal();
        await fetchBoard();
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
    async function init() {
        bindEvents();
        await fetchBoard();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
