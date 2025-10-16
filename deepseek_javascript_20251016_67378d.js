// Gestión de categorías

let categories = [];
let editingCategoryId = null;

// Inicializar gestión de categorías
function initCategories() {
    loadCategories();
    renderCategories();
    setupCategoryEventListeners();
}

// Cargar categorías desde el almacenamiento
function loadCategories() {
    categories = storage.getCategories();
}

// Renderizar categorías en la interfaz
function renderCategories() {
    const categoriesGrid = document.getElementById('categories-grid');
    
    if (categories.length === 0) {
        categoriesGrid.innerHTML = `
            <div class="empty-state">
                <i>📁</i>
                <p>No hay categorías creadas</p>
                <p>Agrega tu primera categoría para organizar tus transacciones</p>
            </div>
        `;
        return;
    }
    
    categoriesGrid.innerHTML = categories.map(category => `
        <div class="category-card">
            <div class="category-icon" style="background-color: ${category.color}">
                ${category.name.charAt(0).toUpperCase()}
            </div>
            <div class="category-name">${category.name}</div>
            <div class="category-type">${category.type === 'income' ? 'Ingreso' : 'Gasto'}</div>
            <div class="category-actions">
                <button class="action-btn edit-category" data-id="${category.id}">✏️</button>
                <button class="action-btn delete-category" data-id="${category.id}">🗑️</button>
            </div>
        </div>
    `).join('');
}

// Configurar event listeners para categorías
function setupCategoryEventListeners() {
    // Botón para agregar categoría
    document.getElementById('add-category-btn').addEventListener('click', () => {
        openCategoryModal();
    });
    
    // Modal de categoría
    const categoryModal = document.getElementById('category-modal');
    const categoryForm = document.getElementById('category-form');
    const cancelCategoryBtn = document.getElementById('cancel-category');
    
    // Cerrar modal
    categoryModal.querySelector('.close').addEventListener('click', closeCategoryModal);
    cancelCategoryBtn.addEventListener('click', closeCategoryModal);
    
    // Enviar formulario
    categoryForm.addEventListener('submit', handleCategorySubmit);
    
    // Delegación de eventos para botones de editar/eliminar
    document.getElementById('categories-grid').addEventListener('click', (e) => {
        if (e.target.closest('.edit-category')) {
            const categoryId = e.target.closest('.edit-category').dataset.id;
            editCategory(categoryId);
        }
        
        if (e.target.closest('.delete-category')) {
            const categoryId = e.target.closest('.delete-category').dataset.id;
            deleteCategory(categoryId);
        }
    });
}

// Abrir modal de categoría
function openCategoryModal(category = null) {
    const modal = document.getElementById('category-modal');
    const title = document.getElementById('category-modal-title');
    const form = document.getElementById('category-form');
    
    if (category) {
        title.textContent = 'Editar Categoría';
        document.getElementById('category-name').value = category.name;
        document.getElementById('category-type').value = category.type;
        document.getElementById('category-color').value = category.color;
        editingCategoryId = category.id;
    } else {
        title.textContent = 'Agregar Categoría';
        form.reset();
        editingCategoryId = null;
    }
    
    modal.classList.add('active');
}

// Cerrar modal de categoría
function closeCategoryModal() {
    document.getElementById('category-modal').classList.remove('active');
    editingCategoryId = null;
}

// Manejar envío del formulario de categoría
function handleCategorySubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('category-name').value.trim();
    const type = document.getElementById('category-type').value;
    const color = document.getElementById('category-color').value;
    
    if (!name) {
        alert('Por favor, ingresa un nombre para la categoría');
        return;
    }
    
    // Verificar si ya existe una categoría con el mismo nombre y tipo
    const existingCategory = categories.find(cat => 
        cat.name.toLowerCase() === name.toLowerCase() && cat.type === type
    );
    
    if (existingCategory && existingCategory.id !== editingCategoryId) {
        alert('Ya existe una categoría con este nombre y tipo');
        return;
    }
    
    if (editingCategoryId) {
        // Editar categoría existente
        const index = categories.findIndex(cat => cat.id === editingCategoryId);
        if (index !== -1) {
            categories[index] = {
                ...categories[index],
                name,
                type,
                color
            };
        }
    } else {
        // Crear nueva categoría
        const newCategory = {
            id: utils.generateId(),
            name,
            type,
            color
        };
        categories.push(newCategory);
    }
    
    // Guardar y actualizar
    storage.saveCategories(categories);
    renderCategories();
    closeCategoryModal();
    
    // Actualizar otras partes de la aplicación que dependen de categorías
    if (window.transactions) {
        window.transactions.updateCategoryFilters();
    }
    if (window.budget) {
        window.budget.renderBudgetCategories();
    }
}

// Editar categoría
function editCategory(categoryId) {
    const category = categories.find(cat => cat.id === categoryId);
    if (category) {
        openCategoryModal(category);
    }
}

// Eliminar categoría
function deleteCategory(categoryId) {
    // Verificar si la categoría está siendo usada en transacciones
    const transactions = storage.getTransactions();
    const categoryInUse = transactions.some(transaction => transaction.categoryId === categoryId);
    
    if (categoryInUse) {
        alert('No se puede eliminar esta categoría porque está siendo usada en transacciones existentes');
        return;
    }
    
    if (confirm('¿Estás seguro de que quieres eliminar esta categoría?')) {
        categories = categories.filter(cat => cat.id !== categoryId);
        storage.saveCategories(categories);
        renderCategories();
        
        // Actualizar otras partes de la aplicación que dependen de categorías
        if (window.transactions) {
            window.transactions.updateCategoryFilters();
        }
        if (window.budget) {
            window.budget.renderBudgetCategories();
        }
    }
}

// Obtener categorías por tipo
function getCategoriesByType(type) {
    return categories.filter(cat => cat.type === type);
}

// Obtener categoría por ID
function getCategoryById(id) {
    return categories.find(cat => cat.id === id);
}

// Exportar funciones para uso global
window.categoriesModule = {
    init: initCategories,
    getCategories,
    getCategoriesByType,
    getCategoryById
};