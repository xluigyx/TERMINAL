// ==========================================
// GESTIÓN DE FLOTAS Y PLANTILLAS (CORREGIDO)
// ==========================================

let plantillaEnEdicion = null; 
let asientosEditablesPiso1 = [];
let asientosEditablesPiso2 = [];

document.addEventListener('DOMContentLoaded', () => {
    loadFlotas();
    loadPlantillas();

    // Configurar Formulario Flota con Validación
    const formFlota = document.getElementById('form-flota');
    if (formFlota) {
        formFlota.querySelectorAll('input, select').forEach(i => i.addEventListener('input', () => i.classList.remove('input-error')));
        
        formFlota.addEventListener('submit', (e) => {
            e.preventDefault();
            if(validarFormulario(formFlota)) {
                guardarFlota(new FormData(e.target));
            }
        });
    }

    // Configurar Formulario Plantilla
    const formPlantilla = document.getElementById('form-plantilla');
    if (formPlantilla) {
        formPlantilla.addEventListener('submit', (e) => {
            e.preventDefault();
            if(validarFormulario(formPlantilla)) {
                guardarPlantilla(new FormData(e.target));
            }
        });

        // Live preview al cambiar inputs
        formPlantilla.addEventListener('change', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') {
                actualizarVistaPrevia(true);
            }
        });
        
        // Toggle doble piso
        const doblePisoCheck = document.getElementById('doble-piso');
        if(doblePisoCheck) {
            doblePisoCheck.addEventListener('change', (e) => {
                 const p2Config = document.getElementById('piso2-config');
                 if(p2Config) p2Config.style.display = e.target.checked ? 'block' : 'none';
                 actualizarVistaPrevia(true);
            });
        }
    }
});

// ------------------------------------------
// 1. VALIDACIÓN
// ------------------------------------------
function validarFormulario(form) {
    let isValid = true;
    form.querySelectorAll('input:required, select:required').forEach(input => {
        if (!input.value.trim()) {
            isValid = false;
            input.classList.add('input-error');
        } else {
            input.classList.remove('input-error');
        }
    });
    if(!isValid) showMessage('Datos Faltantes', 'Complete los campos obligatorios en rojo.', 'error');
    return isValid;
}

// ------------------------------------------
// 2. LÓGICA FLOTAS
// ------------------------------------------
function guardarFlota(formData) {
    const flotas = JSON.parse(localStorage.getItem('flotas')) || [];
    const plantillaId = parseInt(formData.get('plantillaId'));
    const plantillas = JSON.parse(localStorage.getItem('plantillas')) || [];
    const plantilla = plantillas.find(p => p.id === plantillaId);
    const capacidad = plantilla ? plantilla.totalAsientos : 0;

    const nuevaFlota = {
        id: Date.now(),
        placa: formData.get('placa'),
        marca: formData.get('marca'),
        modelo: formData.get('modelo'),
        anio: parseInt(formData.get('anio')),
        capacidad: capacidad,
        plantillaId: plantillaId,
        estado: 'Activo'
    };

    flotas.push(nuevaFlota);
    localStorage.setItem('flotas', JSON.stringify(flotas));
    closeModal('modal-flota');
    loadFlotas();
    showNotification('Flota registrada exitosamente');
}

function loadFlotas() {
    const flotas = JSON.parse(localStorage.getItem('flotas')) || [];
    const plantillas = JSON.parse(localStorage.getItem('plantillas')) || [];
    const tbody = document.getElementById('tabla-flotas');
    const select = document.getElementById('select-plantilla');

    if (tbody) {
        if (flotas.length === 0) tbody.innerHTML = '<tr><td colspan="8" class="table-empty">No hay flotas registradas</td></tr>';
        else {
            tbody.innerHTML = flotas.map(f => {
                const plantilla = plantillas.find(p => p.id == f.plantillaId);
                const cap = plantilla ? plantilla.totalAsientos : (f.capacidad || 0);
                
                // Select interno para cambio rápido
                const opciones = plantillas.map(p => 
                    `<option value="${p.id}" ${f.plantillaId == p.id ? 'selected' : ''}>${p.nombre}</option>`
                ).join('');

                return `<tr>
                    <td><strong>${f.placa}</strong></td>
                    <td>${f.marca}</td>
                    <td>${f.modelo}</td>
                    <td>${f.anio}</td>
                    <td style="font-weight:bold;color:var(--primary);text-align:center;">${cap}</td>
                    <td>
                        <select class="table-select" onchange="actualizarPlantillaFlota(${f.id}, this.value)" style="width:100%">
                            <option value="">--</option>${opciones}
                        </select>
                    </td>
                    <td><span class="badge badge-success">${f.estado}</span></td>
                    <td style="text-align:center;">
                        <button class="btn-danger" onclick="eliminarFlota(${f.id})">🗑️</button>
                    </td>
                </tr>`;
            }).join('');
        }
    }
    
    // Cargar select del modal
    if (select) {
        select.innerHTML = '<option value="">-- Seleccione Plantilla --</option>' + 
            plantillas.map(p => `<option value="${p.id}">${p.nombre} (${p.totalAsientos} pax)</option>`).join('');
    }
}

function actualizarPlantillaFlota(fid, pid) {
    let flotas = JSON.parse(localStorage.getItem('flotas'));
    let i = flotas.findIndex(f => f.id == fid);
    if(i!=-1) { 
        flotas[i].plantillaId = parseInt(pid); 
        localStorage.setItem('flotas', JSON.stringify(flotas)); 
        loadFlotas(); 
        showNotification('Plantilla de flota actualizada');
    }
}

function eliminarFlota(id) { 
    showConfirm('Eliminar Bus', '¿Está seguro de eliminar este bus del registro?', () => {
        let f = JSON.parse(localStorage.getItem('flotas')).filter(x=>x.id!=id); 
        localStorage.setItem('flotas', JSON.stringify(f)); 
        loadFlotas(); 
        showNotification('Flota eliminada', 'success');
    }); 
}

// ------------------------------------------
// 3. LÓGICA PLANTILLAS
// ------------------------------------------
function guardarPlantilla(formData) {
    const doblePiso = document.getElementById('doble-piso').checked;
    const asientosFinalesP1 = asientosEditablesPiso1;
    const asientosFinalesP2 = doblePiso ? asientosEditablesPiso2 : [];

    const countAsientos = (arr) => arr.filter(a => a.activo && !a.esPasillo).length;
    const total = countAsientos(asientosFinalesP1) + countAsientos(asientosFinalesP2);

    const idPlantilla = (plantillaEnEdicion && plantillaEnEdicion.editando) ? plantillaEnEdicion.id : Date.now();

    const plantilla = {
        id: idPlantilla,
        nombre: formData.get('nombre'),
        filas: parseInt(formData.get('filas')),
        filasPiso2: doblePiso ? parseInt(formData.get('filasPiso2')) : 0,
        configuracion: formData.get('configuracion'),
        doblePiso: doblePiso,
        totalAsientos: total,
        asientos: asientosFinalesP1,
        asientosPiso2: asientosFinalesP2
    };

    let todas = JSON.parse(localStorage.getItem('plantillas')) || [];
    
    if (plantillaEnEdicion && plantillaEnEdicion.editando) {
        const index = todas.findIndex(p => p.id == idPlantilla);
        if (index !== -1) todas[index] = plantilla;
        else todas.push(plantilla);
        plantillaEnEdicion = null;
    } else {
        todas.push(plantilla);
    }

    localStorage.setItem('plantillas', JSON.stringify(todas));
    closeModal('modal-plantilla');
    loadPlantillas();
    loadFlotas(); // Para actualizar los selects
    showNotification('Plantilla guardada correctamente');
}

function loadPlantillas() {
    const container = document.getElementById("lista-plantillas");
    const plantillas = JSON.parse(localStorage.getItem('plantillas')) || [];
    if (!container) return;
    
    if (plantillas.length === 0) { 
        container.innerHTML = '<p style="grid-column: 1/-1; text-align:center; color:#888;">No hay plantillas creadas</p>'; 
        return; 
    }
    
    container.innerHTML = plantillas.map(p => `
        <div class="card" style="margin:0; padding:1rem; border:1px solid var(--border);">
            <h4 style="margin:0; color:var(--primary);">${p.nombre}</h4>
            <p style="font-size:0.9rem; color:var(--text-muted); margin:5px 0;">Config: ${p.configuracion} • ${p.totalAsientos} Asientos</p>
            <div style="display:flex; gap:5px; margin-top:10px;">
                <button class="btn-secondary" onclick="verPlantilla(${p.id})" style="flex:1; font-size:0.8rem;">Ver</button>
                <button class="btn-success" onclick="editarPlantilla(${p.id})" style="flex:1; font-size:0.8rem;">Editar</button>
                <button class="btn-danger" onclick="eliminarPlantilla(${p.id})" style="flex:0.5; font-size:0.8rem;">🗑️</button>
            </div>
        </div>
    `).join('');
}

function eliminarPlantilla(id) { 
    showConfirm('Eliminar Plantilla', '¿Seguro? Esto podría afectar a las flotas que usen esta configuración.', () => {
        let p = JSON.parse(localStorage.getItem('plantillas')).filter(x=>x.id!=id); 
        localStorage.setItem('plantillas', JSON.stringify(p)); 
        loadPlantillas(); 
        loadFlotas(); 
        showNotification('Plantilla eliminada', 'success');
    }); 
}

// ------------------------------------------
// 4. RENDERIZADO Y EDICIÓN DE ASIENTOS
// ------------------------------------------

function renderEditableGrid(containerId, asientos, numeroPiso) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const config = document.querySelector("[name='configuracion']").value || '2-2';
    
    container.style.display = 'grid';
    container.style.gap = '8px';
    container.style.justifyContent = 'center';

    // Configuración de columnas CSS Grid
    if (config === '2-2') {
        container.style.gridTemplateColumns = '1fr 1fr 0.6fr 1fr 1fr';
        container.style.maxWidth = '300px';
    } else if (config === '2-1') {
        container.style.gridTemplateColumns = '1fr 1fr 0.6fr 1fr';
        container.style.maxWidth = '240px';
    } else if (config === '1-2') {
        container.style.gridTemplateColumns = '1fr 0.6fr 1fr 1fr';
        container.style.maxWidth = '240px';
    } else { // 1-1
        container.style.gridTemplateColumns = '1fr 0.6fr 1fr';
        container.style.maxWidth = '180px';
    }

    container.innerHTML = asientos.map((a, index) => {
        const click = `onclick="toggleAsiento(${index}, ${numeroPiso})"`;
        if (a.esPasillo) {
            return `<div ${click} class="seat-item pasillo" title="Tocar para convertir en asiento" style="cursor:pointer; opacity:0.3; border:1px dashed #555;"></div>`;
        } else if (a.activo) {
            return `<div ${click} class="seat-item activo" title="Asiento Activo">${a.numero}</div>`;
        } else {
            return `<div ${click} class="seat-item inactivo" title="Espacio Vacío" style="opacity:0.3;">X</div>`;
        }
    }).join('');
}

function renderSeatGrid(containerId, asientos, config) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (!asientos || asientos.length === 0) {
        container.innerHTML = 'Sin datos'; return;
    }

    container.style.display = 'grid';
    container.style.gap = '8px';
    container.style.justifyContent = 'center';

    if (config === '2-2') container.style.gridTemplateColumns = '1fr 1fr 0.6fr 1fr 1fr';
    else if (config === '2-1') container.style.gridTemplateColumns = '1fr 1fr 0.6fr 1fr';
    else if (config === '1-2') container.style.gridTemplateColumns = '1fr 0.6fr 1fr 1fr';
    else container.style.gridTemplateColumns = '1fr 0.6fr 1fr'; // 1-1

    container.innerHTML = asientos.map(a => {
        if (a.esPasillo) return `<div class="seat-item pasillo"></div>`;
        else if (a.activo) return `<div class="seat-item activo">${a.numero}</div>`;
        else return `<div class="seat-item inactivo" style="opacity:0.1;"></div>`;
    }).join('');
}

function generarPlantillaEstandar(filas, config, doblePiso, filasPiso2) {
    const crearPiso = (numFilas, numeroInicial) => {
        let lista = [];
        let contador = numeroInicial;

        for (let i = 0; i < numFilas; i++) {
            if (config === '2-2') {
                let c = contador;
                lista.push({ numero: c, activo: true, esPasillo: false });
                lista.push({ numero: c+1, activo: true, esPasillo: false });
                lista.push({ numero: '', activo: false, esPasillo: true }); 
                lista.push({ numero: c+3, activo: true, esPasillo: false });
                lista.push({ numero: c+2, activo: true, esPasillo: false });
                contador += 4;
            } 
            else if (config === '2-1') {
                lista.push({ numero: contador++, activo: true, esPasillo: false });
                lista.push({ numero: contador++, activo: true, esPasillo: false });
                lista.push({ numero: '', activo: false, esPasillo: true });
                lista.push({ numero: contador++, activo: true, esPasillo: false });
            }
            else if (config === '1-2') {
                lista.push({ numero: contador++, activo: true, esPasillo: false });
                lista.push({ numero: '', activo: false, esPasillo: true });
                lista.push({ numero: contador++, activo: true, esPasillo: false });
                lista.push({ numero: contador++, activo: true, esPasillo: false });
            }
            else { // 1-1
                lista.push({ numero: contador++, activo: true, esPasillo: false });
                lista.push({ numero: '', activo: false, esPasillo: true });
                lista.push({ numero: contador++, activo: true, esPasillo: false });
            }
        }
        return { lista, ultimoNumero: contador };
    };

    const piso1 = crearPiso(filas, 1);
    let piso2 = { lista: [] };
    if (doblePiso && filasPiso2 > 0) {
        piso2 = crearPiso(filasPiso2, piso1.ultimoNumero);
    }
    return { asientos: piso1.lista, asientosPiso2: piso2.lista };
}

function actualizarVistaPrevia(forceReset = false) {
    const inputFilas = document.querySelector("[name='filas']");
    const inputConfig = document.querySelector("[name='configuracion']");
    const inputDoble = document.getElementById("doble-piso");
    const inputFilas2 = document.querySelector("[name='filasPiso2']");

    if (!inputFilas) return;

    const filas = parseInt(inputFilas.value) || 0;
    const config = inputConfig.value;
    const doble = inputDoble.checked;
    const filas2 = doble ? (parseInt(inputFilas2.value) || 0) : 0;

    if (forceReset || asientosEditablesPiso1.length === 0) {
        const { asientos, asientosPiso2 } = generarPlantillaEstandar(filas, config, doble, filas2);
        asientosEditablesPiso1 = asientos;
        asientosEditablesPiso2 = asientosPiso2;
    }

    renderEditableGrid("preview-piso1", asientosEditablesPiso1, 1);

    const piso2Section = document.getElementById("preview-piso2-section");
    if (piso2Section) {
        if (doble) {
            piso2Section.style.display = "block";
            renderEditableGrid("preview-piso2", asientosEditablesPiso2, 2);
        } else {
            piso2Section.style.display = "none";
        }
    }
}

function toggleAsiento(index, piso) {
    let lista = (piso === 1) ? asientosEditablesPiso1 : asientosEditablesPiso2;
    let asiento = lista[index];

    // Lógica de rotación: Pasillo -> Activo -> Inactivo -> Pasillo
    if (asiento.esPasillo) {
        asiento.esPasillo = false; asiento.activo = true;
    } else if (asiento.activo) {
        asiento.activo = false;
    } else {
        asiento.activo = true; asiento.esPasillo = true;
    }

    // Renumerar
    let contador = 1;
    
    // Renumerar Piso 1
    asientosEditablesPiso1.forEach(a => {
        if(a.activo && !a.esPasillo) a.numero = contador++; else a.numero = '';
    });

    // Renumerar Piso 2
    if(asientosEditablesPiso2.length > 0) {
        let contadorP2 = contador;
        asientosEditablesPiso2.forEach(a => {
            if(a.activo && !a.esPasillo) a.numero = contadorP2++; else a.numero = '';
        });
    }

    renderEditableGrid('preview-piso1', asientosEditablesPiso1, 1);
    if(document.getElementById('preview-piso2-section').style.display !== 'none'){
        renderEditableGrid('preview-piso2', asientosEditablesPiso2, 2);
    }
}

function verPlantilla(id) {
    const p = JSON.parse(localStorage.getItem('plantillas')).find(x=>x.id==id);
    if(!p) return;
    document.getElementById('plantilla-nombre').textContent = p.nombre;
    renderSeatGrid('preview-ver-piso1', p.asientos, p.configuracion);
    if(p.doblePiso) {
        document.getElementById('preview-ver-piso2-section').style.display='block';
        renderSeatGrid('preview-ver-piso2', p.asientosPiso2, p.configuracion);
    } else {
        document.getElementById('preview-ver-piso2-section').style.display='none';
    }
    openModal('modal-ver-plantilla');
}

function editarPlantilla(idInput) {
    let id = idInput || (plantillaEnEdicion ? plantillaEnEdicion.id : null);
    if(!id) return;
    const p = JSON.parse(localStorage.getItem('plantillas')).find(x=>x.id==id);
    if(!p) return;
    
    plantillaEnEdicion = p; plantillaEnEdicion.editando = true;
    closeModal('modal-ver-plantilla');
    
    document.querySelector("[name='nombre']").value = p.nombre;
    document.querySelector("[name='filas']").value = p.filas;
    document.querySelector("[name='configuracion']").value = p.configuracion;
    document.getElementById('doble-piso').checked = p.doblePiso;
    if(p.doblePiso) document.querySelector("[name='filasPiso2']").value = p.filasPiso2 || 0;
    document.getElementById('piso2-config').style.display = p.doblePiso ? 'block' : 'none';
    
    asientosEditablesPiso1 = p.asientos; 
    asientosEditablesPiso2 = p.asientosPiso2 || [];
    
    openModal('modal-plantilla');
    
    // Renderizar directamente sin resetear
    renderEditableGrid("preview-piso1", asientosEditablesPiso1, 1);
    if (p.doblePiso) renderEditableGrid("preview-piso2", asientosEditablesPiso2, 2);
    const piso2Section = document.getElementById("preview-piso2-section");
    if(piso2Section) piso2Section.style.display = p.doblePiso ? "block" : "none";
}

function openModal(id) { 
    document.getElementById(id).classList.add('show'); 
    
    // Si abre diseñador y NO está editando, limpiar
    if(id=='modal-plantilla' && !plantillaEnEdicion) {
        document.getElementById('form-plantilla').reset();
        asientosEditablesPiso1 = []; asientosEditablesPiso2 = [];
        actualizarVistaPrevia(true);
    }
}

function closeModal(id) { 
    document.getElementById(id).classList.remove('show'); 
    if(id=='modal-plantilla') plantillaEnEdicion=null; 
}

function showNotification(msg, type = 'success') {
    if(window.showNotificationGlobal) {
        window.showNotificationGlobal(msg, type); // Usa la de app.js si existe
    } else {
        const div = document.createElement('div'); div.textContent = msg;
        const color = type === 'warning' ? '#f59e0b' : (type === 'success' ? '#10b981' : '#ef4444');
        div.style.cssText = `position:fixed; top:20px; right:20px; padding:15px 25px; background:${color}; color:#fff; border-radius:8px; z-index:9999; animation: slideIn 0.3s; font-weight:bold; box-shadow: 0 4px 10px rgba(0,0,0,0.3);`;
        document.body.appendChild(div); 
        setTimeout(() => { div.style.opacity='0'; setTimeout(()=>div.remove(), 500); }, 3000);
    }
}