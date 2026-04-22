// ==========================================
// SISTEMA DE SEGURIDAD (AUTH)
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // Verificar si estamos en una página protegida (cualquiera que no sea login.html)
    const isLoginPage = window.location.pathname.includes('login.html');
    const usuarioLogueado = JSON.parse(localStorage.getItem('usuarioLogueado'));

    if (!isLoginPage) {
        if (!usuarioLogueado) {
            // Si no hay sesión, expulsar al login
            window.location.href = 'login.html';
        } else {
            // Si hay sesión, cargar datos del usuario en la barra superior
            cargarDatosUsuario(usuarioLogueado);
        }
    }
});

function cargarDatosUsuario(usuario) {
    const nombreDiv = document.querySelector('.user-pill div div:first-child');
    const rolDiv = document.querySelector('.user-pill div small');
    const avatar = document.querySelector('.user-avatar');

    if (nombreDiv) nombreDiv.textContent = usuario.nombre;
    if (rolDiv) rolDiv.textContent = `${usuario.rol} - ${usuario.sucursal}`;
    if (avatar) avatar.textContent = usuario.nombre.substring(0, 2).toUpperCase();

    // Configurar botón de cerrar sesión
    const userPill = document.querySelector('.user-pill');
    if (userPill) {
        userPill.style.cursor = 'pointer';
        userPill.onclick = cerrarSesion;
        userPill.title = "Clic para Cerrar Sesión";
    }
}

function cerrarSesion() {
    if(confirm("¿Cerrar sesión?")) {
        localStorage.removeItem('usuarioLogueado');
        window.location.href = 'login.html';
    }
}