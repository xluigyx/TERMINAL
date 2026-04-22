document.addEventListener('DOMContentLoaded', () => {
    saludarUsuario();
    cargarKPIs();
    cargarHabilitacionesHoy();
    cargarActividadReciente();
});

function saludarUsuario() {
    const usuario = JSON.parse(localStorage.getItem('usuarioLogueado'));
    if(usuario) document.getElementById('welcome-msg').textContent = `¡Hola, ${usuario.nombre.split(' ')[0]}! 👋`;
}

function cargarKPIs() {
    const flotas = JSON.parse(localStorage.getItem('flotas')) || [];
    const boletos = JSON.parse(localStorage.getItem('boletos')) || [];
    const encomiendas = JSON.parse(localStorage.getItem('encomiendas')) || [];
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    
    // Obtener fecha local YYYY-MM-DD
    const now = new Date();
    const hoy = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

    const boletosHoy = boletos.filter(b => b.fechaVenta && b.fechaVenta.startsWith(hoy)).length;
    const encomiendasActivas = encomiendas.filter(e => e.estado === 'En tránsito').length;

    document.getElementById('total-flotas').textContent = flotas.length;
    document.getElementById('total-boletos').textContent = boletosHoy;
    document.getElementById('total-encomiendas').textContent = encomiendasActivas;
    document.getElementById('total-usuarios').textContent = usuarios.length;
}

function cargarHabilitacionesHoy() {
    const habilitaciones = JSON.parse(localStorage.getItem('habilitaciones')) || [];
    const flotas = JSON.parse(localStorage.getItem('flotas')) || [];
    
    const now = new Date();
    const hoy = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

    const container = document.getElementById('habilitaciones-hoy');
    const salidasHoy = habilitaciones.filter(h => {
        const fechaSalidaLocal = new Date(new Date(h.fechaSalida).getTime() - (new Date().getTimezoneOffset() * 60000)).toISOString().split('T')[0];
        return fechaSalidaLocal === hoy;
    });
    
    salidasHoy.sort((a,b) => new Date(a.fechaSalida) - new Date(b.fechaSalida));

    if(salidasHoy.length === 0) { 
        container.innerHTML = '<div style="padding:2rem; text-align:center; color:#888;">📭 No hay salidas hoy.</div>'; 
        return; 
    }

    let html = '';
    salidasHoy.slice(0, 10).forEach(h => {
        const flota = flotas.find(f => f.id == h.flotaId);
        const hora = new Date(h.fechaSalida).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
        
        let estadoClass = h.estado === 'Finalizada' ? 'badge-warning' : 'badge-success';
        if(h.estado === 'Cancelada') estadoClass = 'badge-danger';
        
        html += `
            <div class="list-item">
                <div style="display:flex; align-items:center;">
                    <div style="width:60px; font-weight:800; color:var(--primary); font-size:1.1rem;">${hora}</div>
                    <div>
                        <div style="font-weight:600;">${h.ruta}</div>
                        <div style="font-size:0.85rem; color:var(--text-muted);">Bus: ${flota ? flota.placa : '???'}</div>
                    </div>
                </div>
                <span class="badge ${estadoClass}" style="font-size:0.7rem;">${h.estado}</span>
            </div>`;
    });
    container.innerHTML = html;
}

function cargarActividadReciente() {
    const boletos = JSON.parse(localStorage.getItem('boletos')) || [];
    const encomiendas = JSON.parse(localStorage.getItem('encomiendas')) || [];
    let actividades = [];

    // Últimos 5 boletos
    boletos.slice(-5).forEach(b => { 
        actividades.push({ 
            texto: `Venta Pasaje: Asiento ${b.asiento}`, 
            subtexto: `Pasajero: ${b.nombre}`, 
            hora: new Date(b.fechaVenta), 
            monto: b.precio, 
            icono: '🎫' 
        }); 
    });

    // Últimas 5 encomiendas
    encomiendas.slice(-5).forEach(e => { 
        actividades.push({ 
            texto: `Encomienda: ${e.codigo}`, 
            subtexto: `Destino: ${e.destino}`, 
            hora: new Date(e.fecha), 
            monto: e.precio, 
            icono: '📦' 
        }); 
    });

    actividades.sort((a, b) => b.hora - a.hora);
    const ultimas = actividades.slice(0, 8);
    const container = document.getElementById('actividad-reciente');
    
    if(ultimas.length === 0) { 
        container.innerHTML = '<div style="padding:2rem; text-align:center; color:#888;">💤 Sin actividad reciente.</div>'; 
        return; 
    }

    container.innerHTML = ultimas.map(a => `
        <div class="list-item">
            <div style="display:flex; align-items:center;">
                <div class="item-icon">${a.icono}</div>
                <div>
                    <div style="font-weight:600;">${a.texto}</div>
                    <div style="font-size:0.8rem; color:var(--text-muted);">
                        ${a.subtexto} • <span style="color:var(--text);">${a.hora.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                    </div>
                </div>
            </div>
            <div style="font-weight:bold; color:var(--success);">+Bs ${a.monto}</div>
        </div>
    `).join('');
}