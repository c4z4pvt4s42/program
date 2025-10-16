// Utilidades generales para la aplicación

// Formatear moneda
function formatCurrency(amount) {
    return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'EUR'
    }).format(amount);
}

// Formatear fecha
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

// Obtener mes y año actual
function getCurrentMonthYear() {
    const now = new Date();
    return {
        month: now.getMonth() + 1,
        year: now.getFullYear()
    };
}

// Generar ID único
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Validar monto
function isValidAmount(amount) {
    return !isNaN(parseFloat(amount)) && isFinite(amount) && parseFloat(amount) > 0;
}

// Obtener nombre del mes
function getMonthName(monthNumber) {
    const months = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return months[monthNumber - 1] || '';
}

// Obtener colores para gráficos
function getChartColors(count) {
    const baseColors = [
        '#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6',
        '#1abc9c', '#d35400', '#34495e', '#16a085', '#c0392b'
    ];
    
    if (count <= baseColors.length) {
        return baseColors.slice(0, count);
    }
    
    // Si necesitamos más colores, generamos variaciones
    const colors = [...baseColors];
    for (let i = baseColors.length; i < count; i++) {
        const hue = (i * 137.508) % 360; // Usar ángulo dorado para distribución
        colors.push(`hsl(${hue}, 70%, 65%)`);
    }
    
    return colors;
}

// Exportar funciones para uso global
window.utils = {
    formatCurrency,
    formatDate,
    getCurrentMonthYear,
    generateId,
    isValidAmount,
    getMonthName,
    getChartColors
};