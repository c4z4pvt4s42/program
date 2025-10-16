// Gestión de transacciones

let transactions = [];
let editingTransactionId = null;

// Inicializar gestión de transacciones
function initTransactions() {
    loadTransactions();
    renderTransactions();
    updateBalanceSummary();
    setupTransactionEventListeners();
    updateCategoryFilters();
    updateMonthFilter();
}

// Cargar transacciones desde el almacenamiento
function loadTransactions() {
    transactions = storage.getTransactions();
}

// Renderizar transacciones en la interfaz
function renderTransactions(filteredTransactions = null) {
    const transactionsList = document.getElementById('transactions-list');
    const transactionsToRender = filteredTransactions || transactions;
    
    if (transactionsToRender.length === 0) {
        transactionsList.innerHTML = `
            <div class="empty-state">
                <i>💸</i>
                <p>No hay transacciones registradas</p>
                <p>Agrega tu primera transacción para comenzar a trackear tus finanzas</p>
            </div>
        `;
        return;
    }
    
    // Ordenar transacciones por fecha (más reciente primero)
    const sortedTransactions = [...transactionsToRender].sort((a, b) => 
        new Date(b.date) - new Date(a.date)
    );
    
    transactionsList.innerHTML = sortedTransactions.map(transaction => {
        const category = categoriesModule.getCategoryById(transaction.categoryId);
        const categoryName = category ? category.name : 'Sin categoría';
        const categoryColor = category ? category.color : '#95a5a6';
        
        return `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-description">${transaction.description}</div>
                    <div class="transaction-meta">
                        <span>${utils.formatDate(transaction.date)}</span>
                        <span style="color: ${categoryColor}">${categoryName}</span>
                    </div>
                </div>
                <div class="transaction-amount ${transaction.type === 'income' ? 'transaction-income' : 'transaction-expense'}">
                    ${transaction.type === 'income' ? '+' : '-'} ${utils.formatCurrency(transaction.amount)}
                </div>
                <div class="transaction-actions">
                    <button class="action-btn edit-transaction" data-id="${transaction.id}">✏️</button>
                    <button class="action-btn delete-transaction" data-id="${transaction.id}">🗑️</button>
                </div>
            </div>
        `;
    }).join('');
}

// Actualizar resumen de balance
function updateBalanceSummary() {
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalBalance = totalIncome - totalExpenses;
    
    document.getElementById('total-balance').textContent = utils.formatCurrency(totalBalance);
    document.getElementById('total-income').textContent = utils.formatCurrency(totalIncome);
    document.getElementById('total-expenses').textContent = utils.formatCurrency(totalExpenses);
}

// Configurar event listeners para transacciones
function setupTransactionEventListeners() {
    // Botón para agregar transacción
    document.getElementById('add-transaction-btn').addEventListener('click', () => {
        openTransactionModal();
    });
    
    // Modal de transacción
    const transactionModal = document.getElementById('transaction-modal');
    const transactionForm = document.getElementById('transaction-form');
    const cancelTransactionBtn = document.getElementById('cancel-transaction');
    
    // Cerrar modal
    transactionModal.querySelector('.close').addEventListener('click', closeTransactionModal);
    cancelTransactionBtn.addEventListener('click', closeTransactionModal);
    
    // Enviar formulario
    transactionForm.addEventListener('submit', handleTransactionSubmit);
    
    // Filtros
    document.getElementById('filter-month').addEventListener('change', applyFilters);
    document.getElementById('filter-category').addEventListener('change', applyFilters);
    
    // Cambio de tipo de transacción
    document.getElementById('transaction-type').addEventListener('change', updateCategoryOptions);
    
    // Delegación de eventos para botones de editar/eliminar
    document.getElementById('transactions-list').addEventListener('click', (e) => {
        if (e.target.closest('.edit-transaction')) {
            const transactionId = e.target.closest('.edit-transaction').dataset.id;
            editTransaction(transactionId);
        }
        
        if (e.target.closest('.delete-transaction')) {
            const transactionId = e.target.closest('.delete-transaction').dataset.id;
            deleteTransaction(transactionId);
        }
    });
}

// Actualizar opciones de categorías en el formulario
function updateCategoryOptions() {
    const type = document.getElementById('transaction-type').value;
    const categorySelect = document.getElementById('transaction-category');
    const categories = categoriesModule.getCategoriesByType(type);
    
    categorySelect.innerHTML = categories.map(category => 
        `<option value="${category.id}">${category.name}</option>`
    ).join('');
    
    // Si no hay categorías, agregar una opción por defecto
    if (categories.length === 0) {
        categorySelect.innerHTML = '<option value="">No hay categorías disponibles</option>';
    }
}

// Actualizar filtro de categorías
function updateCategoryFilters() {
    const categoryFilter = document.getElementById('filter-category');
    const categories = categoriesModule.getCategories();
    
    const categoryOptions = categories.map(category => 
        `<option value="${category.id}">${category.name}</option>`
    ).join('');
    
    categoryFilter.innerHTML = '<option value="all">Todas las categorías</option>' + categoryOptions;
}

// Actualizar filtro de meses
function updateMonthFilter() {
    const monthFilter = document.getElementById('filter-month');
    const months = [...new Set(transactions.map(t => {
        const date = new Date(t.date);
        return `${date.getFullYear()}-${date.getMonth() + 1}`;
    }))].sort().reverse();
    
    const monthOptions = months.map(monthStr => {
        const [year, month] = monthStr.split('-');
        return `<option value="${monthStr}">${utils.getMonthName(parseInt(month))} ${year}</option>`;
    }).join('');
    
    monthFilter.innerHTML = '<option value="all">Todos los meses</option>' + monthOptions;
}

// Aplicar filtros a las transacciones
function applyFilters() {
    const monthFilter = document.getElementById('filter-month').value;
    const categoryFilter = document.getElementById('filter-category').value;
    
    let filteredTransactions = [...transactions];
    
    // Filtrar por mes
    if (monthFilter !== 'all') {
        const [year, month] = monthFilter.split('-');
        filteredTransactions = filteredTransactions.filter(t => {
            const date = new Date(t.date);
            return date.getFullYear() === parseInt(year) && 
                   (date.getMonth() + 1) === parseInt(month);
        });
    }
    
    // Filtrar por categoría
    if (categoryFilter !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => t.categoryId === categoryFilter);
    }
    
    renderTransactions(filteredTransactions);
}

// Abrir modal de transacción
function openTransactionModal(transaction = null) {
    const modal = document.getElementById('transaction-modal');
    const title = document.getElementById('transaction-modal-title');
    const form = document.getElementById('transaction-form');
    
    // Actualizar opciones de categorías
    updateCategoryOptions();
    
    if (transaction) {
        title.textContent = 'Editar Transacción';
        document.getElementById('transaction-type').value = transaction.type;
        document.getElementById('transaction-amount').value = transaction.amount;
        document.getElementById('transaction-description').value = transaction.description;
        document.getElementById('transaction-date').value = transaction.date;
        
        // Actualizar categorías después de establecer el tipo
        setTimeout(() => {
            document.getElementById('transaction-category').value = transaction.categoryId;
        }, 0);
        
        editingTransactionId = transaction.id;
    } else {
        title.textContent = 'Agregar Transacción';
        form.reset();
        document.getElementById('transaction-date').value = new Date().toISOString().split('T')[0];
        editingTransactionId = null;
    }
    
    modal.classList.add('active');
}

// Cerrar modal de transacción
function closeTransactionModal() {
    document.getElementById('transaction-modal').classList.remove('active');
    editingTransactionId = null;
}

// Manejar envío del formulario de transacción
function handleTransactionSubmit(e) {
    e.preventDefault();
    
    const type = document.getElementById('transaction-type').value;
    const amount = parseFloat(document.getElementById('transaction-amount').value);
    const description = document.getElementById('transaction-description').value.trim();
    const categoryId = document.getElementById('transaction-category').value;
    const date = document.getElementById('transaction-date').value;
    
    if (!utils.isValidAmount(amount)) {
        alert('Por favor, ingresa un monto válido');
        return;
    }
    
    if (!description) {
        alert('Por favor, ingresa una descripción');
        return;
    }
    
    if (!categoryId) {
        alert('Por favor, selecciona una categoría');
        return;
    }
    
    if (!date) {
        alert('Por favor, selecciona una fecha');
        return;
    }
    
    if (editingTransactionId) {
        // Editar transacción existente
        const index = transactions.findIndex(t => t.id === editingTransactionId);
        if (index !== -1) {
            transactions[index] = {
                ...transactions[index],
                type,
                amount,
                description,
                categoryId,
                date
            };
        }
    } else {
        // Crear nueva transacción
        const newTransaction = {
            id: utils.generateId(),
            type,
            amount,
            description,
            categoryId,
            date
        };
        transactions.push(newTransaction);
    }
    
    // Guardar y actualizar
    storage.saveTransactions(transactions);
    renderTransactions();
    updateBalanceSummary();
    updateMonthFilter();
    applyFilters(); // Reaplicar filtros actuales
    closeTransactionModal();
    
    // Actualizar otras partes de la aplicación que dependen de transacciones
    if (window.budget) {
        window.budget.updateBudgetSummary();
        window.budget.renderBudgetCategories();
    }
    if (window.charts) {
        window.charts.updateCharts();
    }
}

// Editar transacción
function editTransaction(transactionId) {
    const transaction = transactions.find(t => t.id === transactionId);
    if (transaction) {
        openTransactionModal(transaction);
    }
}

// Eliminar transacción
function deleteTransaction(transactionId) {
    if (confirm('¿Estás seguro de que quieres eliminar esta transacción?')) {
        transactions = transactions.filter(t => t.id !== transactionId);
        storage.saveTransactions(transactions);
        renderTransactions();
        updateBalanceSummary();
        updateMonthFilter();
        applyFilters(); // Reaplicar filtros actuales
        
        // Actualizar otras partes de la aplicación que dependen de transacciones
        if (window.budget) {
            window.budget.updateBudgetSummary();
            window.budget.renderBudgetCategories();
        }
        if (window.charts) {
            window.charts.updateCharts();
        }
    }
}

// Obtener transacciones por mes y año
function getTransactionsByMonth(year, month) {
    return transactions.filter(t => {
        const date = new Date(t.date);
        return date.getFullYear() === year && (date.getMonth() + 1) === month;
    });
}

// Obtener transacciones por categoría
function getTransactionsByCategory(categoryId) {
    return transactions.filter(t => t.categoryId === categoryId);
}

// Exportar funciones para uso global
window.transactionsModule = {
    init: initTransactions,
    getTransactions,
    getTransactionsByMonth,
    getTransactionsByCategory,
    updateCategoryFilters
};