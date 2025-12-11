// ============================================
// ITEM DATA - All item definitions
// ============================================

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
