// ==========================================================================
// LAYOUT MANAGER (Menú Lateral, Barra Superior y Responsive)
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
    // 1. Verificar si hay sesión activa antes de cargar nada
    if (!window.location.pathname.includes("login.html")) {
        verificarLogin();
    }
    
    // 2. Inyectar el diseño (Sidebar y Topbar)
    injectLayout();
});

function verificarLogin() {
    const usuario = JSON.parse(localStorage.getItem('usuarioLogueado'));
    if (!usuario) {
        window.location.href = 'login.html';
    }
}

function injectLayout() {
    // Si estamos en login, no hacemos nada
    if (document.querySelector('.login-container')) return;

    const appShell = document.querySelector('.app-shell');
    if (!appShell) return;

    const usuario = JSON.parse(localStorage.getItem('usuarioLogueado')) || { nombre: 'Usuario', rol: 'Invitado', sucursal: 'La Paz' };
    const inicial = usuario.nombre.charAt(0).toUpperCase();
    const sucursalGuardada = localStorage.getItem('sucursalSeleccionada') || usuario.sucursal;

    // --- DEFINICIÓN DE MENÚ POR ROLES ---
    const menuItems = [
        { file: 'index.html', icon: '📊', label: 'Dashboard', roles: ['Administrador General', 'Administrador Sucursal', 'Boletero', 'Encargado Carga'] },
        { file: 'habilitacion.html', icon: '🚌', label: 'Habilitación', roles: ['Administrador General', 'Administrador Sucursal', 'Boletero', 'Chofer'] },
        { file: 'boletos.html', icon: '🎟️', label: 'Venta Pasajes', roles: ['Administrador General', 'Administrador Sucursal', 'Boletero'] },
        { file: 'encomiendas.html', icon: '📦', label: 'Encomiendas', roles: ['Administrador General', 'Administrador Sucursal', 'Boletero', 'Encargado Carga'] },
        { file: 'caja.html', icon: '💰', label: 'Caja Diaria', roles: ['Administrador General', 'Administrador Sucursal', 'Boletero', 'Encargado Carga'] },
        
        { separator: true, label: 'Administración', roles: ['Administrador General', 'Administrador Sucursal'] },
        
        { file: 'flotas.html', icon: '🚍', label: 'Flotas / Buses', roles: ['Administrador General', 'Administrador Sucursal'] },
        { file: 'choferes.html', icon: '👮', label: 'Personal', roles: ['Administrador General', 'Administrador Sucursal'] },
        { file: 'usuarios.html', icon: '👥', label: 'Usuarios', roles: ['Administrador General'] },
    ];

    // Filtrar menú según el rol del usuario
    const menuHTML = menuItems.map(item => {
        if (item.roles && !item.roles.includes(usuario.rol)) return '';

        if (item.separator) {
            return `
                <div style="margin: 1rem 1.5rem; border-top: 1px solid var(--border);"></div>
                <div style="padding: 0 1.5rem; font-size: 0.75rem; color: var(--text-muted); text-transform:uppercase; margin-bottom:0.5rem;">${item.label}</div>
            `;
        }

        const activeClass = window.location.pathname.includes(item.file) ? 'active' : '';
        return `
            <a href="${item.file}" class="nav-link ${activeClass}">
                <span class="icon">${item.icon}</span>
                <span class="label">${item.label}</span>
            </a>
        `;
    }).join('');

    // --- HTML SIDEBAR ---
    const sidebarContent = `
        <div class="sidebar-header">
            <img src="https://cdn-icons-png.flaticon.com/512/3063/3063822.png" alt="Logo" class="sidebar-logo-img">
            <span class="sidebar-company-name">TRANSPORTE</span>
        </div>
        <nav style="flex:1; overflow-y:auto; padding: 1rem 0;">
            ${menuHTML}
        </nav>
        <div style="padding: 1rem; border-top: 1px solid var(--border);">
             <a href="#" onclick="logout()" class="nav-link" style="color: var(--danger);">
                <span class="icon">🚪</span>
                <span class="label">Cerrar Sesión</span>
            </a>
        </div>
    `;

    // 1. INYECTAR SIDEBAR (Si no existe)
    let sidebar = document.querySelector('.sidebar');
    if (!sidebar) {
        sidebar = document.createElement('aside');
        sidebar.className = 'sidebar';
        appShell.insertBefore(sidebar, appShell.firstChild);
    }
    sidebar.innerHTML = sidebarContent;

    // 2. INYECTAR OVERLAY (Móvil)
    let overlay = document.querySelector('.sidebar-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        overlay.onclick = closeSidebarMobile;
        document.body.appendChild(overlay);
    }

    // --- HTML TOPBAR (SELECTOR SUCURSAL) ---
    const disabled = (usuario.rol === 'Administrador General') ? '' : 'disabled';
    
    const topbarHTML = `
        <div style="display:flex; align-items:center;">
            <button class="sidebar-toggle" onclick="toggleSidebar()">☰</button>
            
            <div style="position:relative;">
                <select id="global-sucursal-select" onchange="cambiarSucursalGlobal(this.value)" ${disabled}>
                    <option value="Todas" ${sucursalGuardada === 'Todas' ? 'selected' : ''}>🌍 Todas</option>
                    <option value="La Paz" ${sucursalGuardada === 'La Paz' ? 'selected' : ''}>🏔️ La Paz</option>
                    <option value="Cochabamba" ${sucursalGuardada === 'Cochabamba' ? 'selected' : ''}>🌽 Cochabamba</option>
                    <option value="Santa Cruz" ${sucursalGuardada === 'Santa Cruz' ? 'selected' : ''}>🌴 Santa Cruz</option>
                    <option value="Oruro" ${sucursalGuardada === 'Oruro' ? 'selected' : ''}>🎭 Oruro</option>
                    <option value="Potosi" ${sucursalGuardada === 'Potosi' ? 'selected' : ''}>⛰️ Potosí</option>
                    <option value="Sucre" ${sucursalGuardada === 'Sucre' ? 'selected' : ''}>🏛️ Sucre</option>
                    <option value="Tarija" ${sucursalGuardada === 'Tarija' ? 'selected' : ''}>🍇 Tarija</option>
                    <option value="Beni" ${sucursalGuardada === 'Beni' ? 'selected' : ''}>🐆 Beni</option>
                    <option value="Pando" ${sucursalGuardada === 'Pando' ? 'selected' : ''}>🌳 Pando</option>
                </select>
            </div>
        </div>

        <div style="display:flex; align-items:center; gap:15px;">
            <button class="theme-toggle" onclick="toggleTheme()" title="Cambiar Tema">🌙</button>
            <div class="user-pill" title="${usuario.nombre} (${usuario.rol})">
                <div class="user-avatar">${inicial}</div>
                <span>${usuario.nombre.split(' ')[0]}</span>
            </div>
        </div>
    `;

    // 3. INYECTAR TOPBAR
    let topbar = document.querySelector('.topbar');
    const main = document.querySelector('.main');
    
    if (!topbar) {
        topbar = document.createElement('header');
        topbar.className = 'topbar';
        if (main) main.insertBefore(topbar, main.firstChild);
    }
    topbar.innerHTML = topbarHTML;

    // Tema visual
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

// ==========================================
// LÓGICA RESPONSIVE Y UTILIDADES
// ==========================================

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    
    if (window.innerWidth <= 768) {
        sidebar.classList.toggle('mobile-open');
        overlay.classList.toggle('show');
    } else {
        document.querySelector('.app-shell').classList.toggle('collapsed');
    }
}

function closeSidebarMobile() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    if(sidebar) sidebar.classList.remove('mobile-open');
    if(overlay) overlay.classList.remove('show');
}

function cambiarSucursalGlobal(nuevaSucursal) {
    localStorage.setItem('sucursalSeleccionada', nuevaSucursal);
    location.reload(); 
}

window.getSucursalActual = function() {
    const seleccionada = localStorage.getItem('sucursalSeleccionada');
    const usuario = JSON.parse(localStorage.getItem('usuarioLogueado'));
    return seleccionada || (usuario ? usuario.sucursal : 'La Paz');
};

function logout() {
    if(window.showConfirm) {
        window.showConfirm('Cerrar Sesión', '¿Está seguro que desea salir del sistema?', () => {
            localStorage.removeItem('usuarioLogueado');
            window.location.href = 'login.html';
        });
    } else {
        localStorage.removeItem('usuarioLogueado');
        window.location.href = 'login.html';
    }
}

function toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
}