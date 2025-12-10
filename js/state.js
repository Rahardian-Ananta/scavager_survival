// ============================================
// GAME STATE - Player state and persistence
// ============================================

let gameState = {
    // Player stats
    day: 1,
    money: 50,
    health: 100,
    food: 2,
    water: 2,

    // Inventory
    inventory: [],
    inventoryWeight: 0,

    // Vehicle
    currentVehicle: 'walking',
    fuel: 0,
    vehicleProjects: [],

    // Location
    currentCity: 'surabaya',
    currentDistrict: null,
    currentSpot: null,

    // Last visited location for quick access
    lastLocation: {
        cityId: null,
        districtId: null,
        screen: 'daily', // 'daily', 'world_map', 'city_map', 'spot_list'
        spotOffset: 0 // For pagination
    },

    // Exploration
    exploredSpots: {},

    // Game flow
    currentScreen: 'menu',
    timeOfDay: 'morning',
    currentEvent: null,

    // Market
    marketPrices: {},
    marketDemand: {},

    // Shelter/Storage per city
    shelters: {
        surabaya: { rented: false, rentType: 'daily', rentDue: 0, unpaidDays: 0, storage: [], storageWeight: 0 },
        jakarta: { rented: false, rentType: 'daily', rentDue: 0, unpaidDays: 0, storage: [], storageWeight: 0 },
        bandung: { rented: false, rentType: 'daily', rentDue: 0, unpaidDays: 0, storage: [], storageWeight: 0 }
    },

    // City shops
    cityShops: {
        surabaya: { inventory: [], lastRestock: 0 },
        jakarta: { inventory: [], lastRestock: 0 },
        bandung: { inventory: [], lastRestock: 0 }
    }
};

// Rent prices (adjusted for game balance)
const SHELTER_PRICES = {
    daily: 25,    // $25/day (increased from $10)
    weekly: 150   // $150/week (no discount, just convenience)
};

const SHELTER_STORAGE_CAPACITY = 150; // kg

// ============================================
// STATE MANAGEMENT FUNCTIONS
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

    // Initialize city shops
    for (let cityId in WORLD_DATA) {
        restockCityShop(cityId);
    }

    // Set default starting location (Surabaya - Downtown)
    if (!gameState.lastLocation || !gameState.lastLocation.cityId) {
        gameState.lastLocation = {
            cityId: 'surabaya',
            districtId: 'downtown',
            screen: 'spot_list',
            spotOffset: 0 // For pagination
        };
        gameState.currentCity = 'surabaya';
    }
}

// ============================================
// SHOP MANAGEMENT
// ============================================

function restockCityShop(cityId) {
    const shop = gameState.cityShops[cityId];
    shop.inventory = [];
    shop.lastRestock = gameState.day;

    // Always include basic needs
    shop.inventory.push({ itemId: 'food', quantity: 10, price: 5 });
    shop.inventory.push({ itemId: 'water', quantity: 10, price: 3 });
    shop.inventory.push({ itemId: 'medicine', quantity: 3, price: 20 });
    shop.inventory.push({ itemId: 'fuel_can', quantity: 5, price: 15 });

    // Add random items from city pool (5-7 items)
    const cityItems = CITY_ITEMS[cityId];
    const numItems = 5 + Math.floor(Math.random() * 3); // 5-7 items

    for (let i = 0; i < numItems; i++) {
        // 80% chance common, 20% chance rare
        const pool = Math.random() < 0.8 ? cityItems.common : cityItems.rare;
        const itemId = pool[Math.floor(Math.random() * pool.length)];

        // Check if already in inventory
        const existing = shop.inventory.find(item => item.itemId === itemId);
        if (!existing) {
            const quantity = Math.floor(Math.random() * 3) + 1; // 1-3 units
            shop.inventory.push({
                itemId,
                quantity,
                price: gameState.marketPrices[itemId]
            });
        }
    }
}
