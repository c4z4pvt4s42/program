// Manejo del almacenamiento local (localStorage)

const STORAGE_KEYS = {
    TRANSACTIONS: 'finanzas_pro_transactions',
    CATEGORIES: 'finanzas_pro_categories',
    BUDGETS: 'finanzas_pro_budgets'
};

// Categorías por defecto
const DEFAULT_CATEGORIES = [
    { id: 'cat1', name: 'Salario', type: 'income', color: '#27ae60' },
    { id: 'cat2', name: 'Freelance', type: 'income', color: '#2ecc71' },
    { id: 'cat3', name: 'Inversiones', type: 'income', color: '#1abc9c' },
    { id: 'cat4', name: 'Alimentación', type: 'expense', color: '#e74c3c' },
    { id: 'cat5', name: 'Transporte', type: 'expense', color: '#3498db' },
    { id: 'cat6', name: 'Vivienda', type: 'expense', color: '#9b59b6' },
    { id: 'cat7', name: 'Entretenimiento', type: 'expense', color: '#f39c12' },
    { id: 'cat8', name: 'Salud', type: 'expense', color: '#d35400' }
];

// Guardar datos en localStorage
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Error al guardar en localStorage:', error);
        return false;
    }
}

// Cargar datos desde localStorage
function loadFromStorage(key, defaultValue = []) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
        console.error('Error al cargar desde localStorage:', error);
        return defaultValue;
    }
}

// Inicializar datos por defecto si es necesario
function initializeDefaultData() {
    const categories = loadFromStorage(STORAGE_KEYS.CATEGORIES);
    if (categories.length === 0) {
        saveToStorage(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
    }
}

// Obtener transacciones
function getTransactions() {
    return loadFromStorage(STORAGE_KEYS.TRANSACTIONS);
}

// Guardar transacciones
function saveTransactions(transactions) {
    return saveToStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
}

// Obtener categorías
function getCategories() {
    return loadFromStorage(STORAGE_KEYS.CATEGORIES);
}

// Guardar categorías
function saveCategories(categories) {
    return saveToStorage(STORAGE_KEYS.CATEGORIES, categories);
}

// Obtener presupuestos
function getBudgets() {
    return loadFromStorage(STORAGE_KEYS.BUDGETS);
}

// Guardar presupuestos
function saveBudgets(budgets) {
    return saveToStorage(STORAGE_KEYS.BUDGETS, budgets);
}

// Exportar funciones para uso global
window.storage = {
    initializeDefaultData,
    getTransactions,
    saveTransactions,
    getCategories,
    saveCategories,
    getBudgets,
    saveBudgets
};