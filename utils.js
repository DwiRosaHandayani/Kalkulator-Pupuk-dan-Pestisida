// Progress tracking functions
function setupProgressTracking() {
    const progressBar = document.createElement('div');
    progressBar.id = 'progressBar';
    progressBar.innerHTML = '<div id="progressFill"></div>';
    
    const sidebar = document.querySelector('.sidebar');
    const h2 = sidebar.querySelector('h2');
    h2.insertAdjacentElement('afterend', progressBar);
}

function updateProgress() {
    const requiredFields = [
        'luasLahan', 'jenisTanaman', 'faseTanaman', 'namaPetani'
    ];
    
    let filledFields = 0;
    let totalFields = requiredFields.length;
    
    // Check text/select inputs
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field && field.value.trim()) {
            filledFields++;
        }
    });
    
    // Check if any checkboxes are selected
    const checkboxes = document.querySelectorAll(`input[name="${activeTab}"]:checked`);
    if (checkboxes.length > 0) {
        filledFields++;
    }
    totalFields++;
    
    const progress = (filledFields / totalFields) * 100;
    const progressFill = document.getElementById('progressFill');
    
    if (progressFill) {
        progressFill.style.width = progress + '%';
    }
}

// Auto-save functionality
function setupAutoSave() {
    setInterval(saveDraftData, 10000); // Save every 10 seconds
}

function saveDraftData() {
    try {
        const draft = {
            luasLahan: document.getElementById('luasLahan').value,
            satuanLahan: document.getElementById('satuanLahan').value,
            jenisTanaman: document.getElementById('jenisTanaman').value,
            faseTanaman: document.getElementById('faseTanaman').value,
            namaPetani: document.getElementById('namaPetani').value,
            activeTab: activeTab,
            timestamp: new Date().toISOString()
        };
        
        localStorage.setItem('calculatorDraft', JSON.stringify(draft));
    } catch (error) {
        console.error('Failed to save draft:', error);
    }
}

function loadDraftData() {
    try {
        const draft = JSON.parse(localStorage.getItem('calculatorDraft') || '{}');
        
        // Only load if draft is less than 24 hours old
        if (draft.timestamp) {
            const draftTime = new Date(draft.timestamp);
            const now = new Date();
            const hoursDiff = (now - draftTime) / (1000 * 60 * 60);
            
            if (hoursDiff > 24) {
                localStorage.removeItem('calculatorDraft');
                return;
            }
        }
        
        // Load draft data
        if (draft.luasLahan) {
            document.getElementById('luasLahan').value = draft.luasLahan;
        }
        if (draft.satuanLahan) {
            document.getElementById('satuanLahan').value = draft.satuanLahan;
        }
        if (draft.jenisTanaman) {
            document.getElementById('jenisTanaman').value = draft.jenisTanaman;
        }
        if (draft.faseTanaman) {
            document.getElementById('faseTanaman').value = draft.faseTanaman;
        }
        if (draft.namaPetani) {
            document.getElementById('namaPetani').value = draft.namaPetani;
        }
        
        if (draft.activeTab && draft.activeTab !== activeTab) {
            // Switch to saved tab after DOM is ready
            setTimeout(() => {
                const tabButton = document.querySelector(`[onclick="switchTab('${draft.activeTab}')"]`);
                if (tabButton) {
                    tabButton.click();
                }
            }, 100);
        }
        
    } catch (error) {
        console.error('Failed to load draft:', error);
    }
}

// Keyboard shortcuts
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ctrl + Enter to calculate
        if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            hitungKebutuhan();
        }
        
        // Ctrl + R to reset (prevent browser refresh)
        if (e.ctrlKey && e.key === 'r') {
            e.preventDefault();
            resetForm();
        }
        
        // Ctrl + P to print
        if (e.ctrlKey && e.key === 'p') {
            e.preventDefault();
            printResults();
        }
        
        // Escape to close notifications
        if (e.key === 'Escape') {
            const notification = document.getElementById('notification');
            if (notification.classList.contains('show')) {
                notification.classList.remove('show');
            }
        }
        
        // Tab switching with Alt + number
        if (e.altKey && e.key >= '1' && e.key <= '4') {
            e.preventDefault();
            const tabMap = {
                '1': 'calculator',
                '2': 'dashboard', 
                '3': 'history',
                '4': 'analytics'
            };
            const targetTab = tabMap[e.key];
            if (targetTab) {
                document.querySelector(`[onclick="showTab('${targetTab}')"]`).click();
            }
        }
    });
}

// Tooltip functionality
function addTooltips() {
    const tooltipData = {
        'luasLahan': 'Masukkan luas lahan yang akan ditanami',
        'jenisTanaman': 'Pilih jenis tanaman yang akan dibudidayakan',
        'faseTanaman': 'Pilih fase pertumbuhan sesuai umur tanaman',
        'namaPetani': 'Nama petani atau petugas yang bertanggung jawab'
    };
    
    Object.keys(tooltipData).forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.setAttribute('title', tooltipData[fieldId]);
            field.classList.add('tooltip');
        }
    });
}

// Header stats update
function updateHeaderStats() {
    const totalCalc = calculationHistory.length;
    const totalCost = calculationHistory.reduce((sum, calc) => sum + calc.totalCost, 0);
    
    const totalCalcElement = document.getElementById('totalCalculations');
    const totalSavingsElement = document.getElementById('totalSavings');
    
    if (totalCalcElement) {
        animateNumber(totalCalcElement, totalCalc);
    }
    
    if (totalSavingsElement) {
        totalSavingsElement.textContent = 'Rp ' + totalCost.toLocaleString('id-ID');
    }
}

function animateNumber(element, targetValue) {
    const startValue = parseInt(element.textContent) || 0;
    const duration = 1000; // 1 second
    const startTime = Date.now();
    
    function updateNumber() {
        const now = Date.now();
        const progress = Math.min((now - startTime) / duration, 1);
        const currentValue = Math.floor(startValue + (targetValue - startValue) * progress);
        
        element.textContent = currentValue;
        
        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }
    
    updateNumber();
}

// Dashboard functions
function updateDashboard() {
    if (calculationHistory.length === 0) {
        showEmptyDashboard();
        return;
    }
    
    updateDashboardStats();
    setTimeout(() => {
        createPlantChart();
        createCostChart();
        createTrendChart();
    }, 300);
}

function showEmptyDashboard() {
    const dashboardElements = ['dashTotalCalc', 'dashTotalCost', 'dashPopularPlant', 'dashAvgLahan'];
    
    dashboardElements.forEach(elementId => {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = elementId === 'dashPopularPlant' ? '-' : '0';
        }
    });
}

function updateDashboardStats() {
    const totalCalc = calculationHistory.length;
    const totalCost = calculationHistory.reduce((sum, calc) => sum + calc.totalCost, 0);
    
    // Popular plant calculation
    const plantCount = {};
    calculationHistory.forEach(calc => {
        plantCount[calc.tanaman] = (plantCount[calc.tanaman] || 0) + 1;
    });
    
    const popularPlant = Object.keys(plantCount).reduce((a, b) => 
        plantCount[a] > plantCount[b] ? a : b, '-'
    );
    
    // Average land area
    const totalLand = calculationHistory.reduce((sum, calc) => sum + calc.luasHa, 0);
    const avgLahan = totalCalc > 0 ? (totalLand / totalCalc).toFixed(2) : 0;
    
    // Update dashboard elements with animation
    animateNumber(document.getElementById('dashTotalCalc'), totalCalc);
    document.getElementById('dashTotalCost').textContent = 'Rp ' + totalCost.toLocaleString('id-ID');
    document.getElementById('dashPopularPlant').textContent = capitalizeFirst(popularPlant);
    document.getElementById('dashAvgLahan').textContent = avgLahan + ' Ha';
}

function createPlantChart() {
    const ctx = document.getElementById('plantChart');
    if (!ctx) return;
    
    const plantCount = {};
    calculationHistory.forEach(calc => {
        const plantName = capitalizeFirst(calc.tanaman);
        plantCount[plantName] = (plantCount[plantName] || 0) + 1;
    });
    
    if (charts.plantChart) {
        charts.plantChart.destroy();
    }
    
    charts.plantChart = new Chart(ctx.getContext('2d'), {
        type: 'bar',
        data: {
            labels: Object.keys(plantCount),
            datasets: [{
                label: 'Jumlah Perhitungan',
                data: Object.values(plantCount),
                backgroundColor: Object.keys(plantCount).map((_, i) => 
                    `rgba(74, 124, 89, ${0.8 - (i * 0.1)})`
                ),
                borderColor: '#2c5530',
                borderWidth: 2,
                borderRadius: 8,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: '#4a7c59',
                    borderWidth: 2,
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 },
                    grid: { color: 'rgba(0,0,0,0.1)' }
                },
                x: {
                    grid: { display: false }
                }
            },
            animation: {
                delay: (context) => context.dataIndex * 100,
                duration: 1000,
                easing: 'easeOutQuart'
            }
        }
    });
}

function createCostChart() {
    const ctx = document.getElementById('costChart');
    if (!ctx) return;
    
    const pupukCost = calculationHistory
        .filter(calc => calc.jenis === 'pupuk')
        .reduce((sum, calc) => sum + calc.totalCost, 0);
    
    const pestisidaCost = calculationHistory
        .filter(calc => calc.jenis === 'pestisida')
        .reduce((sum, calc) => sum + calc.totalCost, 0);
    
    if (charts.costChart) {
        charts.costChart.destroy();
    }
    
    charts.costChart = new Chart(ctx.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: ['Pupuk', 'Pestisida'],
            datasets: [{
                data: [pupukCost, pestisidaCost],
                backgroundColor: ['#4a7c59', '#2c5530'],
                borderWidth: 4,
                borderColor: '#fff',
                hoverBorderWidth: 6,
                hoverBorderColor: '#333'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { padding: 20 }
                },
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed;
                            const total = pupukCost + pestisidaCost;
                            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                            return `${context.label}: Rp ${value.toLocaleString('id-ID')} (${percentage}%)`;
                        }
                    }
                }
            },
            animation: {
                animateRotate: true,
                duration: 1500
            }
        }
    });
}

function createTrendChart() {
    const ctx = document.getElementById('trendChart');
    if (!ctx) return;
    
    // Group by month
    const monthlyData = {};
    calculationHistory.forEach(calc => {
        const date = new Date(calc.timestamp);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const monthLabel = date.toLocaleDateString('id-ID', { year: 'numeric', month: 'short' });
        
        if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = { label: monthLabel, count: 0, cost: 0 };
        }
        
        monthlyData[monthKey].count += 1;
        monthlyData[monthKey].cost += calc.totalCost;
    });
    
    // Sort by month
    const sortedData = Object.values(monthlyData).sort((a, b) => a.label.localeCompare(b.label));
    
    if (charts.trendChart) {
        charts.trendChart.destroy();
    }
    
    charts.trendChart = new Chart(ctx.getContext('2d'), {
        type: 'line',
        data: {
            labels: sortedData.map(d => d.label),
            datasets: [
                {
                    label: 'Jumlah Perhitungan',
                    data: sortedData.map(d => d.count),
                    borderColor: '#4a7c59',
                    backgroundColor: 'rgba(74, 124, 89, 0.1)',
                    tension: 0.4,
                    fill: true,
                    yAxisID: 'y'
                },
                {
                    label: 'Total Biaya (x1000)',
                    data: sortedData.map(d => d.cost / 1000),
                    borderColor: '#2c5530',
                    backgroundColor: 'rgba(44, 85, 48, 0.1)',
                    tension: 0.4,
                    fill: false,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { position: 'top' },
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    callbacks: {
                        label: function(context) {
                            if (context.datasetIndex === 1) {
                                return `Total Biaya: Rp ${(context.parsed.y * 1000).toLocaleString('id-ID')}`;
                            }
                            return `${context.dataset.label}: ${context.parsed.y}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    beginAtZero: true,
                    title: { display: true, text: 'Jumlah Perhitungan' }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    beginAtZero: true,
                    title: { display: true, text: 'Biaya (Ribu Rupiah)' },
                    grid: { drawOnChartArea: false }
                }
            }
        }
    });
}

// History management
function loadHistory() {
    const historyContent = document.getElementById('historyContent');
    
    if (calculationHistory.length === 0) {
        historyContent.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <h3>Belum Ada Riwayat</h3>
                <p>Riwayat perhitungan akan muncul di sini setelah Anda melakukan kalkulasi.</p>
                <button class="btn btn-primary" onclick="showTab('calculator')">
                    Mulai Hitung Sekarang
                </button>
            </div>
        `;
        return;
    }
    
    let html = `
        <div class="history-stats">
            <div class="stat-item">
                <strong>${calculationHistory.length}</strong>
                <span>Total Perhitungan</span>
            </div>
            <div class="stat-item">
                <strong>Rp ${calculationHistory.reduce((sum, calc) => sum + calc.totalCost, 0).toLocaleString('id-ID')}</strong>
                <span>Total Estimasi Biaya</span>
            </div>
        </div>
        
        <table class="history-table">
            <thead>
                <tr>
                    <th>Tanggal</th>
                    <th>Nama</th>
                    <th>Tanaman</th>
                    <th>Fase</th>
                    <th>Luas (Ha)</th>
                    <th>Jenis</th>
                    <th>Total Biaya</th>
                    <th>Status</th>
                    <th>Aksi</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    calculationHistory.forEach((calc, index) => {
        const date = new Date(calc.timestamp).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const statusBadge = calc.hasWarnings ? 
            '<span class="badge badge-warning">Peringatan</span>' : 
            '<span class="badge badge-success">Normal</span>';
        
        html += `
            <tr>
                <td>${date}</td>
                <td>${calc.namaPetani}</td>
                <td>${capitalizeFirst(calc.tanaman)}</td>
                <td>${capitalizeFirst(calc.fase)}</td>
                <td>${calc.luasHa}</td>
                <td>${capitalizeFirst(calc.jenis)}</td>
                <td>Rp ${calc.totalCost.toLocaleString('id-ID')}</td>
                <td>${statusBadge}</td>
                <td>
                    <div class="action-buttons" style="gap: 5px;">
                        <button class="btn btn-info btn-sm" onclick="viewHistoryDetail(${index})" title="Lihat Detail">
                            👁️
                        </button>
                        <button class="btn btn-success btn-sm" onclick="reloadCalculation(${index})" title="Muat Ulang">
                            🔄
                        </button>
                        <button class="delete-btn" onclick="deleteHistory(${calc.id})" title="Hapus">
                            🗑️
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    historyContent.innerHTML = html;
}

function deleteHistory(id) {
    if (!confirm('Yakin ingin menghapus riwayat ini? Tindakan tidak dapat dibatalkan.')) {
        return;
    }
    
    calculationHistory = calculationHistory.filter(calc => calc.id !== id);
    localStorage.setItem('calculationHistory', JSON.stringify(calculationHistory));
    
    loadHistory();
    updateHeaderStats();
    updateDashboard();
    showNotification('Riwayat berhasil dihapus!', 'success');
}

function clearHistory() {
    if (!confirm('Yakin ingin menghapus SEMUA riwayat? Tindakan ini tidak dapat dibatalkan!')) {
        return;
    }
    
    calculationHistory = [];
    localStorage.setItem('calculationHistory', JSON.stringify(calculationHistory));
    
    loadHistory();
    updateHeaderStats();
    updateDashboard();
    showNotification('Semua riwayat berhasil dihapus!', 'success');
}

function viewHistoryDetail(index) {
    const calc = calculationHistory[index];
    if (!calc) return;
    
    // Create modal content
    const modalHTML = `
        <div class="modal-overlay" onclick="closeModal()">
            <div class="modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h2>📋 Detail Perhitungan</h2>
                    <button class="modal-close" onclick="closeModal()">×</button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid">
                        <div class="detail-section">
                            <h3>Informasi Umum</h3>
                            <div class="detail-item">
                                <strong>Nama:</strong> ${calc.namaPetani}
                            </div>
                            <div class="detail-item">
                                <strong>Tanggal:</strong> ${new Date(calc.timestamp).toLocaleString('id-ID')}
                            </div>
                            <div class="detail-item">
                                <strong>Tanaman:</strong> ${capitalizeFirst(calc.tanaman)}
                            </div>
                            <div class="detail-item">
                                <strong>Fase:</strong> ${capitalizeFirst(calc.fase)}
                            </div>
                            <div class="detail-item">
                                <strong>Luas Lahan:</strong> ${calc.luasHa} Ha
                            </div>
                        </div>
                        
                        <div class="detail-section">
                            <h3>Hasil Perhitungan</h3>
                            ${calc.results.map(result => `
                                <div class="result-detail-item">
                                    <div class="result-name">${result.nama}</div>
                                    <div class="result-amount">${result.kebutuhan} ${result.satuan}</div>
                                    <div class="result-cost">Rp ${result.biaya.toLocaleString('id-ID')}</div>
                                </div>
                            `).join('')}
                            <div class="total-cost-detail">
                                <strong>Total: Rp ${calc.totalCost.toLocaleString('id-ID')}</strong>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="exportSingleCalculation(${index})">
                        📄 Export PDF
                    </button>
                    <button class="btn btn-success" onclick="reloadCalculation(${index})">
                        🔄 Muat Ulang
                    </button>
                    <button class="btn btn-secondary" onclick="closeModal()">
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.remove();
    }
}

function reloadCalculation(index) {
    const calc = calculationHistory[index];
    if (!calc) return;
    
    // Switch to calculator tab
    showTab('calculator');
    
    // Fill form with historical data
    setTimeout(() => {
        document.getElementById('luasLahan').value = calc.luasLahan;
        document.getElementById('satuanLahan').value = calc.satuanLahan;
        document.getElementById('jenisTanaman').value = calc.tanaman;
        document.getElementById('faseTanaman').value = calc.fase;
        document.getElementById('namaPetani').value = calc.namaPetani;
        
        // Switch to correct tab (pupuk/pestisida)
        const tabButton = document.querySelector(`[onclick="switchTab('${calc.jenis}')"]`);
        if (tabButton) {
            tabButton.click();
        }
        
        // Check relevant checkboxes
        setTimeout(() => {
            calc.results.forEach(result => {
                const checkbox = document.getElementById(result.nama.toLowerCase());
                if (checkbox) {
                    checkbox.checked = true;
                }
            });
            
            updateProgress();
            showNotification('Data berhasil dimuat ulang!', 'success');
        }, 200);
        
    }, 300);
    
    closeModal();
}

// Analytics functions
function updateAnalytics() {
    if (calculationHistory.length === 0) {
        showEmptyAnalytics();
        return;
    }
    
    updateEfficiencyData();
    updateDetailedStats();
    setTimeout(createComparisonChart, 300);
}

function showEmptyAnalytics() {
    document.getElementById('efficiencyData').innerHTML = 
        '<p class="empty-message">Data akan muncul setelah ada perhitungan</p>';
    document.getElementById('detailedStats').innerHTML = 
        '<p class="empty-message">Data akan muncul setelah ada perhitungan</p>';
}

function updateEfficiencyData() {
    const totalLahan = calculationHistory.reduce((sum, calc) => sum + calc.luasHa, 0);
    const totalCost = calculationHistory.reduce((sum, calc) => sum + calc.totalCost, 0);
    const avgCostPerHa = totalLahan > 0 ? totalCost / totalLahan : 0;
    
    const mostExpensivePlant = getMostExpensivePlant();
    const mostEfficientPlant = getMostEfficientPlant();
    
    const html = `
        <div class="efficiency-metrics">
            <div class="metric-item">
                <span class="metric-value">${totalLahan.toFixed(2)} Ha</span>
                <span class="metric-label">Total Lahan Dianalisis</span>
            </div>
            <div class="metric-item">
                <span class="metric-value">Rp ${avgCostPerHa.toLocaleString('id-ID')}</span>
                <span class="metric-label">Rata-rata Biaya per Ha</span>
            </div>
            <div class="metric-item">
                <span class="metric-value">${mostExpensivePlant}</span>
                <span class="metric-label">Tanaman Termahal</span>
            </div>
            <div class="metric-item">
                <span class="metric-value">${mostEfficientPlant}</span>
                <span class="metric-label">Paling Efisien</span>
            </div>
        </div>
    `;
    
    document.getElementById('efficiencyData').innerHTML = html;
}

function updateDetailedStats() {
    const pupukUsage = getMostUsedItem('pupuk');
    const pestisidaUsage = getMostUsedItem('pestisida');
    const mostActivePhase = getMostUsedPhase();
    const estimatedSavings = calculationHistory.reduce((sum, calc) => sum + calc.totalCost, 0) * 0.15;
    
    const html = `
        <div class="detailed-metrics">
            <div class="metric-item">
                <span class="metric-value">${pupukUsage}</span>
                <span class="metric-label">Pupuk Paling Sering</span>
            </div>
            <div class="metric-item">
                <span class="metric-value">${pestisidaUsage}</span>
                <span class="metric-label">Pestisida Paling Sering</span>
            </div>
            <div class="metric-item">
                <span class="metric-value">${capitalizeFirst(mostActivePhase)}</span>
                <span class="metric-label">Fase Paling Aktif</span>
            </div>
            <div class="metric-item">
                <span class="metric-value">Rp ${estimatedSavings.toLocaleString('id-ID')}</span>
                <span class="metric-label">Estimasi Penghematan</span>
            </div>
        </div>
    `;
    
    document.getElementById('detailedStats').innerHTML = html;
}

function getMostExpensivePlant() {
    const plantCosts = {};
    calculationHistory.forEach(calc => {
        if (!plantCosts[calc.tanaman]) plantCosts[calc.tanaman] = 0;
        plantCosts[calc.tanaman] += calc.totalCost;
    });
    
    return Object.keys(plantCosts).reduce((a, b) => 
        plantCosts[a] > plantCosts[b] ? capitalizeFirst(a) : capitalizeFirst(b), '-'
    );
}

function getMostEfficientPlant() {
    const plantEfficiency = {};
    calculationHistory.forEach(calc => {
        if (!plantEfficiency[calc.tanaman]) {
            plantEfficiency[calc.tanaman] = { totalCost: 0, totalArea: 0 };
        }
        plantEfficiency[calc.tanaman].totalCost += calc.totalCost;
        plantEfficiency[calc.tanaman].totalArea += calc.luasHa;
    });
    
    let mostEfficient = '-';
    let lowestCostPerHa = Infinity;
    
    Object.keys(plantEfficiency).forEach(plant => {
        const data = plantEfficiency[plant];
        const costPerHa = data.totalCost / data.totalArea;
        if (costPerHa < lowestCostPerHa) {
            lowestCostPerHa = costPerHa;
            mostEfficient = capitalizeFirst(plant);
        }
    });
    
    return mostEfficient;
}

function getMostUsedItem(type) {
    const itemCount = {};
    calculationHistory
        .filter(calc => calc.jenis === type)
        .forEach(calc => {
            calc.results.forEach(result => {
                const itemName = result.nama;
                itemCount[itemName] = (itemCount[itemName] || 0) + 1;
            });
        });
    
    return Object.keys(itemCount).reduce((a, b) => 
        itemCount[a] > itemCount[b] ? a : b, '-'
    );
}

function getMostUsedPhase() {
    const phaseCount = {};
    calculationHistory.forEach(calc => {
        phaseCount[calc.fase] = (phaseCount[calc.fase] || 0) + 1;
    });
    
    return Object.keys(phaseCount).reduce((a, b) => 
        phaseCount[a] > phaseCount[b] ? a : b, '-'
    );
}

function createComparisonChart() {
    const ctx = document.getElementById('comparisonChart');
    if (!ctx) return;
    
    const pupukCount = calculationHistory.filter(calc => calc.jenis === 'pupuk').length;
    const pestisidaCount = calculationHistory.filter(calc => calc.jenis === 'pestisida').length;
    
    if (charts.comparisonChart) {
        charts.comparisonChart.destroy();
    }
    
    charts.comparisonChart = new Chart(ctx.getContext('2d'), {
        type: 'bar',
        data: {
            labels: ['Pupuk', 'Pestisida'],
            datasets: [{
                label: 'Jumlah Perhitungan',
                data: [pupukCount, pestisidaCount],
                backgroundColor: ['#4a7c59', '#2c5530'],
                borderColor: ['#2c5530', '#1a3320'],
                borderWidth: 2,
                borderRadius: 10,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    callbacks: {
                        label: function(context) {
                            const total = pupukCount + pestisidaCount;
                            const percentage = total > 0 ? ((context.parsed.y / total) * 100).toFixed(1) : 0;
                            return `${context.label}: ${context.parsed.y} perhitungan (${percentage}%)`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 }
                }
            },
            animation: {
                delay: (context) => context.dataIndex * 200,
                duration: 1000
            }
        }
    });
}

// Function untuk update weather info
function updateWeatherInfo() {
    const weatherWidget = document.getElementById('weatherWidget');
    if (!weatherWidget) return;
    
    const weather = weatherData.current;
    const weatherInfo = document.getElementById('weatherInfo');
    
    // Simulate weather update
    const conditions = ['cerah', 'berawan', 'hujan ringan'];
    const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
    
    weather.condition = randomCondition;
    weather.temperature = 25 + Math.floor(Math.random() * 8);
    weather.humidity = 60 + Math.floor(Math.random() * 30);
    weather.windSpeed = 5 + Math.floor(Math.random() * 20);
    
    let recommendation = '';
    let iconClass = '';
    
    switch (weather.condition) {
        case 'cerah':
            recommendation = 'Kondisi ideal untuk aplikasi';
            iconClass = 'good';
            break;
        case 'berawan':
            recommendation = 'Kondisi cukup baik untuk aplikasi';
            iconClass = 'medium';
            break;
        case 'hujan ringan':
            recommendation = 'Tunda aplikasi pestisida';
            iconClass = 'poor';
            break;
    }
    
    weatherInfo.innerHTML = `
        <p class="weather-condition ${iconClass}">${capitalizeFirst(weather.condition)}, ${recommendation}</p>
        <small>Suhu: ${weather.temperature}°C | Kelembaban: ${weather.humidity}% | Angin: ${weather.windSpeed} km/h</small>
    `;
}

// Utility function
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification show ${type}`;
    
    // Auto hide after 4 seconds
    setTimeout(() => {
        notification.classList.remove('show');
    }, 4000);
}