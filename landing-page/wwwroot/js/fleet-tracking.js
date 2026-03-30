/**
 * ============================================================
 *  FLEET LIVE TRACKING ENGINE
 *  Stack: Leaflet.js (OpenStreetMap) + ASP.NET Core MVC
 *  Features:
 *    - Custom icons (Store + Shipper Truck)
 *    - Route Polyline (OSRM open routing)
 *    - Smooth marker animation (requestAnimationFrame)
 *    - Polling/WebSocket simulation for realtime updates
 *    - ETA + Distance calculation
 * ============================================================
 */

'use strict';

// ─── CONFIG ────────────────────────────────────────────────────────────────
const FLEET_CONFIG = {
    pollingIntervalMs: 4000,       // poll every 4s
    animationDurationMs: 3500,     // smooth move duration
    routingApiUrl: 'https://router.project-osrm.org/route/v1/driving/',
    trackingApiUrl: '/api/tracking/vehicles', // ASP.NET controller endpoint
    defaultCenter: [21.0285, 105.8542],
    defaultZoom: 8,
    // Tile provider: Esri World Street Map (trung lập, không thể hiện yêu sách TQ)
    mapTileUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    mapAttribution: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a> &mdash; Nguồn: Esri, HERE, Garmin, USGS',
    // Layer nhãn tên địa danh tiếng Việt (đè lên trên nền Esri)
    labelTileUrl: 'https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png',
    labelAttribution: '&copy; <a href="https://carto.com/">CARTO</a>'
};

// ─── STATE ─────────────────────────────────────────────────────────────────
const FleetState = {
    map: null,
    markers: {},             // vehicleId -> L.Marker
    routeLayers: {},         // vehicleId -> L.Polyline
    storeMarker: null,
    activeVehicleId: null,
    pollingTimer: null,
    animationFrames: {},     // vehicleId -> requestAnimationFrame handle
    infoPanel: null,
    vehicles: []
};

// ─── ICON DEFINITIONS ──────────────────────────────────────────────────────
function createStoreIcon() {
    return L.divIcon({
        html: `
            <div class="store-marker-wrap">
                <div class="store-marker">
                    <i class="fas fa-store"></i>
                </div>
                <div class="store-marker-label">Cửa Hàng</div>
            </div>`,
        className: 'custom-map-icon',
        iconSize: [44, 60],
        iconAnchor: [22, 60],
        popupAnchor: [0, -60]
    });
}

function createTruckIcon(color = '#7367f0', isActive = false) {
    const pulseClass = isActive ? 'pulse-active' : '';
    return L.divIcon({
        html: `
            <div class="truck-marker-wrap ${pulseClass}">
                <div class="truck-marker" style="--truck-color:${color}">
                    <i class="fas fa-truck"></i>
                </div>
                <div class="truck-pulse" style="--truck-color:${color}"></div>
            </div>`,
        className: 'custom-map-icon',
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        popupAnchor: [0, -24]
    });
}

function createDestinationIcon() {
    return L.divIcon({
        html: `
            <div class="dest-marker-wrap">
                <div class="dest-marker">
                    <i class="fas fa-map-pin"></i>
                </div>
                <div class="dest-marker-label">Điểm Đến</div>
            </div>`,
        className: 'custom-map-icon',
        iconSize: [36, 56],
        iconAnchor: [18, 56],
        popupAnchor: [0, -56]
    });
}

// ─── STATUS COLOR MAP ───────────────────────────────────────────────────────
const STATUS_COLORS = {
    'Đang vận chuyển': '#28c76f',
    'Đang tải hàng':   '#ff9f43',
    'Đang dỡ hàng':    '#00cfe8',
    'Đang chờ':        '#ea5455'
};

function getStatusColor(status) {
    return STATUS_COLORS[status] || '#7367f0';
}

// ─── DISTANCE & ETA HELPERS ────────────────────────────────────────────────
function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatEta(distanceKm, speedKmh = 50) {
    const minutes = (distanceKm / speedKmh) * 60;
    if (minutes < 1) return '< 1 phút';
    if (minutes < 60) return `${Math.round(minutes)} phút`;
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    return `${h}h ${m > 0 ? m + 'm' : ''}`;
}

// ─── POPUP BUILDER ─────────────────────────────────────────────────────────
function buildPopupHtml(vehicle, distKm) {
    const eta = formatEta(distKm);
    const color = getStatusColor(vehicle.status);
    return `
        <div class="fleet-popup">
            <div class="fleet-popup-header">
                <i class="fas fa-truck" style="color:${color}"></i>
                <strong>${vehicle.id}</strong>
            </div>
            <div class="fleet-popup-row"><span>Xe:</span><b>${vehicle.name}</b></div>
            <div class="fleet-popup-row"><span>Vị trí:</span><b>${vehicle.location}</b></div>
            <div class="fleet-popup-row"><span>Tuyến:</span><b>${vehicle.route}</b></div>
            <div class="fleet-popup-row">
                <span>Trạng thái:</span>
                <b style="color:${color}">${vehicle.status}</b>
            </div>
            <div class="fleet-popup-divider"></div>
            <div class="fleet-popup-stats">
                <div class="fleet-popup-stat">
                    <i class="fas fa-road"></i>
                    <span>${distKm.toFixed(1)} km</span>
                    <small>Còn lại</small>
                </div>
                <div class="fleet-popup-stat">
                    <i class="fas fa-clock"></i>
                    <span>${eta}</span>
                    <small>ETA</small>
                </div>
            </div>
            <button class="fleet-popup-track-btn" 
                onclick="FleetTracking.startLiveTracking('${vehicle.id}')">
                <i class="fas fa-broadcast-tower"></i> Theo dõi trực tiếp
            </button>
        </div>`;
}

// ─── ROUTING (OSRM) ────────────────────────────────────────────────────────
async function fetchRoute(fromLat, fromLng, toLat, toLng) {
    try {
        const url = `${FLEET_CONFIG.routingApiUrl}${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Route fetch failed');
        const data = await res.json();
        if (data.code !== 'Ok' || !data.routes.length) return null;
        return {
            coordinates: data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]),
            distanceM: data.routes[0].distance,
            durationS: data.routes[0].duration
        };
    } catch (err) {
        console.warn('[FleetTracking] Route fetch error:', err);
        return null;
    }
}

async function drawRoute(vehicleId, fromLat, fromLng, toLat, toLng) {
    // Remove old route layer for this vehicle
    if (FleetState.routeLayers[vehicleId]) {
        FleetState.map.removeLayer(FleetState.routeLayers[vehicleId]);
        delete FleetState.routeLayers[vehicleId];
    }

    const route = await fetchRoute(fromLat, fromLng, toLat, toLng);
    let latlngs;

    if (route && route.coordinates.length) {
        latlngs = route.coordinates;
        const distKm = route.distanceM / 1000;
        const eta = formatEta(distKm, 50);
        updateInfoPanel(vehicleId, distKm, eta, route.durationS);
    } else {
        // Fallback: draw straight line
        latlngs = [[fromLat, fromLng], [toLat, toLng]];
        const distKm = haversineKm(fromLat, fromLng, toLat, toLng);
        updateInfoPanel(vehicleId, distKm, formatEta(distKm), null);
    }

    const color = getStatusColor(
        FleetState.vehicles.find(v => v.id === vehicleId)?.status || ''
    );

    // Animated dashed route line
    const polyline = L.polyline(latlngs, {
        color: color,
        weight: 4,
        opacity: 0.85,
        dashArray: '10, 8',
        lineJoin: 'round',
        className: 'route-animate'
    }).addTo(FleetState.map);

    FleetState.routeLayers[vehicleId] = polyline;
    return polyline;
}

// ─── SMOOTH MARKER ANIMATION ───────────────────────────────────────────────
function animateMarker(vehicleId, fromLat, fromLng, toLat, toLng, durationMs) {
    // Cancel any running animation for this vehicle
    if (FleetState.animationFrames[vehicleId]) {
        cancelAnimationFrame(FleetState.animationFrames[vehicleId]);
    }

    const marker = FleetState.markers[vehicleId];
    if (!marker) return;

    const startTime = performance.now();

    function step(now) {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / durationMs, 1);
        // Ease in-out cubic
        const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        const lat = fromLat + (toLat - fromLat) * ease;
        const lng = fromLng + (toLng - fromLng) * ease;

        marker.setLatLng([lat, lng]);

        if (t < 1) {
            FleetState.animationFrames[vehicleId] = requestAnimationFrame(step);
        } else {
            delete FleetState.animationFrames[vehicleId];
            // Update vehicle state after animation
            const v = FleetState.vehicles.find(v => v.id === vehicleId);
            if (v) { v.lat = toLat; v.lng = toLng; }
        }
    }

    FleetState.animationFrames[vehicleId] = requestAnimationFrame(step);
}

// ─── INFO PANEL ────────────────────────────────────────────────────────────
function updateInfoPanel(vehicleId, distKm, eta, durationS) {
    const panel = document.getElementById('trackingInfoPanel');
    if (!panel) return;

    const vehicle = FleetState.vehicles.find(v => v.id === vehicleId);
    if (!vehicle) return;

    const color = getStatusColor(vehicle.status);

    panel.innerHTML = `
        <div class="info-panel-header" style="border-left: 4px solid ${color};">
            <div class="info-panel-title">
                <i class="fas fa-broadcast-tower blink-dot" style="color:${color}"></i>
                <strong>Live: ${vehicleId}</strong>
            </div>
            <button class="info-panel-close" onclick="FleetTracking.stopLiveTracking()">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="info-panel-body">
            <div class="info-stat">
                <div class="info-stat-icon" style="background:rgba(115,103,240,0.12);color:#7367f0;">
                    <i class="fas fa-route"></i>
                </div>
                <div>
                    <div class="info-stat-value">${distKm.toFixed(1)} km</div>
                    <div class="info-stat-label">Khoảng Cách Còn Lại</div>
                </div>
            </div>
            <div class="info-stat">
                <div class="info-stat-icon" style="background:rgba(40,199,111,0.12);color:#28c76f;">
                    <i class="fas fa-clock"></i>
                </div>
                <div>
                    <div class="info-stat-value">${eta}</div>
                    <div class="info-stat-label">Thời Gian Dự Kiến (ETA)</div>
                </div>
            </div>
            <div class="info-stat">
                <div class="info-stat-icon" style="background:rgba(255,159,67,0.12);color:#ff9f43;">
                    <i class="fas fa-tachometer-alt"></i>
                </div>
                <div>
                    <div class="info-stat-value">~50 km/h</div>
                    <div class="info-stat-label">Tốc Độ Trung Bình</div>
                </div>
            </div>
            <div class="info-stat">
                <div class="info-stat-icon" style="background:rgba(0,207,232,0.12);color:#00cfe8;">
                    <i class="fas fa-map-marker-alt"></i>
                </div>
                <div>
                    <div class="info-stat-value">${vehicle.location}</div>
                    <div class="info-stat-label">Vị Trí Hiện Tại</div>
                </div>
            </div>
        </div>
        <div class="info-panel-footer">
            <div class="live-badge">
                <span class="live-dot"></span> LIVE
            </div>
            <small>Cập nhật mỗi ${FLEET_CONFIG.pollingIntervalMs / 1000}s</small>
        </div>`;

    panel.classList.add('visible');
}

// ─── POLLING / REALTIME SIMULATION ─────────────────────────────────────────
/**
 * [PRODUCTION] Thay thế fetchVehiclePosition bằng:
 * 1. WebSocket:  const ws = new WebSocket('wss://yourdomain.com/ws/tracking');
 *    ws.onmessage = (e) => handlePositionUpdate(JSON.parse(e.data));
 * 2. API Polling: fetch('/api/tracking/vehicles/{id}/position')
 */
async function fetchVehiclePosition(vehicleId) {
    try {
        // [DEMO] Gọi API ASP.NET giả lập
        const res = await fetch(`${FLEET_CONFIG.trackingApiUrl}/${encodeURIComponent(vehicleId)}/position`);
        if (!res.ok) throw new Error('API error');
        return await res.json(); // { lat, lng, speed, status }
    } catch {
        // [DEMO FALLBACK] Simulation nếu API không có
        return simulatePosition(vehicleId);
    }
}

// Simulation: di chuyển xe theo hướng đến điểm đích
function simulatePosition(vehicleId) {
    const vehicle = FleetState.vehicles.find(v => v.id === vehicleId);
    if (!vehicle || vehicle.status !== 'Đang vận chuyển') return null;

    // Move ~0.5-1.5km per poll (random direction toward destination)
    const destLat = vehicle.destLat || vehicle.lat + 0.08;
    const destLng = vehicle.destLng || vehicle.lng + 0.06;

    const deltaLat = (destLat - vehicle.lat) * (0.05 + Math.random() * 0.03);
    const deltaLng = (destLng - vehicle.lng) * (0.05 + Math.random() * 0.03);

    return {
        lat:    vehicle.lat + deltaLat + (Math.random() - 0.5) * 0.002,
        lng:    vehicle.lng + deltaLng + (Math.random() - 0.5) * 0.002,
        speed:  45 + Math.random() * 20,
        status: vehicle.status
    };
}

// ─── LIVE TRACKING SESSION ─────────────────────────────────────────────────
async function startLiveTrackingSession(vehicleId) {
    const vehicle = FleetState.vehicles.find(v => v.id === vehicleId);
    if (!vehicle) return;

    FleetState.activeVehicleId = vehicleId;

    // Highlight marker as active
    const color = getStatusColor(vehicle.status);
    FleetState.markers[vehicleId]?.setIcon(createTruckIcon(color, true));

    // Draw initial route
    if (vehicle.destLat && vehicle.destLng) {
        await drawRoute(vehicleId, vehicle.lat, vehicle.lng, vehicle.destLat, vehicle.destLng);
    }

    // Draw destination marker
    if (FleetState.storeMarker) FleetState.map.removeLayer(FleetState.storeMarker);
    if (vehicle.destLat) {
        FleetState.storeMarker = L.marker([vehicle.destLat, vehicle.destLng], {
            icon: createDestinationIcon()
        }).addTo(FleetState.map)
          .bindPopup(`<b>Điểm Đến:</b> ${vehicle.destLocation || 'Kho hàng'}`);
    }

    // Fit map bounds to show shipper + destination
    const bounds = [];
    bounds.push([vehicle.lat, vehicle.lng]);
    if (vehicle.destLat) bounds.push([vehicle.destLat, vehicle.destLng]);
    if (bounds.length > 1) {
        FleetState.map.fitBounds(bounds, { padding: [60, 60], duration: 1 });
    }

    // ─── START POLLING ──────────────────────────────────────────────
    stopPolling(); // clear any existing timer
    FleetState.pollingTimer = setInterval(async () => {
        if (FleetState.activeVehicleId !== vehicleId) {
            stopPolling();
            return;
        }

        const position = await fetchVehiclePosition(vehicleId);
        if (!position) return;

        const fromLat = vehicle.lat;
        const fromLng = vehicle.lng;

        // Smooth animation to new position
        animateMarker(vehicleId, fromLat, fromLng, position.lat, position.lng,
                      FLEET_CONFIG.animationDurationMs);

        // Redraw route from new position
        if (vehicle.destLat && vehicle.destLng) {
            await drawRoute(vehicleId, position.lat, position.lng,
                            vehicle.destLat, vehicle.destLng);
        }

        // Update vehicle state
        vehicle.lat = position.lat;
        vehicle.lng = position.lng;

        // Update popup content
        const dist = haversineKm(position.lat, position.lng,
                                  vehicle.destLat || position.lat,
                                  vehicle.destLng || position.lng);
        FleetState.markers[vehicleId]?.setPopupContent(buildPopupHtml(vehicle, dist));

    }, FLEET_CONFIG.pollingIntervalMs);
}

function stopPolling() {
    if (FleetState.pollingTimer) {
        clearInterval(FleetState.pollingTimer);
        FleetState.pollingTimer = null;
    }
}

// ─── PUBLIC API ────────────────────────────────────────────────────────────
window.FleetTracking = {

    /**
     * Initialize the map and all vehicle markers
     * @param {string} mapElementId  - DOM id of the map container
     * @param {Array}  vehicles      - array of vehicle data objects
     */
    init(mapElementId, vehicles) {
        FleetState.vehicles = vehicles.map(v => ({
            ...v,
            // Assign destination coordinates based on route end
            destLat: v.destLat || (v.lat + 0.08 + Math.random() * 0.05),
            destLng: v.destLng || (v.lng + 0.06 + Math.random() * 0.04)
        }));

        // Create map
        FleetState.map = L.map(mapElementId, {
            center: FLEET_CONFIG.defaultCenter,
            zoom: FLEET_CONFIG.defaultZoom,
            zoomControl: true
        });

        // Expose map ref for external access
        this._mapRef = FleetState.map;

        // Tile layer nền (Esri - trung lập, không có yêu sách TQ)
        L.tileLayer(FLEET_CONFIG.mapTileUrl, {
            attribution: FLEET_CONFIG.mapAttribution,
            maxZoom: 19
        }).addTo(FleetState.map);

        // Thêm marker chủ quyền biển đảo Việt Nam
        _addVietnamSovereigntyMarkers(FleetState.map);

        // Add scale control
        L.control.scale({ imperial: false }).addTo(FleetState.map);

        // Add cluster-like layer group
        const markerGroup = L.layerGroup().addTo(FleetState.map);

        // Add markers
        FleetState.vehicles.forEach(vehicle => {
            const color = getStatusColor(vehicle.status);
            const icon = createTruckIcon(color, false);
            const dist = haversineKm(vehicle.lat, vehicle.lng,
                                     vehicle.destLat, vehicle.destLng);

            const marker = L.marker([vehicle.lat, vehicle.lng], { icon })
                .addTo(markerGroup)
                .bindPopup(buildPopupHtml(vehicle, dist), {
                    maxWidth: 280,
                    className: 'fleet-leaflet-popup'
                });

            // Click: start live tracking from main table button
            marker.on('click', () => {
                this.focusVehicle(vehicle.id);
            });

            FleetState.markers[vehicle.id] = marker;
        });

        // Add store/warehouse marker at center
        L.marker(FLEET_CONFIG.defaultCenter, { icon: createStoreIcon() })
            .addTo(FleetState.map)
            .bindPopup('<b>🏪 Trung Tâm Kho Hàng</b><br>Hà Nội, Việt Nam');

        // Background position simulation for ALL vehicles (not in live mode)
        this._startBackgroundSimulation();
    },

    /**
     * Focus map on a vehicle and open its popup
     */
    focusVehicle(vehicleId) {
        const vehicle = FleetState.vehicles.find(v => v.id === vehicleId);
        if (!vehicle) return;

        FleetState.map.flyTo([vehicle.lat, vehicle.lng], 13, {
            duration: 1.2, easeLinearity: 0.4
        });

        setTimeout(() => {
            FleetState.markers[vehicleId]?.openPopup();
        }, 1300);

        // Highlight table row
        document.querySelectorAll('.fleet-table tbody tr').forEach(r =>
            r.classList.remove('selected')
        );
        const row = [...document.querySelectorAll('.fleet-table tbody tr')]
            .find(r => r.querySelector('.vehicle-details h6')?.textContent === vehicleId);
        if (row) {
            row.classList.add('selected');
            row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    },

    /**
     * Start live tracking for a specific vehicle
     */
    async startLiveTracking(vehicleId) {
        // Stop previous session
        if (FleetState.activeVehicleId && FleetState.activeVehicleId !== vehicleId) {
            this.stopLiveTracking(false);
        }
        await startLiveTrackingSession(vehicleId);
        this.focusVehicle(vehicleId);
    },

    /**
     * Stop live tracking session
     */
    stopLiveTracking(resetMarker = true) {
        stopPolling();

        if (resetMarker && FleetState.activeVehicleId) {
            const v = FleetState.vehicles.find(v => v.id === FleetState.activeVehicleId);
            if (v) {
                const color = getStatusColor(v.status);
                FleetState.markers[FleetState.activeVehicleId]?.setIcon(createTruckIcon(color, false));
            }
            // Remove route layer
            const layer = FleetState.routeLayers[FleetState.activeVehicleId];
            if (layer) {
                FleetState.map.removeLayer(layer);
                delete FleetState.routeLayers[FleetState.activeVehicleId];
            }
        }

        // Remove destination marker
        if (FleetState.storeMarker) {
            FleetState.map.removeLayer(FleetState.storeMarker);
            FleetState.storeMarker = null;
        }

        // Hide info panel
        const panel = document.getElementById('trackingInfoPanel');
        if (panel) panel.classList.remove('visible');

        FleetState.activeVehicleId = null;
    },

    /**
     * Background simulation: move all "on-route" trucks subtly
     */
    _startBackgroundSimulation() {
        setInterval(() => {
            FleetState.vehicles.forEach(vehicle => {
                if (vehicle.status !== 'Đang vận chuyển') return;
                if (vehicle.id === FleetState.activeVehicleId) return; // skip active

                const pos = simulatePosition(vehicle.id);
                if (!pos) return;

                animateMarker(vehicle.id, vehicle.lat, vehicle.lng,
                              pos.lat, pos.lng, 3000);
                vehicle.lat = pos.lat;
                vehicle.lng = pos.lng;
            });
        }, 6000);
    }
};


// ─── CHỦ QUYỀN BIỂN ĐẢO VIỆT NAM ─────────────────────────────────────────
/**
 * Thêm marker khẳng định chủ quyền Hoàng Sa & Trường Sa của Việt Nam
 * Tọa độ trung tâm:
 *  - Hoàng Sa (Paracel Islands): ~16.5°N, 112.0°E
 *  - Trường Sa (Spratly Islands): ~10.0°N, 114.2°E
 */
function _addVietnamSovereigntyMarkers(map) {
    const islands = [
        {
            name: 'Quần Đảo Hoàng Sa',
            nameEn: 'Paracel Islands',
            lat: 16.5,
            lng: 112.0,
            note: 'Thuộc chủ quyền Việt Nam'
        },
        {
            name: 'Quần Đảo Trường Sa',
            nameEn: 'Spratly Islands',
            lat: 9.8,
            lng: 114.2,
            note: 'Thuộc chủ quyền Việt Nam'
        }
    ];

    islands.forEach(island => {
        // Icon cờ Việt Nam (màu đỏ + sao vàng)
        const icon = L.divIcon({
            html: `
                <div class="vn-island-marker">
                    <div class="vn-island-flag">🇻🇳</div>
                    <div class="vn-island-name">${island.name}</div>
                </div>`,
            className: 'vn-sovereignty-icon',
            iconSize: [120, 64],
            iconAnchor: [60, 32],
            popupAnchor: [0, -36]
        });

        L.marker([island.lat, island.lng], { icon, zIndexOffset: 1000 })
            .addTo(map)
            .bindPopup(`
                <div class="vn-island-popup">
                    <div class="vn-island-popup-header">
                        <span class="vn-flag-emoji">🇻🇳</span>
                        <strong>${island.name}</strong>
                    </div>
                    <div class="vn-island-popup-sub">${island.nameEn}</div>
                    <hr style="margin:6px 0;border-color:#ffda00;">
                    <div class="vn-island-popup-claim">
                        <i class="fas fa-shield-alt" style="color:#da251d;"></i>
                        <b style="color:#da251d;">${island.note}</b>
                    </div>
                    <div class="vn-island-popup-law" style="margin-top:6px;font-size:11px;color:#666;">
                        Căn cứ Luật Biển Việt Nam 2012<br>
                        &amp; các điều ước quốc tế
                    </div>
                </div>
            `, { maxWidth: 220, className: 'vn-island-leaflet-popup' });
    });
}

// ─── LEGACY COMPAT: showOnMap called from table buttons ───────────────────
window.showOnMap = function(lat, lng, vehicleId) {
    FleetTracking.focusVehicle(vehicleId);
};
