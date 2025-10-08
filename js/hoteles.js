// ============================================
// HOTELES.JS - SABANA TOURS
// Sistema de reservas de hoteles
// ============================================

// Variables globales
let hotelSeleccionado = {
  nombre: '',
  precio: 0,
  imagen: ''
};

// ============================================
// INICIALIZACIÓN
// ============================================
document.addEventListener('DOMContentLoaded', function() {
  inicializarFiltros();
  configurarFechas();
  configurarCalculoTotal();
});

// ============================================
// SISTEMA DE FILTROS
// ============================================
function inicializarFiltros() {
  const filtros = document.querySelectorAll('.filtro-btn');
  
  filtros.forEach(filtro => {
    filtro.addEventListener('click', function() {
      // Remover clase active de todos
      filtros.forEach(f => f.classList.remove('active'));
      // Agregar clase active al clickeado
      this.classList.add('active');
      
      const categoria = this.getAttribute('data-filtro');
      filtrarHoteles(categoria);
    });
  });
}

// Filtrar hoteles por categoría
function filtrarHoteles(categoria) {
  const hoteles = document.querySelectorAll('.hotel-card');
  
  hoteles.forEach(hotel => {
    if (categoria === 'todos') {
      hotel.classList.remove('oculto');
      animarEntrada(hotel);
    } else {
      if (hotel.getAttribute('data-categoria') === categoria) {
        hotel.classList.remove('oculto');
        animarEntrada(hotel);
      } else {
        hotel.classList.add('oculto');
      }
    }
  });
}

// Animar entrada de tarjetas
function animarEntrada(elemento) {
  elemento.style.animation = 'none';
  setTimeout(() => {
    elemento.style.animation = 'fadeInUp 0.6s ease forwards';
  }, 10);
}

// ============================================
// CONFIGURACIÓN DE FECHAS
// ============================================
function configurarFechas() {
  // Configurar fecha mínima (hoy)
  const hoy = new Date().toISOString().split('T')[0];
  const fechaEntrada = document.getElementById('fecha-entrada');
  const fechaSalida = document.getElementById('fecha-salida');
  
  if (fechaEntrada) {
    fechaEntrada.setAttribute('min', hoy);
    
    // Cuando cambia la fecha de entrada
    fechaEntrada.addEventListener('change', function() {
      // Actualizar fecha mínima de salida
      fechaSalida.setAttribute('min', this.value);
      
      // Si la fecha de salida es anterior, limpiarla
      if (fechaSalida.value && fechaSalida.value <= this.value) {
        fechaSalida.value = '';
        document.getElementById('resumen-noches').textContent = '0';
        document.getElementById('resumen-total').textContent = '$0';
      }
    });
  }
}

// ============================================
// CÁLCULO AUTOMÁTICO DEL TOTAL
// ============================================
function configurarCalculoTotal() {
  const fechaEntrada = document.getElementById('fecha-entrada');
  const fechaSalida = document.getElementById('fecha-salida');
  
  if (fechaEntrada && fechaSalida) {
    fechaEntrada.addEventListener('change', calcularTotal);
    fechaSalida.addEventListener('change', calcularTotal);
  }
}

function calcularTotal() {
  const fechaEntrada = document.getElementById('fecha-entrada').value;
  const fechaSalida = document.getElementById('fecha-salida').value;
  
  if (fechaEntrada && fechaSalida) {
    const entrada = new Date(fechaEntrada + 'T00:00:00');
    const salida = new Date(fechaSalida + 'T00:00:00');
    
    // Validar que la fecha de salida sea posterior
    if (salida <= entrada) {
      alert('⚠️ La fecha de salida debe ser posterior a la fecha de entrada');
      document.getElementById('fecha-salida').value = '';
      document.getElementById('resumen-noches').textContent = '0';
      document.getElementById('resumen-total').textContent = '$0';
      return;
    }
    
    // Calcular días
    const diferenciaTiempo = salida.getTime() - entrada.getTime();
    const noches = Math.ceil(diferenciaTiempo / (1000 * 3600 * 24));
    
    // Calcular total
    const total = noches * hotelSeleccionado.precio;
    
    // Actualizar resumen
    document.getElementById('resumen-noches').textContent = noches;
    document.getElementById('resumen-total').textContent = `$${total.toLocaleString()} COP`;
  }
}

// ============================================
// GESTIÓN DEL MODAL
// ============================================

// Abrir modal de reserva
function abrirReserva(nombre, precio, imagen) {
  hotelSeleccionado = { nombre, precio, imagen };
  
  // Llenar datos del modal
  document.getElementById('modal-hotel-nombre').textContent = nombre;
  document.getElementById('modal-hotel-precio').textContent = `$${precio.toLocaleString()} COP`;
  document.getElementById('modal-hotel-img').src = imagen;
  document.getElementById('resumen-precio-noche').textContent = `$${precio.toLocaleString()} COP`;
  
  // Mostrar modal
  document.getElementById('modal-reserva').style.display = 'block';
  document.body.style.overflow = 'hidden'; // Prevenir scroll del body
  
  // Reset formulario
  document.getElementById('form-reserva-hotel').reset();
  document.getElementById('resumen-noches').textContent = '0';
  document.getElementById('resumen-total').textContent = '$0';
  
  // Configurar fecha mínima nuevamente
  const hoy = new Date().toISOString().split('T')[0];
  document.getElementById('fecha-entrada').setAttribute('min', hoy);
}

// Cerrar modal
function cerrarModal() {
  document.getElementById('modal-reserva').style.display = 'none';
  document.body.style.overflow = 'auto'; // Restaurar scroll
}

// Cerrar modal al hacer clic fuera de él
window.onclick = function(event) {
  const modal = document.getElementById('modal-reserva');
  if (event.target === modal) {
    cerrarModal();
  }
}

// Cerrar modal con tecla ESC
document.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    cerrarModal();
  }
});

// ============================================
// PROCESO DE RESERVA
// ============================================

// Confirmar reserva
function confirmarReserva(event) {
  event.preventDefault();
  
  // Obtener datos del formulario
  const datos = {
    hotel: hotelSeleccionado.nombre,
    nombreCompleto: document.getElementById('nombre-completo').value,
    documento: document.getElementById('documento').value,
    email: document.getElementById('email-reserva').value,
    telefono: document.getElementById('telefono').value,
    fechaEntrada: document.getElementById('fecha-entrada').value,
    fechaSalida: document.getElementById('fecha-salida').value,
    numAdultos: document.getElementById('num-adultos').value,
    numNinos: document.getElementById('num-ninos').value,
    tipoHabitacion: document.getElementById('tipo-habitacion').value,
    observaciones: document.getElementById('observaciones').value,
    precioNoche: hotelSeleccionado.precio,
    noches: document.getElementById('resumen-noches').textContent,
    total: document.getElementById('resumen-total').textContent
  };
  
  // Validar que las fechas estén completas
  if (!datos.fechaEntrada || !datos.fechaSalida) {
    alert('⚠️ Por favor selecciona las fechas de entrada y salida');
    return;
  }
  
  // Validar que haya al menos 1 noche
  if (parseInt(datos.noches) === 0) {
    alert('⚠️ La reserva debe ser de al menos una noche');
    return;
  }
  
  // Guardar en localStorage (simulación de base de datos)
  guardarReserva(datos);
  
  // Mostrar confirmación
  mostrarConfirmacion(datos);
  
  // Cerrar modal
  cerrarModal();
}

// Guardar reserva en localStorage
function guardarReserva(datos) {
  let reservas = JSON.parse(localStorage.getItem('reservas-hoteles')) || [];
  
  reservas.push({
    ...datos,
    id: Date.now(),
    fechaReserva: new Date().toISOString(),
    estado: 'Pendiente'
  });
  
  localStorage.setItem('reservas-hoteles', JSON.stringify(reservas));
}

// Mostrar mensaje de confirmación
function mostrarConfirmacion(datos) {
  const mensaje = `
✅ ¡RESERVA CONFIRMADA!

━━━━━━━━━━━━━━━━━━━━
🏨 Hotel: ${datos.hotel}
👤 Cliente: ${datos.nombreCompleto}
📅 Entrada: ${formatearFecha(datos.fechaEntrada)}
📅 Salida: ${formatearFecha(datos.fechaSalida)}
🌙 Noches: ${datos.noches}
💰 Total: ${datos.total}
━━━━━━━━━━━━━━━━━━━━

📧 Recibirás un correo de confirmación en:
   ${datos.email}

📱 Te contactaremos al: ${datos.telefono}

¡Gracias por confiar en Sabana Tours! 🌴
  `;
  
  alert(mensaje);
  
  // Opcional: Enviar a página de confirmación
  // window.location.href = 'confirmacion-reserva.html?id=' + Date.now();
}

// ============================================
// UTILIDADES
// ============================================

// Formatear fecha a formato legible
function formatearFecha(fecha) {
  const opciones = { 
    weekday: 'long',
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  return new Date(fecha + 'T00:00:00').toLocaleDateString('es-CO', opciones);
}

// Ver reservas guardadas (para debugging)
function verReservas() {
  const reservas = JSON.parse(localStorage.getItem('reservas-hoteles')) || [];
  console.table(reservas);
  return reservas;
}

// Limpiar todas las reservas (para debugging)
function limpiarReservas() {
  localStorage.removeItem('reservas-hoteles');
  console.log('✅ Reservas eliminadas');
}

// ============================================
// VALIDACIONES ADICIONALES
// ============================================

// Validar solo números en teléfono
document.addEventListener('DOMContentLoaded', function() {
  const telefono = document.getElementById('telefono');
  if (telefono) {
    telefono.addEventListener('input', function() {
      this.value = this.value.replace(/[^0-9]/g, '');
    });
  }
  
  // Validar solo números en documento
  const documento = document.getElementById('documento');
  if (documento) {
    documento.addEventListener('input', function() {
      this.value = this.value.replace(/[^0-9]/g, '');
    });
  }
});

// ============================================
// CONSOLE INFO
// ============================================
console.log('%c🏨 Sistema de Hoteles Sabana Tours', 'color: #E9C46A; font-size: 16px; font-weight: bold;');
console.log('%cFunciones disponibles:', 'color: #6096BA; font-weight: bold;');
console.log('- verReservas() : Ver todas las reservas guardadas');
console.log('- limpiarReservas() : Eliminar todas las reservas');