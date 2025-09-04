// Global variables
let activeTab = 'pupuk';
let currentTabView = 'calculator';
let calculationHistory = JSON.parse(localStorage.getItem('calculationHistory')) || [];
let charts = {};
let isDarkTheme = localStorage.getItem('darkTheme') === 'true';

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadTheme();
    setupEventListeners();
    updateHeaderStats();
    loadHistory();
    updateDashboard();
    updateWeatherInfo();
    createFloatingActionButton();
});

function initializeApp() {
    console.log('🌾 Kalkulator Pupuk & Pestisida Pro - Initialized');
    
    // Load draft data if exists
    loadDraftData();
    
    // Setup progress tracking
    setupProgressTracking();
    
    // Setup auto-save
    setupAutoSave();
    
    // Setup keyboard shortcuts
    setupKeyboardShortcuts();
    
    // Add tooltips to important elements
    addTooltips();
    
    console.log('✅ Application ready!');
}

function loadTheme() {
    if (isDarkTheme) {
        document.body.classList.add('dark-theme');
        document.querySelector('.theme-toggle').textContent = '☀️';
    }
}

function setupEventListeners() {
    // Form input listeners for progress tracking
    const formInputs = ['luasLahan', 'jenisTanaman', 'faseTanaman', 'namaPetani'];
    formInputs.forEach(inputId => {
        const element = document.getElementById(inputId);
        if (element) {
            element.addEventListener('input', updateProgress);
            element.addEventListener('change', updateProgress);
        }
    });
    
    // Checkbox listeners
    document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', updateProgress);
    });
}

function showTab(tab) {
    currentTabView = tab;
    
    // Update nav tabs visual state
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    // Show/hide tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    const targetTab = document.getElementById(tab + 'Tab');
    if (targetTab) {
        targetTab.classList.add('active');
        targetTab.classList.add('fade-in');
    }
    
    // Load specific tab data
    switch(tab) {
        case 'dashboard':
            setTimeout(updateDashboard, 100);
            break;
        case 'history':
            loadHistory();
            break;
        case 'analytics':
            setTimeout(updateAnalytics, 100);
            break;
    }
}

function switchTab(tab) {
    activeTab = tab;
    
    // Update tab visual state
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    // Show/hide sections with animation
    const pupukSection = document.getElementById('pupukSection');
    const pestisidaSection = document.getElementById('pestisidaSection');
    
    if (tab === 'pupuk') {
        pupukSection.style.display = 'block';
        pestisidaSection.style.display = 'none';
        pupukSection.classList.add('slide-in');
    } else {
        pupukSection.style.display = 'none';
        pestisidaSection.style.display = 'block';
        pestisidaSection.classList.add('slide-in');
    }
    
    updateProgress();
    saveDraftData();
}

function hitungKebutuhan() {
    // Validate form first
    if (!validateForm()) {
        return;
    }
    
    // Show loading with animation
    showLoading();
    
    // Get form values
    const formData = getFormData();
    
    // Simulate calculation delay for better UX
    setTimeout(() => {
        try {
            const results = performCalculation(formData);
            saveToHistory(formData, results);
            displayResults(formData, results);
            updateHeaderStats();
            showNotification('Perhitungan berhasil diselesaikan!', 'success');
        } catch (error) {
            console.error('Calculation error:', error);
            showNotification('Terjadi kesalahan dalam perhitungan. Silakan coba lagi.', 'error');
        } finally {
            hideLoading();
        }
    }, 1500);
}

function validateForm() {
    const luasLahan = parseFloat(document.getElementById('luasLahan').value);
    const jenisTanaman = document.getElementById('jenisTanaman').value;
    const faseTanaman = document.getElementById('faseTanaman').value;
    
    if (!luasLahan || luasLahan <= 0) {
        showNotification('Luas lahan harus diisi dengan nilai yang valid!', 'error');
        document.getElementById('luasLahan').focus();
        return false;
    }
    
    if (!jenisTanaman) {
        showNotification('Pilih jenis tanaman terlebih dahulu!', 'error');
        document.getElementById('jenisTanaman').focus();
        return false;
    }
    
    if (!faseTanaman) {
        showNotification('Pilih fase pertumbuhan tanaman!', 'error');
        document.getElementById('faseTanaman').focus();
        return false;
    }
    
    // Check if any items are selected
    const selectedItems = getSelectedItems();
    if (selectedItems.length === 0) {
        showNotification(`Pilih minimal satu jenis ${activeTab}!`, 'error');
        return false;
    }
    
    return true;
}

function getFormData() {
    const luasLahan = parseFloat(document.getElementById('luasLahan').value);
    const satuanLahan = document.getElementById('satuanLahan').value;
    const jenisTanaman = document.getElementById('jenisTanaman').value;
    const faseTanaman = document.getElementById('faseTanaman').value;
    const namaPetani = document.getElementById('namaPetani').value || 'Anonymous';
    
    // Convert to hectares if needed
    let luasHa = luasLahan;
    if (satuanLahan === 'm2') {
        luasHa = luasLahan * konversiData.area.m2_to_ha;
    }
    
    return {
        luasLahan,
        satuanLahan,
        luasHa,
        jenisTanaman,
        faseTanaman,
        namaPetani,
        selectedItems: getSelectedItems(),
        activeTab
    };
}

function getSelectedItems() {
    const selectedItems = [];
    const selector = activeTab === 'pupuk' ? 'input[name="pupuk"]:checked' : 'input[name="pestisida"]:checked';
    
    document.querySelectorAll(selector).forEach(item => {
        selectedItems.push(item.value);
    });
    
    return selectedItems;
}

function performCalculation(formData) {
    const results = [];
    let totalCost = 0;
    let hasWarnings = false;
    
    formData.selectedItems.forEach(item => {
        try {
            const dosis = dosisData[activeTab][formData.jenisTanaman][formData.faseTanaman][item];
            const kebutuhan = dosis * formData.luasHa;
            const harga = hargaData[activeTab][item];
            const biaya = kebutuhan * harga;
            
            // Check safety limits
            const batasAman = batasAmanData[activeTab][item];
            const isOverLimit = dosis > batasAman;
            
            if (isOverLimit) {
                hasWarnings = true;
            }
            
            totalCost += biaya;
            
            const satuan = activeTab === 'pupuk' ? 'kg' : 'liter';
            
            results.push({
                nama: item.toUpperCase(),
                kebutuhan: parseFloat(kebutuhan.toFixed(2)),
                satuan: satuan,
                biaya: biaya,
                dosis: dosis,
                batasAman: batasAman,
                isOverLimit: isOverLimit,
                hargaSatuan: harga
            });
            
        } catch (error) {
            console.error(`Error calculating for ${item}:`, error);
            showNotification(`Error menghitung kebutuhan untuk ${item}`, 'warning');
        }
    });
    
    return {
        items: results,
        totalCost: totalCost,
        hasWarnings: hasWarnings,
        efficiency: calculateEfficiency(results, formData.luasHa),
        recommendations: getRecommendations(formData.jenisTanaman, formData.faseTanaman, activeTab)
    };
}

function calculateEfficiency(results, luasHa) {
    const totalWeight = results.reduce((sum, item) => sum + item.kebutuhan, 0);
    const avgCostPerHa = results.reduce((sum, item) => sum + item.biaya, 0) / luasHa;
    
    return {
        totalWeight: totalWeight.toFixed(2),
        avgCostPerHa: avgCostPerHa.toFixed(0),
        itemCount: results.length,
        efficiency: totalWeight > 0 ? ((avgCostPerHa / totalWeight) * 100).toFixed(1) : 0
    };
}

function getRecommendations(tanaman, fase, jenis) {
    let recommendations = [];
    
    try {
        if (jenis === 'pupuk' && rekomendasiData.pupuk[tanaman] && rekomendasiData.pupuk[tanaman][fase]) {
            recommendations = rekomendasiData.pupuk[tanaman][fase].tips || [];
        } else if (jenis === 'pestisida') {
            recommendations = rekomendasiData.pestisida.umum.tips || [];
        }
    } catch (error) {
        console.error('Error getting recommendations:', error);
        recommendations = ["Konsultasikan dengan ahli pertanian untuk rekomendasi khusus"];
    }
    
    return recommendations;
}

function saveToHistory(formData, results) {
    const calculationData = {
        id: Date.now(),
        timestamp: new Date(),
        namaPetani: formData.namaPetani,
        tanaman: formData.jenisTanaman,
        fase: formData.faseTanaman,
        luasLahan: formData.luasLahan,
        satuanLahan: formData.satuanLahan,
        luasHa: formData.luasHa,
        jenis: activeTab,
        results: results.items,
        totalCost: results.totalCost,
        efficiency: results.efficiency,
        hasWarnings: results.hasWarnings
    };
    
    // Add to beginning of array (newest first)
    calculationHistory.unshift(calculationData);
    
    // Keep only last 100 calculations to prevent storage overflow
    if (calculationHistory.length > 100) {
        calculationHistory = calculationHistory.slice(0, 100);
    }
    
    // Save to localStorage
    localStorage.setItem('calculationHistory', JSON.stringify(calculationHistory));
}

function displayResults(formData, results) {
    const container = document.getElementById('hasilPerhitungan');
    
    let html = generateResultsHTML(formData, results);
    
    container.innerHTML = html;
    container.style.display = 'block';
    container.classList.add('fade-in');
    
    // Create result chart
    setTimeout(() => {
        createResultChart(results.items);
    }, 300);
    
    // Scroll to results
    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function generateResultsHTML(formData, results) {
    const costPercentages = results.items.map(item => ({
        ...item,
        percentage: ((item.biaya / results.totalCost) * 100).toFixed(1)
    }));
    
    let html = `
        <div class="summary-cards">
            <div class="summary-card">
                <h2>${results.items.length}</h2>
                <p>Item Dipilih</p>
            </div>
            <div class="summary-card">
                <h2>${formData.luasHa} Ha</h2>
                <p>Luas Lahan</p>
            </div>
            <div class="summary-card">
                <h2>Rp ${results.totalCost.toLocaleString('id-ID')}</h2>
                <p>Total Biaya</p>
            </div>
            <div class="summary-card">
                <h2>${results.efficiency.efficiency}%</h2>
                <p>Efisiensi</p>
            </div>
        </div>
        
        <div class="results-grid">
            <div class="result-card">
                <h3>📋 Detail Perhitungan</h3>
                <div class="calculation-details">
                    <div class="detail-item">
                        <strong>👤 Nama:</strong> ${formData.namaPetani}
                    </div>
                    <div class="detail-item">
                        <strong>🌱 Tanaman:</strong> ${capitalizeFirst(formData.jenisTanaman)}
                    </div>
                    <div class="detail-item">
                        <strong>📅 Fase:</strong> ${capitalizeFirst(formData.faseTanaman)}
                    </div>
                    <div class="detail-item">
                        <strong>📏 Luas Lahan:</strong> ${formData.luasHa} Ha (${formData.luasLahan} ${formData.satuanLahan})
                    </div>
                    <div class="detail-item">
                        <strong>🧪 Jenis:</strong> ${capitalizeFirst(activeTab)}
                    </div>
                </div>
                
                <div class="items-breakdown">
    `;
    
    // Add individual items
    results.items.forEach(item => {
        const warningClass = item.isOverLimit ? 'warning' : '';
        const warningIcon = item.isOverLimit ? '⚠️' : '✅';
        
        html += `
            <div class="item-result ${warningClass}">
                <div class="item-header">
                    <span class="item-name">${warningIcon} ${item.nama}</span>
                    <span class="item-amount">${item.kebutuhan} ${item.satuan}</span>
                </div>
                <div class="item-details">
                    <small>Dosis: ${item.dosis} ${item.satuan}/Ha | Harga: Rp ${item.hargaSatuan.toLocaleString('id-ID')}/${item.satuan}</small>
                    <div class="cost-info">
                        Biaya: <strong>Rp ${item.biaya.toLocaleString('id-ID')}</strong> 
                        <span class="percentage">(${((item.biaya / results.totalCost) * 100).toFixed(1)}%)</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    html += `
                </div>
            </div>
            
            <div class="chart-container">
                <h3>📊 Visualisasi Kebutuhan</h3>
                <canvas id="resultChart" width="400" height="300"></canvas>
            </div>
        </div>
    `;
    
    // Add warnings if any
    if (results.hasWarnings) {
        html += `
            <div class="warning-panel">
                <h4>⚠️ Peringatan Dosis Tinggi</h4>
                <p>Beberapa item melebihi dosis aman yang direkomendasikan. Harap konsultasikan dengan ahli sebelum aplikasi.</p>
                <ul>
        `;
        
        results.items.filter(item => item.isOverLimit).forEach(item => {
            html += `<li>${item.nama}: ${item.dosis} ${item.satuan}/Ha (Batas aman: ${item.batasAman} ${item.satuan}/Ha)</li>`;
        });
        
        html += `
                </ul>
            </div>
        `;
    }
    
    // Add recommendations
    if (results.recommendations && results.recommendations.length > 0) {
        html += `
            <div class="tips-panel">
                <h4>💡 Rekomendasi Aplikasi:</h4>
                <ul>
        `;
        
        results.recommendations.slice(0, 5).forEach(tip => {
            html += `<li>${tip}</li>`;
        });
        
        html += `
                </ul>
            </div>
        `;
    }
    
    // Add weather info
    html += generateWeatherRecommendation();
    
    // Add supplier recommendations
    html += generateSupplierRecommendations(formData.selectedItems);
    
    // Add action buttons
    html += `
        <div class="action-buttons">
            <button class="btn btn-primary" onclick="generatePDF()">
                📄 Download PDF
            </button>
            <button class="btn btn-success" onclick="shareWhatsApp()">
                📱 Share WhatsApp
            </button>
            <button class="btn btn-info" onclick="showDetailedAnalysis()">
                🔍 Analisis Detail
            </button>
            <button class="btn btn-warning" onclick="printResults()">
                🖨️ Print
            </button>
            <button class="btn btn-danger" onclick="resetForm()">
                🔄 Reset
            </button>
        </div>
    `;
    
    return html;
}

function generateWeatherRecommendation() {
    const weather = weatherData.current;
    let recommendation = '';
    let weatherClass = 'success';
    
    if (weather.condition === 'hujan' || weather.humidity > 85) {
        recommendation = 'Tidak disarankan aplikasi saat ini. Tunggu cuaca lebih cerah.';
        weatherClass = 'warning';
    } else if (weather.windSpeed > 15) {
        recommendation = 'Hati-hati dengan angin kencang. Pertimbangkan menunda aplikasi pestisida.';
        weatherClass = 'warning';
    } else {
        recommendation = 'Kondisi cuaca baik untuk aplikasi pupuk dan pestisida.';
    }
    
    return `
        <div class="weather-recommendation ${weatherClass}">
            <h4>🌤️ Rekomendasi Cuaca</h4>
            <div class="weather-details">
                <div class="weather-item">🌡️ ${weather.temperature}°C</div>
                <div class="weather-item">💧 ${weather.humidity}% RH</div>
                <div class="weather-item">💨 ${weather.windSpeed} km/h</div>
                <div class="weather-item">☀️ ${capitalizeFirst(weather.condition)}</div>
            </div>
            <p><strong>${recommendation}</strong></p>
        </div>
    `;
}

function generateSupplierRecommendations(selectedItems) {
    const availableSuppliers = supplierData.filter(supplier => 
        selectedItems.some(item => supplier.produk.includes(item))
    ).sort((a, b) => a.jarak - b.jarak);
    
    if (availableSuppliers.length === 0) {
        return '';
    }
    
    let html = `
        <div class="supplier-panel">
            <h4>🏪 Supplier Terdekat</h4>
            <div class="supplier-list">
    `;
    
    availableSuppliers.slice(0, 3).forEach(supplier => {
        const availableProducts = selectedItems.filter(item => supplier.produk.includes(item));
        
        html += `
            <div class="supplier-item">
                <div class="supplier-header">
                    <span class="supplier-name">${supplier.nama}</span>
                    <span class="supplier-rating">⭐ ${supplier.rating}</span>
                </div>
                <div class="supplier-details">
                    <div>📍 ${supplier.alamat} (${supplier.jarak} km)</div>
                    <div>📞 ${supplier.telepon}</div>
                    <div>📦 Tersedia: ${availableProducts.join(', ')}</div>
                </div>
            </div>
        `;
    });
    
    html += `
            </div>
        </div>
    `;
    
    return html;
}

function createResultChart(items) {
    const ctx = document.getElementById('resultChart');
    if (!ctx) return;
    
    const ctxContext = ctx.getContext('2d');
    
    if (charts.resultChart) {
        charts.resultChart.destroy();
    }
    
    const colors = [
        '#4a7c59', '#2c5530', '#66a182', '#8cc4a8', '#b3d9c7',
        '#3d6b47', '#5a8f67', '#7ba88a', '#9bc1ad', '#bbdacf'
    ];
    
    charts.resultChart = new Chart(ctxContext, {
        type: 'doughnut',
        data: {
            labels: items.map(item => item.nama),
            datasets: [{
                data: items.map(item => item.kebutuhan),
                backgroundColor: colors.slice(0, items.length),
                borderWidth: 3,
                borderColor: '#fff',
                hoverBorderWidth: 5,
                hoverBorderColor: '#333'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: '#4a7c59',
                    borderWidth: 2,
                    callbacks: {
                        label: function(context) {
                            const item = items[context.dataIndex];
                            return [
                                `${context.label}: ${item.kebutuhan} ${item.satuan}`,
                                `Biaya: Rp ${item.biaya.toLocaleString('id-ID')}`,
                                `Dosis: ${item.dosis} ${item.satuan}/Ha`
                            ];
                        }
                    }
                }
            },
            animation: {
                animateRotate: true,
                duration: 1000
            }
        }
    });
}

function showLoading() {
    const loadingElement = document.getElementById('loadingSpinner');
    const resultsElement = document.getElementById('hasilPerhitungan');
    
    loadingElement.style.display = 'block';
    resultsElement.style.display = 'none';
    
    // Add pulse animation to calculate button
    const btn = document.querySelector('.calculate-btn');
    btn.classList.add('loading');
    btn.disabled = true;
}

function hideLoading() {
    document.getElementById('loadingSpinner').style.display = 'none';
    
    // Remove loading state from button
    const btn = document.querySelector('.calculate-btn');
    btn.classList.remove('loading');
    btn.disabled = false;
}

// Utility functions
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
    
    // Add sound effect (optional)
    if (type === 'success') {
        playNotificationSound();
    }
}

function playNotificationSound() {
    // Create audio context for notification sound
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    } catch (error) {
        // Ignore audio errors
        console.log('Audio not supported');
    }
}