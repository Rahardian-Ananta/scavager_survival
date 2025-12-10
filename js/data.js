// ============================================
// GAME DATA - All static game data
// ============================================

const VEHICLE_DATA = {
    walking: { name: '🎒 Jalan Kaki', capacity: 20, fuel: 0, range: 5, speed: 5, icon: '🎒' },
    cart: { name: '🛒 Gerobak', capacity: 40, fuel: 0, range: 15, speed: 10, icon: '🛒' },
    bicycle: { name: '🚲 Sepeda', capacity: 80, fuel: 0, range: 15, speed: 15, icon: '🚲' },
    motorcycle: { name: '🏍️ Motor', capacity: 100, fuel: 1, range: 50, speed: 40, icon: '🏍️' },
    car: { name: '🚗 Mobil', capacity: 300, fuel: 2, range: 200, speed: 60, icon: '🚗' },
    truck: { name: '🚚 Truk', capacity: 1000, fuel: 3, range: 300, speed: 50, icon: '🚚' }
};

const ITEM_DATA = {
    // Materials
    scrap_metal: { name: 'Besi Tua', category: 'material', weight: 5, basePrice: 8, icon: '🔩' },
    copper_wire: { name: 'Kabel Tembaga', category: 'material', weight: 3, basePrice: 12, icon: '🔌' },
    plastic: { name: 'Plastik', category: 'material', weight: 2, basePrice: 5, icon: '♻️' },
    wood: { name: 'Kayu', category: 'material', weight: 4, basePrice: 6, icon: '🪵' },

    // Vehicle Parts
    engine_part: { name: 'Komponen Mesin', category: 'part', weight: 8, basePrice: 25, icon: '⚙️' },
    battery: { name: 'Aki', category: 'part', weight: 6, basePrice: 20, icon: '🔋' },
    tire: { name: 'Ban', category: 'part', weight: 10, basePrice: 15, icon: '⚫' },
    chain: { name: 'Rantai', category: 'part', weight: 3, basePrice: 10, icon: '⛓️' },

    // Consumables
    food: { name: 'Makanan', category: 'consumable', weight: 1, basePrice: 5, icon: '🍞' },
    water: { name: 'Air', category: 'consumable', weight: 2, basePrice: 3, icon: '💧' },
    medicine: { name: 'Obat', category: 'consumable', weight: 0.5, basePrice: 20, icon: '💊' },
    fuel_can: { name: 'Bensin (10L)', category: 'consumable', weight: 10, basePrice: 15, icon: '⛽' },

    // Tools
    screwdriver: { name: 'Obeng', category: 'tool', weight: 1, basePrice: 15, icon: '🔧' },
    saw: { name: 'Gergaji', category: 'tool', weight: 3, basePrice: 25, icon: '🪚' },
    flashlight: { name: 'Senter', category: 'tool', weight: 1, basePrice: 10, icon: '🔦' },

    // Special
    generator: { name: 'Generator', category: 'special', weight: 50, basePrice: 300, icon: '🏭' },
    medical_kit: { name: 'Kotak P3K', category: 'special', weight: 5, basePrice: 150, icon: '🏥' },
    radio: { name: 'Radio', category: 'special', weight: 3, basePrice: 200, icon: '📻' }
};

const WORLD_DATA = {
    surabaya: {
        name: 'Surabaya Reruntuhan',
        districts: {
            industrial: {
                name: '🏭 Kawasan Industri',
                spots: [
                    { id: 'factory_auto', name: 'Pabrik Otomotif "Mobil Jaya"', risk: 'medium', value: 'high', type: 'industrial', totalItems: 50 },
                    { id: 'factory_elec', name: 'Pabrik Elektronik "Cahaya"', risk: 'high', value: 'very_high', type: 'industrial', totalItems: 30 },
                    { id: 'warehouse', name: 'Gudang Logistik Terbengkalai', risk: 'low', value: 'medium', type: 'industrial', totalItems: 40 },
                    {
                        id: 'transit_downtown',
                        name: '🚗 Perjalanan ke Pusat Kota',
                        type: 'transit',
                        destination: 'Surabaya - Pusat Kota',
                        destinationId: 'surabaya_downtown',
                        distance: 15,
                        trainCost: 20
                    }
                ]
            },
            residential: {
                name: '🏘️ Permukiman Tua',
                spots: [
                    { id: 'apartment', name: 'Apartemen "Griya Asri"', risk: 'low', value: 'low', type: 'residential', totalItems: 35 },
                    { id: 'houses', name: 'Perumahan "Harapan Jaya"', risk: 'medium', value: 'medium', type: 'residential', totalItems: 45 },
                    { id: 'school', name: 'Sekolah SDN 5', risk: 'low', value: 'low', type: 'residential', totalItems: 25 }
                ]
            },
            downtown: {
                name: '🏬 Pusat Kota',
                spots: [
                    { id: 'mall', name: 'Mall "Plaza Rakyat"', risk: 'high', value: 'high', type: 'commercial', totalItems: 60 },
                    { id: 'market', name: 'Pasar Tradisional', risk: 'medium', value: 'medium', type: 'commercial', totalItems: 40 },
                    { id: 'garage', name: 'Bengkel "Jaya Motor"', risk: 'medium', value: 'high', type: 'commercial', totalItems: 35 },
                    { id: 'shop', name: 'Toko "Pak Darmin"', risk: 'very_low', value: 'low', type: 'shop', totalItems: 0 },
                    {
                        id: 'transit_industrial',
                        name: '🚗 Perjalanan ke Kawasan Industri',
                        type: 'transit',
                        destination: 'Surabaya - Kawasan Industri',
                        destinationId: 'surabaya_industrial',
                        distance: 15,
                        trainCost: 20
                    },
                    {
                        id: 'transit_jakarta',
                        name: '🚗 Perjalanan ke Jakarta Pelabuhan',
                        type: 'transit',
                        destination: 'Jakarta - Kawasan Pelabuhan',
                        destinationId: 'jakarta_port',
                        distance: 50,
                        trainCost: 80
                    }
                ]
            }
        }
    },
    jakarta: {
        name: 'Jakarta Utara',
        districts: {
            port: {
                name: '🚢 Kawasan Pelabuhan',
                spots: [
                    { id: 'port_warehouse', name: 'Gudang Pelabuhan Tanjung Priok', risk: 'high', value: 'very_high', type: 'industrial', totalItems: 70 },
                    { id: 'shipyard', name: 'Galangan Kapal', risk: 'extreme', value: 'extreme', type: 'industrial', totalItems: 50 },
                    { id: 'container', name: 'Area Kontainer', risk: 'medium', value: 'high', type: 'industrial', totalItems: 55 },
                    { id: 'shop', name: 'Toko "Haji Usman"', risk: 'very_low', value: 'low', type: 'shop', totalItems: 0 },
                    {
                        id: 'transit_surabaya',
                        name: '🚗 Perjalanan ke Surabaya Pusat Kota',
                        type: 'transit',
                        destination: 'Surabaya - Pusat Kota',
                        destinationId: 'surabaya_downtown',
                        distance: 50,
                        trainCost: 80
                    },
                    {
                        id: 'transit_bandung',
                        name: '🚗 Perjalanan ke Bandung Pegunungan',
                        type: 'transit',
                        destination: 'Bandung - Area Pegunungan',
                        destinationId: 'bandung_mountain',
                        distance: 80,
                        trainCost: 120
                    }
                ]
            }
        }
    },
    bandung: {
        name: 'Bandung Puncak',
        districts: {
            mountain: {
                name: '🏔️ Area Pegunungan',
                spots: [
                    { id: 'resort', name: 'Resort "Villa Cemara"', risk: 'low', value: 'medium', type: 'residential', totalItems: 30 },
                    { id: 'outdoor_shop_exp', name: 'Toko Peralatan Outdoor', risk: 'medium', value: 'high', type: 'commercial', totalItems: 40 },
                    { id: 'shop', name: 'Shelter "Warung Bu Ijah"', risk: 'very_low', value: 'low', type: 'shop', totalItems: 0 },
                    {
                        id: 'transit_jakarta',
                        name: '🚗 Perjalanan ke Jakarta Pelabuhan',
                        type: 'transit',
                        destination: 'Jakarta - Kawasan Pelabuhan',
                        destinationId: 'jakarta_port',
                        distance: 80,
                        trainCost: 120
                    }
                ]
            }
        }
    }
};

const EVENTS = [
    {
        id: 'acid_rain',
        name: 'Hujan Asam',
        description: 'Hujan asam turun. Tidak bisa keluar sebelum jam 10:00',
        effects: { priceMultiplier: { scrap_metal: 1.3 }, healthPenalty: -10 }
    },
    {
        id: 'gang_arrival',
        name: 'Geng Baru Masuk',
        description: 'Geng baru menguasai area. Harga barang naik 20%',
        effects: { priceMultiplier: 'all_1.2' }
    },
    {
        id: 'major_discovery',
        name: 'Penemuan Besar',
        description: 'Ada kabar penemuan barang berharga di suatu lokasi',
        effects: { bonusItems: 5 }
    },
    {
        id: 'disease',
        name: 'Wabah Sakit',
        description: 'Wabah menyebar. Butuh obat atau kesehatan berkurang',
        effects: { requireMedicine: true, healthPenalty: -30 }
    },
    {
        id: 'flood',
        name: 'Banjir Bandang',
        description: 'Banjir melanda area rendah. Beberapa lokasi tidak dapat diakses',
        effects: { blockedDistrict: 'residential' }
    }
];

const CITY_ITEMS = {
    surabaya: {
        common: ['scrap_metal', 'plastic', 'copper_wire', 'engine_part', 'battery', 'tire', 'screwdriver'],
        rare: ['generator', 'medical_kit']
    },
    jakarta: {
        common: ['copper_wire', 'engine_part', 'tire', 'chain', 'fuel_can', 'battery', 'saw'],
        rare: ['radio', 'generator']
    },
    bandung: {
        common: ['wood', 'plastic', 'flashlight', 'medicine', 'food', 'chain', 'screwdriver'],
        rare: ['medical_kit', 'radio']
    }
};

