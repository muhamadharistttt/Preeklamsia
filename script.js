// Fungsi untuk menghitung MAP (Mean Arterial Pressure)
function calculateMAP(sistolik, diastolik) {
    if (sistolik > 0 && diastolik > 0) {
        // Formula MAP = (Sistolik + (2 × Diastolik)) / 3
        const map = (sistolik + (2 * diastolik)) / 3;
        return map;
    }
    return null;
}

// Fungsi untuk mengupdate tampilan MAP
function updateMAPDisplay() {
    const sistolik = parseFloat(document.getElementById('sistolik').value) || 0;
    const diastolik = parseFloat(document.getElementById('diastolik').value) || 0;
    const mapDisplay = document.getElementById('mapDisplay');
    
    if (sistolik > 0 && diastolik > 0) {
        const map = calculateMAP(sistolik, diastolik);
        mapDisplay.value = map ? map.toFixed(2) : '';
    } else {
        mapDisplay.value = '';
    }
}

// Fungsi untuk menghitung BMI (Body Mass Index)
function calculateBMI() {
    const tinggi = parseFloat(document.getElementById('tinggiBadan').value) || 0;
    const beratSesudah = parseFloat(document.getElementById('beratSesudahHamil').value) || 0;
    
    if (tinggi > 0 && beratSesudah > 0) {
        // Konversi tinggi dari cm ke meter
        const tinggiMeter = tinggi / 100;
        // Formula BMI = Berat (kg) / (Tinggi (m))²
        const bmi = beratSesudah / (tinggiMeter * tinggiMeter);
        document.getElementById('imt').value = bmi.toFixed(2);
        return bmi;
    } else {
        document.getElementById('imt').value = '';
        return null;
    }
}

// Fungsi untuk menghitung usia kandungan berdasarkan HPHT
function calculateUsiaKandungan() {
    const hphtInput = document.getElementById('hariPertamaMenstruasi');
    const usiaKandunganInput = document.getElementById('usiaKandungan');
    
    if (!hphtInput.value) {
        usiaKandunganInput.value = '';
        return null;
    }
    
    const hpht = new Date(hphtInput.value);
    const today = new Date();
    
    // Hitung selisih dalam milidetik
    const diffTime = today - hpht;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
        usiaKandunganInput.value = 'Tanggal tidak valid';
        return null;
    }
    
    // Konversi ke minggu dan hari
    const weeks = Math.floor(diffDays / 7);
    const days = diffDays % 7;
    
    // Format output
    let usiaText = '';
    if (weeks > 0) {
        usiaText += `${weeks} minggu`;
        if (days > 0) {
            usiaText += ` ${days} hari`;
        }
    } else {
        usiaText = `${days} hari`;
    }
    
    // Tambahkan trimester info
    if (weeks <= 12) {
        usiaText += ' (Trimester 1)';
    } else if (weeks <= 27) {
        usiaText += ' (Trimester 2)';
    } else if (weeks <= 40) {
        usiaText += ' (Trimester 3)';
    } else {
        usiaText += ' (Lewat HPL)';
    }
    
    usiaKandunganInput.value = usiaText;
    return { weeks, days };
}

// Fungsi untuk menampilkan riwayat penyakit
function getRiwayatPenyakitDisplay(formData) {
    if (formData.rPnykit === '0') {
        return 'Tidak Ada';
    } else if (formData.rPnykit === '1') {
        const penyakitList = [];
        if (formData.diabetesMelitus) penyakitList.push('Diabetes Melitus');
        if (formData.hipertensi) penyakitList.push('Hipertensi');
        if (formData.sle) penyakitList.push('SLE');
        
        if (penyakitList.length > 0) {
            return 'Ada Riwayat: ' + penyakitList.join(', ');
        } else {
            return 'Ada Riwayat (tidak spesifik)';
        }
    } else {
        return formData.rPnykit || 'N/A';
    }
}

// Event listeners untuk menghitung BMI dan MAP otomatis
document.addEventListener('DOMContentLoaded', function() {
    const tinggiBadanInput = document.getElementById('tinggiBadan');
    const beratSesudahHamilInput = document.getElementById('beratSesudahHamil');
    const sistolikInput = document.getElementById('sistolik');
    const diastolikInput = document.getElementById('diastolik');
    const hphtInput = document.getElementById('hariPertamaMenstruasi');
    
    // Event listeners untuk BMI
    if (tinggiBadanInput) {
        tinggiBadanInput.addEventListener('input', calculateBMI);
    }
    if (beratSesudahHamilInput) {
        beratSesudahHamilInput.addEventListener('input', calculateBMI);
    }
    
    // Event listeners untuk MAP
    if (sistolikInput) {
        sistolikInput.addEventListener('input', updateMAPDisplay);
    }
    if (diastolikInput) {
        diastolikInput.addEventListener('input', updateMAPDisplay);
    }
    
    // Event listener untuk usia kandungan
    if (hphtInput) {
        hphtInput.addEventListener('change', calculateUsiaKandungan);
        hphtInput.addEventListener('input', calculateUsiaKandungan);
    }
    
    // Event listener untuk riwayat penyakit
    const rPnykitSelect = document.getElementById('rPnykit');
    const detailRiwayatPenyakit = document.getElementById('detailRiwayatPenyakit');
    
    if (rPnykitSelect && detailRiwayatPenyakit) {
        rPnykitSelect.addEventListener('change', function() {
            if (this.value === '1') {
                detailRiwayatPenyakit.style.display = 'block';
            } else {
                detailRiwayatPenyakit.style.display = 'none';
                // Reset checkbox ketika disembunyikan
                const checkboxes = detailRiwayatPenyakit.querySelectorAll('input[type="checkbox"]');
                checkboxes.forEach(checkbox => checkbox.checked = false);
            }
        });
    }
});

document.getElementById('diagnosaForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Menampilkan loading
    const hasilDiv = document.getElementById('hasilDiagnosa');
    hasilDiv.style.display = 'block';
    hasilDiv.querySelector('.results-body').innerHTML = '<div style="text-align:center; padding:20px;"><i class="fas fa-spinner fa-spin" style="font-size:2rem; color:var(--primary-color);"></i><p style="margin-top:10px;">Memproses diagnosa...</p></div>';
    
    // Kirim data ke Flask backend
    // Ambil nilai sistolik dan diastolik
    const sistolik = parseFloat(document.getElementById('sistolik').value) || 0;
    const diastolik = parseFloat(document.getElementById('diastolik').value) || 0;
    
    // Hitung BMI sebelum submit untuk memastikan nilai terbaru
    const calculatedBMI = calculateBMI();
    
    const formData = {
        // Data identitas
        namaPasien: document.getElementById('namaPasien').value,
        
        // Parameter dasar
        sistolik: sistolik,
        diastolik: diastolik,
        pembengkakan: document.getElementById('pembengkakan').value,
        
        // Parameter tambahan
        usia: document.getElementById('umurPasien').value,
        tinggiBadan: document.getElementById('tinggiBadan').value,
        beratSebelumHamil: document.getElementById('beratSebelumHamil').value,
        beratSesudahHamil: document.getElementById('beratSesudahHamil').value,
        imt: calculatedBMI || document.getElementById('imt').value,
        rPnykit: document.getElementById('rPnykit').value,
        hariPertamaMenstruasi: document.getElementById('hariPertamaMenstruasi').value,
        usiaKandungan: document.getElementById('usiaKandungan').value,
        jarakKehamilan: document.getElementById('jarakKehamilan').value,
        riwayatPreeklampsia: document.getElementById('riwayatPreeklampsia').value,
        // Detail riwayat penyakit
        diabetesMelitus: document.getElementById('diabetesMelitus').checked,
        hipertensi: document.getElementById('hipertensi').checked,
        sle: document.getElementById('sle').checked,
        map: calculateMAP(sistolik, diastolik),
        hb: document.getElementById('hb').value,
        trombosit: document.getElementById('trombosit').value,
        eritrosit: document.getElementById('eritrosit').value,
        hematokrit: document.getElementById('hematokrit').value,
        mchc: document.getElementById('mchc').value,
        pdw: document.getElementById('pdw').value,
        mpv: document.getElementById('mpv').value,
        plcr: document.getElementById('plcr').value,
        limfosit: document.getElementById('limfosit').value,
        neutrofilAbs: document.getElementById('neutrofilAbs').value,
        limfositCount: document.getElementById('limfositCount').value
    };
    
    // Prepare data for the new predict endpoint
    const predictData = {
        'USIA': parseFloat(formData.usia) || 0,
        'IMT': parseFloat(formData.imt) || 0,
        'R.PNYKIT': parseInt(formData.rPnykit) || 0,
        'MAP': parseFloat(formData.map) || 0,
        'HB(g/dL)': parseFloat(formData.hb) || 0,
        'TROMBOSIT (10³/µL)': parseFloat(formData.trombosit) || 0,
        'ERITROSIT (10?/µL)': parseFloat(formData.eritrosit) || 0,
        'HEMATOKRIT (%)': parseFloat(formData.hematokrit) || 0,
        'MCHC (g/dL)': parseFloat(formData.mchc) || 0,
        'PDW (%)': parseFloat(formData.pdw) || 0,
        'MPV (fL)': parseFloat(formData.mpv) || 0,
        'P-LCR (%)': parseFloat(formData.plcr) || 0,
        'LIMFOSIT (%)': parseFloat(formData.limfosit) || 0,
        'NEUTROFIL ABSOLUT (10³/µL)': parseFloat(formData.neutrofilAbs) || 0,
        'LIMFOSIT COUNT (10³/µL)': parseFloat(formData.limfositCount) || 0
    };
    
    // Kirim request ke Hugging Face API
    fetch('https://Preeklamsia-Preeklamsia.hf.space/predict', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(predictData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            throw new Error(data.error);
        }
        
        // Convert new predict format to old diagnosa format for compatibility
        const convertedData = convertPredictResponse(data);
        
        // Tampilkan hasil dari backend
        const resultsBody = hasilDiv.querySelector('.results-body');
        displayResults(convertedData, formData, resultsBody);
    })
    .catch(error => {
        console.error('Error connecting to Hugging Face API:', error);
        alert('API error: ' + error.message + '\nUsing fallback diagnosis...');
        // Fallback ke logika lokal jika API tidak tersedia
        fallbackDiagnosis(formData, hasilDiv);
    });
});

function convertPredictResponse(predictData) {
    // Use Random Forest results only
    let primaryResult = predictData.random_forest;
    
    if (!primaryResult || primaryResult.error) {
        throw new Error('No valid prediction available from Random Forest model');
    }
    
    const prediction = primaryResult.prediksi;
    const probability = parseFloat(primaryResult.probabilitas) / 100;
    
    // Convert to old format
    let hasil, risk_level, risk_class;
    
    if (prediction === 1) {
        if (probability > 0.8) {
            hasil = "Kemungkinan besar preeklampsia. Segera konsultasikan ke dokter.";
            risk_level = "Risiko Tinggi";
            risk_class = "danger";
        } else if (probability > 0.6) {
            hasil = "Ada indikasi preeklampsia. Disarankan konsultasi ke dokter.";
            risk_level = "Risiko Sedang-Tinggi";
            risk_class = "warning";
        } else {
            hasil = "Kemungkinan preeklampsia rendah namun perlu pemantauan.";
            risk_level = "Risiko Sedang";
            risk_class = "warning";
        }
    } else {
        hasil = "Tidak ada indikasi preeklampsia berdasarkan data yang dianalisis.";
        risk_level = "Risiko Rendah";
        risk_class = "success";
    }
    
    return {
        hasil: hasil,
        risk_level: risk_level,
        risk_class: risk_class,
        confidence: probability,
        probability_class_1: probability,
        model_used: `Random Forest: ${predictData.random_forest ? 'Available' : 'N/A'}`,
        prediction: prediction
    };
}

function displayResults(backendData, formData, resultsBody) {
    const { hasil, risk_level, risk_class, confidence, probability_class_1, model_used } = backendData;

    // Tentukan icon berdasarkan risk_class
    let icon = '';
    if (risk_class === 'danger') {
        icon = 'fa-exclamation-triangle';
    } else if (risk_class === 'warning') {
        icon = 'fa-exclamation-circle';
    } else {
        icon = 'fa-check-circle';
    }

    // Kelompokkan parameter untuk tampilan yang lebih terorganisir
    const paramGroups = {
        'Parameter Utama': [
            { name: 'Tekanan Darah Sistolik', value: formData.sistolik ? formData.sistolik + ' mmHg' : 'N/A' },
            { name: 'Tekanan Darah Diastolik', value: formData.diastolik ? formData.diastolik + ' mmHg' : 'N/A' },
            { name: 'Pembengkakan (Edema)', value: formData.pembengkakan === 'ya' ? 'Ya' : 'Tidak' },
                { name: 'MAP', value: formData.map || 'N/A' }
            ],
            'Data Pasien': [
                { name: 'Nama Lengkap', value: formData.namaPasien || 'N/A' },
                { name: 'Usia (tahun)', value: formData.usia || 'N/A' },
                { name: 'Tinggi Badan (cm)', value: formData.tinggiBadan || 'N/A' },
                { name: 'Berat Badan Sebelum Hamil (kg)', value: formData.beratSebelumHamil || 'N/A' },
                { name: 'Berat Badan Sesudah Hamil (kg)', value: formData.beratSesudahHamil || 'N/A' },
                { name: 'IMT (dihitung otomatis)', value: formData.imt ? parseFloat(formData.imt).toFixed(2) : 'N/A' },
                { name: 'HPHT (Hari Pertama Haid Terakhir)', value: formData.hariPertamaMenstruasi ? new Date(formData.hariPertamaMenstruasi).toLocaleDateString('id-ID') : 'N/A' },
                { name: 'Usia Kandungan', value: formData.usiaKandungan || 'N/A' },
                { name: 'Jarak Kehamilan (tahun)', value: formData.jarakKehamilan || 'N/A' },
                { name: 'Riwayat Preeklampsia', value: formData.riwayatPreeklampsia === 'ya' ? 'Ya' : 'Tidak' },
                { name: 'Riwayat Penyakit', value: getRiwayatPenyakitDisplay(formData) }
            ],
            'Parameter Hematologi': [
                { name: 'HB (g/dL)', value: formData.hb || 'N/A' },
                { name: 'Trombosit (10³/µL)', value: formData.trombosit || 'N/A' },
                { name: 'Eritrosit (10⁶/µL)', value: formData.eritrosit || 'N/A' },
                { name: 'Hematokrit (%)', value: formData.hematokrit || 'N/A' },
                { name: 'MCHC (g/dL)', value: formData.mchc || 'N/A' },
                { name: 'PDW (%)', value: formData.pdw || 'N/A' },
                { name: 'MPV (fL)', value: formData.mpv || 'N/A' },
                { name: 'P-LCR (%)', value: formData.plcr || 'N/A' },
                { name: 'Limfosit (%)', value: formData.limfosit || 'N/A' },
                { name: 'Neutrofil Absolut (10³/µL)', value: formData.neutrofilAbs || 'N/A' },
                { name: 'Limfosit Count (10³/µL)', value: formData.limfositCount || 'N/A' }
            ]
        };
        
    // Menampilkan hasil diagnosa dan parameter yang dimasukkan
    let outputHtml = `
        <div class="results-summary">
            ${formData.namaPasien ? `<div style="margin-bottom:16px; padding:12px; background-color:var(--background-light); border-radius:8px; border-left:4px solid var(--primary-color);">
                <h4 style="margin:0; color:var(--text-primary); font-size:1.1rem;">
                    <i class="fas fa-user" style="margin-right:8px; color:var(--primary-color);"></i>
                    ${formData.namaPasien}
                </h4>
                <p style="margin:4px 0 0 0; font-size:0.85rem; color:var(--text-secondary);">Hasil Diagnosa Preeklampsia</p>
            </div>` : ''}
            <div style="display:flex; align-items:center; margin-bottom:16px;">
                <div style="background-color:${risk_class === 'danger' ? 'rgba(229,57,53,0.1)' : risk_class === 'warning' ? 'rgba(255,183,77,0.1)' : 'rgba(67,160,71,0.1)'}; 
                     border-radius:50%; width:60px; height:60px; display:flex; align-items:center; justify-content:center; margin-right:16px;">
                    <i class="fas ${icon}" style="font-size:1.8rem; color:var(--${risk_class === 'danger' ? 'danger' : risk_class === 'warning' ? 'warning' : 'success'}-color);"></i>
                </div>
                <div>
                    <h3 style="margin-bottom:4px; color:var(--text-primary);">${risk_level}</h3>
                    <p class="text-${risk_class}" style="font-weight:500;">${hasil}</p>
                    <p style="font-size:0.85rem; color:var(--text-light); margin-top:4px;">
                        Confidence: ${(confidence * 100).toFixed(1)}% | Model: ${model_used}
                        ${probability_class_1 !== null ? `<br>Probabilitas Preeklampsia: ${(probability_class_1 * 100).toFixed(1)}%` : ''}
                    </p>
                </div>
            </div>
            <p style="margin-top:12px; font-style:italic; color:var(--text-light);">
                Diagnosa ini berdasarkan data yang dimasukkan dan hanya sebagai referensi awal. 
                Selalu konsultasikan dengan tenaga medis profesional untuk diagnosa definitif.
            </p>
        </div>
    `;
        
        // Generate tables for each parameter group
        for (const [groupName, params] of Object.entries(paramGroups)) {
            // Only show groups that have at least one non-N/A value
            const hasValues = params.some(param => param.value !== 'N/A');
            if (!hasValues) continue;
            
            outputHtml += `
                <h3 style="font-size:1rem; color:var(--text-secondary); margin:1.25rem 0 0.75rem 0;">${groupName}</h3>
                <div style="max-height:${groupName === 'Parameter Hematologi' ? '200px' : 'auto'}; overflow-y:auto; margin-bottom:0.5rem;">
                    <table class="results-table">
                        <thead>
                            <tr>
                                <th style="width:60%;">Parameter</th>
                                <th>Nilai</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
            
            for (const param of params) {
                if (param.value === 'N/A') continue;
                outputHtml += `
                    <tr>
                        <td>${param.name}</td>
                        <td>${param.value}</td>
                    </tr>
                `;
            }
            
            outputHtml += `
                        </tbody>
                    </table>
                </div>
            `;
        }
        
        // Tampilkan tombol untuk ekspor hasil atau reset form
        outputHtml += `
            <div style="display:flex; gap:10px; margin-top:20px;">
                <button onclick="window.print()" class="btn" style="background-color:#f5f5f5; color:var(--text-secondary); flex:1;">
                    <i class="fas fa-print"></i> Cetak
                </button>
                <button onclick="document.getElementById('diagnosaForm').reset(); document.getElementById('hasilDiagnosa').style.display = 'none';" 
                        class="btn" style="background-color:#f5f5f5; color:var(--text-secondary); flex:1;">
                    <i class="fas fa-redo"></i> Reset
                </button>
            </div>
        `;
        
    resultsBody.innerHTML = outputHtml;
}

function fallbackDiagnosis(formData, hasilDiv) {
    // Logika diagnosa sederhana jika backend tidak tersedia
    const sistolik = parseInt(formData.sistolik) || 0;
    const diastolik = parseInt(formData.diastolik) || 0;
    const pembengkakan = formData.pembengkakan;
    
    let hasil = '';
    let riskLevel = '';
    let riskClass = '';
    
    // Gunakan tekanan sistolik sebagai parameter utama untuk diagnosa fallback
    if (sistolik >= 160 && pembengkakan === 'ya') {
        hasil = 'Kemungkinan besar preeklampsia berat. Segera konsultasikan ke dokter.';
        riskLevel = 'Risiko Tinggi';
        riskClass = 'danger';
    } else if (sistolik >= 140 && pembengkakan === 'ya') {
        hasil = 'Kemungkinan preeklampsia. Segera konsultasikan ke dokter.';
        riskLevel = 'Risiko Sedang-Tinggi';
        riskClass = 'warning';
    } else if (sistolik >= 140 || pembengkakan === 'ya') {
        hasil = 'Ada indikasi preeklampsia. Disarankan konsultasi ke dokter.';
        riskLevel = 'Risiko Sedang';
        riskClass = 'warning';
    } else if (sistolik >= 130) {
        hasil = 'Ada faktor risiko preeklampsia. Disarankan pemantauan oleh dokter.';
        riskLevel = 'Risiko Rendah-Sedang';
        riskClass = 'warning';
    } else {
        hasil = 'Tidak ada indikasi preeklampsia berdasarkan data dasar yang diinput.';
        riskLevel = 'Risiko Rendah';
        riskClass = 'success';
    }
    
    // Simulasi probabilitas berdasarkan tingkat risiko
    let probabilityClass1 = 0.1; // Default rendah
    if (riskClass === 'danger') {
        probabilityClass1 = 0.85;
    } else if (riskClass === 'warning') {
        probabilityClass1 = 0.45;
    }
    
    const backendData = {
        hasil: hasil + ' (Backend tidak tersedia, menggunakan logika sederhana)',
        risk_level: riskLevel,
        risk_class: riskClass,
        confidence: 0.6,
        probability_class_1: probabilityClass1,
        model_used: 'Fallback Logic'
    };
    
    const resultsBody = hasilDiv.querySelector('.results-body');
    displayResults(backendData, formData, resultsBody);
}