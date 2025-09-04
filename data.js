// Database dosis pupuk dan pestisida per hektar
const dosisData = {
    pupuk: {
        padi: {
            bibit: { urea: 25, npk: 50, tsp: 37.5, kcl: 40 },
            vegetatif: { urea: 50, npk: 100, tsp: 75, kcl: 80 },
            generatif: { urea: 30, npk: 50, tsp: 50, kcl: 50 }
        },
        jagung: {
            bibit: { urea: 62.5, npk: 75, tsp: 37.5, kcl: 25 },
            vegetatif: { urea: 125, npk: 150, tsp: 75, kcl: 50 },
            generatif: { urea: 62.5, npk: 75, tsp: 37.5, kcl: 25 }
        },
        cabai: {
            bibit: { urea: 50, npk: 100, tsp: 37.5, kcl: 37.5 },
            vegetatif: { urea: 100, npk: 200, tsp: 75, kcl: 75 },
            generatif: { urea: 50, npk: 100, tsp: 37.5, kcl: 37.5 }
        },
        tomat: {
            bibit: { urea: 50, npk: 75, tsp: 50, kcl: 25 },
            vegetatif: { urea: 100, npk: 150, tsp: 100, kcl: 50 },
            generatif: { urea: 50, npk: 75, tsp: 50, kcl: 25 }
        },
        kangkung: {
            bibit: { urea: 25, npk: 50, tsp: 25, kcl: 25 },
            vegetatif: { urea: 50, npk: 100, tsp: 50, kcl: 50 },
            generatif: { urea: 25, npk: 50, tsp: 25, kcl: 25 }
        }
    },
    pestisida: {
        padi: {
            bibit: { insektisida: 0.3, fungisida: 0.4, herbisida: 0.2 },
            vegetatif: { insektisida: 0.5, fungisida: 0.6, herbisida: 0.3 },
            generatif: { insektisida: 0.4, fungisida: 0.5, herbisida: 0.2 }
        },
        jagung: {
            bibit: { insektisida: 0.4, fungisida: 0.5, herbisida: 0.3 },
            vegetatif: { insektisida: 0.6, fungisida: 0.7, herbisida: 0.4 },
            generatif: { insektisida: 0.5, fungisida: 0.6, herbisida: 0.3 }
        },
        cabai: {
            bibit: { insektisida: 0.5, fungisida: 0.6, herbisida: 0.2 },
            vegetatif: { insektisida: 0.8, fungisida: 0.9, herbisida: 0.3 },
            generatif: { insektisida: 0.6, fungisida: 0.7, herbisida: 0.2 }
        },
        tomat: {
            bibit: { insektisida: 0.4, fungisida: 0.6, herbisida: 0.2 },
            vegetatif: { insektisida: 0.7, fungisida: 0.8, herbisida: 0.3 },
            generatif: { insektisida: 0.5, fungisida: 0.7, herbisida: 0.2 }
        },
        kangkung: {
            bibit: { insektisida: 0.3, fungisida: 0.3, herbisida: 0.2 },
            vegetatif: { insektisida: 0.5, fungisida: 0.5, herbisida: 0.3 },
            generatif: { insektisida: 0.4, fungisida: 0.4, herbisida: 0.2 }
        }
    }
};

// Harga estimasi per unit (Rupiah)
const hargaData = {
    pupuk: {
        urea: 2750,      // per kg
        npk: 3750,       // per kg
        tsp: 3250,       // per kg
        kcl: 4250        // per kg
    },
    pestisida: {
        insektisida: 85000,  // per liter
        fungisida: 95000,    // per liter
        herbisida: 75000     // per liter
    }
};

// Data rekomendasi berdasarkan kondisi tanaman
const rekomendasiData = {
    pupuk: {
        padi: {
            bibit: {
                tips: [
                    "Aplikasikan pupuk dasar 7 hari sebelum tanam",
                    "Campurkan dengan tanah pada kedalaman 10-15 cm",
                    "Pastikan pH tanah antara 5.5-7.0"
                ],
                peringatan: [
                    "Jangan berlebihan memberikan nitrogen pada fase ini",
                    "Hindari pemupukan saat hujan deras"
                ]
            },
            vegetatif: {
                tips: [
                    "Bagi aplikasi pupuk menjadi 2-3 kali",
                    "Aplikasikan setelah penyiangan",
                    "Jarak aplikasi 7-10 hari"
                ],
                peringatan: [
                    "Perhatikan gejala kelebihan nitrogen",
                    "Sesuaikan dengan kondisi air sawah"
                ]
            },
            generatif: {
                tips: [
                    "Fokus pada pupuk P dan K",
                    "Kurangi nitrogen berlebih",
                    "Aplikasikan saat pembentukan malai"
                ],
                peringatan: [
                    "Hentikan pemupukan N 2 minggu sebelum panen",
                    "Perhatikan kadar air sawah"
                ]
            }
        },
        jagung: {
            bibit: {
                tips: [
                    "Aplikasikan pupuk di lubang tanam",
                    "Campurkan dengan pupuk organik",
                    "Jarak 5 cm dari benih"
                ],
                peringatan: [
                    "Jangan langsung mengenai benih",
                    "Siram setelah aplikasi"
                ]
            },
            vegetatif: {
                tips: [
                    "Aplikasi bertahap setiap 2-3 minggu",
                    "Aplikasikan di sekitar batang",
                    "Tutup dengan tanah tipis"
                ],
                peringatan: [
                    "Hindari aplikasi saat kemarau panjang",
                    "Perhatikan tanda defisiensi hara"
                ]
            },
            generatif: {
                tips: [
                    "Tingkatkan kalium untuk pengisian biji",
                    "Aplikasikan saat pembentukan tongkol",
                    "Perhatikan kebutuhan air"
                ],
                peringatan: [
                    "Jangan terlambat aplikasi",
                    "Sesuaikan dengan curah hujan"
                ]
            }
        },
        cabai: {
            bibit: {
                tips: [
                    "Gunakan pupuk dengan kadar P tinggi",
                    "Aplikasikan pada media semai",
                    "Perhatikan EC media tanam"
                ],
                peringatan: [
                    "Konsentrasi jangan terlalu tinggi",
                    "Monitoring pertumbuhan akar"
                ]
            },
            vegetatif: {
                tips: [
                    "Aplikasi rutin setiap minggu",
                    "Seimbangkan N-P-K",
                    "Perhatikan drainage"
                ],
                peringatan: [
                    "Hindari kelebihan nitrogen",
                    "Perhatikan pH tanah"
                ]
            },
            generatif: {
                tips: [
                    "Tingkatkan K dan Ca",
                    "Kurangi nitrogen",
                    "Aplikasi foliar untuk K"
                ],
                peringatan: [
                    "Hindari stress air",
                    "Perhatikan serangan hama"
                ]
            }
        },
        tomat: {
            bibit: {
                tips: [
                    "Pupuk starter dengan P tinggi",
                    "Aplikasi di lubang tanam",
                    "Tambahkan kapur jika perlu"
                ],
                peringatan: [
                    "Jangan berlebihan aplikasi N",
                    "Monitor pH tanah"
                ]
            },
            vegetatif: {
                tips: [
                    "Aplikasi bertahap dan merata",
                    "Kombinasi dengan pupuk organik",
                    "Perhatikan kebutuhan Ca"
                ],
                peringatan: [
                    "Hindari aplikasi saat hujan",
                    "Perhatikan gejala defisiensi"
                ]
            },
            generatif: {
                tips: [
                    "Fokus pada K dan Ca",
                    "Aplikasi foliar untuk mikro",
                    "Atur keseimbangan air"
                ],
                peringatan: [
                    "Hindari fluktuasi air",
                    "Monitor kualitas buah"
                ]
            }
        },
        kangkung: {
            bibit: {
                tips: [
                    "Pupuk dasar organik",
                    "N dalam jumlah sedang",
                    "Aplikasi sebelum tanam"
                ],
                peringatan: [
                    "Hindari genangan air berlebih",
                    "Perhatikan aerasi tanah"
                ]
            },
            vegetatif: {
                tips: [
                    "Aplikasi N secara bertahap",
                    "Sesuaikan dengan sistem tanam",
                    "Panen bertahap setiap 25-30 hari"
                ],
                peringatan: [
                    "Jangan aplikasi berlebihan",
                    "Perhatikan kualitas air"
                ]
            },
            generatif: {
                tips: [
                    "Kurangi pemupukan",
                    "Fokus pada kualitas daun",
                    "Panen tepat waktu"
                ],
                peringatan: [
                    "Hindari over fertilize",
                    "Perhatikan residu"
                ]
            }
        }
    },
    pestisida: {
        umum: {
            tips: [
                "Aplikasikan pada pagi hari (06:00-09:00) atau sore (16:00-18:00)",
                "Gunakan APD lengkap saat aplikasi",
                "Ikuti dosis dan konsentrasi yang dianjurkan",
                "Hindari aplikasi saat hujan atau angin kencang",
                "Rotasi bahan aktif untuk mencegah resistensi",
                "Perhatikan masa tunggu (PHI) sebelum panen",
                "Simpan pestisida di tempat aman dan kering",
                "Bersihkan alat semprot setelah digunakan"
            ],
            peringatan: [
                "Jangan melebihi dosis maksimal",
                "Hindari pencampuran dengan bahan yang tidak kompatibel",
                "Jangan aplikasi saat tanaman stress",
                "Perhatikan kondisi beneficial organism",
                "Hindari aplikasi berulang dengan bahan aktif sama",
                "Jangan membuang kemasan sembarangan",
                "Konsultasikan dengan ahli jika ada keraguan"
            ]
        },
        insektisida: {
            khusus: [
                "Identifikasi hama target sebelum aplikasi",
                "Gunakan sistem monitoring hama",
                "Perhatikan stadium perkembangan hama",
                "Kombinasikan dengan pengendalian hayati"
            ]
        },
        fungisida: {
            khusus: [
                "Aplikasi preventif lebih efektif",
                "Perhatikan kelembaban dan cuaca",
                "Rotasi kelompok fungisida",
                "Monitor resistensi patogen"
            ]
        },
        herbisida: {
            khusus: [
                "Identifikasi jenis gulma target",
                "Perhatikan stadium pertumbuhan gulma",
                "Lindungi tanaman utama dari drift",
                "Aplikasi pada kondisi cuaca stabil"
            ]
        }
    }
};

// Data supplier dan toko terdekat (simulasi)
const supplierData = [
    {
        nama: "Toko Tani Sejahtera",
        alamat: "Jl. Raya Pertanian No. 123",
        telepon: "0812-3456-7890",
        produk: ["urea", "npk", "tsp", "kcl", "insektisida", "fungisida"],
        rating: 4.5,
        jarak: 2.3 // km
    },
    {
        nama: "CV. Pupuk Nusantara",
        alamat: "Jl. Mawar No. 45",
        telepon: "0813-2345-6789",
        produk: ["urea", "npk", "herbisida", "fungisida"],
        rating: 4.2,
        jarak: 3.7
    },
    {
        nama: "UD. Berkah Tani",
        alamat: "Pasar Induk Blok B-12",
        telepon: "0814-1234-5678",
        produk: ["npk", "tsp", "kcl", "insektisida", "herbisida"],
        rating: 4.0,
        jarak: 5.1
    },
    {
        nama: "Koperasi Tani Maju",
        alamat: "Desa Sumber Rejeki",
        telepon: "0815-9876-5432",
        produk: ["urea", "npk", "tsp", "kcl", "fungisida"],
        rating: 4.7,
        jarak: 1.8
    }
];

// Data cuaca simulasi
const weatherData = {
    current: {
        temperature: 28,
        humidity: 75,
        windSpeed: 12,
        condition: "cerah",
        recommendation: "Kondisi baik untuk aplikasi pupuk dan pestisida"
    },
    forecast: [
        { day: "Besok", condition: "cerah", temp: 29, rain: 0 },
        { day: "Lusa", condition: "berawan", temp: 27, rain: 20 },
        { day: "3 hari", condition: "hujan ringan", temp: 25, rain: 60 }
    ]
};

// Konversi dan konstanta
const konversiData = {
    area: {
        "m2_to_ha": 0.0001,
        "ha_to_m2": 10000
    },
    volume: {
        "ml_to_l": 0.001,
        "l_to_ml": 1000
    },
    weight: {
        "g_to_kg": 0.001,
        "kg_to_g": 1000,
        "kg_to_ton": 0.001,
        "ton_to_kg": 1000
    }
};

// Batas maksimal dosis aman
const batasAmanData = {
    pupuk: {
        urea: 300,      // kg/ha maksimal
        npk: 500,       // kg/ha maksimal
        tsp: 200,       // kg/ha maksimal
        kcl: 150        // kg/ha maksimal
    },
    pestisida: {
        insektisida: 2.0,   // liter/ha maksimal
        fungisida: 2.5,     // liter/ha maksimal
        herbisida: 3.0      // liter/ha maksimal
    }
};

// Template untuk laporan PDF
const templateLaporan = {
    header: {
        logo: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTMyIDhMMTYgMjRWNTZINDhWMjRMMzIgOFoiIGZpbGw9IiM0YTdjNTkiLz4KPHN2Zz4K",
        title: "LAPORAN KEBUTUHAN PUPUK & PESTISIDA",
        subtitle: "Dinas Pangan Tanaman dan Holtikultura",
        address: "Jl. Raya Pertanian No. 1, Kota/Kabupaten"
    },
    footer: {
        text: "Dokumen ini dibuat secara otomatis oleh sistem kalkulator",
        disclaimer: "Data perhitungan berdasarkan standar dosis yang berlaku"
    }
};

// Export untuk digunakan di file lain
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        dosisData,
        hargaData,
        rekomendasiData,
        supplierData,
        weatherData,
        konversiData,
        batasAmanData,
        templateLaporan
    };
}