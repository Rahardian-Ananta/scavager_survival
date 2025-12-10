// ============================================
// UI SCREENS - All game screen rendering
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
        if (hasSaveGame) {
            if (confirm('Mulai game baru? Progress yang ada akan hilang.')) {
                localStorage.removeItem('scavenger_survivor_save');
                location.reload();
            }
        } else {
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

    // Show current location
    if (gameState.lastLocation && gameState.lastLocation.cityId && gameState.lastLocation.districtId) {
        const city = WORLD_DATA[gameState.lastLocation.cityId];
        const district = city.districts[gameState.lastLocation.districtId];
        log(`\n📍 LOKASI SAAT INI:`, 'amber');
        log(`🔍 ${city.name.toUpperCase()}`);
        log(`   WILAYAH: ${district.name}`);
    }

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

    const vehicle = VEHICLE_DATA[gameState.currentVehicle];
    log(`\n🚗 KENDARAAN:`);
    log(`${vehicle.icon} ${vehicle.name}`);
    log(`📦 Inventory: ${gameState.inventory.length} item (${gameState.inventoryWeight.toFixed(1)}/${vehicle.capacity}kg)`);
    log(`⛽ Bensin: ${gameState.fuel}L`);

    updateStatsBar();

    // Direct access to current location instead of world map
    if (gameState.lastLocation && gameState.lastLocation.cityId && gameState.lastLocation.districtId) {
        addButton('🔍 Ke Lokasi Saat Ini', () => showCurrentLocation());
    } else {
        // Fallback if no location set
        addButton('🗺️ Jelajahi', () => showWorldMap());
    }

    addButton('📊 Status', () => showStatus(() => showDailyScreen()));
    addButton('📦 Inventory', () => showInventoryWithReturn(() => showDailyScreen()));
    addButton('💤 Istirahat', () => showRestUI('daily', () => showDailyScreen()));
    addButton('⏭️ Skip Hari', () => {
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

    addGlobalNavigation('world_map');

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

        let totalItems = 0;
        let discoveredItems = 0;

        district.spots.forEach(spot => {
            if (spot.type !== 'shop') {
                const key = `${cityId}_${districtId}_${spot.id}`;
                totalItems += spot.totalItems;
                discoveredItems += gameState.exploredSpots[key]?.discovered || 0;
            }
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

    addGlobalNavigation('city_map');

    addButton('[P] Peta Dunia', () => showWorldMap());
    addButton('[B] Kembali', () => showDailyScreen());
}

function showSpotList(cityId, districtId) {
    gameState.currentScreen = 'spot_list';
    clearLog();
    clearControls();

    const city = WORLD_DATA[cityId];
    const district = city.districts[districtId];

    // NEW FORMAT: City name + District name
    log(`🔍 ${city.name.toUpperCase()}`, 'amber');
    log(`      WILAYAH: ${district.name}`, 'amber');
    log('───────────────────────────────────');
    log('SPOT TERSEDIA:\n');

    district.spots.forEach((spot, idx) => {
        const key = `${cityId}_${districtId}_${spot.id}`;

        if (spot.type === 'shop') {
            log(`${idx + 1}. 🏪 ${spot.name}`);
            log(`   Type: TOKO/SHELTER`);
            log('');
        } else {
            const progress = gameState.exploredSpots[key];
            const percent = progress ? Math.floor((progress.discovered / spot.totalItems) * 100) : 0;

            log(`${idx + 1}. ${spot.name}`);
            log(`   Risk: ${spot.risk.toUpperCase()} | Value: ${spot.value.toUpperCase()}`);
            log(`   Dijelajahi: ${percent}% | Items: ${progress ? progress.discovered : 0}/${spot.totalItems}`);
            log('');
        }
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

    addGlobalNavigation('spot_list');

    addButton('[B] Kembali', () => showCityMap(cityId));
}

// NEW: Node-based navigation with pagination
function showCurrentLocation() {
    gameState.currentScreen = 'current_location';
    clearLog();
    clearControls();

    // Ensure location is set
    if (!gameState.lastLocation || !gameState.lastLocation.cityId || !gameState.lastLocation.districtId) {
        log('⚠️ Lokasi tidak ditemukan!', 'red');
        addButton('[B] Kembali', () => showDailyScreen());
        return;
    }

    const cityId = gameState.lastLocation.cityId;
    const districtId = gameState.lastLocation.districtId;
    const spotOffset = gameState.lastLocation.spotOffset || 0;

    const city = WORLD_DATA[cityId];
    const district = city.districts[districtId];
    const spots = district.spots;

    // Ensure offset is valid
    if (spotOffset >= spots.length) {
        gameState.lastLocation.spotOffset = 0;
    }
    if (spotOffset < 0) {
        gameState.lastLocation.spotOffset = spots.length - 1;
    }

    const currentSpot = spots[gameState.lastLocation.spotOffset];

    // Display header
    log(`🔍 ${city.name.toUpperCase()}`, 'amber');
    log(`      WILAYAH: ${district.name}`, 'amber');
    log('═══════════════════════════════════════════');
    log(`SPOT ${gameState.lastLocation.spotOffset + 1}/${spots.length}\\n`);

    // Display current spot info
    if (currentSpot.type === 'shop') {
        log(`🏪 ${currentSpot.name}`, 'amber');
        log('Type: TOKO/SHELTER');
        log('');
        log('Tempat untuk membeli kebutuhan dan menyewa shelter.');
    } else if (currentSpot.type === 'transit') {
        log(`🚗 ${currentSpot.name}`, 'amber');
        log('Type: PERJALANAN');
        log('');
        log(`📍 Tujuan: ${currentSpot.destination}`);
        log(`📏 Jarak: ${currentSpot.distance}km`);
        log(`💰 Kereta: $${currentSpot.trainCost}`);
        log(`⛽ Sendiri: ${Math.ceil(currentSpot.distance / 10)}L bensin`);
    } else {
        const key = `${cityId}_${districtId}_${currentSpot.id}`;
        const progress = gameState.exploredSpots[key];
        const percent = progress ? Math.floor((progress.discovered / currentSpot.totalItems) * 100) : 0;

        log(`${currentSpot.name}`, 'amber');
        log(`Risk: ${currentSpot.risk.toUpperCase()} | Value: ${currentSpot.value.toUpperCase()}`);
        log(`Dijelajahi: ${percent}% | Items: ${progress ? progress.discovered : 0}/${currentSpot.totalItems}`);
    }

    updateStatsBar();

    // Action button for current spot
    const blocked = gameState.currentEvent?.effects.blockedDistrict === districtId;
    if (!blocked) {
        if (currentSpot.type === 'transit') {
            addButton('🚗 Lihat Opsi Perjalanan', () => handleTransit(currentSpot));
        } else {
            addButton(`[E] Masuki ${currentSpot.type === 'shop' ? 'Toko' : 'Lokasi'}`, () => exploreSpot(cityId, districtId, currentSpot));
        }
    } else {
        log('\\n⚠️ Wilayah ini tidak dapat diakses karena event!', 'red');
    }

    // Pagination buttons
    if (spots.length > 1) {
        addButton('◀ Prev', () => {
            gameState.lastLocation.spotOffset--;
            if (gameState.lastLocation.spotOffset < 0) {
                gameState.lastLocation.spotOffset = spots.length - 1;
            }
            saveGame();
            showCurrentLocation();
        });

        addButton('Next ▶', () => {
            gameState.lastLocation.spotOffset++;
            if (gameState.lastLocation.spotOffset >= spots.length) {
                gameState.lastLocation.spotOffset = 0;
            }
            saveGame();
            showCurrentLocation();
        });
    }

    // Global navigation
    addGlobalNavigation('current_location');

    addButton('[B] Kembali ke Daily', () => showDailyScreen());
}

function showMarket() {
    gameState.currentScreen = 'market';
    clearLog();
    clearControls();

    log('🏪 PASAR - "PAK DARMIN"', 'amber');
    log('───────────────────────────────────');
    log('"Mau jual apa hari ini, Nak?"\n');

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
