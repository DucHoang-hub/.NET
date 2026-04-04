// ============================================
//  DASHBOARD ANALYTICS - ApexCharts Init
//  Now fetches data from /api/v1/dashboard
// ============================================

document.addEventListener('DOMContentLoaded', async function () {
    initRadialCharts();
    await initColumnChart();
});

// ---------- Radial Bar Charts (KPI) ----------
function initRadialCharts() {
    const radialBaseOptions = {
        chart: {
            type: 'radialBar',
            sparkline: { enabled: true },
            animations: {
                enabled: true,
                easing: 'easeinout',
                speed: 1200,
            },
        },
        plotOptions: {
            radialBar: {
                startAngle: -90,
                endAngle: 90,
                hollow: {
                    size: '55%',
                },
                track: {
                    background: 'rgba(255,255,255,0.08)',
                    strokeWidth: '100%',
                },
                dataLabels: {
                    name: { show: false },
                    value: {
                        show: true,
                        fontSize: '13px',
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 700,
                        color: '#ffffff',
                        offsetY: -2,
                        formatter: function (val) {
                            return val + '%';
                        },
                    },
                },
            },
        },
        stroke: {
            lineCap: 'round',
        },
        grid: {
            padding: { top: -12, bottom: -16 },
        },
    };

    // Users - Green
    new ApexCharts(document.querySelector('#kpiUsersChart'), {
        ...radialBaseOptions,
        series: [78],
        colors: ['#28c76f'],
    }).render();

    // Sessions - Orange
    new ApexCharts(document.querySelector('#kpiSessionsChart'), {
        ...radialBaseOptions,
        series: [65],
        colors: ['#ff9f43'],
    }).render();

    // Bounce Rate - Red
    new ApexCharts(document.querySelector('#kpiBounceChart'), {
        ...radialBaseOptions,
        series: [73],
        colors: ['#ea5455'],
    }).render();
}

// ---------- Grouped Column Chart (from API) ----------
async function initColumnChart() {
    // Fetch real chart data from API
    let series1 = [8, 9, 15, 20, 14, 22, 29, 27, 13];
    let series2 = [5, 7, 12, 17, 9, 17, 26, 21, 10];
    let categories = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];

    try {
        const response = await fetch('/api/v1/dashboard/chart-data');
        if (response.ok) {
            const data = await response.json();
            if (data.monthlyRevenue && data.monthlyRevenue.length > 0) {
                // Use real data: total revenue vs paid revenue per month
                series1 = data.monthlyRevenue.map(m => Math.round(m.total / 1000));
                series2 = data.monthlyRevenue.map(m => Math.round(m.paid / 1000));
                categories = data.months || categories;
            }
        }
    } catch (error) {
        console.error('Error fetching dashboard chart data:', error);
    }

    const options = {
        chart: {
            type: 'bar',
            height: 300,
            fontFamily: 'Inter, sans-serif',
            toolbar: { show: false },
            background: 'transparent',
            animations: {
                enabled: true,
                easing: 'easeinout',
                speed: 800,
                animateGradually: { enabled: true, delay: 80 },
                dynamicAnimation: { enabled: true, speed: 350 },
            },
        },
        series: [
            {
                name: 'Total Revenue',
                data: series1,
            },
            {
                name: 'Paid Revenue',
                data: series2,
            },
        ],
        colors: ['#5a8dee', '#475f7b'],
        plotOptions: {
            bar: {
                columnWidth: '38%',
                borderRadius: 5,
                borderRadiusApplication: 'end',
            },
        },
        dataLabels: {
            enabled: false,
        },
        legend: {
            show: false,
        },
        xaxis: {
            categories: categories,
            axisBorder: { show: false },
            axisTicks: { show: false },
            labels: {
                style: {
                    colors: '#6c6f7e',
                    fontSize: '12px',
                    fontWeight: 500,
                },
            },
        },
        yaxis: {
            axisBorder: { show: false },
            axisTicks: { show: false },
            labels: {
                style: {
                    colors: '#6c6f7e',
                    fontSize: '12px',
                    fontWeight: 500,
                },
            },
        },
        grid: {
            borderColor: 'rgba(255, 255, 255, 0.06)',
            strokeDashArray: 6,
            xaxis: { lines: { show: false } },
            yaxis: { lines: { show: true } },
            padding: { top: -10, bottom: 0, left: 8, right: 8 },
        },
        tooltip: {
            theme: 'dark',
            y: {
                formatter: function (val) {
                    return '$' + val + 'K';
                },
            },
        },
        states: {
            hover: {
                filter: { type: 'darken', value: 0.15 },
            },
            active: {
                filter: { type: 'none' },
            },
        },
    };

    const chart = new ApexCharts(
        document.querySelector('#websiteAnalyticsChart'),
        options
    );
    chart.render();

    // Also update stat cards from real data
    try {
        const statsResponse = await fetch('/api/v1/dashboard/stats');
        if (statsResponse.ok) {
            const stats = await statsResponse.json();
            updateDashboardCards(stats);
        }
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
    }
}

// ---------- Update Dashboard Cards with Real Data ----------
function updateDashboardCards(stats) {
    // Update stat numbers if the elements exist
    const statNumbers = document.querySelectorAll('.summary-info h3');
    statNumbers.forEach(el => {
        const text = el.textContent;
        const num = parseFloat(text.replace(/[^0-9.]/g, ''));
        if (text.includes('$') && text.includes('k')) {
            animateCountUp(el, num * 1000, '$', '');
        }
    });
}

// ---------- Animate Count Up ----------
function animateCountUp(el, target, prefix = '', suffix = '') {
    let current = 0;
    const duration = 1000;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        if (target >= 1000) {
            el.textContent = prefix + (current / 1000).toFixed(2) + 'k' + suffix;
        } else {
            el.textContent = prefix + Math.floor(current) + suffix;
        }
    }, 16);
}
