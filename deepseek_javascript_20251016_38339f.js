// Gestión de presupuestos

let budgets = [];

// Inicializar gestión de presupuestos
function initBudget() {
    loadBudgets();
    updateBudgetSummary();
    renderBudgetCategories();
    setupBudgetEventListeners();
}

// Cargar presupuestos desde el almacenamiento
function loadBudgets() {
    budgets = storage.getBudgets();
}

// Actualizar resumen del presupuesto
function updateBudgetSummary() {
    const currentMonth = utils.getCurrentMonthYear();
    const monthTransactions = transactionsModule.getTransactionsByMonth(currentMonth.year, currentMonth.month);
    
    const totalBudget = budgets.reduce((sum, budget) => sum + budget.amount, 0);
    const totalSpent = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => {
            const budget = budgets.find(b => b.categoryId === t.categoryId);
            return budget ? sum + t.amount : sum;
        }, 0);
    
    const totalAvailable = totalBudget - totalSpent;
    
    document.getElementById('total-budget').textContent = utils.formatCurrency(totalBudget);
    document.getElementById('total-spent').textContent = utils.formatCurrency(totalSpent);
    document.getElementById('total-available').textContent = utils.formatCurrency(totalAvailable);
}

// Renderizar categorías de presupuesto
function renderBudgetCategories() {
    const budgetCategoriesContainer = document.getElementById('budget-categories');
    const categories = categoriesModule.getCategoriesByType('expense');
    
    if (categories.length === 0) {
        budgetCategoriesContainer.innerHTML = `
            <div class="empty-state">
                <i>💰</i>
                <p>No hay categorías de gastos configuradas</p>
                <p>Agrega categorías de gastos para poder establecer presupuestos</p>
            </div>
        `;
        return;
    }
    
    const currentMonth = utils.getCurrentMonthYear();
    const monthTransactions = transactionsModule.getTransactionsByMonth(currentMonth.year, currentMonth.month);
    
    budgetCategoriesContainer.innerHTML = categories.map(category => {
        const budget = budgets.find(b => b.categoryId === category.id);
        const budgetAmount = budget ? budget.amount : 0;
        
        const categoryTransactions = monthTransactions.filter(t => 
            t.type === 'expense' && t.categoryId === category.id
        );
        const spent = categoryTransactions.reduce((sum, t) => sum + t.amount, 0);
        
        const percentage = budgetAmount > 0 ? (spent / budgetAmount) * 100 : 0;
        const progressColor = percentage > 100 ? '#e74c3c' : 
                             percentage > 80 ? '#f39c12' : '#2ecc71';
        
        return `
            <div class="budget-category">
                <div class="budget-category-header">
                    <div class="budget-category-name" style="color: ${category.color}">
                        ${category.name}
                    </div>
                    <div class="budget-category-amount">
                        ${utils.formatCurrency(spent)} / ${utils.formatCurrency(budgetAmount)}
                    </div>
                </div>
                <div class="budget-progress">
                    <div class="budget-progress-bar" style="width: ${Math.min(percentage, 100)}%; background-color: ${progressColor}"></div>
                </div>
                <div class="budget-progress-info">
                    <span>${percentage.toFixed(1)}%</span>
                    <span>${budgetAmount > 0 ? utils.formatCurrency(budgetAmount - spent) : 'Sin presupuesto'}</span>
                </div>
                <div class="budget-actions">
                    <button class="btn-primary set-category-budget" data-category-id="${category.id}">
                        ${budget ? 'Editar Presupuesto' : 'Establecer Presupuesto'}
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Configurar event listeners para presupuestos
function setupBudgetEventListeners() {
    // Botón para establecer presupuesto general
    document.getElementById('set-budget-btn').addEventListener('click', () => {
        openBudgetModal();
    });
    
    // Delegación de eventos para botones de presupuesto por categoría
    document.getElementById('budget-categories').addEventListener('click', (e) => {
        if (e.target.closest('.set-category-budget')) {
            const categoryId = e.target.closest('.set-category-budget').dataset.categoryId;
            openBudgetModal(categoryId);
        }
    });
}

// Abrir modal de presupuesto
function openBudgetModal(categoryId = null) {
    const category = categoryId ? categoriesModule.getCategoryById(categoryId) : null;
    let budgetAmount = '';
    
    if (category) {
        const existingBudget = budgets.find(b => b.categoryId === category.id);
        budgetAmount = existingBudget ? existingBudget.amount : '';
    }
    
    const message = category ? 
        `Establecer presupuesto para ${category.name}` : 
        'Establecer presupuesto general para todas las categorías';
    
    const input = prompt(message, budgetAmount);
    
    if (input === null) return; // Usuario canceló
    
    const amount = parseFloat(input);
    
    if (!utils.isValidAmount(amount)) {
        alert('Por favor, ingresa un monto válido');
        return;
    }
    
    if (category) {
        // Presupuesto para categoría específica
        setCategoryBudget(category.id, amount);
    } else {
        // Presupuesto general - distribuir entre todas las categorías de gastos
        setGeneralBudget(amount);
    }
}

// Establecer presupuesto para categoría específica
function setCategoryBudget(categoryId, amount) {
    const existingIndex = budgets.findIndex(b => b.categoryId === categoryId);
    
    if (existingIndex !== -1) {
        budgets[existingIndex].amount = amount;
    } else {
        budgets.push({
            categoryId,
            amount
        });
    }
    
    storage.saveBudgets(budgets);
    updateBudgetSummary();
    renderBudgetCategories();
}

// Establecer presupuesto general
function setGeneralBudget(totalAmount) {
    const expenseCategories = categoriesModule.getCategoriesByType('expense');
    
    if (expenseCategories.length === 0) {
        alert('No hay categorías de gastos configuradas');
        return;
    }
    
    // Distribuir equitativamente entre todas las categorías
    const amountPerCategory = totalAmount / expenseCategories.length;
    
    budgets = budgets.filter(b => {
        const category = categoriesModule.getCategoryById(b.categoryId);
        return !category || category.type !== 'expense';
    });
    
    expenseCategories.forEach(category => {
        budgets.push({
            categoryId: category.id,
            amount: amountPerCategory
        });
    });
    
    storage.saveBudgets(budgets);
    updateBudgetSummary();
    renderBudgetCategories();
}

// Obtener presupuesto por categoría
function getBudgetByCategory(categoryId) {
    return budgets.find(b => b.categoryId === categoryId);
}

// Exportar funciones para uso global
window.budgetModule = {
    init: initBudget,
    updateBudgetSummary,
    renderBudgetCategories,
    getBudgetByCategory
};