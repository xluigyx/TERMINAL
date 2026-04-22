// Sistema de almacenamiento en LocalStorage con PLANTILLAS DOBLE PISO

const DB = {
    get(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    },

    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },

    add(key, item) {
        const items = this.get(key);
        item.id = Date.now() + Math.floor(Math.random() * 1000);
        items.push(item);
        this.set(key, items);
        return item;
    },

    update(key, id, newData) {
        const items = this.get(key);
        const index = items.findIndex(item => item.id === id);
        if (index !== -1) {
            items[index] = { ...items[index], ...newData };
            this.set(key, items);
        }
    },

    delete(key, id) {
        const items = this.get(key);
        const filtered = items.filter(item => item.id !== id);
        this.set(key, filtered);
    }
};

function generarPlantillaEstandar(filas, config, doblePiso = false, filasPiso2 = 8) {
    let layout = [];
    switch(config) {
        case '2-2':
            layout = [true, true, false, true, true];
            break;
        case '2-1':
            layout = [true, true, false, true];
            break;
        case '1-2':
            layout = [true, false, true, true];
            break;
        case '1-1':
            layout = [true, false, true];
            break;
    }

    const asientos = [];
    let num = 1;

    // PISO 1
    for (let f = 0; f < filas; f++) {
        for (let c = 0; c < layout.length; c++) {
            if (layout[c]) {
                asientos.push({ numero: num++, fila: f, columna: c, piso: 1, activo: true });
            } else {
                asientos.push({ numero: null, fila: f, columna: c, piso: 1, activo: false, esPasillo: true });
            }
        }
    }

    // PISO 2 (si es doble piso)
    let asientosPiso2 = [];
    if (doblePiso) {
        for (let f = 0; f < filasPiso2; f++) {
            for (let c = 0; c < layout.length; c++) {
                if (layout[c]) {
                    asientosPiso2.push({ numero: num++, fila: f, columna: c, piso: 2, activo: true });
                } else {
                    asientosPiso2.push({ numero: null, fila: f, columna: c, piso: 2, activo: false, esPasillo: true });
                }
            }
        }
    }

    return { asientos, asientosPiso2 };
}

function initData() {
    if (!localStorage.getItem('flotas')) {
        DB.set('flotas', [
            { id: 1, placa: 'ABC-123', marca: 'Volvo', modelo: 'B11R', anio: 2020, capacidad: 40, plantillaId: 1, estado: 'Activo' },
            { id: 2, placa: 'XYZ-789', marca: 'Mercedes', modelo: 'O500', anio: 2019, capacidad: 30, plantillaId: 2, estado: 'Activo' },
            { id: 3, placa: 'LMN-456', marca: 'Scania', modelo: 'K410 Leito', anio: 2022, capacidad: 54, plantillaId: 3, estado: 'Activo' }
        ]);
    }

    if (!localStorage.getItem('choferes')) {
        DB.set('choferes', [
            { id: 1, nombre: 'Juan Pérez', ci: '12345678', telefono: '70123456', licencia: 'LIC-001', vencimiento: '2026-12-31', estado: 'Activo' },
            { id: 2, nombre: 'María González', ci: '87654321', telefono: '71234567', licencia: 'LIC-002', vencimiento: '2025-08-15', estado: 'Activo' },
            { id: 3, nombre: 'Carlos Mamani', ci: '11223344', telefono: '72345678', licencia: 'LIC-003', vencimiento: '2026-03-20', estado: 'Activo' }
        ]);
    }

    if (!localStorage.getItem('habilitaciones')) {
        DB.set('habilitaciones', []);
    }

    if (!localStorage.getItem('boletos')) {
        DB.set('boletos', []);
    }

    if (!localStorage.getItem('encomiendas')) {
        DB.set('encomiendas', []);
    }

    if (!localStorage.getItem('usuarios')) {
        DB.set('usuarios', [
            { id: 1, nombre: 'Admin General', email: 'admin@sistema.com', password: 'admin123', rol: 'Administrador General', sucursal: 'Central', estado: 'Activo' },
            { id: 2, nombre: 'Carlos Boletero', email: 'boletero@sistema.com', password: 'boleto123', rol: 'Boletero', sucursal: 'Central', estado: 'Activo' },
            { id: 3, nombre: 'Pedro Chofer', email: 'chofer@sistema.com', password: 'chofer123', rol: 'Chofer', sucursal: 'Central', estado: 'Activo' }
        ]);
    }

    if (!localStorage.getItem('plantillas')) {
        const plantilla1 = generarPlantillaEstandar(10, '2-2', false);
        const plantilla2 = generarPlantillaEstandar(10, '2-1', false);
        const plantilla3 = generarPlantillaEstandar(10, '2-1', true, 8);

        DB.set('plantillas', [
            {
                id: 1,
                nombre: 'Bus Estándar 2-2 (40 asientos)',
                filas: 10,
                configuracion: '2-2',
                doblePiso: false,
                totalAsientos: 40,
                asientos: plantilla1.asientos
            },
            {
                id: 2,
                nombre: 'Bus Semi-cama 2-1 (30 asientos)',
                filas: 10,
                configuracion: '2-1',
                doblePiso: false,
                totalAsientos: 30,
                asientos: plantilla2.asientos
            },
            {
                id: 3,
                nombre: 'Bus Leito Doble Piso 2-1 (54 asientos)',
                filas: 10,
                filasPiso2: 8,
                configuracion: '2-1',
                doblePiso: true,
                totalAsientos: 54,
                asientos: plantilla3.asientos,
                asientosPiso2: plantilla3.asientosPiso2
            }
        ]);
    }
}

function generarCodigo(prefix = 'ENC') {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

function formatFecha(fecha) {
    const d = new Date(fecha);
    return d.toLocaleDateString('es-BO', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatMoney(amount) {
    return `Bs ${parseFloat(amount).toFixed(2)}`;
}

function eliminarPlantilla(plantillaId) {
    if (!confirm("¿Está seguro de que desea eliminar esta plantilla?")) return;

    let plantillas = DB.get('plantillas');

    // Buscar la plantilla por ID
    const existe = plantillas.some(p => p.id == plantillaId);
    if (!existe) {
        showNotification("Plantilla no encontrada", "error");
        return;
    }

    // Filtrar (eliminar)
    plantillas = plantillas.filter(p => p.id != plantillaId);

    // Guardar nuevamente
    DB.set('plantillas', plantillas);

    // Actualizar vista
    loadPlantillas();

    showNotification("Plantilla eliminada exitosamente", "success");
}


// Inicializar datos al cargar
initData();
