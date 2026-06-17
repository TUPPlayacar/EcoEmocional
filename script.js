document.addEventListener('DOMContentLoaded', function() {
    /* ==========================================================================
       BLOQUE DE SEGURIDAD Y PROTECCIÓN DE CÓDIGO
       ========================================================================= */
    // Bloquear menú contextual (clic derecho)
    document.addEventListener('contextmenu', function(event) {
        event.preventDefault();
    });

    // Bloquear atajos de teclado de desarrollo (F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C, Ctrl+U)
    document.addEventListener('keydown', function(event) {
        // F12
        if (event.key === 'F12' || event.keyCode === 123) {
            event.preventDefault();
            return false;
        }
        // Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C
        if (event.ctrlKey && event.shiftKey && (event.key === 'I' || event.key === 'J' || event.key === 'C' || event.keyCode === 73 || event.keyCode === 74 || event.keyCode === 67)) {
            event.preventDefault();
            return false;
        }
        // Ctrl+U (Ver código fuente)
        if (event.ctrlKey && (event.key === 'U' || event.keyCode === 85)) {
            event.preventDefault();
            return false;
        }
    });

    /* ==========================================================================
       ELEMENTOS E INICIALIZACIÓN DE INTERFAZ
       ========================================================================= */
    var header = document.getElementById('myHeader');
    var page = document.getElementById('page');
    var openMenuButton = document.getElementById('openmenu');
    
    // Elementos del Intro Screen
    var introScreen = document.getElementById('intro-screen');
    var introLogo = document.getElementById('intro-logo');
    var welcomeText = document.getElementById('intro-welcome');
    var academicDetails = document.getElementById('intro-academic-details');
    var countdownDisplay = document.getElementById('intro-countdown');

    /* ==========================================================================
       0. Secuencia Guided de Bienvenida (Intro Master Logic)
       ========================================================================= */
    setTimeout(function() {
        introLogo.classList.add('zooming');
    }, 100);

    setTimeout(function() {
        introLogo.classList.add('detonate');
        welcomeText.classList.add('reveal');
        academicDetails.classList.add('reveal');
        
        startIntroCountdown(3);
    }, 3300);

    function startIntroCountdown(seconds) {
        countdownDisplay.innerText = seconds;
        countdownDisplay.classList.add('tick');

        var counterInterval = setInterval(function() {
            seconds--;
            if (seconds > 0) {
                countdownDisplay.classList.remove('tick');
                void countdownDisplay.offsetWidth; // Forzar reflow para reiniciar animación CSS
                countdownDisplay.innerText = seconds;
                countdownDisplay.classList.add('tick');
            } else {
                clearInterval(counterInterval);
                terminateIntroAndLaunchDashboard();
            }
        }, 3000);
    }

    function terminateIntroAndLaunchDashboard() {
        introScreen.classList.add('fade-out');
        
        setTimeout(function() {
            introScreen.style.display = 'none';
            header.classList.remove('hidden-during-intro');
            page.classList.remove('hidden-during-intro');
            
            triggerSequentialMetricCards();
        }, 600);
    }

    function triggerSequentialMetricCards() {
        for (let i = 1; i <= 4; i++) {
            setTimeout(function() {
                var card = document.querySelector('.metric-card-' + i);
                if (card) card.classList.add('spawned');
            }, (i - 1) * 220);
        }
    }

    /* ==========================================================================
       1. Control de Scroll Líquido Avanzado con Cabecera Estática
       ========================================================================== */
    window.addEventListener('scroll', function() {
        if (introScreen.style.display === 'none') {
            if (window.scrollY >= 60) {
                header.classList.add('sticky');
            } else {
                header.classList.remove('sticky', 'nav-open');
                page.classList.remove('menuopen');
            }
        }
    });

    openMenuButton.addEventListener('click', function(event) {
        event.stopPropagation();
        header.classList.toggle('nav-open');
        page.classList.toggle('menuopen');
    });

    var links = document.querySelectorAll('nav a[href^="#"]');
    links.forEach(function(link) {
        link.addEventListener('click', function(event) {
            var targetId = this.getAttribute('href');
            
            if (targetId.startsWith('#')) {
                event.preventDefault();
                header.classList.remove('nav-open');
                page.classList.remove('menuopen');

                var targetElement = document.querySelector(targetId);
                if (targetElement) {
                    setTimeout(function() {
                        const offset = header.offsetHeight + 20;
                        const bodyRect = document.body.getBoundingClientRect().top;
                        const elementRect = targetElement.getBoundingClientRect().top;
                        const elementPosition = elementRect - bodyRect;
                        const offsetPosition = elementPosition - offset;

                        window.scrollTo({
                            top: offsetPosition,
                            behavior: 'smooth'
                        });
                    }, 280);
                }
            }
        });
    });

    /* ==========================================================================
       2. Sistema de Audio Coadyuvante (Modificado para incluir tarjetas de evidencia)
       ========================================================================== */
    const hoverSound = document.getElementById('hoverSound');
    const soundTriggers = document.querySelectorAll('.sound-trigger, .card-chart, .accordion-header, .btn-info-pulse, .card-evidence');

    soundTriggers.forEach(element => {
        element.addEventListener('mouseenter', () => {
            if (introScreen.style.display === 'none') {
                hoverSound.currentTime = 0;
                hoverSound.play().catch(() => {});
            }
        });
    });

    /* ==========================================================================
       3. Sistema de Chispas Interactivas en el Menú
       ========================================================================== */
    const sparkLinks = document.querySelectorAll('.spark-trigger');
    
    sparkLinks.forEach(link => {
        link.addEventListener('mousemove', (e) => {
            const rect = link.getBoundingClientRect();
            for (let i = 0; i < 2; i++) {
                createSpark(e.clientX - rect.left, e.clientY - rect.top, link);
            }
        });
    });

    function createSpark(x, y, parent) {
        const spark = document.createElement('span');
        spark.classList.add('menu-spark');
        
        const size = Math.random() * 4 + 2;
        spark.style.width = `${size}px`;
        spark.style.height = `${size}px`;
        
        const destinationX = (Math.random() - 0.5) * 45;
        const destinationY = (Math.random() - 0.5) * 45;
        
        spark.style.setProperty('--x', `${destinationX}px`);
        spark.style.setProperty('--y', `${destinationY}px`);
        
        spark.style.left = `${x}px`;
        spark.style.top = `${y}px`;
        
        parent.appendChild(spark);
        
        spark.addEventListener('animationend', () => {
            spark.remove();
        });
    }

    /* ==========================================================================
       4. Animación Automática al Scroll (Intersection Observer)
       ========================================================================== */
    const revealElements = document.querySelectorAll('.reveal-fade');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.08,
        rootMargin: "0px 0px -40px 0px"
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    /* ==========================================================================
       5. Inicialización de Visualizaciones Gráficas (Chart.js)
       ========================================================================== */
    const donutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'right', labels: { boxWidth: 12, font: { size: 11 } } }
        },
        cutout: '62%'
    };

    new Chart(document.getElementById('chartP1'), {
        type: 'doughnut',
        data: {
            labels: ['Ocasionalmente', 'Nunca', 'Frecuentemente', 'Siempre'],
            datasets: [{
                data: [43.3, 33.3, 16.7, 6.7],
                backgroundColor: ['#f59e0b', '#10b981', '#ef4444', '#3b82f6']
            }]
        },
        options: donutOptions
    });

    new Chart(document.getElementById('chartP2'), {
        type: 'doughnut',
        data: {
            labels: ['Sí, constante', 'A veces', 'Muy poco', 'Nunca'],
            datasets: [{
                data: [46.7, 36.7, 16.7, 0],
                backgroundColor: ['#3b82f6', '#f59e0b', '#ef4444', '#64748b']
            }]
        },
        options: donutOptions
    });

    new Chart(document.getElementById('chartP3'), {
        type: 'pie',
        data: {
            labels: ['Depende enfoque', 'Muy necesario', 'No importante', 'No interesa'],
            datasets: [{
                data: [60, 20, 20, 0],
                backgroundColor: ['#f59e0b', '#3b82f6', '#ef4444', '#64748b']
            }]
        },
        options: { ...donutOptions, cutout: 0 }
    });

    new Chart(document.getElementById('chartP4'), {
        type: 'bar',
        data: {
            labels: ['Tranquilidad', 'Estrés', 'Motivación', 'Ansiedad'],
            datasets: [{
                data: [43.3, 26.7, 16.7, 13.3],
                backgroundColor: ['#10b981', '#ef4444', '#3b82f6', '#f59e0b'],
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, max: 100 } }
        }
    });

    new Chart(document.getElementById('chartP5'), {
        type: 'doughnut',
        data: {
            labels: ['Sí, seguro', 'Probablemente', 'No seguro', 'No creo'],
            datasets: [{
                data: [53.3, 33.3, 13.4, 0],
                backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444']
            }]
        },
        options: donutOptions
    });
});

/* ==========================================================================
   FUNCIONES GLOBALES DE CONTROL
   ========================================================================= */
function openModal(id) {
    document.getElementById(id).classList.add('open');
}

function closeModal(id) {
    document.getElementById(id).classList.remove('open');
}

function toggleAccordion(header) {
    const item = header.parentElement;
    const isActive = item.classList.contains('active');
    
    document.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('active'));
    
    if(!isActive) {
        item.classList.add('active');
    }
}