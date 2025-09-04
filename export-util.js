// Export utility functions
// Fungsi untuk export data ke Excel, PDF, dan berbagai format

// Function untuk membuat laporan PDF
function generatePDF() {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Get current calculation data
        const formData = getCurrentFormData();
        const results = getCurrentResults();
        
        if (!formData || !results) {
            showNotification('Tidak ada data untuk diexport. Lakukan perhitungan terlebih dahulu.', 'warning');
            return;
        }
        
        // Setup PDF margins and styling
        const margin = 20;
        let yPosition = margin;
        
        // Header
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('LAPORAN KEBUTUHAN PUPUK & PESTISIDA', margin, yPosition);
        yPosition += 10;
        
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('Dinas Pangan Tanaman dan Holtikultura', margin, yPosition);
        yPosition += 20;
        
        // Info Umum
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('INFORMASI UMUM', margin, yPosition);
        yPosition += 10;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        
        const infoData = [
            `Nama Petani/Petugas: ${formData.namaPetani}`,
            `Tanggal Perhitungan: ${new Date().toLocaleDateString('id-ID')}`,
            `Jenis Tanaman: ${capitalizeFirst(formData.jenisTanaman)}`,
            `Fase Pertumbuhan: ${capitalizeFirst(formData.faseTanaman)}`,
            `Luas Lahan: ${formData.luasHa} Ha (${formData.luasLahan} ${formData.satuanLahan})`,
            `Jenis Perhitungan: ${capitalizeFirst(formData.activeTab)}`
        ];
        
        infoData.forEach(info => {
            doc.text(info, margin, yPosition);
            yPosition += 6;
        });
        
        yPosition += 10;
        
        // Detail Perhitungan
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('DETAIL PERHITUNGAN', margin, yPosition);
        yPosition += 10;
        
        // Table header
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        const tableHeaders = ['No', 'Item', 'Kebutuhan', 'Satuan', 'Harga Satuan', 'Total Biaya'];
        let xPos = margin;
        const colWidths = [15, 40, 25, 20, 30, 35];
        
        tableHeaders.forEach((header, index) => {
            doc.text(header, xPos, yPosition);
            xPos += colWidths[index];
        });
        
        yPosition += 8;
        
        // Draw table line
        doc.line(margin, yPosition - 2, margin + colWidths.reduce((a, b) => a + b), yPosition - 2);
        yPosition += 5;
        
        // Table data
        doc.setFont('helvetica', 'normal');
        results.items.forEach((item, index) => {
            let xPos = margin;
            const rowData = [
                (index + 1).toString(),
                item.nama,
                item.kebutuhan.toString(),
                item.satuan,
                `Rp ${item.hargaSatuan.toLocaleString('id-ID')}`,
                `Rp ${item.biaya.toLocaleString('id-ID')}`
            ];
            
            rowData.forEach((data, colIndex) => {
                doc.text(data, xPos, yPosition);
                xPos += colWidths[colIndex];
            });
            yPosition += 6;
            
            // Check for page break
            if (yPosition > 250) {
                doc.addPage();
                yPosition = margin;
            }
        });
        
        // Total
        yPosition += 10;
        doc.line(margin, yPosition - 5, margin + colWidths.reduce((a, b) => a + b), yPosition - 5);
        doc.setFont('helvetica', 'bold');
        doc.text(`TOTAL BIAYA: Rp ${results.totalCost.toLocaleString('id-ID')}`, margin, yPosition);
        
        // Rekomendasi
        if (results.recommendations && results.recommendations.length > 0) {
            yPosition += 20;
            doc.setFontSize(14);
            doc.text('REKOMENDASI APLIKASI', margin, yPosition);
            yPosition += 10;
            
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            
            results.recommendations.slice(0, 5).forEach((rec, index) => {
                const wrappedText = doc.splitTextToSize(`${index + 1}. ${rec}`, 160);
                doc.text(wrappedText, margin, yPosition);
                yPosition += wrappedText.length * 5 + 2;
            });
        }
        
        // Footer
        yPosition = 280;
        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.text('Dokumen ini dibuat secara otomatis oleh Sistem Kalkulator Pupuk & Pestisida Pro', margin, yPosition);
        doc.text(`Dicetak pada: ${new Date().toLocaleString('id-ID')}`, margin, yPosition + 5);
        
        // Save PDF
        const filename = `Laporan_${formData.jenisTanaman}_${formData.namaPetani}_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(filename);
        
        showNotification('Laporan PDF berhasil diunduh!', 'success');
        
    } catch (error) {
        console.error('Error generating PDF:', error);
        showNotification('Gagal membuat PDF. Silakan coba lagi.', 'error');
    }
}

// Function untuk export single calculation
function exportSingleCalculation(index) {
    try {
        const calc = calculationHistory[index];
        if (!calc) {
            showNotification('Data tidak ditemukan!', 'error');
            return;
        }
        
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        let yPosition = 20;
        const margin = 20;
        
        // Header
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('LAPORAN PERHITUNGAN INDIVIDU', margin, yPosition);
        yPosition += 15;
        
        // Basic Info
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        
        const basicInfo = [
            `Nama: ${calc.namaPetani}`,
            `Tanggal: ${new Date(calc.timestamp).toLocaleString('id-ID')}`,
            `Tanaman: ${capitalizeFirst(calc.tanaman)}`,
            `Fase: ${capitalizeFirst(calc.fase)}`,
            `Luas: ${calc.luasHa} Ha`,
            `Jenis: ${capitalizeFirst(calc.jenis)}`
        ];
        
        basicInfo.forEach(info => {
            doc.text(info, margin, yPosition);
            yPosition += 6;
        });
        
        yPosition += 10;
        
        // Results table
        doc.setFont('helvetica', 'bold');
        doc.text('HASIL PERHITUNGAN:', margin, yPosition);
        yPosition += 10;
        
        doc.setFont('helvetica', 'normal');
        calc.results.forEach((result, index) => {
            doc.text(`${index + 1}. ${result.nama}: ${result.kebutuhan} ${result.satuan} - Rp ${result.biaya.toLocaleString('id-ID')}`, margin, yPosition);
            yPosition += 6;
        });
        
        yPosition += 10;
        doc.setFont('helvetica', 'bold');
        doc.text(`TOTAL: Rp ${calc.totalCost.toLocaleString('id-ID')}`, margin, yPosition);
        
        // Save
        const filename = `Riwayat_${calc.tanaman}_${new Date(calc.timestamp).toISOString().split('T')[0]}.pdf`;
        doc.save(filename);
        
        showNotification('Laporan riwayat berhasil diunduh!', 'success');
        
    } catch (error) {
        console.error('Error exporting calculation:', error);
        showNotification('Gagal export data. Silakan coba lagi.', 'error');
    }
}

// Function untuk export ke Excel format
function exportToExcel() {
    try {
        if (calculationHistory.length === 0) {
            showNotification('Belum ada data untuk diexport!', 'warning');
            return;
        }
        
        // Prepare data for Excel
        const excelData = [];
        
        // Headers
        excelData.push([
            'No', 'Tanggal', 'Nama Petani', 'Tanaman', 'Fase', 'Luas (Ha)', 
            'Jenis', 'Item', 'Kebutuhan', 'Satuan', 'Biaya Item', 'Total Biaya'
        ]);
        
        // Data
        calculationHistory.forEach((calc, index) => {
            const baseData = [
                index + 1,
                new Date(calc.timestamp).toLocaleDateString('id-ID'),
                calc.namaPetani,
                capitalizeFirst(calc.tanaman),
                capitalizeFirst(calc.fase),
                calc.luasHa,
                capitalizeFirst(calc.jenis)
            ];
            
            if (calc.results && calc.results.length > 0) {
                calc.results.forEach((result, resultIndex) => {
                    const rowData = [
                        ...baseData,
                        result.nama,
                        result.kebutuhan,
                        result.satuan,
                        result.biaya,
                        resultIndex === 0 ? calc.totalCost : ''
                    ];
                    excelData.push(rowData);
                });
            } else {
                excelData.push([...baseData, '', '', '', '', calc.totalCost]);
            }
        });
        
        // Convert to CSV format
        const csvContent = excelData.map(row => 
            row.map(cell => `"${cell}"`).join(',')
        ).join('\n');
        
        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `Riwayat_Perhitungan_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showNotification('Data berhasil diexport ke Excel!', 'success');
        
    } catch (error) {
        console.error('Error exporting to Excel:', error);
        showNotification('Gagal export ke Excel. Silakan coba lagi.', 'error');
    }
}

// Function untuk export history
function exportHistory() {
    exportToExcel();
}

// Function untuk print hasil
function printResults() {
    try {
        const printContent = generatePrintContent();
        const printWindow = window.open('', '_blank');
        
        printWindow.document.write(`
            <html>
                <head>
                    <title>Laporan Perhitungan</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 15px; }
                        .info-section { margin-bottom: 20px; }
                        .info-item { margin: 5px 0; }
                        .results-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                        .results-table th, .results-table td { border: 1px solid #333; padding: 8px; text-align: left; }
                        .results-table th { background-color: #4a7c59; color: white; }
                        .total-row { font-weight: bold; background-color: #f0f0f0; }
                        .recommendations { margin-top: 30px; }
                        .footer { margin-top: 50px; font-size: 12px; color: #666; text-align: center; }
                        @media print {
                            body { margin: 0; }
                            .no-print { display: none; }
                        }
                    </style>
                </head>
                <body>
                    ${printContent}
                    <script>
                        window.onload = function() {
                            window.print();
                            window.onafterprint = function() {
                                window.close();
                            };
                        };
                    </script>
                </body>
            </html>
        `);
        
        printWindow.document.close();
        
    } catch (error) {
        console.error('Error printing:', error);
        showNotification('Gagal mencetak laporan. Silakan coba lagi.', 'error');
    }
}

// Function untuk generate print content
function generatePrintContent() {
    const formData = getCurrentFormData();
    const results = getCurrentResults();
    
    if (!formData || !results) {
        return '<p>Tidak ada data untuk dicetak. Lakukan perhitungan terlebih dahulu.</p>';
    }
    
    let html = `
        <div class="header">
            <h1>LAPORAN KEBUTUHAN PUPUK & PESTISIDA</h1>
            <h3>Dinas Pangan Tanaman dan Holtikultura</h3>
            <p>Tanggal: ${new Date().toLocaleDateString('id-ID')}</p>
        </div>
        
        <div class="info-section">
            <h3>INFORMASI UMUM</h3>
            <div class="info-item">Nama Petani/Petugas: <strong>${formData.namaPetani}</strong></div>
            <div class="info-item">Jenis Tanaman: <strong>${capitalizeFirst(formData.jenisTanaman)}</strong></div>
            <div class="info-item">Fase Pertumbuhan: <strong>${capitalizeFirst(formData.faseTanaman)}</strong></div>
            <div class="info-item">Luas Lahan: <strong>${formData.luasHa} Ha (${formData.luasLahan} ${formData.satuanLahan})</strong></div>
            <div class="info-item">Jenis Perhitungan: <strong>${capitalizeFirst(formData.activeTab)}</strong></div>
        </div>
        
        <table class="results-table">
            <thead>
                <tr>
                    <th>No</th>
                    <th>Item</th>
                    <th>Kebutuhan</th>
                    <th>Satuan</th>
                    <th>Harga Satuan</th>
                    <th>Total Biaya</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    results.items.forEach((item, index) => {
        html += `
            <tr>
                <td>${index + 1}</td>
                <td>${item.nama}</td>
                <td>${item.kebutuhan}</td>
                <td>${item.satuan}</td>
                <td>Rp ${item.hargaSatuan.toLocaleString('id-ID')}</td>
                <td>Rp ${item.biaya.toLocaleString('id-ID')}</td>
            </tr>
        `;
    });
    
    html += `
            <tr class="total-row">
                <td colspan="5"><strong>TOTAL KESELURUHAN</strong></td>
                <td><strong>Rp ${results.totalCost.toLocaleString('id-ID')}</strong></td>
            </tr>
            </tbody>
        </table>
    `;
    
    // Add recommendations if available
    if (results.recommendations && results.recommendations.length > 0) {
        html += `
            <div class="recommendations">
                <h3>REKOMENDASI APLIKASI</h3>
                <ol>
        `;
        
        results.recommendations.slice(0, 5).forEach(rec => {
            html += `<li>${rec}</li>`;
        });
        
        html += `
                </ol>
            </div>
        `;
    }
    
    html += `
        <div class="footer">
            <p>Dokumen ini dibuat secara otomatis oleh Sistem Kalkulator Pupuk & Pestisida Pro</p>
            <p>Dicetak pada: ${new Date().toLocaleString('id-ID')}</p>
        </div>
    `;
    
    return html;
}

// Function untuk share via WhatsApp
function shareWhatsApp() {
    try {
        const formData = getCurrentFormData();
        const results = getCurrentResults();
        
        if (!formData || !results) {
            showNotification('Tidak ada data untuk dibagikan. Lakukan perhitungan terlebih dahulu.', 'warning');
            return;
        }
        
        let message = `🌾 *HASIL PERHITUNGAN PUPUK & PESTISIDA*\n\n`;
        message += `👤 Nama: ${formData.namaPetani}\n`;
        message += `🌱 Tanaman: ${capitalizeFirst(formData.jenisTanaman)}\n`;
        message += `📅 Fase: ${capitalizeFirst(formData.faseTanaman)}\n`;
        message += `📏 Luas: ${formData.luasHa} Ha\n`;
        message += `🧪 Jenis: ${capitalizeFirst(formData.activeTab)}\n\n`;
        
        message += `📋 *Detail Kebutuhan:*\n`;
        results.items.forEach((item, index) => {
            message += `${index + 1}. ${item.nama}: ${item.kebutuhan} ${item.satuan} - Rp ${item.biaya.toLocaleString('id-ID')}\n`;
        });
        
        message += `\n💰 *Total Biaya: Rp ${results.totalCost.toLocaleString('id-ID')}*\n\n`;
        message += `📱 Dibuat dengan Kalkulator Pupuk & Pestisida Pro\n`;
        message += `📅 ${new Date().toLocaleDateString('id-ID')}`;
        
        const encodedMessage = encodeURIComponent(message);
        const whatsappURL = `https://wa.me/?text=${encodedMessage}`;
        
        window.open(whatsappURL, '_blank');
        showNotification('Membuka WhatsApp untuk berbagi hasil!', 'success');
        
    } catch (error) {
        console.error('Error sharing to WhatsApp:', error);
        showNotification('Gagal membagikan ke WhatsApp. Silakan coba lagi.', 'error');
    }
}

// Function untuk generate detailed analysis
function showDetailedAnalysis() {
    const formData = getCurrentFormData();
    const results = getCurrentResults();
    
    if (!formData || !results) {
        showNotification('Tidak ada data untuk dianalisis!', 'warning');
        return;
    }
    
    const analysisHTML = generateDetailedAnalysisHTML(formData, results);
    
    // Create modal for detailed analysis
    const modal = `
        <div class="modal-overlay" onclick="closeModal()">
            <div class="modal-content detailed-analysis-modal" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h2>🔍 Analisis Detail</h2>
                    <button class="modal-close" onclick="closeModal()">×</button>
                </div>
                <div class="modal-body">
                    ${analysisHTML}
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="generatePDF()">📄 Export PDF</button>
                    <button class="btn btn-secondary" onclick="closeModal()">Tutup</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modal);
}

// Function untuk generate detailed analysis HTML
function generateDetailedAnalysisHTML(formData, results) {
    const efficiency = calculateEfficiencyMetrics(results, formData);
    const comparison = generateComparisonData(formData);
    const costBreakdown = generateCostBreakdown(results);
    
    return `
        <div class="analysis-sections">
            <div class="analysis-section">
                <h3>📊 Analisis Efisiensi</h3>
                <div class="metrics-grid">
                    <div class="metric-card">
                        <div class="metric-value">${efficiency.costPerHa}</div>
                        <div class="metric-label">Biaya per Hektar</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${efficiency.itemEfficiency}%</div>
                        <div class="metric-label">Efisiensi Item</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${efficiency.dosageOptimal}%</div>
                        <div class="metric-label">Optimalisasi Dosis</div>
                    </div>
                </div>
            </div>
            
            <div class="analysis-section">
                <h3>💰 Breakdown Biaya</h3>
                <div class="cost-breakdown">
                    ${costBreakdown.map(item => `
                        <div class="cost-item">
                            <div class="cost-name">${item.name}</div>
                            <div class="cost-bar">
                                <div class="cost-fill" style="width: ${item.percentage}%"></div>
                            </div>
                            <div class="cost-value">Rp ${item.cost.toLocaleString('id-ID')} (${item.percentage}%)</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="analysis-section">
                <h3>📈 Perbandingan dengan Standar</h3>
                <div class="comparison-data">
                    ${comparison.map(comp => `
                        <div class="comparison-item">
                            <div class="comp-label">${comp.label}</div>
                            <div class="comp-values">
                                <div class="comp-actual">Aktual: ${comp.actual}</div>
                                <div class="comp-standard">Standar: ${comp.standard}</div>
                                <div class="comp-status ${comp.status}">${comp.statusText}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="analysis-section">
                <h3>💡 Rekomendasi Optimasi</h3>
                <div class="optimization-tips">
                    ${generateOptimizationTips(formData, results).map(tip => `
                        <div class="tip-item">
                            <div class="tip-icon">${tip.icon}</div>
                            <div class="tip-content">
                                <div class="tip-title">${tip.title}</div>
                                <div class="tip-description">${tip.description}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

// Helper functions for analysis
function calculateEfficiencyMetrics(results, formData) {
    const costPerHa = (results.totalCost / formData.luasHa).toFixed(0);
    const totalItems = results.items.length;
    const maxItems = Object.keys(dosisData[formData.activeTab][formData.jenisTanaman][formData.faseTanaman]).length;
    const itemEfficiency = ((totalItems / maxItems) * 100).toFixed(1);
    
    // Calculate dosage optimality
    let optimalCount = 0;
    results.items.forEach(item => {
        if (!item.isOverLimit) optimalCount++;
    });
    const dosageOptimal = totalItems > 0 ? ((optimalCount / totalItems) * 100).toFixed(1) : 100;
    
    return { costPerHa: `Rp ${costPerHa}`, itemEfficiency, dosageOptimal };
}

function generateCostBreakdown(results) {
    return results.items.map(item => ({
        name: item.nama,
        cost: item.biaya,
        percentage: ((item.biaya / results.totalCost) * 100).toFixed(1)
    }));
}

function generateComparisonData(formData) {
    // Get average costs for comparison (mock data for demonstration)
    const avgCosts = {
        padi: { pupuk: 850000, pestisida: 320000 },
        jagung: { pupuk: 1200000, pestisida: 450000 },
        cabai: { pupuk: 2100000, pestisida: 680000 },
        tomat: { pupuk: 1800000, pestisida: 520000 },
        kangkung: { pupuk: 650000, pestisida: 250000 }
    };
    
    const currentCostPerHa = getCurrentResults()?.totalCost / formData.luasHa;
    const standardCost = avgCosts[formData.jenisTanaman]?.[formData.activeTab] || currentCostPerHa;
    const difference = ((currentCostPerHa - standardCost) / standardCost * 100);
    
    return [
        {
            label: 'Biaya per Hektar',
            actual: `Rp ${currentCostPerHa?.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`,
            standard: `Rp ${standardCost.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`,
            status: difference > 10 ? 'over' : difference < -10 ? 'under' : 'optimal',
            statusText: difference > 10 ? 'Di atas standar' : difference < -10 ? 'Di bawah standar' : 'Sesuai standar'
        }
    ];
}

function generateOptimizationTips(formData, results) {
    const tips = [
        {
            icon: '💡',
            title: 'Optimasi Dosis',
            description: 'Sesuaikan dosis dengan kondisi tanah dan cuaca untuk hasil optimal.'
        },
        {
            icon: '📅',
            title: 'Jadwal Aplikasi',
            description: 'Buat jadwal aplikasi yang teratur sesuai fase pertumbuhan tanaman.'
        },
        {
            icon: '🔄',
            title: 'Rotasi Produk',
            description: 'Lakukan rotasi bahan aktif untuk mencegah resistensi hama dan penyakit.'
        }
    ];
    
    // Add specific tips based on warnings
    if (results.hasWarnings) {
        tips.push({
            icon: '⚠️',
            title: 'Perhatian Dosis Tinggi',
            description: 'Beberapa dosis melebihi batas aman. Konsultasikan dengan ahli pertanian.'
        });
    }
    
    return tips;
}

// Utility functions untuk mendukung export
function getCurrentFormData() {
    try {
        return {
            luasLahan: parseFloat(document.getElementById('luasLahan')?.value),
            satuanLahan: document.getElementById('satuanLahan')?.value,
            luasHa: parseFloat(document.getElementById('luasLahan')?.value) * 
                   (document.getElementById('satuanLahan')?.value === 'm2' ? 0.0001 : 1),
            jenisTanaman: document.getElementById('jenisTanaman')?.value,
            faseTanaman: document.getElementById('faseTanaman')?.value,
            namaPetani: document.getElementById('namaPetani')?.value || 'Anonymous',
            activeTab: activeTab
        };
    } catch (error) {
        console.error('Error getting form data:', error);
        return null;
    }
}

function getCurrentResults() {
    // This should get the current results from the displayed calculation
    // For now, we'll return the last calculation from history if available
    if (calculationHistory.length > 0) {
        const lastCalc = calculationHistory[0];
        return {
            items: lastCalc.results || [],
            totalCost: lastCalc.totalCost || 0,
            hasWarnings: lastCalc.hasWarnings || false,
            recommendations: [] // Add recommendations if available
        };
    }
    return null;
}

// Function untuk reset form
function resetForm() {
    if (confirm('Yakin ingin mereset semua data? Data yang belum disimpan akan hilang.')) {
        // Reset all form inputs
        document.getElementById('luasLahan').value = '';
        document.getElementById('satuanLahan').value = 'ha';
        document.getElementById('jenisTanaman').value = '';
        document.getElementById('faseTanaman').value = '';
        document.getElementById('namaPetani').value = '';
        
        // Reset checkboxes
        document.querySelectorAll('input[type="checkbox"]').forEach(cb => {
            cb.checked = false;
        });
        
        // Hide results
        document.getElementById('hasilPerhitungan').style.display = 'none';
        
        // Clear progress bar
        const progressFill = document.getElementById('progressFill');
        if (progressFill) {
            progressFill.style.width = '0%';
        }
        
        // Clear draft data
        localStorage.removeItem('calculatorDraft');
        
        // Reset to pupuk tab
        activeTab = 'pupuk';
        document.querySelector('[onclick="switchTab(\'pupuk\')"]')?.click();
        
        showNotification('Form berhasil direset!', 'success');
    }
}

// Function untuk sync to cloud (placeholder)
function syncToCloud() {
    showNotification('Fitur sinkronisasi cloud akan segera tersedia!', 'info');
    
    // Simulate sync process
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = '⏳ Menyinkronkan...';
    btn.disabled = true;
    
    setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
        showNotification('Sinkronisasi simulasi selesai!', 'success');
    }, 2000);
}

// Function untuk generate laporan lengkap
function generateReport() {
    try {
        if (calculationHistory.length === 0) {
            showNotification('Belum ada data untuk membuat laporan!', 'warning');
            return;
        }
        
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        let yPosition = 20;
        const margin = 20;
        
        // Header Laporan
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('LAPORAN KOMPREHENSIF', margin, yPosition);
        doc.text('KALKULATOR PUPUK & PESTISIDA', margin, yPosition + 8);
        yPosition += 25;
        
        // Summary statistics
        doc.setFontSize(12);
        doc.text('RINGKASAN STATISTIK', margin, yPosition);
        yPosition += 10;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        
        const totalCalc = calculationHistory.length;
        const totalCost = calculationHistory.reduce((sum, calc) => sum + calc.totalCost, 0);
        const totalLahan = calculationHistory.reduce((sum, calc) => sum + calc.luasHa, 0);
        const avgCostPerHa = totalLahan > 0 ? totalCost / totalLahan : 0;
        
        const summaryData = [
            `Total Perhitungan: ${totalCalc}`,
            `Total Biaya Estimasi: Rp ${totalCost.toLocaleString('id-ID')}`,
            `Total Luas Lahan: ${totalLahan.toFixed(2)} Ha`,
            `Rata-rata Biaya per Ha: Rp ${avgCostPerHa.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
        ];
        
        summaryData.forEach(data => {
            doc.text(data, margin, yPosition);
            yPosition += 6;
        });
        
        yPosition += 15;
        
        // Breakdown by plant type
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('BREAKDOWN BERDASARKAN TANAMAN', margin, yPosition);
        yPosition += 10;
        
        const plantBreakdown = {};
        calculationHistory.forEach(calc => {
            if (!plantBreakdown[calc.tanaman]) {
                plantBreakdown[calc.tanaman] = { count: 0, totalCost: 0, totalArea: 0 };
            }
            plantBreakdown[calc.tanaman].count++;
            plantBreakdown[calc.tanaman].totalCost += calc.totalCost;
            plantBreakdown[calc.tanaman].totalArea += calc.luasHa;
        });
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        
        Object.keys(plantBreakdown).forEach(plant => {
            const data = plantBreakdown[plant];
            const avgCost = data.totalCost / data.totalArea;
            
            doc.text(`${capitalizeFirst(plant)}:`, margin, yPosition);
            doc.text(`${data.count} perhitungan, ${data.totalArea.toFixed(2)} Ha, Rp ${data.totalCost.toLocaleString('id-ID')} (Avg: Rp ${avgCost.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}/Ha)`, margin + 5, yPosition + 5);
            yPosition += 12;
        });
        
        yPosition += 10;
        
        // Recent calculations table
        if (yPosition > 200) {
            doc.addPage();
            yPosition = 20;
        }
        
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('PERHITUNGAN TERBARU (10 Terakhir)', margin, yPosition);
        yPosition += 15;
        
        // Table headers
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        const headers = ['Tanggal', 'Nama', 'Tanaman', 'Luas', 'Total Biaya'];
        const colWidths = [35, 40, 30, 25, 35];
        let xPos = margin;
        
        headers.forEach((header, index) => {
            doc.text(header, xPos, yPosition);
            xPos += colWidths[index];
        });
        
        yPosition += 8;
        doc.line(margin, yPosition - 2, margin + colWidths.reduce((a, b) => a + b), yPosition - 2);
        
        // Table data (last 10 calculations)
        doc.setFont('helvetica', 'normal');
        const recentCalcs = calculationHistory.slice(0, 10);
        
        recentCalcs.forEach(calc => {
            xPos = margin;
            const rowData = [
                new Date(calc.timestamp).toLocaleDateString('id-ID'),
                calc.namaPetani.substring(0, 15) + (calc.namaPetani.length > 15 ? '...' : ''),
                capitalizeFirst(calc.tanaman),
                `${calc.luasHa} Ha`,
                `Rp ${(calc.totalCost / 1000).toFixed(0)}k`
            ];
            
            rowData.forEach((data, colIndex) => {
                doc.text(data, xPos, yPosition);
                xPos += colWidths[colIndex];
            });
            yPosition += 6;
        });
        
        // Footer
        yPosition = 280;
        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.text('Laporan dibuat oleh Sistem Kalkulator Pupuk & Pestisida Pro', margin, yPosition);
        doc.text(`Tanggal: ${new Date().toLocaleString('id-ID')}`, margin, yPosition + 5);
        
        // Save PDF
        const filename = `Laporan_Komprehensif_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(filename);
        
        showNotification('Laporan komprehensif berhasil dibuat!', 'success');
        
    } catch (error) {
        console.error('Error generating comprehensive report:', error);
        showNotification('Gagal membuat laporan komprehensif. Silakan coba lagi.', 'error');
    }
}

// Function untuk create floating action button
function createFloatingActionButton() {
    const fabContainer = document.createElement('div');
    fabContainer.className = 'floating-actions';
    
    const fabButtons = [
        { icon: '📊', title: 'Quick Export', onclick: 'exportToExcel()' },
        { icon: '📄', title: 'Generate PDF', onclick: 'generatePDF()' },
        { icon: '🖨️', title: 'Print', onclick: 'printResults()' }
    ];
    
    fabButtons.forEach(button => {
        const fab = document.createElement('button');
        fab.className = 'fab';
        fab.innerHTML = button.icon;
        fab.title = button.title;
        fab.setAttribute('onclick', button.onclick);
        fabContainer.appendChild(fab);
    });
    
    document.body.appendChild(fabContainer);
}

// Function untuk toggle dark theme
function toggleTheme() {
    isDarkTheme = !isDarkTheme;
    localStorage.setItem('darkTheme', isDarkTheme);
    
    const body = document.body;
    const themeToggle = document.querySelector('.theme-toggle');
    
    if (isDarkTheme) {
        body.classList.add('dark-theme');
        themeToggle.textContent = '☀️';
        showNotification('Dark theme diaktifkan!', 'success');
    } else {
        body.classList.remove('dark-theme');
        themeToggle.textContent = '🌙';
        showNotification('Light theme diaktifkan!', 'success');
    }
    
    // Update charts if they exist
    Object.values(charts).forEach(chart => {
        if (chart && chart.options) {
            updateChartTheme(chart);
        }
    });
}

// Function untuk update chart theme
function updateChartTheme(chart) {
    const isDark = document.body.classList.contains('dark-theme');
    const textColor = isDark ? '#ffffff' : '#333333';
    const gridColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
    
    if (chart.options.scales) {
        Object.keys(chart.options.scales).forEach(scaleId => {
            const scale = chart.options.scales[scaleId];
            if (scale.ticks) scale.ticks.color = textColor;
            if (scale.grid) scale.grid.color = gridColor;
            if (scale.title) scale.title.color = textColor;
        });
    }
    
    if (chart.options.plugins && chart.options.plugins.legend) {
        chart.options.plugins.legend.labels.color = textColor;
    }
    
    chart.update();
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

// Function untuk backup data
function backupData() {
    try {
        const backupData = {
            calculationHistory: calculationHistory,
            settings: {
                darkTheme: isDarkTheme,
                activeTab: activeTab
            },
            timestamp: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(backupData, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `Backup_Kalkulator_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
        showNotification('Data berhasil dibackup!', 'success');
        
    } catch (error) {
        console.error('Error backing up data:', error);
        showNotification('Gagal backup data. Silakan coba lagi.', 'error');
    }
}

// Function untuk restore data
function restoreData(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const backupData = JSON.parse(e.target.result);
            
            if (backupData.calculationHistory) {
                if (confirm('Restore data akan mengganti semua data yang ada. Lanjutkan?')) {
                    calculationHistory = backupData.calculationHistory;
                    localStorage.setItem('calculationHistory', JSON.stringify(calculationHistory));
                    
                    if (backupData.settings) {
                        if (backupData.settings.darkTheme !== isDarkTheme) {
                            toggleTheme();
                        }
                    }
                    
                    // Refresh displays
                    loadHistory();
                    updateHeaderStats();
                    updateDashboard();
                    updateAnalytics();
                    
                    showNotification('Data berhasil direstore!', 'success');
                }
            } else {
                showNotification('File backup tidak valid!', 'error');
            }
            
        } catch (error) {
            console.error('Error restoring data:', error);
            showNotification('Gagal restore data. File mungkin rusak.', 'error');
        }
    };
    
    reader.readAsText(file);
    
    // Reset input
    event.target.value = '';
}

// CSS untuk modal dan analisis detail
const additionalCSS = `
<style>
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(5px);
}

.modal-content {
    background: white;
    border-radius: 15px;
    max-width: 90vw;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 40px rgba(0,0,0,0.3);
    animation: modalSlideIn 0.3s ease-out;
}

.detailed-analysis-modal {
    width: 800px;
    max-width: 90vw;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 30px;
    border-bottom: 2px solid #e9ecef;
    background: linear-gradient(45deg, #2c5530, #4a7c59);
    color: white;
    border-radius: 15px 15px 0 0;
}

.modal-header h2 {
    margin: 0;
    font-size: 1.5em;
}

.modal-close {
    background: rgba(255,255,255,0.2);
    border: none;
    color: white;
    font-size: 24px;
    width: 35px;
    height: 35px;
    border-radius: 50%;
    cursor: pointer;
    transition: all 0.3s;
}

.modal-close:hover {
    background: rgba(255,255,255,0.3);
    transform: scale(1.1);
}

.modal-body {
    padding: 30px;
    max-height: 60vh;
    overflow-y: auto;
}

.modal-footer {
    padding: 20px 30px;
    border-top: 2px solid #e9ecef;
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    background: #f8f9fa;
    border-radius: 0 0 15px 15px;
}

.analysis-sections {
    display: flex;
    flex-direction: column;
    gap: 25px;
}

.analysis-section h3 {
    color: #2c5530;
    margin-bottom: 15px;
    font-size: 1.2em;
    border-bottom: 2px solid #4a7c59;
    padding-bottom: 8px;
}

.metrics-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 15px;
}

.metric-card {
    background: linear-gradient(135deg, #f8f9fa, #e9ecef);
    padding: 20px;
    border-radius: 10px;
    text-align: center;
    border: 2px solid #e9ecef;
    transition: transform 0.3s;
}

.metric-card:hover {
    transform: translateY(-5px);
    border-color: #4a7c59;
}

.metric-value {
    font-size: 2em;
    font-weight: bold;
    color: #2c5530;
    margin-bottom: 5px;
}

.metric-label {
    color: #666;
    font-size: 0.9em;
}

.cost-breakdown {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.cost-item {
    background: #f8f9fa;
    padding: 15px;
    border-radius: 8px;
    border-left: 4px solid #4a7c59;
}

.cost-name {
    font-weight: 600;
    color: #2c5530;
    margin-bottom: 8px;
}

.cost-bar {
    background: #e9ecef;
    border-radius: 10px;
    height: 8px;
    overflow: hidden;
    margin-bottom: 5px;
}

.cost-fill {
    background: linear-gradient(90deg, #4a7c59, #2c5530);
    height: 100%;
    transition: width 0.5s ease;
}

.cost-value {
    font-size: 0.9em;
    color: #666;
}

.comparison-data {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.comparison-item {
    background: #f8f9fa;
    padding: 15px;
    border-radius: 8px;
    border: 1px solid #e9ecef;
}

.comp-label {
    font-weight: 600;
    color: #2c5530;
    margin-bottom: 8px;
}

.comp-values {
    display: grid;
    grid-template-columns: 1fr 1fr 100px;
    gap: 10px;
    align-items: center;
    font-size: 0.9em;
}

.comp-status {
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 0.8em;
    text-align: center;
    font-weight: 600;
    text-transform: uppercase;
}

.comp-status.optimal {
    background: #d4edda;
    color: #155724;
}

.comp-status.over {
    background: #f8d7da;
    color: #721c24;
}

.comp-status.under {
    background: #fff3cd;
    color: #856404;
}

.optimization-tips {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.tip-item {
    display: flex;
    gap: 15px;
    background: #f8f9fa;
    padding: 15px;
    border-radius: 8px;
    border-left: 4px solid #17a2b8;
}

.tip-icon {
    font-size: 1.5em;
    flex-shrink: 0;
}

.tip-title {
    font-weight: 600;
    color: #2c5530;
    margin-bottom: 5px;
}

.tip-description {
    color: #666;
    font-size: 0.9em;
    line-height: 1.4;
}

@keyframes modalSlideIn {
    from {
        opacity: 0;
        transform: translateY(-50px) scale(0.9);
    }
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

.dark-theme .modal-content {
    background: #0f3460;
    color: white;
}

.dark-theme .modal-body {
    background: #0f3460;
}

.dark-theme .modal-footer {
    background: #1a4480;
    border-color: #2c5aa0;
}

.dark-theme .metric-card {
    background: linear-gradient(135deg, #1a4480, #2c5aa0);
    border-color: #2c5aa0;
}

.dark-theme .cost-item,
.dark-theme .comparison-item,
.dark-theme .tip-item {
    background: #1a4480;
    border-color: #2c5aa0;
}

.weather-condition.good { color: #28a745; }
.weather-condition.medium { color: #ffc107; }
.weather-condition.poor { color: #dc3545; }

.empty-state {
    text-align: center;
    padding: 60px 20px;
    color: #6c757d;
}

.empty-icon {
    font-size: 4em;
    margin-bottom: 20px;
}

.empty-state h3 {
    color: #2c5530;
    margin-bottom: 15px;
    font-size: 1.5em;
}

.empty-state p {
    margin-bottom: 25px;
    line-height: 1.6;
}

.history-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
    margin-bottom: 25px;
}

.stat-item {
    background: linear-gradient(135deg, #4a7c59, #2c5530);
    color: white;
    padding: 20px;
    border-radius: 12px;
    text-align: center;
    box-shadow: 0 4px 15px rgba(74, 124, 89, 0.3);
}

.stat-item strong {
    display: block;
    font-size: 1.8em;
    margin-bottom: 5px;
}

.btn-sm {
    padding: 4px 8px;
    font-size: 12px;
    min-width: 35px;
}

.detail-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 25px;
}

.detail-section h3 {
    color: #2c5530;
    border-bottom: 2px solid #4a7c59;
    padding-bottom: 8px;
    margin-bottom: 15px;
}

.detail-item {
    margin-bottom: 10px;
    padding: 8px 0;
    border-bottom: 1px solid #e9ecef;
}

.result-detail-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
    background: #f8f9fa;
    border-radius: 6px;
    margin-bottom: 8px;
}

.result-name {
    font-weight: 600;
    color: #2c5530;
}

.result-amount {
    color: #666;
}

.result-cost {
    font-weight: 600;
    color: #4a7c59;
}

.total-cost-detail {
    text-align: right;
    padding: 15px 10px;
    background: linear-gradient(135deg, #4a7c59, #2c5530);
    color: white;
    border-radius: 8px;
    margin-top: 10px;
}

@media (max-width: 768px) {
    .detailed-analysis-modal {
        width: 95vw;
    }
    
    .detail-grid {
        grid-template-columns: 1fr;
    }
    
    .metrics-grid {
        grid-template-columns: 1fr;
    }
    
    .comp-values {
        grid-template-columns: 1fr;
        gap: 5px;
    }
    
    .modal-body {
        padding: 20px;
    }
    
    .modal-header,
    .modal-footer {
        padding: 15px 20px;
    }
}
</style>
`;

// Inject additional CSS
if (!document.getElementById('additional-styles')) {
    const styleSheet = document.createElement('style');
    styleSheet.id = 'additional-styles';
    styleSheet.innerHTML = additionalCSS.replace(/<\/?style>/g, '');
    document.head.appendChild(styleSheet);
}