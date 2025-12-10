// ============================================
// SCAVENGER SURVIVOR - Game Logic
// ============================================

// ============================================
// GAME STATE MANAGEMENT
// ============================================

let gameState = {
    // Player stats
    day: 1,
    money: 50,
    health: 100,
    food: 2,
    water: 2,
    shelter: true,

    // Inventory
    inventory: [],
    inventoryWeight: 0,

    // Vehicle
    currentVehicle: 'walking', // walking, cart, bicycle, motorcycle, car, truck
    fuel: 0,
    vehicleProjects: [],

    // Location
    currentCity: 'surabaya',
    currentDistrict: null,
    currentSpot: null,

    // Exploration
    exploredSpots: {},

    // Game flow
    currentScreen: 'menu',
    timeOfDay: 'morning',
    currentEvent: null,

    // Market
    marketPrices: {},
    marketDemand: {}
};

// ============================================
// GAME DATA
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
                    { id: 'warehouse', name: 'Gudang Logistik Terbengkalai', risk: 'low', value: 'medium', type: 'industrial', totalItems: 40 }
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
                    { id: 'garage', name: 'Bengkel "Jaya Motor"', risk: 'medium', value: 'high', type: 'commercial', totalItems: 35 }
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
                    { id: 'container', name: 'Area Kontainer', risk: 'medium', value: 'high', type: 'industrial', totalItems: 55 }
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
                    { id: 'outdoor_shop', name: 'Toko Peralatan Outdoor', risk: 'medium', value: 'high', type: 'commercial', totalItems: 40 }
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

// ============================================
// UTILITY FUNCTIONS
// ============================================

function saveGame() {
    localStorage.setItem('scavenger_survivor_save', JSON.stringify(gameState));
    log('✓ Game tersimpan', 'amber');
}

function loadGame() {
    const saved = localStorage.getItem('scavenger_survivor_save');
    if (saved) {
        gameState = JSON.parse(saved);
        return true;
    }
    return false;
}

function initGame() {
    // Initialize market prices
    for (let itemId in ITEM_DATA) {
        gameState.marketPrices[itemId] = ITEM_DATA[itemId].basePrice;
        gameState.marketDemand[itemId] = 1.0;
    }

    // Initialize exploration data
    for (let cityId in WORLD_DATA) {
        const city = WORLD_DATA[cityId];
        for (let districtId in city.districts) {
            const district = city.districts[districtId];
            district.spots.forEach(spot => {
                const key = `${cityId}_${districtId}_${spot.id}`;
                gameState.exploredSpots[key] = {
                    discovered: 0,
                    items: []
                };
            });
        }
    }
}

function log(text, color = 'normal') {
    const logDiv = document.getElementById('game-log');
    const line = document.createElement('div');
    if (color === 'amber') line.className = 'amber';
    if (color === 'red') line.className = 'red';
    line.innerHTML = text;
    logDiv.appendChild(line);
    logDiv.scrollTop = logDiv.scrollHeight;
}

function clearLog() {
    document.getElementById('game-log').innerHTML = '';
}

function clearControls() {
    document.getElementById('control-panel').innerHTML = '';
}

function addButton(text, onClick, className = '') {
    const panel = document.getElementById('control-panel');
    const btn = document.createElement('button');
    btn.innerHTML = text;
    btn.onclick = onClick;
    if (className) btn.className = className;
    panel.appendChild(btn);
}

function updateStatsBar() {
    const vehicle = VEHICLE_DATA[gameState.currentVehicle];
    const statsDiv = document.getElementById('stats-bar');

    let healthColor = gameState.health > 50 ? '' : (gameState.health > 25 ? 'class="amber"' : 'class="red"');
    let moneyColor = gameState.money > 20 ? '' : 'class="red"';

    statsDiv.innerHTML = `
        <div class="stat-line">🗺️ <span class="amber">SCAVENGER SURVIVOR</span> - Hari ke-${gameState.day} | Waktu: ${gameState.timeOfDay.toUpperCase()}</div>
        <div class="stat-line">💰 Uang: $${gameState.money} <span ${moneyColor}></span> | ❤️ Kesehatan: ${gameState.health}/100 <span ${healthColor}></span></div>
        <div class="stat-line">🍞 Makanan: ${gameState.food} hari | 💧 Air: ${gameState.water} hari | ${gameState.shelter ? '🏠 Shelter: Ya' : '🚫 Shelter: Tidak'}</div>
        <div class="stat-line">${vehicle.icon} Kendaraan: ${vehicle.name} | 📦 Kapasitas: ${gameState.inventoryWeight.toFixed(1)}/${vehicle.capacity}kg | ⛽ Bensin: ${gameState.fuel}L</div>
    `;
}

function getRiskChance(risk) {
    const chances = { low: 0.1, medium: 0.3, high: 0.5, extreme: 0.7, very_high: 0.5, very_low: 0.05 };
    return chances[risk] || 0.3;
}

function getRandomItem(spotType) {
    const itemPool = {
        industrial: ['scrap_metal', 'copper_wire', 'engine_part', 'battery', 'plastic', 'screwdriver', 'saw'],
        residential: ['plastic', 'wood', 'food', 'water', 'medicine', 'flashlight'],
        commercial: ['battery', 'copper_wire', 'tire', 'chain', 'plastic', 'food', 'fuel_can']
    };

    const pool = itemPool[spotType] || itemPool.residential;
    const itemId = pool[Math.floor(Math.random() * pool.length)];

    // Rare chance for special items
    if (Math.random() < 0.05) {
        const specials = ['generator', 'medical_kit', 'radio'];
        return specials[Math.floor(Math.random() * specials.length)];
    }

    return itemId;
}

// ============================================
// GAME LOGIC
// ============================================

function startNewDay() {
    gameState.day++;
    gameState.timeOfDay = 'morning';
    gameState.currentEvent = null;

    // Daily costs
    gameState.food--;
    gameState.water--;

    // Health effects
    if (gameState.food < 0) {
        gameState.health -= 20;
        gameState.food = 0;
    }
    if (gameState.water < 0) {
        gameState.health -= 15;
        gameState.water = 0;
    }
    if (!gameState.shelter) {
        gameState.health -= 10;
    }

    // Health regeneration
    if (gameState.shelter && gameState.food > 0 && gameState.water > 0) {
        gameState.health = Math.min(100, gameState.health + 5);
    }

    // Random event (50% chance)
    if (Math.random() < 0.5) {
        gameState.currentEvent = EVENTS[Math.floor(Math.random() * EVENTS.length)];
    }

    // Update market prices
    updateMarketPrices();

    // Check game over
    if (gameState.health <= 0) {
        showGameOver('Kesehatan Anda mencapai 0. Anda tidak selamat di dunia pasca-apokalips.');
        return;
    }

    if (gameState.money < 18 && gameState.food <= 0 && gameState.water <= 0) {
        showGameOver('Anda kehabisan uang dan kebutuhan. Tidak ada harapan untuk bertahan.');
        return;
    }

    saveGame();
    showDailyScreen();
}

function updateMarketPrices() {
    for (let itemId in ITEM_DATA) {
        const base = ITEM_DATA[itemId].basePrice;
        const demand = gameState.marketDemand[itemId] || 1.0;
        const variance = 0.8 + Math.random() * 0.4; // 0.8 to 1.2
        gameState.marketPrices[itemId] = Math.floor(base * demand * variance);
    }

    // Apply event effects
    if (gameState.currentEvent && gameState.currentEvent.effects.priceMultiplier) {
        if (gameState.currentEvent.effects.priceMultiplier === 'all_1.2') {
            for (let itemId in gameState.marketPrices) {
                gameState.marketPrices[itemId] = Math.floor(gameState.marketPrices[itemId] * 1.2);
            }
        } else {
            for (let itemId in gameState.currentEvent.effects.priceMultiplier) {
                const mult = gameState.currentEvent.effects.priceMultiplier[itemId];
                gameState.marketPrices[itemId] = Math.floor(gameState.marketPrices[itemId] * mult);
            }
        }
    }
}

function exploreSpot(cityId, districtId, spot) {
    const key = `${cityId}_${districtId}_${spot.id}`;
    const progress = gameState.exploredSpots[key];

    if (progress.discovered >= spot.totalItems) {
        log('Lokasi ini sudah sepenuhnya dijelajahi!', 'amber');
        addButton('[K] Kembali', () => showSpotList(cityId, districtId));
        return;
    }

    clearLog();
    log(`🔦 Menjelajahi: ${spot.name}`, 'amber');
    log('───────────────────────────────────');

    // Check for danger
    const riskChance = getRiskChance(spot.risk);
    if (Math.random() < riskChance) {
        const dangers = [
            { text: 'Struktur bangunan runtuh!', damage: 15 },
            { text: 'Bertemu penjarah lain, kehilangan beberapa barang!', damage: 10, steal: true },
            { text: 'Terjebak perangkap lama!', damage: 20 },
            { text: 'Diserang hewan liar!', damage: 25 }
        ];
        const danger = dangers[Math.floor(Math.random() * dangers.length)];

        log(`⚠️ BAHAYA! ${danger.text}`, 'red');
        gameState.health -= danger.damage;
        log(`❤️ Kesehatan: -${danger.damage}`, 'red');

        if (danger.steal && gameState.inventory.length > 0) {
            const stolen = Math.floor(Math.random() * 3) + 1;
            for (let i = 0; i < stolen && gameState.inventory.length > 0; i++) {
                const idx = Math.floor(Math.random() * gameState.inventory.length);
                const item = gameState.inventory.splice(idx, 1)[0];
                gameState.inventoryWeight -= ITEM_DATA[item].weight;
                log(`📦 Kehilangan: ${ITEM_DATA[item].icon} ${ITEM_DATA[item].name}`, 'red');
            }
        }

        if (gameState.health <= 0) {
            showGameOver('Anda mengalami cedera fatal saat menjelajah.');
            return;
        }
    }

    // Find items
    const itemsFound = Math.floor(Math.random() * 3) + 2; // 2-4 items
    const vehicle = VEHICLE_DATA[gameState.currentVehicle];

    log(`\n📦 Barang yang ditemukan:`);

    const foundItems = [];
    const itemsTaken = []; // Track which items have been taken

    for (let i = 0; i < itemsFound; i++) {
        const itemId = getRandomItem(spot.type);
        const itemData = ITEM_DATA[itemId];
        const canTake = (gameState.inventoryWeight + itemData.weight) <= vehicle.capacity;

        foundItems.push({ itemId, itemData, canTake, taken: false });

        const status = canTake ? '✓' : '✗ (Terlalu berat)';
        log(`${i + 1}. ${itemData.icon} ${itemData.name} (${itemData.weight}kg) - $${gameState.marketPrices[itemId]} ${status}`);
    }

    progress.discovered++;

    log(`\n🎒 Inventory: ${gameState.inventoryWeight.toFixed(1)}/${vehicle.capacity}kg`);
    log(`📊 Progress: ${progress.discovered}/${spot.totalItems} item ditemukan`);

    updateStatsBar();
    clearControls();

    // Function to refresh the UI after picking an item
    function refreshExploreUI() {
        clearControls();

        // Re-add buttons for items not yet taken
        foundItems.forEach((item, idx) => {
            if (!item.taken) {
                // Re-check if can still take (capacity might have changed)
                const currentVehicle = VEHICLE_DATA[gameState.currentVehicle];
                const canStillTake = (gameState.inventoryWeight + item.itemData.weight) <= currentVehicle.capacity;

                if (canStillTake) {
                    addButton(`[${idx + 1}] Ambil ${item.itemData.name}`, () => {
                        // Add to inventory
                        gameState.inventory.push(item.itemId);
                        gameState.inventoryWeight += item.itemData.weight;
                        item.taken = true; // Mark as taken

                        // Log the action
                        log(`✓ Diambil: ${item.itemData.icon} ${item.itemData.name}`, 'amber');

                        // Update display
                        const vehicle = VEHICLE_DATA[gameState.currentVehicle];
                        clearLog();
                        log(`🔦 Menjelajahi: ${spot.name}`, 'amber');
                        log('───────────────────────────────────');
                        log(`\n📦 Barang yang ditemukan:`);

                        foundItems.forEach((fi, i) => {
                            const statusText = fi.taken ? '✓ DIAMBIL' :
                                ((gameState.inventoryWeight + fi.itemData.weight) <= vehicle.capacity ? '✓' : '✗ (Terlalu berat)');
                            log(`${i + 1}. ${fi.itemData.icon} ${fi.itemData.name} (${fi.itemData.weight}kg) - $${gameState.marketPrices[fi.itemId]} ${statusText}`);
                        });

                        log(`\n🎒 Inventory: ${gameState.inventoryWeight.toFixed(1)}/${vehicle.capacity}kg`);
                        log(`📊 Progress: ${progress.discovered}/${spot.totalItems} item ditemukan`);

                        updateStatsBar();
                        saveGame();

                        // Refresh the buttons
                        refreshExploreUI();
                    });
                } else {
                    // Show disabled button for overweight items
                    const btn = document.createElement('button');
                    btn.innerHTML = `[${idx + 1}] ${item.itemData.name} (Terlalu berat)`;
                    btn.disabled = true;
                    document.getElementById('control-panel').appendChild(btn);
                }
            }
        });

        // Add navigation buttons
        addButton('[K] Kembali', () => showSpotList(cityId, districtId));

        // Only allow exploring again if not fully explored
        if (progress.discovered < spot.totalItems) {
            addButton('[L] Jelajahi Lagi', () => exploreSpot(cityId, districtId, spot));
        }
    }

    // Initial button setup
    refreshExploreUI();

    saveGame();
}

// ============================================
// UI SCREENS
// ============================================

function showMainMenu() {
    gameState.currentScreen = 'menu';
    clearLog();
    clearControls();

    log('═══════════════════════════════════════════', 'amber');
    log('     🎮 SCAVENGER SURVIVOR', 'amber');
    log('  Post-Apocalyptic Survival Game', 'amber');
    log('═══════════════════════════════════════════', 'amber');
    log('');
    log('Dunia telah runtuh. Sebagai seorang pemulung,');
    log('tugasmu adalah bertahan hidup dengan mencari');
    log('barang bekas, memperbaiki kendaraan, dan');
    log('menjelajahi reruntuhan kota.');
    log('');
    log('🎯 Objektif:');
    log('• Bertahan hidup setiap hari');
    log('• Kumpulkan barang berharga');
    log('• Tingkatkan kendaraanmu');
    log('• Jelajahi seluruh peta');

    updateStatsBar();

    const hasSaveGame = localStorage.getItem('scavenger_survivor_save');

    addButton('🎮 Game Baru', () => {
        // Only ask confirmation if there's existing save
        if (hasSaveGame) {
            if (confirm('Mulai game baru? Progress yang ada akan hilang.')) {
                localStorage.removeItem('scavenger_survivor_save');
                location.reload();
            }
        } else {
            // Start game directly if no save exists
            showDailyScreen();
        }
    }, 'amber');

    if (hasSaveGame) {
        addButton('📂 Lanjutkan', () => {
            loadGame();
            showDailyScreen();
        });
    }
}

function showDailyScreen() {
    gameState.currentScreen = 'daily';
    clearLog();
    clearControls();

    log(`🗺️ HARI KE-${gameState.day} - Pukul 08:00`, 'amber');
    log('───────────────────────────────────');

    if (gameState.currentEvent) {
        log(`\n🎲 EVENT HARI INI: ${gameState.currentEvent.name}`, 'amber');
        log(gameState.currentEvent.description);

        if (gameState.currentEvent.effects.requireMedicine) {
            const hasMedicine = gameState.inventory.includes('medicine');
            if (!hasMedicine) {
                gameState.health += gameState.currentEvent.effects.healthPenalty;
                log(`❤️ Kesehatan: ${gameState.currentEvent.effects.healthPenalty}`, 'red');
            } else {
                log('✓ Anda menggunakan obat untuk mencegah sakit', 'amber');
                const medIdx = gameState.inventory.indexOf('medicine');
                gameState.inventory.splice(medIdx, 1);
                gameState.inventoryWeight -= ITEM_DATA.medicine.weight;
            }
        }
    }

    log(`\n📊 STATUS:`);
    log(`💰 Uang: $${gameState.money}`);
    log(`❤️ Kesehatan: ${gameState.health}/100`);
    log(`🍞 Makanan: ${gameState.food} hari`);
    log(`💧 Air: ${gameState.water} hari`);
    log(`🛏️ Shelter: ${gameState.shelter ? 'Ya' : 'Tidak'}`);

    const vehicle = VEHICLE_DATA[gameState.currentVehicle];
    log(`\n🚗 KENDARAAN:`);
    log(`${vehicle.icon} ${vehicle.name}`);
    log(`📦 Inventory: ${gameState.inventory.length} item (${gameState.inventoryWeight.toFixed(1)}/${vehicle.capacity}kg)`);
    log(`⛽ Bensin: ${gameState.fuel}L`);

    updateStatsBar();

    addButton('🗺️ Jelajahi', () => showWorldMap());
    addButton('🏪 Pasar', () => showMarket());
    addButton('📦 Inventory', () => showInventory());
    addButton('💤 Tidur (Hari Baru)', () => {
        if (confirm('Akhiri hari ini dan lanjut ke hari berikutnya?')) {
            startNewDay();
        }
    }, 'amber');
}

function showWorldMap() {
    gameState.currentScreen = 'world_map';
    clearLog();
    clearControls();

    log('🗺️ PETA DUNIA - Pilih Kota', 'amber');
    log('───────────────────────────────────');

    let cityIndex = 1;
    for (let cityId in WORLD_DATA) {
        const city = WORLD_DATA[cityId];
        const isCurrent = cityId === gameState.currentCity;
        const marker = isCurrent ? '📍' : '🏙️';

        log(`\n${cityIndex}. ${marker} ${city.name.toUpperCase()}${isCurrent ? ' (POSISI SAAT INI)' : ''}`);

        cityIndex++;
    }

    updateStatsBar();

    addButton('[1] Surabaya', () => {
        gameState.currentCity = 'surabaya';
        showCityMap('surabaya');
    });
    addButton('[2] Jakarta', () => {
        gameState.currentCity = 'jakarta';
        showCityMap('jakarta');
    });
    addButton('[3] Bandung', () => {
        gameState.currentCity = 'bandung';
        showCityMap('bandung');
    });
    addButton('[B] Kembali', () => showDailyScreen());
}

function showCityMap(cityId) {
    gameState.currentScreen = 'city_map';
    clearLog();
    clearControls();

    const city = WORLD_DATA[cityId];

    log(`📍 KOTA: ${city.name.toUpperCase()}`, 'amber');
    log('───────────────────────────────────');
    log('DAFTAR WILAYAH:\n');

    let districtIndex = 1;
    for (let districtId in city.districts) {
        const district = city.districts[districtId];

        // Calculate exploration progress
        let totalSpots = district.spots.length;
        let totalItems = 0;
        let discoveredItems = 0;

        district.spots.forEach(spot => {
            const key = `${cityId}_${districtId}_${spot.id}`;
            totalItems += spot.totalItems;
            discoveredItems += gameState.exploredSpots[key]?.discovered || 0;
        });

        const progress = totalItems > 0 ? Math.floor((discoveredItems / totalItems) * 100) : 0;
        const progressBar = '█'.repeat(Math.floor(progress / 10)) + '░'.repeat(10 - Math.floor(progress / 10));

        log(`${districtIndex}. ${district.name}`);
        log(`   [${progressBar}] ${progress}% dijelajahi`);
        log('');

        districtIndex++;
    }

    updateStatsBar();

    let btnIndex = 1;
    for (let districtId in city.districts) {
        const dist = districtId;
        addButton(`[${btnIndex}] ${city.districts[districtId].name}`, () => showSpotList(cityId, dist));
        btnIndex++;
    }

    addButton('[P] Peta Dunia', () => showWorldMap());
    addButton('[B] Kembali', () => showDailyScreen());
}

function showSpotList(cityId, districtId) {
    gameState.currentScreen = 'spot_list';
    clearLog();
    clearControls();

    const city = WORLD_DATA[cityId];
    const district = city.districts[districtId];

    log(`🔍 WILAYAH: ${district.name}`, 'amber');
    log('───────────────────────────────────');
    log('SPOT TERSEDIA:\n');

    district.spots.forEach((spot, idx) => {
        const key = `${cityId}_${districtId}_${spot.id}`;
        const progress = gameState.exploredSpots[key];
        const percent = Math.floor((progress.discovered / spot.totalItems) * 100);

        log(`${idx + 1}. ${spot.name}`);
        log(`   Risk: ${spot.risk.toUpperCase()} | Value: ${spot.value.toUpperCase()}`);
        log(`   Dijelajahi: ${percent}% | Items: ${progress.discovered}/${spot.totalItems}`);
        log('');
    });

    updateStatsBar();

    district.spots.forEach((spot, idx) => {
        const blocked = gameState.currentEvent?.effects.blockedDistrict === districtId;
        if (!blocked) {
            addButton(`[${idx + 1}] ${spot.name}`, () => exploreSpot(cityId, districtId, spot));
        }
    });

    if (gameState.currentEvent?.effects.blockedDistrict === districtId) {
        log('⚠️ Wilayah ini tidak dapat diakses karena event!', 'red');
    }

    addButton('[B] Kembali', () => showCityMap(cityId));
}

function showMarket() {
    gameState.currentScreen = 'market';
    clearLog();
    clearControls();

    log('🏪 PASAR - "PAK DARMIN"', 'amber');
    log('───────────────────────────────────');
    log('"Mau jual apa hari ini, Nak?"\n');

    // Show inventory items that can be sold
    log('📦 BARANG YANG BISA DIJUAL:');

    const sellableItems = {};
    gameState.inventory.forEach(itemId => {
        sellableItems[itemId] = (sellableItems[itemId] || 0) + 1;
    });

    let totalValue = 0;
    let itemIndex = 1;
    for (let itemId in sellableItems) {
        const qty = sellableItems[itemId];
        const price = gameState.marketPrices[itemId];
        const total = price * qty;
        totalValue += total;

        log(`${itemIndex}. ${ITEM_DATA[itemId].icon} ${ITEM_DATA[itemId].name} x${qty} → $${price}/unit = $${total}`);
        itemIndex++;
    }

    if (totalValue > 0) {
        log(`\n💰 Total nilai jika jual semua: $${totalValue}`, 'amber');
    } else {
        log('(Tidak ada barang untuk dijual)');
    }

    log('\n🛒 BELI KEBUTUHAN:');
    log(`1. 🍞 Makanan (2 hari) - $10`);
    log(`2. 💧 Air (2 hari) - $6`);
    log(`3. 🏠 Sewa Shelter (1 malam) - $10`);
    log(`4. 💊 Obat (+30 HP) - $${gameState.marketPrices.medicine}`);
    log(`5. ⛽ Bensin (10L) - $${gameState.marketPrices.fuel_can}`);

    updateStatsBar();

    if (totalValue > 0) {
        addButton('💰 Jual Semua', () => {
            gameState.money += totalValue;
            gameState.inventory = [];
            gameState.inventoryWeight = 0;
            log(`\n✓ Semua barang terjual! +$${totalValue}`, 'amber');
            updateStatsBar();
            saveGame();

            setTimeout(() => showMarket(), 1000);
        });
    }

    addButton('🍞 Beli Makanan ($10)', () => {
        if (gameState.money >= 10) {
            gameState.money -= 10;
            gameState.food += 2;
            log('✓ Membeli makanan untuk 2 hari', 'amber');
            updateStatsBar();
            saveGame();
        } else {
            log('✗ Uang tidak cukup!', 'red');
        }
    });

    addButton('💧 Beli Air ($6)', () => {
        if (gameState.money >= 6) {
            gameState.money -= 6;
            gameState.water += 2;
            log('✓ Membeli air untuk 2 hari', 'amber');
            updateStatsBar();
            saveGame();
        } else {
            log('✗ Uang tidak cukup!', 'red');
        }
    });

    addButton('🏠 Sewa Shelter ($10)', () => {
        if (gameState.money >= 10) {
            gameState.money -= 10;
            gameState.shelter = true;
            log('✓ Sewa shelter untuk 1 malam', 'amber');
            updateStatsBar();
            saveGame();
        } else {
            log('✗ Uang tidak cukup!', 'red');
        }
    });

    addButton('[B] Kembali', () => showDailyScreen());
}

function showInventory() {
    gameState.currentScreen = 'inventory';
    clearLog();
    clearControls();

    const vehicle = VEHICLE_DATA[gameState.currentVehicle];

    log('📦 INVENTORY', 'amber');
    log('───────────────────────────────────');
    log(`🚗 Kendaraan: ${vehicle.icon} ${vehicle.name}`);
    log(`📊 Kapasitas: ${gameState.inventoryWeight.toFixed(1)}/${vehicle.capacity}kg\n`);

    if (gameState.inventory.length === 0) {
        log('(Inventory kosong)');
    } else {
        const itemCount = {};
        gameState.inventory.forEach(itemId => {
            itemCount[itemId] = (itemCount[itemId] || 0) + 1;
        });

        let idx = 1;
        for (let itemId in itemCount) {
            const item = ITEM_DATA[itemId];
            const qty = itemCount[itemId];
            const weight = item.weight * qty;
            const value = gameState.marketPrices[itemId] * qty;

            log(`${idx}. ${item.icon} ${item.name} x${qty}`);
            log(`   Berat: ${weight}kg | Nilai: $${value}`);
            idx++;
        }
    }

    updateStatsBar();
    addButton('[B] Kembali', () => showDailyScreen());
}

function showGameOver(reason) {
    clearLog();
    clearControls();

    log('═══════════════════════════════════', 'red');
    log('         💀 GAME OVER', 'red');
    log('═══════════════════════════════════', 'red');
    log('');
    log(reason, 'red');
    log('');
    log(`📊 STATISTIK AKHIR:`);
    log(`• Bertahan selama: ${gameState.day} hari`);
    log(`• Uang terkumpul: $${gameState.money}`);
    log(`• Item dikumpulkan: ${gameState.inventory.length}`);
    log(`• Kendaraan: ${VEHICLE_DATA[gameState.currentVehicle].name}`);

    addButton('🔄 Main Lagi', () => {
        localStorage.removeItem('scavenger_survivor_save');
        location.reload();
    }, 'amber');
}

// ============================================
// GAME INITIALIZATION
// ============================================

window.onload = function () {
    const hasSave = loadGame();
    if (!hasSave) {
        initGame();
    }
    showMainMenu();
};
