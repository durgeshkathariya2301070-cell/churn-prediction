/* ══════════════════════════════════════════════
   ChurnGuard AI — Dashboard Module
   Chart.js pie, bar, doughnut charts
   ══════════════════════════════════════════════ */

let pieChart = null;
let barChart = null;
let contractChart = null;
let internetChart = null;

const chartColors = {
    primary: '#6c5ce7',
    secondary: '#a29bfe',
    danger: '#ff6b6b',
    success: '#51cf66',
    warning: '#fcc419',
    info: '#339af0',
    teal: '#20c997',
    pink: '#f06595',
};

const chartDefaults = {
    color: '#8b8ba3',
    borderColor: 'rgba(255,255,255,0.06)',
};

async function loadDashboard() {
    try {
        const stats = await apiCall('/api/stats');

        // Update stat cards with animation
        animateNumber('stat-total', stats.total_customers);
        animateNumber('stat-churn', stats.churn_count);
        animateNumber('stat-active', stats.active_count);
        document.getElementById('stat-retention').textContent = `${stats.retention_rate}%`;

        // Render charts
        renderPieChart(stats);
        renderBarChart(stats);
        renderContractChart(stats);
        renderInternetChart(stats);

    } catch (err) {
        showToast('Failed to load dashboard data', 'error');
        console.error(err);
    }
}

function animateNumber(id, target) {
    const el = document.getElementById(id);
    const start = 0;
    const duration = 800;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.round(start + (target - start) * eased);
        if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

function renderPieChart(stats) {
    const ctx = document.getElementById('churnPieChart')?.getContext('2d');
    if (!ctx) return;

    if (pieChart) pieChart.destroy();

    pieChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Active', 'Churned'],
            datasets: [{
                data: [stats.active_count, stats.churn_count],
                backgroundColor: [chartColors.success, chartColors.danger],
                borderWidth: 0,
                hoverOffset: 8,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: chartDefaults.color,
                        padding: 16,
                        usePointStyle: true,
                        pointStyleWidth: 10,
                        font: { size: 13, family: 'Inter' }
                    }
                },
                tooltip: {
                    backgroundColor: '#1a1a3e',
                    titleColor: '#e8e8f0',
                    bodyColor: '#e8e8f0',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    cornerRadius: 8,
                    padding: 12,
                }
            },
            animation: {
                animateRotate: true,
                duration: 1000,
            }
        }
    });
}

function renderBarChart(stats) {
    const ctx = document.getElementById('monthlyBarChart')?.getContext('2d');
    if (!ctx) return;

    if (barChart) barChart.destroy();

    const trends = stats.monthly_trends || [];
    const labels = trends.map(t => {
        const [y, m] = (t.month || '').split('-');
        const months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return months[parseInt(m)] || t.month;
    });

    barChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels.length > 0 ? labels : ['No Data'],
            datasets: [
                {
                    label: 'Total Customers',
                    data: trends.map(t => t.total),
                    backgroundColor: chartColors.primary,
                    borderRadius: 6,
                    barPercentage: 0.6,
                },
                {
                    label: 'Churned',
                    data: trends.map(t => t.churned),
                    backgroundColor: chartColors.danger,
                    borderRadius: 6,
                    barPercentage: 0.6,
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    align: 'end',
                    labels: {
                        color: chartDefaults.color,
                        usePointStyle: true,
                        pointStyleWidth: 10,
                        padding: 16,
                        font: { size: 12, family: 'Inter' }
                    }
                },
                tooltip: {
                    backgroundColor: '#1a1a3e',
                    titleColor: '#e8e8f0',
                    bodyColor: '#e8e8f0',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    cornerRadius: 8,
                    padding: 12,
                }
            },
            scales: {
                x: {
                    grid: { color: chartDefaults.borderColor },
                    ticks: { color: chartDefaults.color, font: { size: 12 } }
                },
                y: {
                    grid: { color: chartDefaults.borderColor },
                    ticks: { color: chartDefaults.color, font: { size: 12 } },
                    beginAtZero: true,
                }
            },
            animation: { duration: 1000 }
        }
    });
}

function renderContractChart(stats) {
    const ctx = document.getElementById('contractChart')?.getContext('2d');
    if (!ctx) return;

    if (contractChart) contractChart.destroy();

    const dist = stats.contract_distribution || {};
    const labels = Object.keys(dist);
    const data = Object.values(dist);

    contractChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{
                data,
                backgroundColor: [chartColors.warning, chartColors.info, chartColors.teal],
                borderWidth: 0,
                hoverOffset: 8,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '60%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: chartDefaults.color,
                        padding: 16,
                        usePointStyle: true,
                        pointStyleWidth: 10,
                        font: { size: 13, family: 'Inter' }
                    }
                },
                tooltip: {
                    backgroundColor: '#1a1a3e',
                    titleColor: '#e8e8f0',
                    bodyColor: '#e8e8f0',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    cornerRadius: 8,
                    padding: 12,
                }
            },
            animation: { duration: 1000 }
        }
    });
}

function renderInternetChart(stats) {
    const ctx = document.getElementById('internetChart')?.getContext('2d');
    if (!ctx) return;

    if (internetChart) internetChart.destroy();

    const dist = stats.internet_distribution || {};
    const labels = Object.keys(dist);
    const data = Object.values(dist);

    internetChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Customers',
                data,
                backgroundColor: [chartColors.secondary, chartColors.pink, chartColors.teal],
                borderRadius: 8,
                barPercentage: 0.5,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#1a1a3e',
                    titleColor: '#e8e8f0',
                    bodyColor: '#e8e8f0',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    cornerRadius: 8,
                    padding: 12,
                }
            },
            scales: {
                x: {
                    grid: { color: chartDefaults.borderColor },
                    ticks: { color: chartDefaults.color },
                    beginAtZero: true,
                },
                y: {
                    grid: { display: false },
                    ticks: { color: chartDefaults.color, font: { size: 13 } },
                }
            },
            animation: { duration: 1000 }
        }
    });
}
