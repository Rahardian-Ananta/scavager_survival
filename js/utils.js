// ============================================
// UTILITY FUNCTIONS - UI helpers and tools
// ============================================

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
