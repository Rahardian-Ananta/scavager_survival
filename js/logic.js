// ============================================
// GAME LOGIC - Core gameplay mechanics
// ============================================

function startNewDay() {
    gameState.day++;
    gameState.timeOfDay = 'morning';
    gameState.currentEvent = null;

    // Process shelter rent for all cities
    for (let cityId in gameState.shelters) {
        const shelter = gameState.shelters[cityId];
        if (shelter.rented) {
            processShelterRent(cityId);
        }
    }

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

    // Check if player has any shelter
    const hasAnyShelter = Object.values(gameState.shelters).some(s => s.rented);
    if (!hasAnyShelter) {
        gameState.health -= 10;
    }

    // Health regeneration
    if (hasAnyShelter && gameState.food > 0 && gameState.water > 0) {
        gameState.health = Math.min(100, gameState.health + 5);
    }

    // Random event (50% chance)
    if (Math.random() < 0.5) {
        gameState.currentEvent = EVENTS[Math.floor(Math.random() * EVENTS.length)];
    }

    // Update market prices
    updateMarketPrices();

    // Restock shops every 3 days
    for (let cityId in gameState.cityShops) {
        const shop = gameState.cityShops[cityId];
        if (gameState.day - shop.lastRestock >= 3) {
            restockCityShop(cityId);
        }
    }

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

// ============================================
// SHELTER MANAGEMENT
// ============================================

function processShelterRent(cityId) {
    const shelter = gameState.shelters[cityId];

    // Decrement days until rent due
    shelter.rentDue--;

    // Check if rent is due
    if (shelter.rentDue <= 0) {
        const rentAmount = SHELTER_PRICES[shelter.rentType];

        if (gameState.money >= rentAmount) {
            // Pay rent
            gameState.money -= rentAmount;

            // Reset rent due based on type
            shelter.rentDue = shelter.rentType === 'daily' ? 1 : 7;
            shelter.unpaidDays = 0;
        } else {
            // Cannot pay rent
            shelter.unpaidDays++;

            // Try to confiscate items
            const confiscated = confiscateItems(cityId, rentAmount);

            if (confiscated >= rentAmount) {
                // Rent paid through item confiscation
                shelter.rentDue = shelter.rentType === 'daily' ? 1 : 7;
                shelter.unpaidDays = 0;
                log(`⚠️ Pemilik toko di ${WORLD_DATA[cityId].name} mengambil barang Anda sebagai pembayaran sewa!`, 'red');
            } else if (shelter.storage.length === 0) {
                // No items left to confiscate - eviction!
                shelter.rented = false;
                shelter.rentDue = 0;
                shelter.unpaidDays = 0;
                shelter.storage = [];
                shelter.storageWeight = 0;
                log(`⚠️ Anda diusir dari toko di ${WORLD_DATA[cityId].name} karena tidak bisa bayar sewa!`, 'red');
            } else {
                // Still unpaid, will confiscate tomorrow
                log(`⚠️ Anda belum bisa bayar sewa di ${WORLD_DATA[cityId].name}. Hari ke-${shelter.unpaidDays} tunggakan.`, 'amber');
            }
        }
    }
}

function confiscateItems(cityId, rentAmount) {
    const shelter = gameState.shelters[cityId];
    let totalConfiscated = 0;

    // Sort items by value (take cheapest first to be "fair")
    const itemValues = shelter.storage.map(itemId => ({
        itemId,
        value: gameState.marketPrices[itemId],
        weight: ITEM_DATA[itemId].weight
    }));

    itemValues.sort((a, b) => a.value - b.value);

    // Remove items until rent is covered
    while (totalConfiscated < rentAmount && itemValues.length > 0) {
        const item = itemValues.shift();
        const idx = shelter.storage.indexOf(item.itemId);

        if (idx !== -1) {
            shelter.storage.splice(idx, 1);
            shelter.storageWeight -= item.weight;
            totalConfiscated += item.value;

            log(`📦 Diambil: ${ITEM_DATA[item.itemId].icon} ${ITEM_DATA[item.itemId].name} ($${item.value})`, 'red');
        }
    }

    return totalConfiscated;
}

function rentShelter(cityId, rentType) {
    const shelter = gameState.shelters[cityId];
    const rentAmount = SHELTER_PRICES[rentType];

    if (gameState.money < rentAmount) {
        return { success: false, message: 'Uang tidak cukup untuk sewa!' };
    }

    gameState.money -= rentAmount;
    shelter.rented = true;
    shelter.rentType = rentType;
    shelter.rentDue = rentType === 'daily' ? 1 : 7;
    shelter.unpaidDays = 0;

    const period = rentType === 'daily' ? '1 hari' : '7 hari';
    return { success: true, message: `✓ Sewa tempat tinggal untuk ${period}` };
}

function moveToStorage(cityId, itemId) {
    const shelter = gameState.shelters[cityId];
    const itemData = ITEM_DATA[itemId];

    // Check if shelter is rented
    if (!shelter.rented) {
        return { success: false, message: 'Anda belum menyewa tempat tinggal di kota ini!' };
    }

    // Check storage capacity
    if (shelter.storageWeight + itemData.weight > SHELTER_STORAGE_CAPACITY) {
        return { success: false, message: 'Storage penuh!' };
    }

    // Find item in inventory
    const idx = gameState.inventory.indexOf(itemId);
    if (idx === -1) {
        return { success: false, message: 'Item tidak ditemukan di inventory!' };
    }

    // Move item
    gameState.inventory.splice(idx, 1);
    gameState.inventoryWeight -= itemData.weight;
    shelter.storage.push(itemId);
    shelter.storageWeight += itemData.weight;

    return { success: true, message: `✓ ${itemData.name} dipindah ke storage` };
}

function takeFromStorage(cityId, itemId) {
    const shelter = gameState.shelters[cityId];
    const itemData = ITEM_DATA[itemId];
    const vehicle = VEHICLE_DATA[gameState.currentVehicle];

    // Check if shelter is rented
    if (!shelter.rented) {
        return { success: false, message: 'Anda belum menyewa tempat tinggal di kota ini!' };
    }

    // Check inventory capacity
    if (gameState.inventoryWeight + itemData.weight > vehicle.capacity) {
        return { success: false, message: 'Inventory penuh!' };
    }

    // Find item in storage
    const idx = shelter.storage.indexOf(itemId);
    if (idx === -1) {
        return { success: false, message: 'Item tidak ditemukan di storage!' };
    }

    // Move item
    shelter.storage.splice(idx, 1);
    shelter.storageWeight -= itemData.weight;
    gameState.inventory.push(itemId);
    gameState.inventoryWeight += itemData.weight;

    return { success: true, message: `✓ ${itemData.name} diambil dari storage` };
}
