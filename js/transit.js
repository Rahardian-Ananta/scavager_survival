// ============================================
// TRANSIT - Handle movement between districts/cities
// ============================================

function handleTransit(transitSpot) {
    clearLog();
    clearControls();

    const vehicle = VEHICLE_DATA[gameState.currentVehicle];
    const distance = transitSpot.distance || 10;
    const fuelNeeded = Math.ceil(distance / 10); // 1L per 10km
    const trainCost = transitSpot.trainCost || 50;

    log(`🚗 PERJALANAN KE ${transitSpot.destination.toUpperCase()}`, 'amber');
    log('═══════════════════════════════════════════');
    log('');
    log(`📍 Tujuan: ${transitSpot.destination}`);
    log(`📏 Jarak: ${distance}km`);
    log('');

    log('PILIH CARA PERJALANAN:', 'amber');
    log('');

    // Option 1: Train
    log('1. 🚂 NAIK KERETA', 'amber');
    log(`   💰 Biaya: $${trainCost}`);
    log(`   ✓ Tidak perlu kendaraan`);
    log(`   ⚠️ Kendaraan ditinggal di lokasi ini`);
    const canAffordTrain = gameState.money >= trainCost;
    if (!canAffordTrain) {
        log(`   ✗ Uang tidak cukup! (Anda: $${gameState.money})`, 'red');
    }
    log('');

    // Option 2: Self-travel
    log('2. 🚗 PERGI SENDIRI', 'amber');
    log(`   ⛽ Bensin: ${fuelNeeded}L`);
    log(`   🚗 Kendaraan: ${vehicle.icon} ${vehicle.name}`);
    const canSelfTravel = gameState.currentVehicle !== 'walking';
    const hasEnoughFuel = gameState.fuel >= fuelNeeded;

    if (!canSelfTravel) {
        log(`   ✗ Tidak bisa jalan kaki sejauh ini!`, 'red');
        log(`   ℹ️ Butuh kendaraan (minimal gerobak)`, 'amber');
    } else if (!hasEnoughFuel) {
        log(`   ✗ Bensin tidak cukup! (Anda: ${gameState.fuel}L)`, 'red');
    } else {
        log(`   ✓ Kendaraan ikut dibawa`);
    }

    updateStatsBar();

    // Add train button
    if (canAffordTrain) {
        addButton('🚂 Naik Kereta', () => {
            gameState.money -= trainCost;

            // Parse destination
            const destParts = transitSpot.destinationId.split('_');
            const destCityId = destParts[0];
            const destDistrictId = destParts[1];

            // Update location
            gameState.lastLocation.cityId = destCityId;
            gameState.lastLocation.districtId = destDistrictId;
            gameState.lastLocation.spotOffset = 0;
            gameState.lastLocation.screen = 'spot_list';
            gameState.currentCity = destCityId;

            clearLog();
            log('🚂 PERJALANAN DENGAN KERETA', 'amber');
            log('═══════════════════════════════════════════');
            log('');
            log('✓ Tiket dibeli!', 'amber');
            log('🚂 Kereta berangkat...');
            log('');
            log(`Tiba di ${transitSpot.destination}`);
            log(`💰 -$${trainCost}`);
            log('');
            log('⚠️ Kendaraan Anda ditinggal di lokasi sebelumnya', 'amber');

            updateStatsBar();
            saveGame();

            setTimeout(() => showCurrentLocation(), 2000);
        });
    }

    // Add self-travel button
    if (canSelfTravel && hasEnoughFuel) {
        addButton('🚗 Pergi Sendiri', () => {
            gameState.fuel -= fuelNeeded;

            // Parse destination
            const destParts = transitSpot.destinationId.split('_');
            const destCityId = destParts[0];
            const destDistrictId = destParts[1];

            // Update location
            gameState.lastLocation.cityId = destCityId;
            gameState.lastLocation.districtId = destDistrictId;
            gameState.lastLocation.spotOffset = 0;
            gameState.lastLocation.screen = 'spot_list';
            gameState.currentCity = destCityId;

            clearLog();
            log('🚗 PERJALANAN SENDIRI', 'amber');
            log('═══════════════════════════════════════════');
            log('');
            log(`Menggunakan: ${vehicle.icon} ${vehicle.name}`);
            log('🛣️ Perjalanan dimulai...');
            log('');
            log(`✓ Tiba di ${transitSpot.destination}`);
            log(`⛽ -${fuelNeeded}L bensin`);
            log('');
            log('✓ Kendaraan ikut dibawa', 'amber');

            updateStatsBar();
            saveGame();

            setTimeout(() => showCurrentLocation(), 2000);
        });
    }

    addButton('[B] Batal', () => showCurrentLocation());
}
