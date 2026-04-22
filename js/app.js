// ==========================================
// APP.JS - SISTEMA GLOBAL DE MENSAJES Y CONFIG
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // Inyectar el HTML del modal de mensajes si no existe
    if(!document.getElementById('modal-mensaje-global')) {
        const modalHTML = `
            <div id="modal-mensaje-global" class="modal" style="z-index: 10000;">
                <div class="modal-content modal-msg-content">
                    <div id="msg-icon" class="modal-icon"></div>
                    <h3 id="msg-title"></h3>
                    <p id="msg-text"></p>
                    <div class="btn-row" id="msg-btns"></div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }
});

// --- MENSAJE INFORMATIVO (Reemplaza alert) ---
window.showMessage = function(title, text, type = 'info') {
    const icons = { 
        success: '✅', 
        error: '❌', 
        warning: '⚠️', 
        info: 'ℹ️' 
    };
    
    const iconEl = document.getElementById('msg-icon');
    const titleEl = document.getElementById('msg-title');
    const textEl = document.getElementById('msg-text');
    const btns = document.getElementById('msg-btns');

    if(iconEl) iconEl.textContent = icons[type] || 'ℹ️';
    if(titleEl) titleEl.textContent = title;
    if(textEl) textEl.textContent = text;
    
    if(btns) btns.innerHTML = `<button class="btn-primary" onclick="closeMsgModal()">Entendido</button>`;
    
    const modal = document.getElementById('modal-mensaje-global');
    if(modal) modal.classList.add('show');
    
    // Vibración en móvil (opcional)
    if(navigator.vibrate) navigator.vibrate(50);
};

// --- CONFIRMACIÓN (Reemplaza confirm) ---
window.showConfirm = function(title, text, callback) {
    const iconEl = document.getElementById('msg-icon');
    const titleEl = document.getElementById('msg-title');
    const textEl = document.getElementById('msg-text');
    const btns = document.getElementById('msg-btns');

    if(iconEl) iconEl.textContent = '❓';
    if(titleEl) titleEl.textContent = title;
    if(textEl) textEl.textContent = text;
    
    if(btns) {
        btns.innerHTML = ''; // Limpiar botones
        
        const btnCancel = document.createElement('button');
        btnCancel.className = 'btn-secondary';
        btnCancel.textContent = 'Cancelar';
        btnCancel.onclick = closeMsgModal;
        
        const btnConfirm = document.createElement('button');
        btnConfirm.className = 'btn-primary';
        btnConfirm.textContent = 'Confirmar';
        btnConfirm.onclick = () => {
            closeMsgModal();
            if(callback) callback();
        };
        
        btns.appendChild(btnCancel);
        btns.appendChild(btnConfirm);
    }
    
    const modal = document.getElementById('modal-mensaje-global');
    if(modal) modal.classList.add('show');
};

window.closeMsgModal = function() {
    const modal = document.getElementById('modal-mensaje-global');
    if(modal) modal.classList.remove('show');
};

// Notificación flotante (Toast)
window.showNotification = function(msg, type='success') {
    const div = document.createElement('div');
    div.textContent = msg;
    const color = type === 'warning' ? '#f59e0b' : (type === 'success' ? '#10b981' : '#ef4444');
    div.style.cssText = `position:fixed; top:20px; right:20px; padding:1rem; background:${color}; color:#fff; border-radius:8px; z-index:9999; animation: slideIn 0.3s; box-shadow:0 4px 10px rgba(0,0,0,0.3); font-weight:bold;`;
    document.body.appendChild(div);
    setTimeout(()=>div.remove(), 3000);
}