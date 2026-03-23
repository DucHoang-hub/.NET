// ============================================
//  DASHBOARD ANALYTICS - ApexCharts Init
// ============================================

document.addEventListener('DOMContentLoaded', function () {
    initRadialCharts();
    initColumnChart();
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

// ---------- Grouped Column Chart ----------
function initColumnChart() {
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
                name: 'Series 1',
                data: [8, 9, 15, 20, 14, 22, 29, 27, 13],
            },
            {
                name: 'Series 2',
                data: [5, 7, 12, 17, 9, 17, 26, 21, 10],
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
            categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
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
            min: 0,
            max: 30,
            tickAmount: 3,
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
                    return val + 'K';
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
}
