let habilitacionEnEdicionId = null;

document.addEventListener('DOMContentLoaded', () => {
    autoFinalizarHabilitaciones(); 
    loadSelectOptions();           
    const usuario = JSON.parse(localStorage.getItem('usuarioLogueado'));
    if (usuario && usuario.rol === 'Chofer') {
        const btnCrear = document.querySelector('.page-header button');
        if(btnCrear) btnCrear.style.display = 'none';
        const filtroCard = document.querySelector('.card[style*="display: flex"]'); 
        if(filtroCard) filtroCard.style.display = 'none';
        loadHabilitaciones(null); 
    } else {
        const hoy = getFechaLocal(); 
        const inputFecha = document.getElementById('filtro-fecha');
        if(inputFecha) {
            inputFecha.value = hoy;
            inputFecha.addEventListener('change', (e) => loadHabilitaciones(e.target.value));
        }
        loadHabilitaciones(hoy);
    }
    const form = document.getElementById('form-habilitacion');
    if(form) {
        form.querySelectorAll('input, select').forEach(i => i.addEventListener('input', () => i.classList.remove('input-error')));
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (validarFormulario(form)) guardarHabilitacion(new FormData(e.target));
        });
    }
});

function getFechaLocal() { const now = new Date(); return new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0]; }

function loadHabilitaciones(fechaFiltro) {
    const habilitaciones = JSON.parse(localStorage.getItem('habilitaciones')) || [];
    const flotas = JSON.parse(localStorage.getItem('flotas')) || [];
    const choferes = JSON.parse(localStorage.getItem('choferes')) || [];
    const ayudantes = JSON.parse(localStorage.getItem('ayudantes')) || [];
    const usuario = JSON.parse(localStorage.getItem('usuarioLogueado'));
    
    const tbody = document.getElementById('tabla-habilitaciones');
    const titulo = document.getElementById('titulo-tabla');
    let sucursalActual = getSucursalActual();
    if(sucursalActual) sucursalActual = sucursalActual.toUpperCase();
    
    let lista = habilitaciones;
    if (sucursalActual !== 'TODAS') {
        lista = lista.filter(h => h.ruta.split(' - ')[0].trim().toUpperCase() === sucursalActual);
    }

    if (usuario && usuario.rol === 'Chofer') {
        if(titulo) titulo.textContent = "Mis Viajes Asignados";
        const fichaChofer = choferes.find(c => c.nombre === usuario.nombre);
        if (fichaChofer) lista = lista.filter(h => h.choferId == fichaChofer.id || h.choferRelevoId == fichaChofer.id);
        else lista = [];
    } else {
        if (fechaFiltro) {
            lista = lista.filter(h => {
                const fechaSalidaLocal = new Date(new Date(h.fechaSalida).getTime() - (new Date().getTimezoneOffset() * 60000)).toISOString().split('T')[0];
                return fechaSalidaLocal === fechaFiltro;
            });
            if(titulo) titulo.textContent = `Salidas (${fechaFiltro})`;
        } else if(titulo) titulo.textContent = `Todas las Salidas`;
    }

    lista.sort((a, b) => new Date(a.fechaSalida) - new Date(b.fechaSalida));
    if (lista.length === 0) { tbody.innerHTML = '<tr><td colspan="7" class="table-empty">No hay salidas programadas</td></tr>'; return; }

    tbody.innerHTML = lista.map(h => {
        const flota = flotas.find(f => f.id == h.flotaId);
        const chofer = choferes.find(c => c.id == h.choferId);
        const relevo = choferes.find(c => c.id == h.choferRelevoId);
        const ayudante = ayudantes.find(a => a.id == h.ayudanteId);
        const nombreChofer = chofer ? chofer.nombre : 'Sin Chofer';
        const nombreAyudante = ayudante ? ayudante.nombre : '---'; 
        const textoRelevo = relevo ? `<div style="font-size:0.85rem; color:#aaa;">🔄 ${relevo.nombre}</div>` : '';
        const fechaObj = new Date(h.fechaSalida);
        const hora = fechaObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        const fechaStr = fechaObj.toLocaleDateString();
        let badge = 'badge-success';
        if (h.estado === 'Finalizada') badge = 'badge-warning';
        if (h.estado === 'Cancelada') badge = 'badge-danger';
        let acciones = '';
        if (usuario.rol === 'Chofer') {
            acciones = `<button class="btn-secondary" style="padding:4px 8px;" onclick="verManifiesto(${h.id})">📄</button>`;
        } else {
            if (h.estado === 'Habilitada') acciones = `<div style="display:flex; justify-content:center; gap:5px;"><button class="btn-primary" style="padding:4px;" onclick="verManifiesto(${h.id})">📋</button><button class="btn-success" style="padding:4px;" onclick="editarHabilitacion(${h.id})">✏️</button><button class="btn-danger" style="padding:4px;" onclick="cancelarHabilitacion(${h.id})">❌</button></div>`;
            else acciones = `<button class="btn-primary" style="padding:4px;" onclick="verManifiesto(${h.id})">📋</button>`;
        }
        return `<tr><td style="text-align:center;"><strong style="font-size:1.1rem; color:var(--primary);">${hora}</strong><div style="font-size:0.75rem; color:#666;">${fechaStr}</div></td><td><strong>${flota ? flota.placa : '???'}</strong><br><small style="color:#888">${flota ? flota.marca : ''}</small></td><td>${h.ruta}</td><td><div style="font-size:0.9rem;">👮‍♂️ ${nombreChofer}</div>${textoRelevo}<div style="font-size:0.85rem; color:#666; margin-top:2px;">🤝 ${nombreAyudante}</div></td><td style="text-align:center; font-weight:bold;">${h.asientosActivos}</td><td><span class="badge ${badge}">${h.estado}</span></td><td>${acciones}</td></tr>`;
    }).join('');
}

function validarFormulario(form) {
    let isValid = true;
    form.querySelectorAll('input:required, select:required').forEach(input => {
        if (!input.value.trim()) { isValid = false; input.classList.add('input-error'); }
        else input.classList.remove('input-error');
    });
    if(!isValid) showMessage('Faltan Datos', 'Complete los campos obligatorios.', 'warning');
    return isValid;
}

function guardarHabilitacion(formData) {
    const fechaInput = formData.get('fechaSalida');
    const fechaSalida = new Date(fechaInput);
    if (fechaSalida < new Date(new Date().getTime() - 2*60*60*1000)) { showMessage('Fecha Inválida', 'No puede habilitar salidas en el pasado.', 'error'); return; }

    const flotas = JSON.parse(localStorage.getItem('flotas')) || [];
    const plantillas = JSON.parse(localStorage.getItem('plantillas')) || [];
    const flotaId = formData.get('flotaId');
    const flota = flotas.find(f => f.id == flotaId);
    let capacidadReal = 0;
    if (flota) { const plantilla = plantillas.find(p => p.id == flota.plantillaId); capacidadReal = plantilla ? plantilla.totalAsientos : (parseInt(flota.capacidad) || 0); }

    const habilitacionObj = { id: habilitacionEnEdicionId ? habilitacionEnEdicionId : Date.now(), flotaId: flotaId, ruta: formData.get('ruta'), fechaSalida: fechaInput, choferId: formData.get('choferId'), choferRelevoId: formData.get('choferRelevoId'), ayudanteId: formData.get('ayudanteId'), asientosActivos: capacidadReal, estado: 'Habilitada', creadoEn: new Date().toISOString() };
    let habilitaciones = JSON.parse(localStorage.getItem('habilitaciones')) || [];

    if (habilitacionEnEdicionId) { const index = habilitaciones.findIndex(h => h.id == habilitacionEnEdicionId); if (index !== -1) { habilitacionObj.estado = habilitaciones[index].estado; habilitaciones[index] = habilitacionObj; showNotification('Habilitación actualizada'); } } 
    else { habilitaciones.push(habilitacionObj); showNotification('Salida habilitada correctamente'); }

    localStorage.setItem('habilitaciones', JSON.stringify(habilitaciones));
    closeModal('modal-habilitacion');
    loadHabilitaciones(document.getElementById('filtro-fecha').value || null);
}

function editarHabilitacion(id) {
    const hab = JSON.parse(localStorage.getItem('habilitaciones')).find(h => h.id == id);
    if (!hab) return;
    habilitacionEnEdicionId = id;
    const form = document.getElementById('form-habilitacion');
    form.querySelector('[name="flotaId"]').value = hab.flotaId;
    form.querySelector('[name="ruta"]').value = hab.ruta;
    form.querySelector('[name="fechaSalida"]').value = hab.fechaSalida;
    form.querySelector('[name="choferId"]').value = hab.choferId;
    form.querySelector('[name="choferRelevoId"]').value = hab.choferRelevoId || ""; 
    form.querySelector('[name="ayudanteId"]').value = hab.ayudanteId || "";
    document.querySelector('#modal-habilitacion h3').textContent = "Editar Habilitación";
    openModal('modal-habilitacion');
}

function cancelarHabilitacion(id) {
    showConfirm("Cancelar Salida", "¿Desea cancelar este viaje?", () => {
        let habilitaciones = JSON.parse(localStorage.getItem('habilitaciones'));
        const index = habilitaciones.findIndex(h => h.id == id);
        if (index !== -1) {
            habilitaciones[index].estado = 'Cancelada';
            localStorage.setItem('habilitaciones', JSON.stringify(habilitaciones));
            loadHabilitaciones(document.getElementById('filtro-fecha').value);
            showNotification('Salida cancelada', 'error');
        }
    });
}

function loadSelectOptions() {
    const flotas = JSON.parse(localStorage.getItem('flotas')) || [];
    const choferes = JSON.parse(localStorage.getItem('choferes')) || [];
    const ayudantes = JSON.parse(localStorage.getItem('ayudantes')) || [];
    const plantillas = JSON.parse(localStorage.getItem('plantillas')) || [];

    const sFlota = document.getElementById('select-flota');
    if(sFlota) sFlota.innerHTML = '<option value="">-- Seleccione Bus --</option>' + flotas.filter(f => f.estado === 'Activo').map(f => { const p = plantillas.find(p => p.id == f.plantillaId); return `<option value="${f.id}">${f.placa} (${p ? p.totalAsientos : f.capacidad})</option>`; }).join('');

    const choferesActivos = choferes.filter(c => c.estado === 'Activo').map(c => `<option value="${c.id}">${c.nombre}</option>`).join('');
    const sChofer = document.getElementById('select-chofer'); if(sChofer) sChofer.innerHTML = '<option value="">-- Seleccione --</option>' + choferesActivos;
    const sRelevo = document.getElementById('select-chofer-relevo'); if(sRelevo) sRelevo.innerHTML = '<option value="">-- Ninguno --</option>' + choferesActivos;
    const sAyudante = document.getElementById('select-ayudante'); if(sAyudante) sAyudante.innerHTML = '<option value="">-- Ninguno --</option>' + ayudantes.map(a => `<option value="${a.id}">${a.nombre}</option>`).join('');
}

function autoFinalizarHabilitaciones() {
    let habilitaciones = JSON.parse(localStorage.getItem('habilitaciones')) || [];
    const ahora = new Date(); let huboCambios = false;
    habilitaciones.forEach(h => { if (h.estado === 'Habilitada' && new Date(h.fechaSalida) < new Date(ahora.getTime() - 6*60*60*1000)) { h.estado = 'Finalizada'; huboCambios = true; } });
    if (huboCambios) localStorage.setItem('habilitaciones', JSON.stringify(habilitaciones));
}

function verManifiesto(id) {
    document.getElementById('hab-id-imprimir').value = id;
    const hab = JSON.parse(localStorage.getItem('habilitaciones')).find(h => h.id == id);
    if(hab) { document.getElementById('contenido-detalles-viaje').innerHTML = `<div style="text-align:center; padding:2rem;">Cargando Manifiesto...</div>`; openModal('modal-detalles-viaje'); imprimirManifiesto(id); }
}

function imprimirManifiesto(id) {
    if(!id) { showMessage("Error", "No se seleccionó viaje", "error"); return; }
    // ... (Mantén tu lógica de impresión existente aquí, es segura) ...
    // Solo por brevedad no la repito toda, pero asegúrate de que no tenga alert()
    const habilitaciones = JSON.parse(localStorage.getItem('habilitaciones'));
    const flotas = JSON.parse(localStorage.getItem('flotas'));
    const boletos = JSON.parse(localStorage.getItem('boletos'));
    const hab = habilitaciones.find(h => h.id == id);
    const flota = flotas.find(f => f.id == hab.flotaId);
    const pasajeros = boletos.filter(b => b.habilitacionId == id);
    pasajeros.sort((a, b) => a.asiento - b.asiento);
    const fechaSalida = new Date(hab.fechaSalida).toLocaleDateString();
    const ventana = window.open('', 'PRINT', 'height=600,width=350');
    ventana.document.write(`<html><body style="font-family:monospace;font-size:12px;width:72mm;margin:0 auto;text-align:center"><h3>MANIFIESTO</h3><p>${hab.ruta}</p><p>${fechaSalida}</p><p>Bus: ${flota.placa}</p><hr><table>${pasajeros.map(p=>`<tr><td>${p.asiento}</td><td>${p.nombre.substring(0,15)}</td></tr>`).join('')}</table></body></html>`);
    ventana.document.close();
    setTimeout(() => { ventana.print(); ventana.close(); }, 500);
}

function openModal(id) { 
    document.getElementById(id).classList.add('show'); 
    if (id === 'modal-habilitacion' && !habilitacionEnEdicionId) { 
        document.getElementById('form-habilitacion').reset(); 
        document.querySelector('#modal-habilitacion h3').textContent = "Habilitar Nueva Salida"; 
    } 
}
function closeModal(id) { document.getElementById(id).classList.remove('show'); if (id === 'modal-habilitacion') habilitacionEnEdicionId = null; }

function showNotification(msg, type='success') {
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

// Funciones auxiliares para HTML
function cargarHoy() {
    const hoy = getFechaLocal();
    document.getElementById('filtro-fecha').value = hoy;
    loadHabilitaciones(hoy);
}

function cargarTodo() {
    document.getElementById('filtro-fecha').value = '';
    loadHabilitaciones(null);
}