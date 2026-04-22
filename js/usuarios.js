// ==========================================
// GESTIÓN DE USUARIOS (CRUD COMPLETO)
// ==========================================

let usuarioEnEdicionId = null;

document.addEventListener('DOMContentLoaded', () => {
    verificarAdminPorDefecto(); // Asegura que no te quedes sin acceso
    loadUsuarios();

    const form = document.getElementById('form-usuario');
    if (form) {
        // Limpiar error al escribir
        form.querySelectorAll('input, select').forEach(i => i.addEventListener('input', () => i.classList.remove('input-error')));

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (validarFormulario(form)) {
                guardarUsuario(new FormData(e.target));
            }
        });
    }
});

// Crea el admin si se borra todo (Emergencia)
function verificarAdminPorDefecto() {
    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    if (usuarios.length === 0) {
        usuarios.push({
            id: 1,
            nombre: 'Super Administrador',
            username: 'admin',
            password: '123', 
            rol: 'Administrador General', // ROL MAESTRO
            sucursal: 'Todas',
            estado: 'Activo'
        });
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
    }
}

// ------------------------------------------
// 1. CARGAR TABLA
// ------------------------------------------
function loadUsuarios() {
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const tbody = document.getElementById('tabla-usuarios');
    
    if (usuarios.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="table-empty">No hay usuarios registrados</td></tr>';
        return;
    }

    tbody.innerHTML = usuarios.map(u => {
        let badge = 'badge-success'; // Por defecto verde
        if (u.rol === 'Administrador General') badge = 'badge-primary'; // Azul
        if (u.rol === 'Boletero') badge = 'badge-warning'; // Naranja

        // Botón eliminar (deshabilitado visualmente para el Super Admin ID 1)
        const btnEliminar = u.id === 1 
            ? `<button class="btn-danger" disabled style="opacity:0.5; cursor:not-allowed;">🔒</button>` 
            : `<button class="btn-danger" onclick="eliminarUsuario(${u.id})">🗑️</button>`;

        return `
        <tr>
            <td><strong>${u.nombre}</strong></td>
            <td>${u.username}</td>
            <td><span class="badge ${badge}">${u.rol}</span></td>
            <td>${u.sucursal}</td>
            <td><span class="badge badge-success">${u.estado}</span></td>
            <td style="text-align:center;">
                <div style="display:flex; justify-content:center; gap:8px;">
                    <button class="btn-secondary" onclick="editarUsuario(${u.id})">✏️</button>
                    ${btnEliminar}
                </div>
            </td>
        </tr>
    `}).join('');
}

// ------------------------------------------
// 2. GUARDAR Y VALIDAR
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
    if(!isValid) showMessage('Datos Faltantes', 'Por favor complete los campos marcados en rojo.', 'warning');
    return isValid;
}

function guardarUsuario(formData) {
    let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    
    const nuevo = {
        id: usuarioEnEdicionId ? usuarioEnEdicionId : Date.now(),
        nombre: formData.get('nombre'),
        username: formData.get('username'),
        password: formData.get('password'),
        rol: formData.get('rol'),
        sucursal: formData.get('sucursal'),
        estado: 'Activo'
    };

    if (usuarioEnEdicionId) {
        // EDITAR
        const index = usuarios.findIndex(u => u.id == usuarioEnEdicionId);
        if(index !== -1) {
            // Protección: Si editas al ID 1, asegurarte que siga siendo Admin General
            if (usuarios[index].id === 1 && nuevo.rol !== 'Administrador General') {
                showMessage("Acción Denegada", "El Super Admin debe mantener el rol de Administrador General.", "error");
                return;
            }
            usuarios[index] = nuevo;
            showNotification('Usuario actualizado correctamente');
        }
    } else {
        // CREAR NUEVO
        // Validar duplicados de username
        if(usuarios.find(u => u.username.toLowerCase() === nuevo.username.toLowerCase())) {
            showMessage("Nombre Duplicado", "El nombre de usuario ya existe. Por favor elija otro.", "error");
            return;
        }
        usuarios.push(nuevo);
        showNotification('Usuario creado exitosamente');
    }

    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    closeModal('modal-usuario');
    loadUsuarios();
}

// ------------------------------------------
// 3. EDITAR Y ELIMINAR
// ------------------------------------------
function editarUsuario(id) {
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const u = usuarios.find(user => user.id == id);
    if(!u) return;

    usuarioEnEdicionId = id;
    const form = document.getElementById('form-usuario');
    
    // Limpiar errores
    form.querySelectorAll('.input-error').forEach(e => e.classList.remove('input-error'));

    form.querySelector('[name="nombre"]').value = u.nombre;
    form.querySelector('[name="username"]').value = u.username;
    form.querySelector('[name="password"]').value = u.password;
    form.querySelector('[name="rol"]').value = u.rol;
    form.querySelector('[name="sucursal"]').value = u.sucursal;
    
    document.getElementById('modal-title').textContent = "Editar Usuario";
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = "Guardar Cambios";
    
    openModal('modal-usuario');
}

function eliminarUsuario(id) {
    if(id === 1) { 
        showMessage("Acción Denegada", "No se puede eliminar al Super Administrador.", "error"); 
        return; 
    }
    
    showConfirm('Eliminar Usuario', '¿Está seguro de eliminar este usuario del sistema?', () => {
        let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
        usuarios = usuarios.filter(u => u.id != id);
        
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
        loadUsuarios();
        showMessage('Eliminado', 'Usuario eliminado correctamente.', 'success');
    });
}

// ------------------------------------------
// 4. UTILIDADES
// ------------------------------------------
function openModal(id) {
    document.getElementById(id).classList.add('show');
    if(id === 'modal-usuario' && !usuarioEnEdicionId) {
        document.getElementById('form-usuario').reset();
        document.getElementById('modal-title').textContent = "Registrar Usuario";
        const btn = document.querySelector('#form-usuario button[type="submit"]');
        btn.textContent = "Guardar Usuario";
    }
}

function closeModal(id) {
    document.getElementById(id).classList.remove('show');
    usuarioEnEdicionId = null;
}

function showNotification(msg, type='success') {
    if(window.showNotificationGlobal) {
        window.showNotificationGlobal(msg, type); // Usa la de app.js si existe
    } else {
        // Fallback local por si acaso
        const div = document.createElement('div'); div.textContent = msg;
        const color = type === 'warning' ? '#f59e0b' : (type === 'success' ? '#10b981' : '#ef4444');
        div.style.cssText = `position:fixed; top:20px; right:20px; padding:15px 25px; background:${color}; color:#fff; border-radius:8px; z-index:9999; animation: slideIn 0.3s; font-weight:bold; box-shadow: 0 4px 10px rgba(0,0,0,0.3);`;
        document.body.appendChild(div); 
        setTimeout(() => { div.style.opacity='0'; setTimeout(()=>div.remove(), 500); }, 3000);
    }
}