// ============================================
// EXPLORATION - Spot exploration mechanics
// ============================================

function exploreSpot(cityId, districtId, spot) {
    // Check if this is a shop - shops have special UI
    if (spot.type === 'shop') {
        showShopUI(cityId, spot);
        return;
    }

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
