document.addEventListener('DOMContentLoaded', () => {
    const isLoginPage = window.location.pathname.includes('login.html');
    const usuarioLogueado = JSON.parse(localStorage.getItem('usuarioLogueado'));

    if (!isLoginPage) {
        if (!usuarioLogueado) {
            window.location.href = 'login.html';
            return;
        }
        verificarAccesoPagina(usuarioLogueado);
    } else {
        if (usuarioLogueado) {
            redirigirSegunRol(usuarioLogueado.rol);
        }
    }
});

function verificarAccesoPagina(usuario) {
    const path = window.location.pathname;
    const page = path.split("/").pop() || "index.html";
    const rol = usuario.rol;

    const accesos = {
        'index.html':       ['Administrador General', 'Administrador Sucursal'],
        'flotas.html':      ['Administrador General', 'Administrador Sucursal'],
        'choferes.html':    ['Administrador General', 'Administrador Sucursal'],
        'habilitacion.html':['Administrador General', 'Administrador Sucursal', 'Boletero', 'Chofer'],
        'boletos.html':     ['Administrador General', 'Administrador Sucursal', 'Boletero'],
        'encomiendas.html': ['Administrador General', 'Administrador Sucursal', 'Boletero'],
        'caja.html':        ['Administrador General', 'Administrador Sucursal', 'Boletero'],
        'usuarios.html':    ['Administrador General']
    };

    const rolesPermitidos = accesos[page];

    if (rolesPermitidos && !rolesPermitidos.includes(rol)) {
        showMessage('Acceso Denegado', `Tu rol de "${rol}" no tiene permiso para ver esta página.`, 'error');
        setTimeout(() => redirigirSegunRol(rol), 2000);
    }
}

window.redirigirSegunRol = function(rol) {
    if (rol === 'Chofer') window.location.href = 'habilitacion.html';
    else if (rol === 'Boletero') window.location.href = 'boletos.html';
    else window.location.href = 'index.html';
};

window.logout = function() {
    showConfirm('Cerrar Sesión', '¿Desea cerrar sesión?', () => {
        localStorage.removeItem('usuarioLogueado');
        window.location.href = 'login.html';
    });
};

window.getSucursalActual = function() {
    const seleccionada = localStorage.getItem('sucursalSeleccionada');
    const usuario = JSON.parse(localStorage.getItem('usuarioLogueado'));
    return seleccionada || (usuario ? usuario.sucursal : 'La Paz');
};

window.setSucursalGlobal = function(nuevaSucursal) {
    localStorage.setItem('sucursalSeleccionada', nuevaSucursal);
    window.location.reload();
};