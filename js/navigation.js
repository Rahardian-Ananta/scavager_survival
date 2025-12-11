// ============================================
// GLOBAL NAVIGATION & STATUS
// ============================================

// Add global navigation buttons to any screen
function addGlobalNavigation(currentScreen) {
    // Initialize lastLocation if missing
    if (!gameState.lastLocation) {
        gameState.lastLocation = {
            cityId: gameState.currentCity || 'surabaya',
            districtId: null,
            screen: 'daily'
        };
    }

    // Always show these buttons on most screens
    const panel = document.getElementById('control-panel');

    // Add separator
    const separator = document.createElement('div');
    separator.style.borderTop = '1px solid #00ff41';
    separator.style.margin = '10px 0';
    separator.style.opacity = '0.3';
    panel.appendChild(separator);

    // Determine return function based on last location
    const getReturnFunction = () => {
        const loc = gameState.lastLocation;

        if (loc.screen === 'spot_list' && loc.cityId && loc.districtId) {
            return () => showCurrentLocation();
        } else if (loc.screen === 'city_map' && loc.cityId) {
            return () => showCityMap(loc.cityId);
        } else if (loc.screen === 'world_map') {
            return () => showWorldMap();
        }
        return () => showDailyScreen();
    };

    const returnFunc = getReturnFunction();

    // Global buttons
    addButton('📦 Inventory', () => showInventoryWithReturn(returnFunc));
    addButton('📊 Status', () => showStatus(returnFunc));
    addButton('💤 Istirahat', () => showRestUI(currentScreen, returnFunc));
}

function showStatus(returnCallback) {
    clearLog();
    clearControls();

    const vehicle = VEHICLE_DATA[gameState.currentVehicle];

    log('📊 STATUS LENGKAP', 'amber');
    log('═══════════════════════════════════════════', 'amber');

    // Player Stats
    log('\n🧑 STATISTIK PEMAIN:', 'amber');
    log(`Hari Bertahan: ${gameState.day}`);
    log(`Kesehatan: ${gameState.health}/100 HP`);
    log(`Uang: $${gameState.money}`);
    log(`Makanan: ${gameState.food} hari`);
    log(`Air: ${gameState.water} hari`);

    // Current Location
    log('\n📍 LOKASI SAAT INI:', 'amber');
    if (gameState.lastLocation && gameState.lastLocation.cityId) {
        const cityName = WORLD_DATA[gameState.lastLocation.cityId].name;
        log(`Kota: ${cityName}`);
        if (gameState.lastLocation.districtId) {
            const district = WORLD_DATA[gameState.lastLocation.cityId].districts[gameState.lastLocation.districtId];
            log(`Wilayah: ${district.name}`);
        }
    } else {
        log('Posisi awal (belum jelajah)');
    }

    // Shelter status
    log('\n🏠 TEMPAT TINGGAL:', 'amber');
    const activeShelters = [];
    for (let cityId in gameState.shelters) {
        const shelter = gameState.shelters[cityId];
        if (shelter.rented) {
            const cityName = WORLD_DATA[cityId].name;
            const rentType = shelter.rentType === 'daily' ? 'Harian' : 'Mingguan';
            activeShelters.push(`• ${cityName}: ${rentType} (${shelter.rentDue} hari tersisa)`);
        }
    }

    if (activeShelters.length > 0) {
        activeShelters.forEach(s => log(s));
    } else {
        log('Tidak ada tempat tinggal aktif', 'red');
    }

    // Vehicle
    log('\n🚗 KENDARAAN:', 'amber');
    log(`${vehicle.icon} ${vehicle.name}`);
    log(`Kapasitas: ${gameState.inventoryWeight.toFixed(1)}/${vehicle.capacity}kg`);
    log(`Bensin: ${gameState.fuel}L`);
    log(`Range: ${vehicle.range}km`);

    // Inventory summary
    log('\n📦 INVENTORY:', 'amber');
    if (gameState.inventory.length === 0) {
        log('Kosong');
    } else {
        const itemCount = {};
        gameState.inventory.forEach(itemId => {
            itemCount[itemId] = (itemCount[itemId] || 0) + 1;
        });

        let totalValue = 0;
        for (let itemId in itemCount) {
            const qty = itemCount[itemId];
            const value = gameState.marketPrices[itemId] * qty;
            totalValue += value;
        }

        log(`Total Item: ${gameState.inventory.length}`);
        log(`Nilai Total: $${totalValue}`);
        log(`Berat Total: ${gameState.inventoryWeight.toFixed(1)}kg`);
    }

    // Storage summary
    log('\n📦 STORAGE DI SHELTER:', 'amber');
    let hasStorage = false;
    for (let cityId in gameState.shelters) {
        const shelter = gameState.shelters[cityId];
        if (shelter.rented && shelter.storage.length > 0) {
            hasStorage = true;
            const cityName = WORLD_DATA[cityId].name;
            log(`${cityName}: ${shelter.storage.length} item (${shelter.storageWeight.toFixed(1)}kg)`);
        }
    }
    if (!hasStorage) {
        log('Tidak ada barang di storage');
    }

    // Exploration progress
    log('\n🗺️ EKSPLORASI:', 'amber');
    let totalSpots = 0;
    let exploredSpots = 0;
    for (let cityId in WORLD_DATA) {
        const city = WORLD_DATA[cityId];
        for (let districtId in city.districts) {
            const district = city.districts[districtId];
            district.spots.forEach(spot => {
                if (spot.type !== 'shop') {
                    totalSpots++;
                    const key = `${cityId}_${districtId}_${spot.id}`;
                    if (gameState.exploredSpots[key]?.discovered >= spot.totalItems) {
                        exploredSpots++;
                    }
                }
            });
        }
    }
    const explorationPercent = Math.floor((exploredSpots / totalSpots) * 100);
    log(`Lokasi Fully Explored: ${exploredSpots}/${totalSpots} (${explorationPercent}%)`);

    updateStatsBar();

    addButton('[B] Kembali', () => {
        if (returnCallback) {
            returnCallback();
        } else {
            showDailyScreen();
        }
    });
}

function showRestUI(currentScreen, returnCallback) {
    clearLog();
    clearControls();

    log('💤 ISTIRAHAT', 'amber');
    log('═══════════════════════════════════════════', 'amber');
    log('');

    // Check if player is at a rented shelter in CURRENT city
    const currentCity = gameState.lastLocation?.cityId || gameState.currentCity;
    const currentShelter = gameState.shelters[currentCity];
    const isInSafety = currentShelter && currentShelter.rented;

    if (isInSafety) {
        log('✓ Anda berada di shelter yang disewa', 'amber');
        log('Istirahat di shelter akan:');
        log('• Regenerasi +10 HP');
        log('• Tidak ada risiko');
        log('• Mengakhiri hari ini');
    } else {
        log('⚠️ Anda berada di tempat terbuka!', 'red');
        log('Istirahat di luar berbahaya:');
        log('• Regenerasi +5 HP saja');
        log('• Risiko diserang (-20 HP)');
        log('• Risiko barang dicuri (1-3 item)');
        log('• Mengakhiri hari ini');
    }

    log('');
    log(`Kesehatan saat ini: ${gameState.health}/100 HP`);

    updateStatsBar();

    addButton('💤 Istirahat & Akhiri Hari', () => {
        if (isInSafety) {
            // Safe rest
            gameState.health = Math.min(100, gameState.health + 10);
            log('\n✓ Anda beristirahat dengan nyaman...', 'amber');
            log('❤️ Kesehatan +10 HP');
        } else {
            // Unsafe rest - risks
            const attackChance = 0.3; // 30% chance
            const stealChance = 0.4; // 40% chance

            log('\n💤 Anda tidur di tempat terbuka...', 'amber');

            // Small health regen
            gameState.health = Math.min(100, gameState.health + 5);
            log('❤️ Kesehatan +5 HP');

            // Attack risk
            if (Math.random() < attackChance) {
                const damage = 15 + Math.floor(Math.random() * 10); // 15-25 damage
                gameState.health -= damage;
                log(`⚠️ Anda diserang saat tidur! -${damage} HP`, 'red');
            }

            // Theft risk
            if (Math.random() < stealChance && gameState.inventory.length > 0) {
                const stolen = Math.min(3, Math.floor(Math.random() * 3) + 1);
                for (let i = 0; i < stolen && gameState.inventory.length > 0; i++) {
                    const idx = Math.floor(Math.random() * gameState.inventory.length);
                    const itemId = gameState.inventory.splice(idx, 1)[0];
                    gameState.inventoryWeight -= ITEM_DATA[itemId].weight;
                    log(`📦 Dicuri: ${ITEM_DATA[itemId].icon} ${ITEM_DATA[itemId].name}`, 'red');
                }
            }
        }

        updateStatsBar();
        saveGame();

        setTimeout(() => {
            if (gameState.health <= 0) {
                showGameOver('Anda meninggal saat beristirahat di tempat berbahaya.');
            } else {
                startNewDay();
            }
        }, 2000);
    });

    addButton('[B] Batal', () => {
        if (returnCallback) {
            returnCallback();
        } else {
            showDailyScreen();
        }
    });
}

// Update showInventory to accept return callback
function showInventoryWithReturn(returnCallback) {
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
    addButton('[B] Kembali', () => {
        if (returnCallback) {
            returnCallback();
        } else {
            showDailyScreen();
        }
    });
}
