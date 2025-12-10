// ============================================
// SHOP UI - Shop/Market interaction screen
// ============================================

function showShopUI(cityId, spot) {
    // Initialize shelters and shops if missing (for old saves compatibility)
    if (!gameState.shelters) {
        gameState.shelters = {
            surabaya: { rented: false, rentType: 'daily', rentDue: 0, unpaidDays: 0, storage: [], storageWeight: 0 },
            jakarta: { rented: false, rentType: 'daily', rentDue: 0, unpaidDays: 0, storage: [], storageWeight: 0 },
            bandung: { rented: false, rentType: 'daily', rentDue: 0, unpaidDays: 0, storage: [], storageWeight: 0 }
        };
    }

    if (!gameState.cityShops) {
        gameState.cityShops = {
            surabaya: { inventory: [], lastRestock: 0 },
            jakarta: { inventory: [], lastRestock: 0 },
            bandung: { inventory: [], lastRestock: 0 }
        };
        // Restock all shops
        for (let cid in gameState.cityShops) {
            restockCityShop(cid);
        }
    }

    const city = WORLD_DATA[cityId];
    const shelter = gameState.shelters[cityId];
    const shop = gameState.cityShops[cityId];

    clearLog();
    clearControls();

    log(`🏪 ${spot.name.toUpperCase()} - ${city.name.toUpperCase()}`, 'amber');
    log('═══════════════════════════════════════════', 'amber');

    // Shop keeper greeting
    const greetings = [
        '"Selamat datang! Mau jual atau beli?"',
        '"Hari ini butuh apa, Kawan?"',
        '"Silakan lihat-lihat barang kami!"'
    ];
    log(greetings[Math.floor(Math.random() * greetings.length)] + '\n');

    // SECTION 1: Sell player items
    log('📦 JUAL BARANG ANDA:', 'amber');

    const sellableItems = {};
    gameState.inventory.forEach(itemId => {
        sellableItems[itemId] = (sellableItems[itemId] || 0) + 1;
    });

    let totalValue = 0;
    let itemIndex = 1;

    if (Object.keys(sellableItems).length > 0) {
        for (let itemId in sellableItems) {
            const qty = sellableItems[itemId];
            const price = gameState.marketPrices[itemId];
            const total = price * qty;
            totalValue += total;

            log(`${itemIndex}. ${ITEM_DATA[itemId].icon} ${ITEM_DATA[itemId].name} x${qty} → $${price}/unit = $${total}`);
            itemIndex++;
        }
        log(`💰 Total: $${totalValue}\n`, 'amber');
    } else {
        log('(Tidak ada barang untuk dijual)\n');
    }

    // SECTION 2: Buy from shop
    log('🛒 BELI DARI TOKO:', 'amber');
    log('[KEBUTUHAN DASAR]');

    const basics = shop.inventory.filter(i => ['food', 'water', 'medicine', 'fuel_can'].includes(i.itemId));
    basics.forEach((item, idx) => {
        log(`${idx + 1}. ${ITEM_DATA[item.itemId].icon} ${ITEM_DATA[item.itemId].name} - $${item.price} (Stok: ${item.quantity})`);
    });

    log('\n[BARANG LOKAL]');
    const locals = shop.inventory.filter(i => !['food', 'water', 'medicine', 'fuel_can'].includes(i.itemId));
    locals.forEach((item, idx) => {
        log(`${basics.length + idx + 1}. ${ITEM_DATA[item.itemId].icon} ${ITEM_DATA[item.itemId].name} - $${item.price} (Stok: ${item.quantity})`);
    });

    // SECTION 3: Shelter info
    log('\n🏠 TEMPAT TINGGAL:', 'amber');
    if (shelter.rented) {
        const daysLeft = shelter.rentDue;
        const rentType = shelter.rentType === 'daily' ? 'Harian' : 'Mingguan';
        log(`Status: ✓ AKTIF (${daysLeft} hari tersisa)`);
        log(`Tipe: ${rentType} ($${SHELTER_PRICES[shelter.rentType]})`);
        log(`📦 Storage: ${shelter.storageWeight.toFixed(1)}/${SHELTER_STORAGE_CAPACITY}kg`);

        if (shelter.unpaidDays > 0) {
            log(`⚠️ Tunggakan: ${shelter.unpaidDays} hari`, 'red');
        }
    } else {
        log('Status: ✗ Belum menyewa');
        log(`Harga: $${SHELTER_PRICES.daily}/hari | $${SHELTER_PRICES.weekly}/minggu`);
    }

    updateStatsBar();

    // BUTTONS
    if (totalValue > 0) {
        addButton('💰 Jual Semua', () => {
            gameState.money += totalValue;
            gameState.inventory = [];
            gameState.inventoryWeight = 0;
            log(`\n✓ Terjual! +$${totalValue}`, 'amber');
            updateStatsBar();
            saveGame();
            setTimeout(() => showShopUI(cityId, spot), 800);
        });
    }

    addButton('🛒 Beli Barang', () => showShopBuyUI(cityId, spot));

    if (shelter.rented) {
        addButton('📦 Kelola Storage', () => showStorageUI(cityId, spot));
        addButton('💵 Bayar Sewa', () => showRentPaymentUI(cityId, spot));
    } else {
        addButton('🏠 Sewa Tempat', () => showRentUI(cityId, spot));
    }

    addButton('[K] Keluar', () => {
        // Return to spot list
        for (let districtId in city.districts) {
            const district = city.districts[districtId];
            if (district.spots.find(s => s.id === spot.id)) {
                showSpotList(cityId, districtId);
                return;
            }
        }
    });
}

function showShopBuyUI(cityId, spot) {
    const shop = gameState.cityShops[cityId];
    const vehicle = VEHICLE_DATA[gameState.currentVehicle];

    clearLog();
    clearControls();

    log(`🛒 BELI BARANG - ${spot.name}`, 'amber');
    log('───────────────────────────────────\n');

    shop.inventory.forEach((item, idx) => {
        const itemData = ITEM_DATA[item.itemId];
        const canBuy = gameState.money >= item.price &&
            (gameState.inventoryWeight + itemData.weight) <= vehicle.capacity &&
            item.quantity > 0;

        const status = !canBuy ? (gameState.money < item.price ? '(Uang kurang)' :
            item.quantity === 0 ? '(Habis)' : '(Terlalu berat)') : '';

        log(`${idx + 1}. ${itemData.icon} ${itemData.name} - $${item.price} ${status}`);

        if (canBuy) {
            addButton(`[${idx + 1}] Beli ${itemData.name}`, () => {
                gameState.money -= item.price;
                item.quantity--;
                gameState.inventory.push(item.itemId);
                gameState.inventoryWeight += itemData.weight;

                log(`\n✓ Dibeli: ${itemData.name}`, 'amber');
                updateStatsBar();
                saveGame();
                setTimeout(() => showShopBuyUI(cityId, spot), 500);
            });
        }
    });

    addButton('[B] Kembali', () => showShopUI(cityId, spot));
}

function showRentUI(cityId, spot) {
    clearLog();
    clearControls();

    log(`🏠 SEWA TEMPAT TINGGAL - ${spot.name}`, 'amber');
    log('───────────────────────────────────\n');

    log(`💰 Uang Anda: $${gameState.money}\n`);
    log(`📦 Benefit:`);
    log(`• Storage ${SHELTER_STORAGE_CAPACITY}kg untuk simpan barang`);
    log(`• Regenerasi kesehatan +5/hari`);
    log(`• Tempat aman dari cuaca buruk\n`);

    log(`⚠️ Perhatian:`, 'amber');
    log(`• Jika telat bayar, barang di storage akan diambil`);
    log(`• Jika storage kosong & masih belum bayar → diusir\n`);

    log(`Pilih periode sewa:`);
    log(`1. Harian - $${SHELTER_PRICES.daily}/hari`);
    log(`2. Mingguan - $${SHELTER_PRICES.weekly}/minggu (7 hari)`);

    updateStatsBar();

    if (gameState.money >= SHELTER_PRICES.daily) {
        addButton('[1] Sewa Harian', () => {
            const result = rentShelter(cityId, 'daily');
            log(`\n${result.message}`, result.success ? 'amber' : 'red');
            updateStatsBar();
            saveGame();
            setTimeout(() => showShopUI(cityId, spot), 1000);
        });
    }

    if (gameState.money >= SHELTER_PRICES.weekly) {
        addButton('[2] Sewa Mingguan', () => {
            const result = rentShelter(cityId, 'weekly');
            log(`\n${result.message}`, result.success ? 'amber' : 'red');
            updateStatsBar();
            saveGame();
            setTimeout(() => showShopUI(cityId, spot), 1000);
        });
    }

    addButton('[B] Kembali', () => showShopUI(cityId, spot));
}

function showStorageUI(cityId, spot) {
    const shelter = gameState.shelters[cityId];
    const vehicle = VEHICLE_DATA[gameState.currentVehicle];

    clearLog();
    clearControls();

    log(`📦 STORAGE MANAGEMENT - ${spot.name}`, 'amber');
    log('───────────────────────────────────\n');

    log(`🎒 Inventory: ${gameState.inventoryWeight.toFixed(1)}/${vehicle.capacity}kg`);
    log(`📦 Storage: ${shelter.storageWeight.toFixed(1)}/${SHELTER_STORAGE_CAPACITY}kg\n`);

    // Show inventory
    log('DI INVENTORY:', 'amber');
    const invItems = {};
    gameState.inventory.forEach(itemId => {
        invItems[itemId] = (invItems[itemId] || 0) + 1;
    });

    if (Object.keys(invItems).length > 0) {
        let idx = 1;
        for (let itemId in invItems) {
            const item = ITEM_DATA[itemId];
            const qty = invItems[itemId];
            log(`${idx}. ${item.icon} ${item.name} x${qty} (${item.weight * qty}kg)`);

            const canMove = (shelter.storageWeight + item.weight) <= SHELTER_STORAGE_CAPACITY;
            if (canMove) {
                addButton(`→ [${idx}] ${item.name}`, () => {
                    const result = moveToStorage(cityId, itemId);
                    log(`\n${result.message}`, result.success ? 'amber' : 'red');
                    updateStatsBar();
                    saveGame();
                    setTimeout(() => showStorageUI(cityId, spot), 500);
                });
            }
            idx++;
        }
    } else {
        log('(Kosong)');
    }

    // Show storage
    log('\nDI STORAGE:', 'amber');
    const storItems = {};
    shelter.storage.forEach(itemId => {
        storItems[itemId] = (storItems[itemId] || 0) + 1;
    });

    if (Object.keys(storItems).length > 0) {
        let idx = 1;
        for (let itemId in storItems) {
            const item = ITEM_DATA[itemId];
            const qty = storItems[itemId];
            log(`${idx}. ${item.icon} ${item.name} x${qty} (${item.weight * qty}kg)`);

            const canTake = (gameState.inventoryWeight + item.weight) <= vehicle.capacity;
            if (canTake) {
                addButton(`← [${idx}] ${item.name}`, () => {
                    const result = takeFromStorage(cityId, itemId);
                    log(`\n${result.message}`, result.success ? 'amber' : 'red');
                    updateStatsBar();
                    saveGame();
                    setTimeout(() => showStorageUI(cityId, spot), 500);
                });
            }
            idx++;
        }
    } else {
        log('(Kosong)');
    }

    addButton('[B] Kembali', () => showShopUI(cityId, spot));
}

function showRentPaymentUI(cityId, spot) {
    const shelter = gameState.shelters[cityId];

    clearLog();
    clearControls();

    log(`💵 PEMBAYARAN SEWA - ${spot.name}`, 'amber');
    log('───────────────────────────────────\n');

    const rentAmount = SHELTER_PRICES[shelter.rentType];
    const rentType = shelter.rentType === 'daily' ? 'Harian' : 'Mingguan';

    log(`Tipe Sewa: ${rentType}`);
    log(`Harga: $${rentAmount}`);
    log(`Sisa waktu: ${shelter.rentDue} hari\n`);

    if (shelter.unpaidDays > 0) {
        log(`⚠️ Tunggakan: ${shelter.unpaidDays} hari`, 'red');
        log(`Total yang harus dibayar: $${rentAmount * shelter.unpaidDays}\n`, 'red');
    }

    log(`💰 Uang Anda: $${gameState.money}`);

    updateStatsBar();

    if (gameState.money >= rentAmount) {
        addButton('💵 Bayar Sewa', () => {
            gameState.money -= rentAmount;
            shelter.rentDue += (shelter.rentType === 'daily' ? 1 : 7);
            shelter.unpaidDays = 0;

            log(`\n✓ Sewa dibayar! +${shelter.rentType === 'daily' ? 1 : 7} hari`, 'amber');
            updateStatsBar();
            saveGame();
            setTimeout(() => showShopUI(cityId, spot), 1000);
        });
    }

    addButton('[B] Kembali', () => showShopUI(cityId, spot));
}
