// ============================================
// MAIN - Game initialization
// ============================================

window.onload = function () {
    const hasSave = loadGame();
    if (!hasSave) {
        initGame();
    }
    showMainMenu();
};
