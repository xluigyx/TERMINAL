# 🚌 Sistema de Gestión de Flotas v3.0 FINAL

Sistema completo de gestión de flotas de transporte con **gestión avanzada de habilitaciones** y soporte para **buses de doble piso (Leito)**.

## 🚀 Inicio Rápido

1. **Descarga** el archivo ZIP
2. **Extrae** el contenido en cualquier carpeta
3. **Abre** `index.html` en tu navegador
4. **¡Listo!** Sin instalación, sin servidor, sin dependencias

## ✨ Características Principales

### 🚌 Sistema de Doble Piso (Leito)
- Configuración independiente para Piso 1 y Piso 2
- Vista previa separada de ambos pisos
- Numeración automática continua entre pisos
- Plantilla Leito precargada (54 asientos)

### ⭐ Gestión Avanzada de Habilitaciones (NUEVO v3.0)

#### 1. **Validación de Fechas** 📅
- Solo permite habilitar para HOY o fechas FUTURAS
- Bloquea fechas pasadas automáticamente

#### 2. **Auto-Finalización** ⏰
- Al cargar la página, revisa todas las habilitaciones
- Si fecha < HOY → cambia estado a "Finalizada"
- Sin intervención manual necesaria

#### 3. **Cancelar Viaje** ❌
- Botón rojo en habilitaciones activas
- Pide confirmación antes de cancelar
- Mantiene registro de pasajeros

#### 4. **Traspasar Pasajeros** 🔄
- Mueve TODOS los pasajeros a otra flota
- Solo muestra flotas habilitadas y futuras
- Flota origen queda cancelada automáticamente

#### 5. **Ver Detalles Completos** 👁️
- Lista de pasajeros (asiento, nombre, CI, teléfono, precio)
- Encomiendas del día
- Total recaudado calculado

#### 6. **Imprimir Manifiesto** 🖨️
- Formato optimizado 80mm (impresoras térmicas)
- Incluye: pasajeros, encomiendas, firma chofer
- Abre diálogo de impresión automáticamente

## 📊 Estados de Habilitación

| Estado | Color | Descripción | Acciones Disponibles |
|--------|-------|-------------|---------------------|
| **HABILITADA** | 🟢 Verde | Viaje activo (hoy o futuro) | Ver, Traspasar, Cancelar |
| **FINALIZADA** | 🟡 Amarillo | Viaje que ya pasó | Ver, Imprimir |
| **CANCELADA** | 🔴 Rojo | Viaje cancelado manualmente | Ver, Imprimir |

## 🎯 Módulos Incluidos

1. **Dashboard** - KPIs y resumen general
2. **Flotas** - Registro de buses con plantillas doble piso
3. **Choferes** - Gestión con validación de licencias
4. **Habilitación** ⭐ Sistema avanzado completo
5. **Boletos** - Venta con planilla visual
6. **Encomiendas** - Gestión con validación de CI
7. **Caja** - Control y reportes financieros
8. **Usuarios** - Gestión de roles y permisos

## 💡 Ejemplo de Flujo de Trabajo

```
LUNES 01/12/2025:
→ Habilitar Bus ABC-123 para 02/12 a las 08:00
→ Vender 25 boletos durante el día
→ Registrar 5 encomiendas
→ Estado: HABILITADA 🟢

MARTES 02/12/2025 00:01:
→ Sistema auto-finaliza habilitación del 01/12
→ Estado cambia automáticamente a: FINALIZADA 🟡
→ A las 07:30 - Imprimir manifiesto para el chofer
→ A las 08:00 - Bus sale con 25 pasajeros

SI HAY PROBLEMA (falla mecánica, clima, etc.):
→ Clic en botón CANCELAR ❌
→ Clic en botón TRASPASAR 🔄
→ Seleccionar bus alternativo habilitado
→ Confirmar → Todos los pasajeros se mueven automáticamente
→ Bus original queda: CANCELADA 🔴
```

## 📦 Contenido del Proyecto

```
gestion-flotas-v3-FINAL/
├── index.html              # Dashboard principal
├── flotas.html             # Gestión de flotas + doble piso
├── choferes.html           # Gestión de choferes
├── habilitacion.html       # Sistema avanzado de habilitaciones
├── boletos.html            # Venta de boletos
├── encomiendas.html        # Gestión de encomiendas
├── caja.html               # Control de caja
├── usuarios.html           # Gestión de usuarios
├── login.html              # Página de login
├── README.md               # Esta documentación
├── css/
│   └── styles.css          # Estilos completos (450+ líneas)
└── js/
    ├── data.js             # Sistema de datos + plantillas doble piso
    ├── flotas.js           # CRUD de flotas con doble piso
    ├── habilitacion.js     # Sistema avanzado completo
    ├── auth.js             # Autenticación
    ├── app.js              # Funciones globales
    ├── dashboard.js        # Lógica del dashboard
    ├── choferes.js         # CRUD de choferes
    ├── boletos.js          # Venta de boletos
    ├── encomiendas.js      # Gestión de encomiendas
    ├── caja.js             # Control de caja
    ├── usuarios.js         # Gestión de usuarios
    └── login.js            # Redirección automática
```

## 💾 Datos Precargados

- **3 Flotas**: Volvo, Mercedes, Scania Leito
- **3 Choferes** con licencias activas
- **3 Plantillas**:
  - Bus Estándar 2-2 (40 asientos)
  - Bus Semi-cama 2-1 (30 asientos)
  - Bus Leito Doble Piso 2-1 (54 asientos) ⭐
- **3 Usuarios** (Admin, Boletero, Chofer)

## 🔧 Características Técnicas

- ✅ **100% JavaScript Vanilla** - Sin dependencias externas
- ✅ **LocalStorage** - Persistencia de datos en el navegador
- ✅ **Sin servidor** - Funciona directo desde archivos
- ✅ **Sin instalación** - Abre y usa
- ✅ **Diseño responsivo** - Funciona en móviles y tablets
- ✅ **Modo oscuro** - Diseño corporativo moderno

## 🔄 Resetear Datos

Para borrar todos los datos y empezar desde cero:

1. Abre la consola del navegador (F12)
2. Ejecuta:
```javascript
localStorage.clear();
location.reload();
```

## 🌐 Navegadores Compatibles

- ✅ Google Chrome (recomendado)
- ✅ Mozilla Firefox
- ✅ Microsoft Edge
- ✅ Safari
- ⚠️ Internet Explorer (no soportado)

## 📝 Notas de Versión

### v3.0 FINAL (Diciembre 2025)
- ✨ Sistema avanzado de habilitaciones
- ✨ Auto-finalización de viajes
- ✨ Traspasar pasajeros entre flotas
- ✨ Imprimir manifiesto (80mm)
- ✨ Ver detalles completos de viajes
- ✨ Validación de fechas (solo futuras)
- ✨ 3 estados: Habilitada, Finalizada, Cancelada
- ✅ Soporte completo para buses doble piso (heredado v2.0)
- ✅ 12 archivos JS completos
- ✅ 9 páginas HTML completas
- ✅ 1 archivo CSS completo (450+ líneas)
- ✅ 23 archivos totales

## 📄 Licencia

Este proyecto es de código abierto para fines educativos y de desarrollo.

---

**Versión:** 3.0 FINAL  
**Fecha:** Diciembre 2025  
**Tamaño:** ~27 KB  
**Archivos:** 23

🌟 **¡Proyecto 100% completo y listo para usar!**
