// =====================================
// 1. TIMELINE AUTOMÁTICO
// =====================================
function initTimelines() {
  // Seleccionar los timelines
  const timelines = document.querySelectorAll('.timeline-estudios, .timeline-laboral');
  
  // Configurar el Intersection Observer
  const observerOptions = {
    root: null, // usar el viewport
    rootMargin: '0px',
    threshold: 0.01 // activar cuando al menos 1% del elemento sea visible
  };
  
  const observer = new IntersectionObserver(function(entries, observer) {
    entries.forEach(entry => {
      // Si el elemento es visible
      if (entry.isIntersecting) {
        // Reiniciar las animaciones
        const tarjetas = entry.target.querySelectorAll('.tarjeta');
        const puntos = entry.target.querySelectorAll('.punto-conector, .punto-laboral');
        const linea = entry.target.querySelector('.linea-estudios, .linea-laboral');
        
        // Reiniciar animaciones
        tarjetas.forEach(tarjeta => {
          tarjeta.style.animation = 'none';
          setTimeout(() => {
            tarjeta.style.animation = '';
          }, 10);
        });
        
        puntos.forEach(punto => {
          punto.style.animation = 'none';
          setTimeout(() => {
            punto.style.animation = '';
          }, 10);
        });
        
        if (linea) {
          linea.style.animation = 'none';
          setTimeout(() => {
            linea.style.animation = '';
          }, 10);
        }
        
        // Marcar como visible
        entry.target.classList.remove('hidden');
        entry.target.classList.add('visible');
        
      } else {
        // Cuando sale del viewport
        entry.target.classList.add('hidden');
        entry.target.classList.remove('visible');
      }
    });
  }, observerOptions);
  
  // Comenzar a observar cada timeline
  timelines.forEach(timeline => {
    timeline.classList.add('hidden'); // Inicialmente oculto
    observer.observe(timeline);
  });
}

// =====================================
// 2. CARRUSEL DE PYTHON
// =====================================
function initPythonCarousels() {
  const carousels = document.querySelectorAll('.python-carousel');  // Selecciona TODOS los carruseles (cambia a .clustering-carousel si no cambias clases)
  
  carousels.forEach((carousel) => {
    const track = carousel.querySelector('.python-track');  // Cambia a .clustering-track si es necesario
    const images = carousel.querySelectorAll('.python-track img');  // Cambia a .clustering-track img
    const btnPrev = carousel.querySelector('.python-btn.prev');  // Cambia a .clustering-btn.prev
    const btnNext = carousel.querySelector('.python-btn.next');  // Cambia a .clustering-btn.next
    
    // Verificar que existan los elementos en este carrusel
    if (!track || images.length === 0 || !btnPrev || !btnNext) return;
    
    let index = 0;

    function updateCarousel() {
      const width = images[0].clientWidth;
      track.style.transform = `translateX(-${index * width}px)`;
    }

    function nextSlide() {
      index = (index + 1) % images.length;
      updateCarousel();
    }

    function prevSlide() {
      index = (index - 1 + images.length) % images.length;
      updateCarousel();
    }

    // Pase automático cada 4 segundos; se pausa unos segundos al interactuar
    let autoplayId;
    function startAutoplay() {
      clearInterval(autoplayId);
      autoplayId = setInterval(nextSlide, 4000);
    }
    function pauseAutoplay() {
      clearInterval(autoplayId);
      clearTimeout(carousel._resumeId);
      carousel._resumeId = setTimeout(startAutoplay, 8000);
    }

    // Event listeners para los botones
    btnNext.addEventListener('click', () => { nextSlide(); pauseAutoplay(); });
    btnPrev.addEventListener('click', () => { prevSlide(); pauseAutoplay(); });

    // Deslizar con el dedo (móvil)
    let startX = null, startY = null;
    track.addEventListener('touchstart', e => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      pauseAutoplay();
    }, { passive: true });
    track.addEventListener('touchend', e => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        dx < 0 ? nextSlide() : prevSlide();
      }
      startX = startY = null;
    });

    // Actualizar en resize (para este carrusel específico)
    window.addEventListener('resize', updateCarousel);

    startAutoplay();

    // Inicializar
    updateCarousel();
  });
}

// =====================================
// 3. MENÚ STICKY DE NAVEGACIÓN
// =====================================
function initStickyNav() {
  const nav = document.getElementById('sticky-nav');
  
  if (!nav) return;
  
  // Hacer el menú visible desde el principio
  nav.style.display = 'block';
  
  // Función para manejar el cambio de estilo al hacer scroll
  function handleScroll() {
    if (window.scrollY > 300) {
      nav.classList.add('sticky');
    } else {
      nav.classList.remove('sticky');
    }
  }
  
  // Ejecutar la función al cargar la página
  handleScroll();
  
  // Añadir el evento de scroll
  window.addEventListener('scroll', handleScroll);
}

// =====================================
// 4. MENÚ HAMBURGUESA MÓVIL
// =====================================
function initMobileMenu() {
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('#sticky-nav ul');
  
  if (!navToggle || !navMenu) return;
  
  function setMenu(open) {
    navMenu.classList.toggle('open', open);
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  
  navToggle.addEventListener('click', function() {
    setMenu(!navMenu.classList.contains('open'));
  });
  
  // Cerrar el menú al elegir una sección
  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenu(false));
  });
  
  // Cerrar el menú al tocar fuera de él
  document.addEventListener('click', function(e) {
    if (navMenu.classList.contains('open') && !e.target.closest('#sticky-nav')) {
      setMenu(false);
    }
  });
}

// =====================================
// 5. TRACKING DE EVENTOS (Google Analytics)
// =====================================
function initEventTracking() {
  document.addEventListener('click', function(event) {
    let element = event.target;
    
    // Navegar hacia arriba para encontrar el enlace si se hizo clic en un hijo
    while (element && element.tagName !== 'A') {
      element = element.parentElement;
    }
    
    // Verificar si el elemento es un enlace de seguimiento
    if (element && element.getAttribute('data-tracking') === 'true') {
      const category = element.getAttribute('data-event-category');
      const action = element.getAttribute('data-event-action');
      const label = element.getAttribute('data-event-label');
      
      // Enviar evento a GA4 (solo si gtag está disponible)
      if (typeof gtag !== 'undefined') {
        gtag('event', action, {
          'event_category': category,
          'event_label': label
        });
        
        console.log('Evento rastreado:', category, action, label);
      }
    }
  });
}

// =====================================
// 6. INICIALIZACIÓN PRINCIPAL
// =====================================
document.addEventListener('DOMContentLoaded', function() {
  console.log('🚀 Inicializando Portfolio...');
  
  // Inicializar todos los módulos
  initTimelines();
  initPythonCarousels();
  initStickyNav();
  initMobileMenu();
  initEventTracking();
  initJobFunctions();
  
  // Año actual en el footer
  const anio = document.getElementById('anio-actual');
  if (anio) anio.textContent = new Date().getFullYear();
  
  // Manejar cambios de tamaño de ventana
  window.addEventListener('resize', debounce(handleResize, 250));
  
  console.log('✅ Portfolio inicializado correctamente');
});
// =====================================
// 7. BOTONES DE FUNCIONES - EXPERIENCIA
// =====================================
function initJobFunctions() {
  const funcionesBotones = document.querySelectorAll('.btn-funciones');
  
  funcionesBotones.forEach(boton => {
    boton.addEventListener('click', function() {
      const jobId = this.getAttribute('data-job');
      const funcionesDetalle = document.getElementById(jobId);
      const isActive = this.classList.contains('active');
      
      // Cerrar todas las otras funciones abiertas
      funcionesBotones.forEach(otroBoton => {
        if (otroBoton !== this) {
          otroBoton.classList.remove('active');
          const otroJobId = otroBoton.getAttribute('data-job');
          const otrasFunciones = document.getElementById(otroJobId);
          if (otrasFunciones) {
            otrasFunciones.style.display = 'none';
            otrasFunciones.classList.remove('closing');
          }
        }
      });
      
      if (!isActive) {
        // Mostrar funciones
        this.classList.add('active');
        if (funcionesDetalle) {
          funcionesDetalle.style.display = 'block';
          funcionesDetalle.classList.remove('closing');
          
          // Scroll suave hacia el elemento si es necesario
          setTimeout(() => {
            const rect = funcionesDetalle.getBoundingClientRect();
            const isVisible = rect.top >= 0 && rect.bottom <= window.innerHeight;
            
            if (!isVisible) {
              funcionesDetalle.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'nearest' 
              });
            }
          }, 300);
        }
      } else {
        // Ocultar funciones con animación
        this.classList.remove('active');
        if (funcionesDetalle) {
          funcionesDetalle.classList.add('closing');
          setTimeout(() => {
            funcionesDetalle.style.display = 'none';
            funcionesDetalle.classList.remove('closing');
          }, 300);
        }
      }
    });
  });
}

// =====================================
// 8. FUNCIONES DE UTILIDAD
// =====================================

// Función para hacer scroll suave a una sección
function scrollToSection(sectionId) {
  const section = document.getElementById(sectionId);
  if (section) {
    section.scrollIntoView({ 
      behavior: 'smooth',
      block: 'start'
    });
  }
}

// Función para detectar si el usuario está en móvil
function isMobile() {
  return window.innerWidth <= 768;
}


// Función para debounce (útil para eventos como resize o scroll)
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
// Manejar cambios de tamaño de ventana
// En móvil, mostrar/ocultar la barra del navegador dispara "resize" solo
// cambiando el alto; por eso solo reaccionamos a cambios de ancho.
let lastWidth = window.innerWidth;
function handleResize() {
  if (window.innerWidth === lastWidth) return;
  lastWidth = window.innerWidth;
  closeAllJobFunctions();
}

// Función para cerrar todas las funciones abiertas
function closeAllJobFunctions() {
  const funcionesBotones = document.querySelectorAll('.btn-funciones');
  const funcionesDetalles = document.querySelectorAll('.funciones-detalle');
  
  funcionesBotones.forEach(boton => {
    boton.classList.remove('active');
  });
  
  funcionesDetalles.forEach(detalle => {
    detalle.style.display = 'none';
    detalle.classList.remove('closing');
  });
}