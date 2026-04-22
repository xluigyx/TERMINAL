// ==========================================
// GESTIÓN INTEGRAL DE PERSONAL (CHOFERES Y AYUDANTES)
// ==========================================

let choferEnEdicionId = null;
let ayudanteEnEdicionId = null;

document.addEventListener('DOMContentLoaded', () => {
    loadChoferes();
    loadAyudantes();
    configurarFormulario('form-chofer', guardarChofer);
    configurarFormulario('form-ayudante', guardarAyudante);
});

function configurarFormulario(idForm, funcionGuardar) {
    const form = document.getElementById(idForm);
    if (form) {
        form.querySelectorAll('input, select').forEach(i => {
            i.addEventListener('input', () => i.classList.remove('input-error'));
        });
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (validarFormulario(form)) funcionGuardar(new FormData(e.target));
        });
    }
}

// ------------------------------------------
// 1. CHOFERES
// ------------------------------------------
function loadChoferes() {
    const choferes = JSON.parse(localStorage.getItem('choferes')) || [];
    const tbody = document.getElementById('tabla-choferes');
    if (!tbody) return;
    if (choferes.length === 0) { 
        tbody.innerHTML = '<tr><td colspan="7" class="table-empty">No hay choferes registrados</td></tr>'; 
        return; 
    }
    
    const hoy = new Date().toISOString().split('T')[0];

    tbody.innerHTML = choferes.map(c => {
        const vencida = c.vencimiento < hoy;
        const estiloVenc = vencida ? 'color:#ef4444; font-weight:bold;' : '';
        const textoVenc = vencida ? ' (VENCIDA)' : '';

        return `
        <tr>
            <td><strong>${c.nombre}</strong></td>
            <td>${c.cedula}</td>
            <td>${c.licencia}</td>
            <td style="${estiloVenc}">${c.vencimiento}${textoVenc}</td>
            <td>${c.telefono}</td>
            <td><span class="badge ${c.estado === 'Activo' ? 'badge-success' : 'badge-danger'}">${c.estado}</span></td>
            <td style="text-align: center;">
                <div style="display: flex; justify-content: center; gap: 8px;">
                    <button class="btn-success" onclick="editarChofer(${c.id})" style="padding: 5px 10px;">✎</button>
                    <button class="btn-danger" onclick="eliminarChofer(${c.id})" style="padding: 5px 10px;">🗑️</button>
                </div>
            </td>
        </tr>`;
    }).join('');
}

function guardarChofer(formData) {
    let choferes = JSON.parse(localStorage.getItem('choferes')) || [];
    const nuevo = { 
        id: choferEnEdicionId ? choferEnEdicionId : Date.now(), 
        nombre: formData.get('nombre'), 
        cedula: formData.get('cedula'), 
        telefono: formData.get('telefono'), 
        licencia: formData.get('licencia'), 
        vencimiento: formData.get('vencimiento'), 
        estado: formData.get('estado') 
    };

    if (choferEnEdicionId) { 
        const index = choferes.findIndex(c => c.id == choferEnEdicionId); 
        if (index !== -1) choferes[index] = nuevo; 
    } else { 
        choferes.push(nuevo); 
    }

    localStorage.setItem('choferes', JSON.stringify(choferes));
    closeModal('modal-chofer');
    loadChoferes();
    showNotification('Conductor guardado correctamente');
}

function editarChofer(id) {
    const choferes = JSON.parse(localStorage.getItem('choferes')) || [];
    const chofer = choferes.find(c => c.id == id);
    if (!chofer) return;
    
    choferEnEdicionId = id;
    const form = document.getElementById('form-chofer');
    
    // Limpiar errores previos
    form.querySelectorAll('.input-error').forEach(e => e.classList.remove('input-error'));

    form.querySelector('[name="nombre"]').value = chofer.nombre;
    form.querySelector('[name="cedula"]').value = chofer.cedula;
    form.querySelector('[name="telefono"]').value = chofer.telefono;
    form.querySelector('[name="licencia"]').value = chofer.licencia;
    form.querySelector('[name="vencimiento"]').value = chofer.vencimiento;
    form.querySelector('[name="estado"]').value = chofer.estado;
    
    document.getElementById('modal-title-chofer').textContent = "Editar Chofer";
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = "Guardar Cambios";
    
    openModal('modal-chofer');
}

function eliminarChofer(id) {
    showConfirm('Eliminar Conductor', '¿Borrar este conductor de la base de datos?', () => {
        let lista = JSON.parse(localStorage.getItem('choferes')) || [];
        lista = lista.filter(c => c.id != id);
        localStorage.setItem('choferes', JSON.stringify(lista));
        loadChoferes();
        showNotification('Conductor eliminado', 'success');
    });
}

// ------------------------------------------
// 2. AYUDANTES
// ------------------------------------------
function loadAyudantes() {
    const ayudantes = JSON.parse(localStorage.getItem('ayudantes')) || [];
    const tbody = document.getElementById('tabla-ayudantes');
    if (!tbody) return;
    if (ayudantes.length === 0) { 
        tbody.innerHTML = '<tr><td colspan="4" class="table-empty">No hay ayudantes registrados</td></tr>'; 
        return; 
    }
    
    tbody.innerHTML = ayudantes.map(a => `
        <tr>
            <td><strong>${a.nombre}</strong></td>
            <td>${a.cedula}</td>
            <td>${a.telefono}</td>
            <td style="text-align: center;">
                <div style="display: flex; justify-content: center; gap: 8px;">
                    <button class="btn-success" onclick="editarAyudante(${a.id})" style="padding: 5px 10px;">✎</button>
                    <button class="btn-danger" onclick="eliminarAyudante(${a.id})" style="padding: 5px 10px;">🗑️</button>
                </div>
            </td>
        </tr>`).join('');
}

function guardarAyudante(formData) {
    let ayudantes = JSON.parse(localStorage.getItem('ayudantes')) || [];
    const nuevo = { 
        id: ayudanteEnEdicionId ? ayudanteEnEdicionId : Date.now(), 
        nombre: formData.get('nombre'), 
        cedula: formData.get('cedula'), 
        telefono: formData.get('telefono') 
    };

    if (ayudanteEnEdicionId) { 
        const index = ayudantes.findIndex(a => a.id == ayudanteEnEdicionId); 
        if (index !== -1) ayudantes[index] = nuevo; 
    } else { 
        ayudantes.push(nuevo); 
    }

    localStorage.setItem('ayudantes', JSON.stringify(ayudantes));
    closeModal('modal-ayudante');
    loadAyudantes();
    showNotification('Ayudante guardado correctamente');
}

function editarAyudante(id) {
    const ayudantes = JSON.parse(localStorage.getItem('ayudantes')) || [];
    const ayudante = ayudantes.find(a => a.id == id);
    if (!ayudante) return;
    
    ayudanteEnEdicionId = id;
    const form = document.getElementById('form-ayudante');
    
    // Limpiar errores
    form.querySelectorAll('.input-error').forEach(e => e.classList.remove('input-error'));

    form.querySelector('[name="nombre"]').value = ayudante.nombre;
    form.querySelector('[name="cedula"]').value = ayudante.cedula;
    form.querySelector('[name="telefono"]').value = ayudante.telefono;
    
    document.getElementById('modal-title-ayudante').textContent = "Editar Ayudante";
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = "Guardar Cambios";
    
    openModal('modal-ayudante');
}

function eliminarAyudante(id) {
    showConfirm('Eliminar Ayudante', '¿Borrar este ayudante?', () => {
        let lista = JSON.parse(localStorage.getItem('ayudantes')) || [];
        lista = lista.filter(a => a.id != id);
        localStorage.setItem('ayudantes', JSON.stringify(lista));
        loadAyudantes();
        showNotification('Ayudante eliminado', 'success');
    });
}

// ------------------------------------------
// 3. UTILIDADES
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
    if (!isValid) showMessage("Faltan Datos", "Por favor complete los campos obligatorios marcados en rojo.", "error");
    return isValid;
}

function openModal(id) {
    document.getElementById(id).classList.add('show');
    
    // Resetear si es nuevo registro
    if (id === 'modal-chofer' && !choferEnEdicionId) {
        document.getElementById('form-chofer').reset();
        document.getElementById('modal-title-chofer').textContent = "Registrar Chofer";
        const btn = document.querySelector('#form-chofer button[type="submit"]');
        btn.textContent = "Guardar Chofer";
    }
    if (id === 'modal-ayudante' && !ayudanteEnEdicionId) {
        document.getElementById('form-ayudante').reset();
        document.getElementById('modal-title-ayudante').textContent = "Registrar Ayudante";
        const btn = document.querySelector('#form-ayudante button[type="submit"]');
        btn.textContent = "Guardar Ayudante";
    }
}

function closeModal(id) {
    document.getElementById(id).classList.remove('show');
    if (id === 'modal-chofer') choferEnEdicionId = null;
    if (id === 'modal-ayudante') ayudanteEnEdicionId = null;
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