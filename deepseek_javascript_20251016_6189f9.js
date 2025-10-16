// Visualización de gráficos

let categoryChart, incomeExpenseChart, trendChart;

// Inicializar gráficos
function initCharts() {
    createCategoryChart();
    createIncomeExpenseChart();
    createTrendChart();
}

// Crear gráfico de gastos por categoría
function createCategoryChart() {
    const ctx = document.getElementById('category-chart').getContext('2d');
    
    const currentMonth = utils.getCurrentMonthYear();
    const monthTransactions = transactionsModule.getTransactionsByMonth(currentMonth.year, currentMonth.month);
    const expenseTransactions = monthTransactions.filter(t => t.type === 'expense');
    
    // Agrupar por categoría
    const categoryData = {};
    expenseTransactions.forEach(transaction => {
        const category = categoriesModule.getCategoryById(transaction.categoryId);
        const categoryName = category ? category.name : 'Sin categoría';
        
        if (!categoryData[categoryName]) {
            categoryData[categoryName] = 0;
        }
        categoryData[categoryName] += transaction.amount;
    });
    
    const labels = Object.keys(categoryData);
    const data = Object.values(categoryData);
    const backgroundColors = utils.getChartColors(labels.length);
    
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: backgroundColors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const total = data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${context.label}: ${utils.formatCurrency(value)} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Crear gráfico de ingresos vs gastos
function createIncomeExpenseChart() {
    const ctx = document.getElementById('income-expense-chart').getContext('2d');
    
    const currentMonth = utils.getCurrentMonthYear();
    const monthTransactions = transactionsModule.getTransactionsByMonth(currentMonth.year, currentMonth.month);
    
    const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    incomeExpenseChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Ingresos', 'Gastos'],
            datasets: [{
                label: 'Monto',
                data: [income, expenses],
                backgroundColor: [
                    'rgba(46, 204, 113, 0.7)',
                    'rgba(231, 76, 60, 0.7)'
                ],
                borderColor: [
                    'rgba(46, 204, 113, 1)',
                    'rgba(231, 76, 60, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return utils.formatCurrency(value);
                        }
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${utils.formatCurrency(context.raw)}`;
                        }
                    }
                }
            }
        }
    });
}

// Crear gráfico de tendencia mensual
function createTrendChart() {
    const ctx = document.getElementById('trend-chart').getContext('2d');
    
    // Obtener datos de los últimos 6 meses
    const currentDate = new Date();
    const months = [];
    const incomeData = [];
    const expenseData = [];
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        
        const monthTransactions = transactionsModule.getTransactionsByMonth(year, month);
        
        const income = monthTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
        
        const expenses = monthTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
        
        months.push(`${utils.getMonthName(month)} ${year}`);
        incomeData.push(income);
        expenseData.push(expenses);
    }
    
    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Ingresos',
                    data: incomeData,
                    borderColor: 'rgba(46, 204, 113, 1)',
                    backgroundColor: 'rgba(46, 204, 113, 0.1)',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Gastos',
                    data: expenseData,
                    borderColor: 'rgba(231, 76, 60, 1)',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    tension: 0.3,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return utils.formatCurrency(value);
                        }
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${utils.formatCurrency(context.raw)}`;
                        }
                    }
                }
            }
        }
    });
}

// Actualizar todos los gráficos
function updateCharts() {
    if (categoryChart) categoryChart.destroy();
    if (incomeExpenseChart) incomeExpenseChart.destroy();
    if (trendChart) trendChart.destroy();
    
    createCategoryChart();
    createIncomeExpenseChart();
    createTrendChart();
}

// Exportar funciones para uso global
window.chartsModule = {
    init: initCharts,
    updateCharts
};