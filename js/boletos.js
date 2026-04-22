// ==========================================
// GESTIÓN DE VENTA DE BOLETOS
// ==========================================

let habilitacionSeleccionada = null;
let asientosSeleccionados = []; 
let boletoSeleccionadoId = null;

document.addEventListener('DOMContentLoaded', () => {
    const hoy = getFechaLocal();
    const filtro = document.getElementById('filtro-fecha-venta');
    if(filtro) {
        filtro.value = hoy;
        filtro.addEventListener('change', (e) => cargarSalidas(e.target.value));
        cargarSalidas(hoy);
    }

    const form = document.getElementById('form-boleto');
    if(form) {
        form.querySelectorAll('input').forEach(i => i.addEventListener('input', () => i.classList.remove('input-error')));
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (validarFormulario(form)) {
                venderBoletosDetallados(new FormData(e.target));
            }
        });
    }

    // Listener para copiar datos al editar un boleto existente
    const selectTipoDoc = document.getElementById('edit-tipo-doc');
    if (selectTipoDoc) {
        selectTipoDoc.addEventListener('change', function() {
            if (this.value === 'Factura') {
                document.getElementById('edit-razon').value = document.getElementById('edit-nombre').value;
                document.getElementById('edit-nit').value = document.getElementById('edit-ci').value;
            }
        });
    }
    prepararVistaMovil();
});

function getFechaLocal() {
    const now = new Date();
    return new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
}

function refrescarTodo() {
    const icon = document.getElementById('icon-refresh');
    if(icon) {
        icon.style.transition = 'transform 0.5s';
        icon.style.transform = 'rotate(360deg)';
        setTimeout(() => { icon.style.transform = 'rotate(0deg)'; }, 500);
    }
    const fecha = document.getElementById('filtro-fecha-venta').value;
    cargarSalidas(fecha);
    if (habilitacionSeleccionada) seleccionarSalida(habilitacionSeleccionada, null, true);
    showNotification('Datos actualizados', 'success');
}

// ------------------------------------------
// 1. CARGA DE SALIDAS Y MAPA
// ------------------------------------------

function cargarSalidas(fecha) {
    const habilitaciones = JSON.parse(localStorage.getItem('habilitaciones')) || [];
    const flotas = JSON.parse(localStorage.getItem('flotas')) || [];
    let sucursalActual = getSucursalActual();
    if(sucursalActual) sucursalActual = sucursalActual.toUpperCase();

    const salidas = habilitaciones.filter(h => {
        const fechaSalidaLocal = new Date(new Date(h.fechaSalida).getTime() - (new Date().getTimezoneOffset() * 60000)).toISOString().split('T')[0];
        const fechaCoincide = (fechaSalidaLocal === fecha);
        const rutaParts = h.ruta.split(' - ');
        const origen = rutaParts[0] ? rutaParts[0].trim().toUpperCase() : '';
        return fechaCoincide && h.estado === 'Habilitada' && (sucursalActual === 'TODAS' || origen === sucursalActual);
    });

    salidas.sort((a, b) => new Date(a.fechaSalida) - new Date(b.fechaSalida));
    const container = document.getElementById('lista-salidas');
    container.innerHTML = '';

    if (salidas.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:2rem; color:#888;"><p>No hay salidas.</p></div>`;
        if(window.innerWidth > 768) document.getElementById('panel-venta').style.display = 'none';
        return;
    }

    salidas.forEach(h => {
        const flota = flotas.find(f => f.id == h.flotaId);
        const hora = new Date(h.fechaSalida).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        const boletos = JSON.parse(localStorage.getItem('boletos')) || [];
        const ocupados = boletos.filter(b => b.habilitacionId == h.id).length;
        const libres = h.asientosActivos - ocupados;

        const div = document.createElement('div');
        div.className = 'salida-item';
        div.id = `salida-item-${h.id}`;
        if(habilitacionSeleccionada === h.id) div.classList.add('active');
        div.onclick = () => seleccionarSalida(h.id, div);
        
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:start;">
                <span style="font-weight:bold; font-size:1.1rem;">${hora}</span>
                <button class="btn-secondary" style="padding:2px 6px; font-size:0.8rem; z-index:10;" onclick="event.stopPropagation(); verManifiesto(${h.id})" title="Ver Lista">📋 Lista</button>
            </div>
            <div style="display:flex; justify-content:space-between; margin-top:5px;">
                <span style="color:var(--primary); font-weight:bold;">${libres} Libres</span>
            </div>
            <div style="font-size:0.9rem; font-weight:600; margin-top:2px;">${h.ruta}</div>
            <div style="font-size:0.85rem; color:#888;">Bus: ${flota ? flota.placa : '???'}</div>`;
        container.appendChild(div);
    });
}

function seleccionarSalida(habId, elementoDOM, mantenerVista = false) {
    habilitacionSeleccionada = habId;
    document.querySelectorAll('.salida-item').forEach(i => i.classList.remove('active'));
    if(elementoDOM) elementoDOM.classList.add('active');
    else {
        const item = document.getElementById(`salida-item-${habId}`);
        if(item) item.classList.add('active');
    }

    if(!mantenerVista && !elementoDOM) {
        asientosSeleccionados = [];
        actualizarPanelSeleccion();
    } else if (elementoDOM) {
        asientosSeleccionados = [];
        actualizarPanelSeleccion();
    }

    const habilitaciones = JSON.parse(localStorage.getItem('habilitaciones'));
    const flotas = JSON.parse(localStorage.getItem('flotas'));
    const plantillas = JSON.parse(localStorage.getItem('plantillas'));
    const boletos = JSON.parse(localStorage.getItem('boletos')) || [];

    const hab = habilitaciones.find(h => h.id == habId);
    const flota = flotas.find(f => f.id == hab.flotaId);
    const plantilla = plantillas.find(p => p.id == flota.plantillaId);

    if (!plantilla) return;

    const panel = document.getElementById('panel-venta');
    panel.style.display = 'flex';
    if(window.innerWidth <= 768) {
        panel.style.position = 'fixed'; panel.style.top = '0'; panel.style.left = '0';
        panel.style.width = '100%'; panel.style.height = '100vh'; panel.style.zIndex = '2000';
        const barra = document.getElementById('barra-movil-boletos');
        if(barra) barra.style.display = 'flex';
    }

    document.getElementById('titulo-ruta').textContent = hab.ruta;
    document.getElementById('subtitulo-bus').textContent = `Bus ${flota.placa} (${plantilla.nombre})`;

    const boletosOcupados = boletos.filter(b => b.habilitacionId == habId);
    renderizarPiso('grid-piso1', plantilla.asientos, plantilla.configuracion, boletosOcupados, 1);

    const containerPiso2 = document.getElementById('contenedor-piso2');
    if (plantilla.doblePiso && plantilla.asientosPiso2 && plantilla.asientosPiso2.length > 0) {
        containerPiso2.style.display = 'block';
        renderizarPiso('grid-piso2', plantilla.asientosPiso2, plantilla.configuracion, boletosOcupados, 2);
    } else {
        containerPiso2.style.display = 'none';
    }
}

function renderizarPiso(containerId, listaAsientos, config, ocupados, pisoNum) {
    const container = document.getElementById(containerId);
    container.style.display = 'grid'; container.style.gap = '8px';
    if (config === '2-2') { container.style.gridTemplateColumns = '1fr 1fr 0.6fr 1fr 1fr'; container.style.maxWidth = '350px'; } 
    else if (config === '2-1') { container.style.gridTemplateColumns = '1fr 1fr 0.6fr 1fr'; container.style.maxWidth = '280px'; } 
    else if (config === '1-2') { container.style.gridTemplateColumns = '1fr 0.6fr 1fr 1fr'; container.style.maxWidth = '280px'; } 
    else { container.style.gridTemplateColumns = '1fr 0.6fr 1fr'; container.style.maxWidth = '200px'; }
    container.style.margin = '0 auto';

    container.innerHTML = listaAsientos.map(asiento => {
        if (asiento.esPasillo) return `<div class="seat-item pasillo"></div>`;
        if (asiento.activo) {
            const boleto = ocupados.find(b => b.asiento == asiento.numero && b.estado !== 'Cancelado');
            if (boleto) {
                const claseEstado = (boleto.estado === 'Reservado') ? 'reservado' : 'ocupado';
                return `<button class="seat-btn ${claseEstado}" onclick="verInfoBoleto(${boleto.id})">${asiento.numero}</button>`;
            } else {
                const estaSeleccionado = asientosSeleccionados.some(s => s.num == asiento.numero);
                const claseExtra = estaSeleccionado ? 'seleccionado' : 'disponible';
                return `<button id="btn-asiento-${asiento.numero}" class="seat-btn ${claseExtra}" onclick="toggleSeleccion(${asiento.numero}, ${pisoNum})">${asiento.numero}</button>`;
            }
        } else {
            return `<div class="seat-item" style="opacity:0"></div>`;
        }
    }).join('');
}

function toggleSeleccion(numero, piso) {
    const index = asientosSeleccionados.findIndex(s => s.num === numero);
    const btn = document.getElementById(`btn-asiento-${numero}`);
    if (index === -1) {
        asientosSeleccionados.push({ num: numero, piso: piso });
        btn.classList.remove('disponible'); btn.classList.add('seleccionado');
    } else {
        asientosSeleccionados.splice(index, 1);
        btn.classList.remove('seleccionado'); btn.classList.add('disponible');
    }
    actualizarPanelSeleccion();
}

function actualizarPanelSeleccion() {
    const panel = document.getElementById('panel-accion-multiple');
    const contador = document.getElementById('contador-seleccion');
    if (asientosSeleccionados.length > 0) {
        panel.style.display = 'flex';
        contador.textContent = asientosSeleccionados.length;
    } else {
        panel.style.display = 'none';
    }
}

// ------------------------------------------
// 2. MODAL DE VENTA Y VALIDACIÓN
// ------------------------------------------

function abrirModalVenta() {
    if (asientosSeleccionados.length === 0) return;
    document.getElementById('form-boleto').reset();
    document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));

    const listaInputs = document.getElementById('lista-pasajeros-inputs');
    listaInputs.innerHTML = ''; 
    
    // Generar inputs dinámicamente para cada asiento seleccionado
    asientosSeleccionados.forEach((s) => {
        listaInputs.innerHTML += `
            <div class="pasajero-row">
                <div class="asiento-badge">#${s.num}</div>
                <input type="text" class="input-full" id="nom-${s.num}" placeholder="Nombre Pasajero" required>
                <input type="text" class="input-full" id="ci-${s.num}" placeholder="CI / DNI" required>
            </div>`;
    });
    
    document.getElementById('lbl-asientos-seleccionados').textContent = asientosSeleccionados.map(s=>s.num).join(', ');
    document.getElementById('input-precio').value = "50"; 
    toggleFactura(false); 
    openModal('modal-boleto');
}

function toggleFactura(esFactura) {
    const inputNIT = document.getElementById('input-nit');
    const inputRazon = document.getElementById('input-razon');
    if(esFactura) {
        inputNIT.placeholder = "NIT Obligatorio"; inputNIT.required = true;
        inputRazon.placeholder = "Razón Social Obligatoria"; inputRazon.required = true;
    } else {
        inputNIT.placeholder = "NIT (Opcional)"; inputNIT.required = false; inputNIT.classList.remove('input-error');
        inputRazon.placeholder = "Razón Social (Opcional)"; inputRazon.required = false; inputRazon.classList.remove('input-error');
    }
}

function validarFormulario(form) {
    let isValid = true;
    form.querySelectorAll('input:required, select:required').forEach(input => {
        if (!input.value.trim() && input.offsetParent !== null) {
            isValid = false; input.classList.add('input-error');
        } else {
            input.classList.remove('input-error');
        }
    });
    if (!isValid) showMessage("Datos Incompletos", "Por favor llene los campos obligatorios marcados en rojo.", "error");
    return isValid;
}

function reservaRapida() {
    if(asientosSeleccionados.length === 0) return;
    showConfirm('Confirmar Reserva', `¿Reservar ${asientosSeleccionados.length} asientos rápidamente?`, () => {
        const boletos = JSON.parse(localStorage.getItem('boletos')) || [];
        asientosSeleccionados.forEach(s => {
            boletos.push({
                id: Date.now() + Math.random(),
                habilitacionId: habilitacionSeleccionada,
                asiento: s.num, piso: s.piso,
                nombre: 'Anónimo', ci: '', telefono: '', precio: 0,
                metodoPago: 'Pendiente', estado: 'Reservado',
                fechaVenta: new Date().toISOString()
            });
        });
        localStorage.setItem('boletos', JSON.stringify(boletos));
        asientosSeleccionados = [];
        actualizarPanelSeleccion();
        refrescarTodo();
        showMessage('Reserva Exitosa', 'Los asientos han sido reservados.', 'success');
    });
}

function venderBoletosDetallados(formData) {
    const boletos = JSON.parse(localStorage.getItem('boletos')) || [];
    const tipoDocumento = formData.get('tipoDocumento');
    const nit = formData.get('nitFactura');
    const razon = formData.get('razonFactura');
    const precioUnitario = parseFloat(formData.get('precio'));
    const metodoPago = formData.get('metodoPago');

    asientosSeleccionados.forEach(s => {
        boletos.push({
            id: Date.now() + Math.random(),
            habilitacionId: habilitacionSeleccionada,
            asiento: s.num, piso: s.piso,
            nombre: document.getElementById(`nom-${s.num}`).value, 
            ci: document.getElementById(`ci-${s.num}`).value,
            nitFactura: nit, razonFactura: razon,
            telefono: '', precio: precioUnitario,
            metodoPago: metodoPago, tipoDocumento: tipoDocumento,
            estado: 'Vendido', fechaVenta: new Date().toISOString()
        });
    });
    localStorage.setItem('boletos', JSON.stringify(boletos));
    closeModal('modal-boleto');
    asientosSeleccionados = [];
    actualizarPanelSeleccion();
    refrescarTodo();
    showMessage('Venta Exitosa', 'Boletos registrados correctamente.', 'success');
}

// ------------------------------------------
// 3. GESTIÓN INDIVIDUAL DE BOLETOS
// ------------------------------------------

function verInfoBoleto(boletoId) {
    const boletos = JSON.parse(localStorage.getItem('boletos')) || [];
    const boleto = boletos.find(b => b.id == boletoId);
    if(!boleto) return;
    boletoSeleccionadoId = boletoId;

    document.getElementById('vista-info-boleto').style.display = 'block';
    document.getElementById('form-cobrar-reserva').style.display = 'none';
    document.getElementById('form-editar-boleto').style.display = 'none';

    let infoFactura = '';
    if (boleto.tipoDocumento === 'Factura') {
        infoFactura = `<br><span style="color:var(--primary)">📄 FACTURA:</span> ${boleto.nitFactura || 'S/N'} - ${boleto.razonFactura || ''}`;
    }

    let html = `
        <div style="background: var(--bg-lighter); padding: 15px; border-radius: 8px; margin-bottom: 1rem; font-size: 0.95rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <span class="badge ${boleto.estado === 'Vendido' ? 'badge-success' : 'badge-warning'}" style="font-size:1rem;">${boleto.estado}</span>
                <span style="font-weight:bold; font-size:1.2rem;">Asiento #${boleto.asiento}</span>
            </div>
            <p><strong>Pasajero:</strong> ${boleto.nombre}</p>
            <p><strong>CI:</strong> ${boleto.ci}</p>
            <p><strong>Precio:</strong> <span style="color:var(--success); font-weight:bold; font-size:1.1rem;">Bs ${boleto.precio}</span> (${boleto.metodoPago})</p>
            <p style="font-size:0.85rem; color:var(--text-muted); margin-top:5px;">
                <strong>Documento:</strong> ${boleto.tipoDocumento} ${infoFactura}
            </p>
        </div>
    `;
    document.getElementById('info-boleto-contenido').innerHTML = html;
    
    const acciones = document.getElementById('acciones-boleto');
    acciones.innerHTML = '';

    if (boleto.estado === 'Reservado') {
        acciones.innerHTML = `
            <button class="btn-success" onclick="prepararCobroReserva()" style="width:100%; padding:10px;">💰 COBRAR RESERVA</button>
            <button class="btn-danger" onclick="anularBoleto()" style="width:100%; padding:10px;">❌ LIBERAR ASIENTO</button>
        `;
    } else {
        acciones.innerHTML = `
            <div style="display:flex; gap:10px;">
                <button class="btn-secondary" onclick="imprimirBoleto(${boleto.id})" style="flex:1;">🖨️ Imprimir</button>
                <button class="btn-warning" onclick="habilitarEdicion()" style="flex:1;">✏️ Modificar</button>
            </div>
            <button class="btn-danger" onclick="anularBoleto()" style="width:100%; margin-top:5px;">❌ ANULAR VENTA</button>
        `;
    }
    openModal('modal-info-boleto');
}

function habilitarEdicion() {
    const boletos = JSON.parse(localStorage.getItem('boletos'));
    const boleto = boletos.find(b => b.id == boletoSeleccionadoId);
    if(!boleto) return;

    document.getElementById('vista-info-boleto').style.display = 'none';
    document.getElementById('form-editar-boleto').style.display = 'block';

    document.getElementById('edit-nombre').value = boleto.nombre;
    document.getElementById('edit-ci').value = boleto.ci;
    document.getElementById('edit-precio').value = boleto.precio;
    document.getElementById('edit-tipo-doc').value = boleto.tipoDocumento || 'Recibo';
    document.getElementById('edit-nit').value = boleto.nitFactura || '';
    document.getElementById('edit-razon').value = boleto.razonFactura || '';
}

function guardarEdicionBoleto() {
    const precioNuevo = parseFloat(document.getElementById('edit-precio').value);
    const nombreNuevo = document.getElementById('edit-nombre').value;
    
    if(!nombreNuevo || isNaN(precioNuevo)) { showMessage("Error", "Nombre y precio son obligatorios.", "error"); return; }

    let boletos = JSON.parse(localStorage.getItem('boletos'));
    const index = boletos.findIndex(b => b.id == boletoSeleccionadoId);
    
    if(index !== -1) {
        boletos[index].nombre = nombreNuevo;
        boletos[index].ci = document.getElementById('edit-ci').value;
        boletos[index].precio = precioNuevo;
        boletos[index].tipoDocumento = document.getElementById('edit-tipo-doc').value;
        boletos[index].nitFactura = document.getElementById('edit-nit').value;
        boletos[index].razonFactura = document.getElementById('edit-razon').value;

        localStorage.setItem('boletos', JSON.stringify(boletos));
        refrescarTodo(); 
        closeModal('modal-info-boleto');
        showMessage('Guardado', 'Boleto actualizado correctamente.', 'success');
    }
}

function cancelarEdicion() {
    document.getElementById('form-editar-boleto').style.display = 'none';
    document.getElementById('vista-info-boleto').style.display = 'block';
}

function prepararCobroReserva() {
    document.getElementById('vista-info-boleto').style.display = 'none';
    document.getElementById('form-cobrar-reserva').style.display = 'block';
    const boletos = JSON.parse(localStorage.getItem('boletos'));
    const boleto = boletos.find(b => b.id == boletoSeleccionadoId);
    if(boleto && boleto.nombre !== 'Anónimo') document.getElementById('cobro-nombre').value = boleto.nombre;
}

function ejecutarCobro() {
    const nombre = document.getElementById('cobro-nombre').value;
    const ci = document.getElementById('cobro-ci').value;
    const precio = document.getElementById('cobro-precio').value;
    
    if(!nombre.trim() || !precio) { showMessage("Atención", "Nombre y Precio son obligatorios.", "warning"); return; }

    let boletos = JSON.parse(localStorage.getItem('boletos'));
    const index = boletos.findIndex(b => b.id == boletoSeleccionadoId);
    if(index !== -1) {
        boletos[index].nombre = nombre; boletos[index].ci = ci; 
        boletos[index].precio = parseFloat(precio); boletos[index].estado = 'Vendido'; 
        boletos[index].metodoPago = 'Efectivo'; boletos[index].tipoDocumento = 'Recibo';
        
        localStorage.setItem('boletos', JSON.stringify(boletos));
        closeModal('modal-info-boleto');
        refrescarTodo();
        showMessage('Cobrado', 'Reserva convertida en venta.', 'success');
    }
}

function anularBoleto() {
    showConfirm('Anular Boleto', '¿Seguro que desea liberar este asiento? Esta acción es irreversible.', () => {
        let boletos = JSON.parse(localStorage.getItem('boletos'));
        boletos = boletos.filter(b => b.id != boletoSeleccionadoId);
        localStorage.setItem('boletos', JSON.stringify(boletos));
        closeModal('modal-info-boleto');
        refrescarTodo();
        showMessage('Anulado', 'El asiento ha quedado libre.', 'info');
    });
}

function imprimirBoleto(boletoId) {
    const boletos = JSON.parse(localStorage.getItem('boletos'));
    const habilitaciones = JSON.parse(localStorage.getItem('habilitaciones'));
    const flotas = JSON.parse(localStorage.getItem('flotas'));
    const boleto = boletos.find(b => b.id == boletoId);
    const hab = habilitaciones.find(h => h.id == boleto.habilitacionId);
    const flota = flotas.find(f => f.id == hab.flotaId);
    
    const ventana = window.open('', 'PRINT', 'height=400,width=300');
    ventana.document.write(`<html><head><style>body{font-family:'Courier New',monospace;font-size:12px;width:72mm;margin:0 auto;text-align:center}.bold{font-weight:bold}.linea{border-bottom:1px dashed #000;margin:8px 0}.grande{font-size:18px}</style></head><body><div class="bold" style="font-size:16px">MI EMPRESA S.R.L.</div><div>${boleto.tipoDocumento}</div><div class="linea"></div><div>${hab.ruta}</div><div>${new Date(hab.fechaSalida).toLocaleString()}</div><div>BUS: ${flota.placa}</div><div class="linea"></div><div>${boleto.nombre}</div><div>CI: ${boleto.ci}</div><div class="linea"></div><div class="bold grande">ASIENTO: ${boleto.asiento}</div><div class="bold grande">Bs ${boleto.precio}</div><div class="linea"></div><div style="font-size:10px">Gracias por su preferencia</div></body></html>`);
    ventana.document.close();
    setTimeout(() => { ventana.print(); ventana.close(); }, 500);
}

function verManifiesto(id) {
    document.getElementById('hab-id-imprimir').value = id;
    const hab = JSON.parse(localStorage.getItem('habilitaciones')).find(h => h.id == id);
    if(hab) {
        document.getElementById('contenido-detalles-viaje').innerHTML = `<div style="text-align:center; padding:2rem;">Cargando Manifiesto...</div>`;
        openModal('modal-detalles-viaje');
        imprimirManifiesto(id); 
    }
}

function imprimirManifiesto(id) {
    if(!id) return;
    const habilitaciones = JSON.parse(localStorage.getItem('habilitaciones'));
    const flotas = JSON.parse(localStorage.getItem('flotas'));
    const boletos = JSON.parse(localStorage.getItem('boletos'));
    const hab = habilitaciones.find(h => h.id == id);
    const flota = flotas.find(f => f.id == hab.flotaId);
    const pasajeros = boletos.filter(b => b.habilitacionId == id);
    
    const ventana = window.open('', 'PRINT', 'height=600,width=350');
    ventana.document.write(`<html><body style="font-family:monospace;font-size:12px;width:72mm;margin:0 auto;text-align:center"><h3>MANIFIESTO</h3><p>${hab.ruta}</p><p>${new Date(hab.fechaSalida).toLocaleString()}</p><p>Bus: ${flota.placa}</p><hr><table>${pasajeros.map(p=>`<tr><td>${p.asiento}</td><td>${p.nombre.substring(0,15)}</td></tr>`).join('')}</table><hr><p>Total Pax: ${pasajeros.length}</p></body></html>`);
    ventana.document.close();
    setTimeout(() => { ventana.print(); ventana.close(); }, 500);
}

// Utilidades
function openModal(id) { document.getElementById(id).classList.add('show'); }
function closeModal(id) { document.getElementById(id).classList.remove('show'); }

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

function prepararVistaMovil() {
    const panel = document.getElementById('panel-venta');
    if(panel && !document.getElementById('barra-movil-boletos')) {
        const barra = document.createElement('div');
        barra.id = 'barra-movil-boletos';
        barra.style.cssText = "display:none; width:100%; padding:10px; background:var(--bg-darker); border-bottom:1px solid var(--border); align-items:center; gap:10px;";
        barra.innerHTML = `<button class="btn-secondary" onclick="cerrarPanelMovil()" style="width:auto;">⬅ Volver a Salidas</button>`;
        panel.insertBefore(barra, panel.firstChild);
    }
}

function cerrarPanelMovil() {
    if(window.innerWidth <= 768) {
        document.getElementById('panel-venta').style.display = 'none';
        document.querySelectorAll('.salida-item').forEach(i => i.classList.remove('active'));
        habilitacionSeleccionada = null; 
    }
}