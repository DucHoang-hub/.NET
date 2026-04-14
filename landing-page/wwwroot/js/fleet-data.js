// Fleet Data Management - Load from API
class FleetDataManager {
    constructor() {
        this.vehicles = [];
        this.currentPage = 1;
        this.itemsPerPage = 6;
    }

    getAuthHeaders() {
        const token = localStorage.getItem('token') ||
            localStorage.getItem('access_token') ||
            sessionStorage.getItem('token');

        if (token) {
            return { Authorization: `Bearer ${token}` };
        }

        return {};
    }

    looksLikeMojibake(text) {
        if (!text) return false;

        return text.includes('Ã')
            || text.includes('á»')
            || text.includes('Ä')
            || text.includes('Â')
            || text.includes('Æ')
            || text.includes('�');
    }

    normalizeText(text) {
        if (typeof text !== 'string' || !this.looksLikeMojibake(text)) {
            return text;
        }

        try {
            return decodeURIComponent(escape(text));
        } catch {
            return text;
        }
    }

    normalizeVehicle(vehicle) {
        return {
            ...vehicle,
            vehicleId: this.normalizeText(vehicle.vehicleId),
            name: this.normalizeText(vehicle.name),
            location: this.normalizeText(vehicle.location),
            startingRoute: this.normalizeText(vehicle.startingRoute),
            endingRoute: this.normalizeText(vehicle.endingRoute),
            destLocation: this.normalizeText(vehicle.destLocation),
            status: this.normalizeText(vehicle.status)
        };
    }

    async loadVehicles() {
        try {
            const response = await fetch('/api/v1/logistics/vehicles', {
                headers: this.getAuthHeaders(),
                credentials: 'include'
            });

            if (response.status === 401) {
                console.warn('Unauthorized request. Please sign in first.');
                return [];
            }

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const rawVehicles = await response.json();
            this.vehicles = rawVehicles.map(v => this.normalizeVehicle(v));
            this.renderTable();
            this.renderPagination();
            return this.vehicles;
        } catch (error) {
            console.error('Error loading vehicles:', error);
            return [];
        }
    }

    renderTable() {
        const tbody = document.querySelector('.fleet-table tbody');
        if (!tbody) return;

        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        const pageVehicles = this.vehicles.slice(start, end);

        tbody.innerHTML = pageVehicles.map(v => `
            <tr data-lat="${v.latitude}" data-lng="${v.longitude}" data-vehicle-id="${v.vehicleId}">
                <td>
                    <div class="vehicle-info">
                        <div class="vehicle-icon">
                            <i class="fas fa-truck"></i>
                        </div>
                        <div class="vehicle-details">
                            <h6>${v.vehicleId}</h6>
                            <p>${v.name}</p>
                        </div>
                    </div>
                </td>
                <td>${v.location}</td>
                <td>${v.startingRoute}</td>
                <td>${v.endingRoute}</td>
                <td><span class="status-badge ${this.getStatusClass(v.status)}">${v.status}</span></td>
                <td>
                    <div>${v.progress}%</div>
                    <div class="progress-bar">
                        <div class="progress-fill ${this.getProgressClass(v.progress)}" style="width: ${v.progress}%"></div>
                    </div>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-track-live" id="trackBtn-${v.vehicleId}"
                            onclick="handleTrackLive('${v.vehicleId}', this)">
                            <i class="fas fa-broadcast-tower"></i> Live
                        </button>
                        <button class="btn-icon" title="View" onclick="showOnMap(${v.latitude}, ${v.longitude}, '${v.vehicleId}')">
                            <i class="fas fa-map-marker-alt"></i>
                        </button>
                        <button class="btn-icon" title="Edit" onclick="editVehicle(${v.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon" title="Delete" onclick="deleteVehicle(${v.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        // Add click handlers for rows
        tbody.querySelectorAll('tr').forEach(row => {
            row.style.cursor = 'pointer';
            row.addEventListener('click', function(e) {
                if (e.target.closest('.action-buttons')) return;
                const lat = parseFloat(this.dataset.lat);
                const lng = parseFloat(this.dataset.lng);
                const vehicleId = this.dataset.vehicleId;
                if (lat && lng && vehicleId && window.FleetTracking) {
                    FleetTracking.focusVehicle(vehicleId);
                }
            });
            row.title = 'Click để xem vị trí trên bản đồ';
        });
    }

    renderPagination() {
        const totalPages = Math.ceil(this.vehicles.length / this.itemsPerPage);
        const paginationInfo = document.querySelector('.pagination-info');
        const pagination = document.querySelector('.pagination');

        if (paginationInfo) {
            const start = (this.currentPage - 1) * this.itemsPerPage + 1;
            const end = Math.min(start + this.itemsPerPage - 1, this.vehicles.length);
            paginationInfo.textContent = `Showing ${start} to ${end} of ${this.vehicles.length} entries`;
        }

        if (pagination) {
            let html = `<li><button ${this.currentPage === 1 ? 'disabled' : ''} onclick="fleetDataManager.goToPage(${this.currentPage - 1})"><i class="fas fa-chevron-left"></i></button></li>`;
            
            for (let i = 1; i <= totalPages; i++) {
                if (i === 1 || i === totalPages || (i >= this.currentPage - 2 && i <= this.currentPage + 2)) {
                    html += `<li><button class="${i === this.currentPage ? 'active' : ''}" onclick="fleetDataManager.goToPage(${i})">${i}</button></li>`;
                } else if (i === this.currentPage - 3 || i === this.currentPage + 3) {
                    html += `<li><button disabled>...</button></li>`;
                }
            }
            
            html += `<li><button ${this.currentPage === totalPages ? 'disabled' : ''} onclick="fleetDataManager.goToPage(${this.currentPage + 1})"><i class="fas fa-chevron-right"></i></button></li>`;
            pagination.innerHTML = html;
        }
    }

    goToPage(page) {
        const totalPages = Math.ceil(this.vehicles.length / this.itemsPerPage);
        if (page < 1 || page > totalPages) return;
        this.currentPage = page;
        this.renderTable();
        this.renderPagination();
    }

    getStatusClass(status) {
        const statusMap = {
            'Đang vận chuyển': 'on-route',
            'Đang tải hàng': 'loading',
            'Đang dỡ hàng': 'unloading',
            'Đang chờ': 'waiting'
        };
        return statusMap[status] || '';
    }

    getProgressClass(progress) {
        if (progress >= 70) return 'success';
        if (progress >= 30) return 'warning';
        return '';
    }

    async deleteVehicle(id) {
        if (!confirm('Bạn có chắc chắn muốn xóa xe này?')) return;

        try {
            const response = await fetch(`/api/v1/logistics/vehicles/${id}`, {
                method: 'DELETE',
                headers: this.getAuthHeaders(),
                credentials: 'include'
            });

            if (response.status === 401) {
                alert('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
                return;
            }

            if (response.ok) {
                await this.loadVehicles();
                alert('Đã xóa xe thành công!');
            } else {
                alert('Lỗi khi xóa xe!');
            }
        } catch (error) {
            console.error('Error deleting vehicle:', error);
            alert('Lỗi khi xóa xe!');
        }
    }

    searchVehicles(query) {
        const filtered = this.vehicles.filter(v => 
            (v.vehicleId || '').toLowerCase().includes(query.toLowerCase()) ||
            (v.name || '').toLowerCase().includes(query.toLowerCase()) ||
            (v.location || '').toLowerCase().includes(query.toLowerCase())
        );
        
        const tbody = document.querySelector('.fleet-table tbody');
        if (!tbody) return;

        tbody.innerHTML = filtered.map(v => `
            <tr data-lat="${v.latitude}" data-lng="${v.longitude}" data-vehicle-id="${v.vehicleId}">
                <td>
                    <div class="vehicle-info">
                        <div class="vehicle-icon">
                            <i class="fas fa-truck"></i>
                        </div>
                        <div class="vehicle-details">
                            <h6>${v.vehicleId}</h6>
                            <p>${v.name}</p>
                        </div>
                    </div>
                </td>
                <td>${v.location}</td>
                <td>${v.startingRoute}</td>
                <td>${v.endingRoute}</td>
                <td><span class="status-badge ${this.getStatusClass(v.status)}">${v.status}</span></td>
                <td>
                    <div>${v.progress}%</div>
                    <div class="progress-bar">
                        <div class="progress-fill ${this.getProgressClass(v.progress)}" style="width: ${v.progress}%"></div>
                    </div>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-track-live" id="trackBtn-${v.vehicleId}"
                            onclick="handleTrackLive('${v.vehicleId}', this)">
                            <i class="fas fa-broadcast-tower"></i> Live
                        </button>
                        <button class="btn-icon" title="View" onclick="showOnMap(${v.latitude}, ${v.longitude}, '${v.vehicleId}')">
                            <i class="fas fa-map-marker-alt"></i>
                        </button>
                        <button class="btn-icon" title="Edit" onclick="editVehicle(${v.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon" title="Delete" onclick="deleteVehicle(${v.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }
}

// Global instance
const fleetDataManager = new FleetDataManager();

// Global functions for onclick handlers
function editVehicle(id) {
    // TODO: Implement edit modal
    alert('Edit vehicle: ' + id);
}

function deleteVehicle(id) {
    fleetDataManager.deleteVehicle(id);
}
