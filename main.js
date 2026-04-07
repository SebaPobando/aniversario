/* ================================================================
   main.js — Aniversario 11 años
   Responsabilidades:
     1. Animaciones de entrada del Hero (elementos secundarios)
     2. Animaciones de entrada del Timeline al hacer scroll
     3. Animaciones de entrada del Itinerario al hacer scroll
   Patrón: IntersectionObserver + data-delay para stagger effect
   ================================================================ */

'use strict';


/* ── UTILIDAD: createObserver ───────────────────────────────────
   Fábrica de IntersectionObservers reutilizable.

   @param {string} selector     — Selector CSS de los elementos a observar
   @param {string} activeClass  — Clase CSS que activa la animación visible
   @param {number} threshold    — % del elemento visible para disparar (0–1)

   Cada elemento puede tener un atributo [data-delay] (en ms) para
   escalonar las entradas y crear el efecto de cascada.
──────────────────────────────────────────────────────────────── */
function createObserver(selector, activeClass, threshold = 0.12) {
    const elements = document.querySelectorAll(selector);
    if (!elements.length) return; /* Salida segura si la sección no existe */

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                const el = entry.target;
                const delay = parseInt(el.dataset.delay, 10) || 0;

                /* Esperamos el delay y luego añadimos la clase visible */
                setTimeout(() => el.classList.add(activeClass), delay);

                /* Una vez animado, dejamos de observar para ahorrar recursos */
                observer.unobserve(el);
            });
        },
        { threshold }
    );

    elements.forEach((el) => observer.observe(el));
}



/* ── 1. HERO — Elementos secundarios (fecha, separador, párrafo, botón) ──
   El H1 se anima con CSS puro (clase .hero-titulo + @keyframes fadeSlideUp).
   El resto usa JS para poder escalonar los delays individualmente.
──────────────────────────────────────────────────────────────── */
createObserver('.anim-entrada', 'visible', 0.1);


/* ── 2. TIMELINE — Tarjetas al hacer scroll ─────────────────────
   threshold 0.15 → la tarjeta debe tener al menos 15% visible.
   Delays escalonados: 0ms / 150ms / 300ms / 450ms / 600ms.
──────────────────────────────────────────────────────────────── */
createObserver('.tl-card', 'tl-visible', 0.15);


/* ── 3. ITINERARIO — Tarjetas al hacer scroll ───────────────────
   threshold 0.12 → un poco más temprano para pantallas pequeñas.
   Delays: 0ms / 180ms / 360ms.
──────────────────────────────────────────────────────────────── */
createObserver('.itin-card', 'itin-visible', 0.12);


/* ── 4. BOTÓN HERO — Scroll suave a la siguiente sección ────────
   Busca el botón del hero y, si existe, enlaza el click
   con un scroll suave hacia #timeline.
──────────────────────────────────────────────────────────────── */
const btnHero = document.getElementById('btn-hero');
if (btnHero) {
    btnHero.addEventListener('click', () => {
        const destino = document.getElementById('timeline');
        if (destino) {
            destino.scrollIntoView({ behavior: 'smooth' });
        }
    });
}

/* ── 5. CARTA — Abrir sobre al hacer click ──────────────────── */
function abrirCarta() {
    const solapa = document.getElementById('solapa');
    const contenido = document.getElementById('carta-contenido');
    const sobre = document.getElementById('sobre');
    const hint = document.getElementById('hint-sobre');
    if (!solapa || !contenido || !sobre || !hint) return;

    const estaAbierta = contenido.classList.contains('visible');

    if (estaAbierta) {
        contenido.classList.remove('visible');
        solapa.classList.remove('abierta');
        sobre.classList.remove('abierto');
        hint.textContent = 'Toca para abrir';
    } else {
        solapa.classList.add('abierta');
        sobre.classList.add('abierto');
        hint.textContent = 'Toca para cerrar';
        setTimeout(() => {
            contenido.classList.add('visible');
        }, 450);
        lanzarCorazones();
    }
}

function lanzarCorazones() {
    const capa = document.getElementById('carta-corazones');
    if (!capa) return;

    const total = 14;

    for (let i = 0; i < total; i += 1) {
        const corazon = document.createElement('span');
        corazon.className = 'corazon-pop';
        corazon.textContent = i % 4 === 0 ? '♡' : '♥';
        corazon.style.fontSize = `${12 + Math.random() * 16}px`;
        corazon.style.setProperty('--drift', `${(Math.random() - 0.5) * 190}px`);
        corazon.style.setProperty('--lift', `${Math.random() * 95}px`);
        corazon.style.setProperty('--scale', `${0.9 + Math.random() * 0.7}`);
        corazon.style.animationDelay = `${i * 45}ms`;

        capa.appendChild(corazon);
        corazon.addEventListener('animationend', () => corazon.remove(), { once: true });
    }
}

/* ── 6. TICKETS — Sistema de tickets canjeables ─────────────── */

const TICKETS = [
    { id: 1, emoji: '🥩', titulo: 'Vale por preparar la comida hoy', desc: 'Hago el desayuno, almuerzo, once chupalo entonce y cena.', whatsapp: 'Vale por preparar la comida hoy 🥩' },
    { id: 2, emoji: '🎲', titulo: 'Revancha en Juego de Mesa', desc: 'Una partida para que te despiques y trates de ganarme.', whatsapp: 'Vale por revancha en Juego de Mesa 🎲 — ¡Te voy a termopapear!' },
    { id: 3, emoji: '🍦', titulo: 'Ida a comer helado', desc: 'Nos escapamos por un helado rico y un paseito juntos.', whatsapp: 'Vale por ida a comer helado 🍦 — ¡vamos por algo dulce!' },
    { id: 4, emoji: '🎮', titulo: 'Batalla en la Switch', desc: 'Elige el juego y el que pierde hace la oncesita.', whatsapp: 'Vale por Batalla en Switch 🎮 — ¡enciende la consola!' },
    { id: 5, emoji: '🔥', titulo: 'Noche de regaloneo', desc: 'Vale por una noche de besos largos, abrazos y toda mi atención para ti.', whatsapp: 'Vale por noche de regaloneo 🔥' },
    { id: 6, emoji: '💆', titulo: 'Vale por un masaje', desc: '20 minutos del mejor intento de masaje.', whatsapp: 'Vale por un masaje 💆 — ¡te espero lista!' },
];

const FECHA_HABILITACION_TICKETS = new Date(2026, 3, 12, 12, 0, 0, 0);

// Tu número de WhatsApp (con código de país, sin + ni espacios)
const WA_NUMERO = '56985125569'; // ← CAMBIA ESTO por tu número real

const STORAGE_KEY = 'tickets_usados_v1';

function getUsados() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
}

function marcarUsado(id) {
    const usados = getUsados();
    if (!usados.includes(id)) usados.push(id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(usados));
}

function ticketsHabilitados() {
    return Date.now() >= FECHA_HABILITACION_TICKETS.getTime();
}

function formatearCuentaRegresiva(msRestantes) {
    if (msRestantes <= 0) return 'Nuestros tickets de amor ya estan listos.';

    const totalSegundos = Math.floor(msRestantes / 1000);
    const dias = Math.floor(totalSegundos / 86400);
    const horas = Math.floor((totalSegundos % 86400) / 3600);
    const minutos = Math.floor((totalSegundos % 3600) / 60);
    const segundos = totalSegundos % 60;

    const partes = [
        `${dias}d`,
        `${String(horas).padStart(2, '0')}h`,
        `${String(minutos).padStart(2, '0')}m`,
        `${String(segundos).padStart(2, '0')}s`,
    ];

    return `Falta ${partes.join(' ')} para abrir nuestros tickets de amor.`;
}

function actualizarEstadoTickets() {
    const estado = document.getElementById('tickets-estado');
    const contador = document.getElementById('tickets-countdown');
    const habilitados = ticketsHabilitados();

    if (estado) {
        estado.textContent = 'Bloqueados hasta el 12 de abril a las 12:00.';
        estado.classList.toggle('hidden', habilitados);
    }

    if (contador) {
        contador.textContent = habilitados
            ? 'Ya puedes canjearlos, mi amor.'
            : formatearCuentaRegresiva(FECHA_HABILITACION_TICKETS.getTime() - Date.now());
    }
}

function renderTickets() {
    const grid = document.getElementById('tickets-grid');
    if (!grid) return;
    const usados = getUsados();
    const habilitados = ticketsHabilitados();

    if (!habilitados) {
        grid.innerHTML = `
        <article class="col-span-1 md:col-span-3 bg-card border border-pink-100 rounded-2xl p-10 text-center shadow-lg">
            <p class="text-[11px] font-semibold tracking-widest uppercase text-linea/80">Tickets</p>
            <h3 class="mt-2 text-xl md:text-2xl font-semibold text-titulo">No disponibles por ahora</h3>
            <p class="mt-3 text-sm text-parrafo leading-relaxed max-w-md mx-auto">
                La sorpresa sigue guardada. Se desbloquearan automaticamente en la fecha especial.
            </p>
        </article>`;
        return;
    }

    grid.innerHTML = TICKETS.map(t => {
        const usado = usados.includes(t.id);
        return `
        <article class="itin-card cupon-card ${usado ? 'opacity-50 grayscale' : ''}" data-delay="${(t.id - 1) * 120}">
            
            <div class="cupon-stub">
                <div class="text-4xl mb-2 drop-shadow-sm transform transition-transform hover:scale-110">${t.emoji}</div>
                <span class="text-[10px] font-bold tracking-widest uppercase text-white text-center opacity-85 mt-1">
                    TICKET<br>#00${t.id}
                </span>
            </div>

            <div class="cupon-divisor"></div>

            <div class="cupon-info">
                ${usado ? `<span class="absolute top-4 right-4 text-[9px] font-bold tracking-widest uppercase text-linea bg-pink-50 border border-pink-100 rounded-full px-2 py-1">Canjeado</span>` : ''}
                
                <div class="flex flex-col gap-1 flex-1">
                    <h3 class="text-lg font-semibold text-titulo leading-snug pr-12">${t.titulo}</h3>
                    <p class="text-sm text-parrafo leading-relaxed mt-1">${t.desc}</p>
                </div>
                
                <div class="mt-4">
                    ${!usado
                ? `<button onclick="abrirModalTicket(${t.id})" class="rounded-full px-6 py-2 text-xs font-bold bg-boton text-white hover:scale-105 hover:shadow-lg transition-all cursor-pointer w-full uppercase tracking-wider">
                            Canjear ♥
                           </button>`
                : `<button onclick="reactivarTicket(${t.id})" class="rounded-full px-6 py-2 text-xs font-bold border-2 border-linea text-acento hover:bg-pink-50 transition-all cursor-pointer w-full uppercase tracking-wider">
                            Reactivar
                           </button>`
            }
                </div>
            </div>
        </article>`;
    }).join('');

    // Reanimar las tarjetas
    createObserver('.itin-card:not(.itin-visible)', 'itin-visible', 0.12);
    document.querySelectorAll('.itin-card').forEach(el => {
        setTimeout(() => el.classList.add('itin-visible'), parseInt(el.dataset.delay) || 0);
    });
}

let ticketActivo = null;

function abrirModalTicket(id) {
    if (!ticketsHabilitados()) return;
    const t = TICKETS.find(x => x.id === id);
    if (!t) return;
    ticketActivo = id;
    document.getElementById('modal-titulo').textContent = t.titulo;
    document.getElementById('modal-desc').textContent = t.desc;
    const modal = document.getElementById('ticket-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function cerrarModal() {
    const modal = document.getElementById('ticket-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    ticketActivo = null;
}

function reactivarTicket(id) {
    if (!ticketsHabilitados()) return;
    // 1. Pedir la contraseña con una ventana emergente
    const pin = window.prompt("Alto ahí 🛑\nSolo el administrador puede reactivar tickets.\nIngresa el PIN secreto:");

    // 2. Comprobar si la contraseña es correcta (cambia '1204' por lo que quieras)
    if (pin === '1204') {
        const usados = getUsados().filter(x => x !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(usados));
        renderTickets();
        alert("¡Ticket reactivado con éxito, jefe! 🫡");
    } else if (pin !== null) {
        // 3. Si escribió algo mal (y no le dio al botón de cancelar)
        alert("PIN incorrecto. ¡Intento de trampa detectado! 🚨");
    }
}

// Botones del modal
document.getElementById('modal-cancelar')?.addEventListener('click', cerrarModal);

document.getElementById('modal-confirmar')?.addEventListener('click', () => {
    if (!ticketActivo) return;
    const t = TICKETS.find(x => x.id === ticketActivo);
    if (!t) return;

    marcarUsado(t.id);
    cerrarModal();
    renderTickets();

    // Abrir WhatsApp con el mensaje
    const msg = encodeURIComponent(t.whatsapp);
    window.open(`https://wa.me/${WA_NUMERO}?text=${msg}`, '_blank');
});

// Cerrar modal al hacer click fuera
document.getElementById('ticket-modal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) cerrarModal();
});

let estadoTicketsAnterior = null;

function sincronizarTickets() {
    const habilitados = ticketsHabilitados();
    actualizarEstadoTickets();

    if (habilitados !== estadoTicketsAnterior) {
        estadoTicketsAnterior = habilitados;
        renderTickets();
    }
}

sincronizarTickets();
setInterval(sincronizarTickets, 1000);