// Aplicación principal - Inicialización y coordinación de módulos

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar datos por defecto
    storage.initializeDefaultData();
    
    // Inicializar módulos
    categoriesModule.init();
    transactionsModule.init();
    budgetModule.init();
    chartsModule.init();
    
    // Configurar navegación entre secciones
    setupNavigation();
    
    // Configurar event listeners globales
    setupGlobalEventListeners();
    
    console.log('Aplicación Finanzas Pro inicializada correctamente');
});

// Configurar navegación entre secciones
function setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');
    
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetSection = this.dataset.section;
            
            // Actualizar botones activos
            navButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Mostrar sección activa
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === `${targetSection}-section`) {
                    section.classList.add('active');
                }
            });
            
            // Actualizar gráficos si estamos en la sección de reportes
            if (targetSection === 'reports') {
                chartsModule.updateCharts();
            }
        });
    });
}

// Configurar event listeners globales
function setupGlobalEventListeners() {
    // Cerrar modales al hacer clic fuera de ellos
    window.addEventListener('click', function(e) {
        const transactionModal = document.getElementById('transaction-modal');
        const categoryModal = document.getElementById('category-modal');
        
        if (e.target === transactionModal) {
            transactionModal.classList.remove('active');
        }
        
        if (e.target === categoryModal) {
            categoryModal.classList.remove('active');
        }
    });
    
    // Actualizar gráficos cuando cambie el período en reportes
    document.getElementById('report-period').addEventListener('change', function() {
        // En una implementación más avanzada, aquí se actualizarían los gráficos
        // según el período seleccionado
        chartsModule.updateCharts();
    });
}

// Función para exportar datos (opcional - para futuras mejoras)
function exportData() {
    const data = {
        transactions: storage.getTransactions(),
        categories: storage.getCategories(),
        budgets: storage.getBudgets(),
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `finanzas-pro-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
}

// Función para importar datos (opcional - para futuras mejoras)
function importData(file) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (confirm('¿Estás seguro de que quieres importar estos datos? Se sobrescribirán los datos actuales.')) {
                if (data.transactions) storage.saveTransactions(data.transactions);
                if (data.categories) storage.saveCategories(data.categories);
                if (data.budgets) storage.saveBudgets(data.budgets);
                
                // Recargar la aplicación
                location.reload();
            }
        } catch (error) {
            alert('Error al importar los datos. El archivo puede estar corrupto.');
            console.error('Error importing data:', error);
        }
    };
    
    reader.readAsText(file);
}