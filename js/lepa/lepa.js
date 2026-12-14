// #region 1. CONFIGURACIÓN, ESTADO INTERNO Y UTILIDADES BASE

const FMT_MXN = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0
});

const FMT_MXN_DEC = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

const CACHE_CLIMA_KEY = "lepa_cache_clima_v1";
const CACHE_NOTICIA_KEY = "lepa_cache_noticia_v1";
const LEIDOS_HOY_KEY = "lepa_leidos_hoy_v2";
const AVATAR_ESTILO_KEY = "lepa_paleta_caricatura_v2";
const PASEOS_ACTIVOS_KEY = "lepa_paseos_activos_v1";

const PALETAS_LEPA = {
    rosita: {
        id: "rosita", nombre: "Rosita",
        piel: "#ffd2e0", sombra: "#f5acc4", panza: "#fff4f8",
        branquia: "#ff5c8d", branquiaTip: "#db396c", mejilla: "#ff7aa8", aleta: "#ffb8cf"
    },
    dorado: {
        id: "dorado", nombre: "Dorado",
        piel: "#ffe79e", sombra: "#f2c863", panza: "#fff9e6",
        branquia: "#ff9b19", branquiaTip: "#d97200", mejilla: "#ff8fa3", aleta: "#ffd56b"
    },
    lavanda: {
        id: "lavanda", nombre: "Lavanda",
        piel: "#e5d4ff", sombra: "#c6a8f5", panza: "#f8f3ff",
        branquia: "#9966ff", branquiaTip: "#713de0", mejilla: "#ff8fab", aleta: "#d4b8ff"
    },
    menta: {
        id: "menta", nombre: "Menta",
        piel: "#c5f3e6", sombra: "#94dec9", panza: "#effcf8",
        branquia: "#24b596", branquiaTip: "#168a71", mejilla: "#ff8fa3", aleta: "#aae9d6"
    }
};

const ESTILOS_AVATAR = Object.values(PALETAS_LEPA);

const PLANTILLAS_WA_BASE = [
    { id: "confirmar", titulo: "Confirmar cita", texto: "Hola, buen día. Le saludamos de Hyundai Coatzacoalcos para confirmar su cita de servicio programada para hoy. ¡Le esperamos!" },
    { id: "proceso", titulo: "Auto en proceso", texto: "Hola, buen día. Le informamos de Hyundai Coatzacoalcos que su unidad ya se encuentra en proceso de servicio. Cualquier novedad le mantenemos al tanto." },
    { id: "presupuesto", titulo: "Enviar cotización adicional", texto: "Hola, buen día. Durante la inspección de seguridad de su unidad detectamos trabajos recomendados para mantenerla en óptimas condiciones. Le comparto el presupuesto para su autorización y quedo atento a sus dudas." },
    { id: "retraso", titulo: "Aviso anticipado de retraso", texto: "Hola, buen día. Le escribo de Hyundai Coatzacoalcos para mantenerle informado sobre su unidad: estamos finalizando los últimos ajustes de calidad y su nueva hora estimada de entrega será a las [HORA]. Agradecemos mucho su comprensión." },
    { id: "listo", titulo: "Auto listo", texto: "Hola, buen día. Le informamos de Hyundai Coatzacoalcos que su unidad ya se encuentra lista para entrega. Quedamos a sus órdenes." },
    { id: "noshow", titulo: "Seguimiento No Show", texto: "Hola, buen día. Notamos que no pudo asistir a su cita de servicio en Hyundai Coatzacoalcos. ¿Le gustaría que la reagendemos para otro día?" }
];

let cfgAsesor = { id: "JARED", nombreCorto: "Asesor", companero: "EUGENIA", nombreCompaneroCorto: "Compañero" };
let cacheCitas = {};
let cacheHistorial = {};
let cacheObjetivo = null;
let resumenBase = null;
let climaCoatza = { temp: null, viento: 0, code: 0, texto: "Coatzacoalcos, Ver.", esCalor: false, esNorte: false, esLluvia: false };
let noticiaCoatza = null;

let alertaActualId = null;
let timerCasual = null;
let intervaloAlertas = null;
let intervaloClima = null;
let lepaIniciada = false;

let modoExpresionActual = "";
let estiloAvatarActual = localStorage.getItem(AVATAR_ESTILO_KEY) || "rosita";
if (!PALETAS_LEPA[estiloAvatarActual]) estiloAvatarActual = "rosita";

let contenidoPromesa = null;
let triviaCola = [];
let triviaActual = null;
let triviaInicializada = false;
let chatInicializado = false;
let hayAlertasActivas = false;

// Estado de vida en pantalla (caminar, asomarse, saludar, desaparecer)
const vidaLepa = {
    x: 24,
    y: 120,
    dir: 1, // 1 derecha, -1 izquierda
    estado: "escondido", // escondido | asomado | caminando | saludando | alerta | panel
    rafId: null,
    timerVida: null,
    timerOcultar: null,
    hoverPausa: false,
    paseosActivos: localStorage.getItem(PASEOS_ACTIVOS_KEY) === "1"
};

const ui = {};

function escaparHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function normalizarTexto(str) {
    return String(str || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[¿?¡!.,;:()"]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function obtenerFechaLocalISO(fecha = new Date()) {
    const y = fecha.getFullYear();
    const m = String(fecha.getMonth() + 1).padStart(2, "0");
    const d = String(fecha.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function obtenerFechaLocalDMY(fecha = new Date()) {
    const d = String(fecha.getDate()).padStart(2, "0");
    const m = String(fecha.getMonth() + 1).padStart(2, "0");
    const y = fecha.getFullYear();
    return `${d}/${m}/${y}`;
}

function fechaAEntero(fechaStr) {
    const p = String(fechaStr || "").split("/");
    if (p.length !== 3) return 0;
    return parseInt(`${p[2].trim()}${p[1].trim().padStart(2, "0")}${p[0].trim().padStart(2, "0")}`, 10) || 0;
}

function parsearMinutosHora(horaStr) {
    if (!horaStr || !horaStr.includes(":")) return -1;
    const [h, m] = horaStr.split(":").map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return -1;
    return h * 60 + m;
}

function obtenerLeidosHoy() {
    const hoy = obtenerFechaLocalISO();
    try {
        const raw = JSON.parse(localStorage.getItem(LEIDOS_HOY_KEY) || "null");
        if (raw && raw.fecha === hoy && Array.isArray(raw.ids)) return raw.ids;
    } catch { /* ignorar */ }
    return [];
}

function marcarLeidoHoy(id) {
    if (!id) return;
    const hoy = obtenerFechaLocalISO();
    const ids = obtenerLeidosHoy();
    if (!ids.includes(id)) {
        ids.push(id);
        try { localStorage.setItem(LEIDOS_HOY_KEY, JSON.stringify({ fecha: hoy, ids })); } catch { /* cuota */ }
    }
}

function estaEnSilencio() {
    const hasta = parseInt(localStorage.getItem("lepa_silencio_hasta") || "0", 10);
    return Date.now() < hasta;
}

function obtenerRangoTrivia(racha) {
    if (racha >= 10) return "Maestro Hyundai";
    if (racha >= 6) return "Asesor Pro";
    if (racha >= 3) return "Técnico";
    return "Aprendiz";
}

function obtenerIniciales(nombre) {
    const partes = String(nombre || "AS").trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return "AS";
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[1][0]).toUpperCase();
}

async function copiarAlPortapapeles(texto) {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(texto);
            return true;
        } catch { /* intentar fallback */ }
    }
    try {
        const ta = document.createElement("textarea");
        ta.value = texto;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        return ok;
    } catch {
        return false;
    }
}

function obtenerContenidoLepa() {
    if (!contenidoPromesa) {
        contenidoPromesa = import("./lepa-contenido.js").catch((err) => {
            console.error("Error cargando lepa-contenido.js:", err);
            contenidoPromesa = null;
            return null;
        });
    }
    return contenidoPromesa;
}
// #endregion

// #region 2. CARICATURA AJOLOTE SVG ARTICULADA (CUERPO COMPLETO + 7 EMOCIONES)

function generarSvgLepa(modo = "normal", tam = 96, paletaId = estiloAvatarActual, cuerpoCompleto = true) {
    const p = PALETAS_LEPA[paletaId] || PALETAS_LEPA.rosita;
    const ink = "#3a2630";

    let ojos = `
        <g class="lepa-ojos-parpadeo">
            <circle cx="45" cy="49" r="6.6" fill="#261921"/>
            <circle cx="42.8" cy="46.4" r="2.5" fill="#ffffff"/>
            <circle cx="47.3" cy="51.4" r="1.2" fill="#ffffff"/>
            <circle cx="75" cy="49" r="6.6" fill="#261921"/>
            <circle cx="72.8" cy="46.4" r="2.5" fill="#ffffff"/>
            <circle cx="77.3" cy="51.4" r="1.2" fill="#ffffff"/>
        </g>
    `;

    let boca = `<path d="M53.5 56.5 Q56.8 60.5 60 57.5 Q63.2 60.5 66.5 56.5" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    let extra = "";
    let bufanda = "";

    if (modo === "saludar" || modo === "exito") {
        ojos = `
            <path d="M39 50 Q45 43.5 51 50" stroke="#261921" stroke-width="3" stroke-linecap="round" fill="none"/>
            <path d="M69 50 Q75 43.5 81 50" stroke="#261921" stroke-width="3" stroke-linecap="round" fill="none"/>
        `;
        boca = `
            <path d="M52 55.5 Q60 65.5 68 55.5 Z" fill="#e85d75" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
            <ellipse cx="60" cy="60.5" rx="4.2" ry="2.2" fill="#ff9eb0"/>
        `;
        if (modo === "exito") {
            extra = `
                <path d="M98 11 L100 16 L105 18 L100 20 L98 25 L96 20 L91 18 L96 16 Z" fill="#ffb703" stroke="${ink}" stroke-width="1.2"/>
                <circle cx="21" cy="18" r="3" fill="#256d47"/>
            `;
        }
    } else if (modo === "alerta") {
        ojos = `
            <circle cx="45" cy="50" r="6.8" fill="#261921"/>
            <circle cx="43.2" cy="47.5" r="2.4" fill="#ffffff"/>
            <circle cx="75" cy="50" r="6.8" fill="#261921"/>
            <circle cx="73.2" cy="47.5" r="2.4" fill="#ffffff"/>
            <path d="M37 40.5 L51 43.5" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M83 40.5 L69 43.5" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>
        `;
        boca = `<ellipse cx="60" cy="59.5" rx="4.5" ry="5.2" fill="#e85d75" stroke="${ink}" stroke-width="2.2"/>`;
        extra = `
            <g class="lepa-exclamacion">
                <circle cx="98" cy="18" r="10.5" fill="#b83227" stroke="#ffffff" stroke-width="2"/>
                <text x="98" y="22.8" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">!</text>
            </g>
        `;
    } else if (modo === "calor") {
        ojos = `
            <rect x="35" y="42.5" width="21" height="13.5" rx="4.5" fill="#1e1b22" stroke="${ink}" stroke-width="2"/>
            <rect x="64" y="42.5" width="21" height="13.5" rx="4.5" fill="#1e1b22" stroke="${ink}" stroke-width="2"/>
            <path d="M56 48 Q60 46 64 48" stroke="${ink}" stroke-width="2.4" fill="none"/>
            <line x1="39" y1="46.5" x2="46" y2="46.5" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
            <line x1="68" y1="46.5" x2="75" y2="46.5" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
        `;
        boca = `<path d="M53 59 Q60 64 67 58" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
    } else if (modo === "pensando") {
        ojos = `
            <circle cx="46.5" cy="47.2" r="6.2" fill="#261921"/>
            <circle cx="48.5" cy="45" r="2.3" fill="#ffffff"/>
            <circle cx="76.5" cy="47.2" r="6.2" fill="#261921"/>
            <circle cx="78.5" cy="45" r="2.3" fill="#ffffff"/>
        `;
        boca = `<ellipse cx="62" cy="59" rx="3.2" ry="2.6" fill="${ink}"/>`;
        extra = `
            <circle cx="94" cy="24" r="3.4" fill="#1d4ed8" opacity="0.8"/>
            <circle cx="103" cy="15" r="5.2" fill="#1d4ed8" opacity="0.9"/>
        `;
    } else if (modo === "hablando") {
        boca = `<ellipse cx="60" cy="59" rx="5.2" ry="4" fill="#e85d75" stroke="${ink}" stroke-width="2.1"/>`;
    } else if (modo === "norte") {
        bufanda = `
            <path d="M36 73 Q60 82 84 73 L82 82 Q60 90 38 82 Z" fill="#1d4ed8" stroke="${ink}" stroke-width="2"/>
            <path d="M74 79 L87 92 L78 96 L69 83 Z" fill="#3b82f6" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
        `;
        extra = `
            <path d="M10 18 Q20 12 30 18" stroke="#1d4ed8" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            <path d="M8 25 Q17 21 25 25" stroke="#3b82f6" stroke-width="2" fill="none" stroke-linecap="round"/>
        `;
    }

    const vista = cuerpoCompleto ? "0 0 120 128" : "6 12 108 76";
    const alto = cuerpoCompleto ? Math.round((tam * 128) / 120) : Math.round((tam * 76) / 108);

    const bloqueCuerpo = cuerpoCompleto ? `
        <ellipse class="lepa-sombra-piso" cx="60" cy="121" rx="25" ry="5" fill="#261921" opacity="0.14"/>

        <!-- Cola animada -->
        <g class="lepa-cola">
            <path d="M76 96 C97 96, 113 84, 113 69 C113 61, 104 62, 99 71 C95 79, 87 86, 76 87 Z" fill="${p.aleta}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M77 92 C92 91, 102 83, 106 72" stroke="${p.branquia}" stroke-width="2.6" stroke-linecap="round" fill="none" opacity="0.65"/>
        </g>

        <!-- Patitas articuladas -->
        <g class="lepa-pata-izq">
            <ellipse cx="47" cy="112" rx="10.5" ry="8" fill="${p.sombra}" stroke="${ink}" stroke-width="2.5"/>
            <ellipse cx="45" cy="110" rx="4" ry="2.2" fill="${p.piel}"/>
        </g>
        <g class="lepa-pata-der">
            <ellipse cx="73" cy="112" rx="10.5" ry="8" fill="${p.piel}" stroke="${ink}" stroke-width="2.5"/>
            <ellipse cx="75" cy="110" rx="4" ry="2.2" fill="${p.panza}"/>
        </g>

        <!-- Cuerpo regordete chibi -->
        <g class="lepa-torso">
            <path d="M35 72 C32 97, 41 112, 60 112 C79 112, 88 97, 85 72 Z" fill="${p.piel}" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
            <ellipse cx="60" cy="95" rx="16" ry="13" fill="${p.panza}"/>
            ${bufanda}
        </g>

        <!-- Bracito izquierdo -->
        <g class="lepa-brazo-izq">
            <path d="M38 78 C24 81, 21 92, 30 95 C36 97, 41 91, 41 84" fill="${p.piel}" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>

        <!-- Bracito derecho (saluda) -->
        <g class="lepa-brazo-der">
            <path d="M82 78 C96 81, 99 92, 90 95 C84 97, 79 91, 79 84" fill="${p.piel}" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
    ` : "";

    return `
        <svg class="lepa-svg-caricatura" viewBox="${vista}" width="${tam}" height="${alto}" aria-hidden="true">
            <g class="lepa-cuerpo-wrap">
                ${bloqueCuerpo}

                <!-- Cabeza chibi con branquias plumosas -->
                <g class="lepa-cabeza">
                    <g class="lepa-branquias-izq">
                        <path d="M29 36 C15 24, 10 31, 22 41" fill="${p.branquia}" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M25 46 C8 42, 7 52, 23 53" fill="${p.branquia}" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M28 57 C14 59, 15 68, 29 63" fill="${p.branquiaTip}" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
                    </g>
                    <g class="lepa-branquias-der">
                        <path d="M91 36 C105 24, 110 31, 98 41" fill="${p.branquia}" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M95 46 C112 42, 113 52, 97 53" fill="${p.branquia}" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M92 57 C106 59, 105 68, 91 63" fill="${p.branquiaTip}" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
                    </g>

                    <!-- Cara principal -->
                    <ellipse cx="60" cy="49" rx="35.5" ry="29.5" fill="${p.piel}" stroke="${ink}" stroke-width="2.7"/>
                    <path d="M31 60 C39 73, 81 73, 89 60 C80 76, 40 76, 31 60 Z" fill="${p.sombra}" opacity="0.55"/>
                    <ellipse cx="48" cy="29" rx="11" ry="4.6" fill="#ffffff" opacity="0.5" transform="rotate(-10 48 29)"/>

                    <!-- Chapitas rosadas -->
                    <ellipse cx="34" cy="56.5" rx="5.5" ry="3.2" fill="${p.mejilla}" opacity="0.72"/>
                    <ellipse cx="86" cy="56.5" rx="5.5" ry="3.2" fill="${p.mejilla}" opacity="0.72"/>

                    ${ojos}
                    ${boca}
                    ${extra}
                </g>
            </g>
        </svg>
    `;
}

function generarSvgOrejasLlamador(paletaId = estiloAvatarActual) {
    const p = PALETAS_LEPA[paletaId] || PALETAS_LEPA.rosita;
    const ink = "#3a2630";
    return `
        <svg viewBox="0 0 80 44" width="54" height="30" aria-hidden="true">
            <path d="M18 24 C6 14, 4 22, 15 30" fill="${p.branquia}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M62 24 C74 14, 76 22, 65 30" fill="${p.branquia}" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M14 44 C15 16, 65 16, 66 44 Z" fill="${p.piel}" stroke="${ink}" stroke-width="2.5"/>
            <circle cx="30" cy="33" r="3.6" fill="#261921"/><circle cx="28.8" cy="31.7" r="1.3" fill="#ffffff"/>
            <circle cx="50" cy="33" r="3.6" fill="#261921"/><circle cx="48.8" cy="31.7" r="1.3" fill="#ffffff"/>
            <ellipse cx="22" cy="38" rx="3.4" ry="2" fill="${p.mejilla}" opacity="0.75"/>
            <ellipse cx="58" cy="38" rx="3.4" ry="2" fill="${p.mejilla}" opacity="0.75"/>
        </svg>
    `;
}

function resolverModoExpresion(forzarModo = null) {
    if (forzarModo) return forzarModo;
    if (hayAlertasActivas) return "alerta";
    if (climaCoatza.esNorte) return "norte";
    if (climaCoatza.esCalor) return "calor";
    return "normal";
}

function actualizarAvataresLepa(forzarModo = null, forzarRepintado = false) {
    const modo = resolverModoExpresion(forzarModo);
    if (!forzarRepintado && modo === modoExpresionActual) return;
    modoExpresionActual = modo;

    if (ui.personajeSvg) ui.personajeSvg.innerHTML = generarSvgLepa(modo, 94, estiloAvatarActual, true);
    if (ui.headerAvatar) ui.headerAvatar.innerHTML = generarSvgLepa(modo, 50, estiloAvatarActual, false);
    if (ui.llamadorSvg) ui.llamadorSvg.innerHTML = generarSvgOrejasLlamador(estiloAvatarActual);
    if (ui.llamador) ui.llamador.classList.toggle("tiene-alerta", modo === "alerta");
}

function cambiarEstiloAvatar(nuevaPaleta) {
    if (!PALETAS_LEPA[nuevaPaleta]) return;
    estiloAvatarActual = nuevaPaleta;
    try { localStorage.setItem(AVATAR_ESTILO_KEY, nuevaPaleta); } catch { /* cuota */ }
    actualizarAvataresLepa(null, true);
    if (ui.avatarGrid) {
        ui.avatarGrid.querySelectorAll(".lepa-avatar-opcion").forEach(btn => {
            btn.classList.toggle("activo", btn.dataset.estilo === nuevaPaleta);
        });
    }
    if (ui.chatMensajes) {
        ui.chatMensajes.querySelectorAll(".lepa-msg-avatar-ia").forEach(el => {
            el.innerHTML = generarSvgLepa(el.dataset.modo || "hablando", 32, estiloAvatarActual, false);
        });
    }
}

// #region 2.2 MOTOR DE VIDA EN PANTALLA (CAMINAR, ASOMARSE, SALUDAR Y DESAPARECER)

function aplicarTransformActor() {
    if (!ui.actor) return;
    ui.actor.style.transform = `translate3d(${Math.round(vidaLepa.x)}px, ${Math.round(vidaLepa.y)}px, 0)`;
    if (ui.personaje) {
        ui.personaje.classList.toggle("mirando-izq", vidaLepa.dir < 0);
    }
    if (ui.globo && !ui.globo.classList.contains("oculto")) {
        ajustarPosicionGlobo();
    }
}

function ajustarPosicionGlobo() {
    if (!ui.globo) return;
    const vw = window.innerWidth || 1200;
    const centroLepa = vidaLepa.x + 47;
    const anchoGlobo = ui.globo.offsetWidth || 300;
    let offset = -(anchoGlobo / 2) + 47;
    const bordeIzq = vidaLepa.x + offset;
    const bordeDer = bordeIzq + anchoGlobo;

    if (bordeIzq < 14) offset += (14 - bordeIzq);
    if (bordeDer > vw - 14) offset -= (bordeDer - (vw - 14));
    ui.globo.style.left = `${Math.round(offset)}px`;
    const flechaX = Math.max(20, Math.min(anchoGlobo - 24, centroLepa - (vidaLepa.x + offset)));
    ui.globo.style.setProperty("--lepa-cola-x", `${Math.round(flechaX)}px`);
}

function fijarEstadoMascota(estado) {
    vidaLepa.estado = estado;
    if (!ui.personaje || !ui.actor) return;
    ui.personaje.classList.remove("caminando", "saludando", "asomado", "saltando", "escondido");
    if (estado !== "idle" && estado !== "panel") {
        ui.personaje.classList.add(estado);
    }
    if (ui.llamador) {
        const estaOculto = estado === "escondido";
        ui.llamador.classList.toggle("visible", estaOculto);
    }
}

function detenerAnimacionVida() {
    if (vidaLepa.rafId) {
        cancelAnimationFrame(vidaLepa.rafId);
        vidaLepa.rafId = null;
    }
    if (vidaLepa.timerOcultar) {
        clearTimeout(vidaLepa.timerOcultar);
        vidaLepa.timerOcultar = null;
    }
}

function esconderLepaSuave() {
    if (ui.panel && !ui.panel.classList.contains("oculto")) return;
    if (ui.globo && !ui.globo.classList.contains("oculto")) return;
    detenerAnimacionVida();
    if (ui.actor) ui.actor.classList.add("transicion-suave");
    vidaLepa.y = 126;
    aplicarTransformActor();
    fijarEstadoMascota("escondido");
}

function traerLepaParaHablar(esUrgente = false) {
    detenerAnimacionVida();
    const vw = window.innerWidth || 1200;
    const estabaFuera = vidaLepa.estado === "escondido" || vidaLepa.x < 10 || vidaLepa.x > vw - 120;

    if (estabaFuera) {
        if (ui.actor) ui.actor.classList.remove("transicion-suave");
        vidaLepa.x = 22;
        vidaLepa.y = 122;
        vidaLepa.dir = 1;
        aplicarTransformActor();
        void ui.actor?.offsetWidth;
    }

    if (ui.actor) ui.actor.classList.add("transicion-suave");
    vidaLepa.y = 0;
    vidaLepa.dir = 1;
    aplicarTransformActor();
    fijarEstadoMascota(esUrgente ? "saltando" : "saludando");
    actualizarAvataresLepa(esUrgente ? "alerta" : "saludar", true);
}

function ejecutarAsomarseYSaludar(conMiniSaludo = false) {
    if (document.hidden || (ui.panel && !ui.panel.classList.contains("oculto"))) return;
    if (ui.globo && !ui.globo.classList.contains("oculto")) return;

    detenerAnimacionVida();
    const vw = window.innerWidth || 1200;
    const xRandom = Math.max(40, Math.min(vw - 150, Math.round(60 + Math.random() * Math.max(120, vw - 240))));

    if (ui.actor) ui.actor.classList.remove("transicion-suave");
    vidaLepa.x = xRandom;
    vidaLepa.y = 122;
    vidaLepa.dir = xRandom > vw * 0.55 ? -1 : 1;
    aplicarTransformActor();
    void ui.actor?.offsetWidth;

    if (ui.actor) ui.actor.classList.add("transicion-suave");
    vidaLepa.y = 30; // Se asoma sobre el riel mostrando cabecita y manita
    aplicarTransformActor();
    fijarEstadoMascota("saludando");
    actualizarAvataresLepa("saludar", true);

    if (conMiniSaludo && !estaEnSilencio()) {
        const saluditos = [
            `¡Qué onda, ${escaparHtml(cfgAsesor.nombreCorto)}! 👋 Aquí ando al tiro.`,
            `¡Ey ${escaparHtml(cfgAsesor.nombreCorto)}! Solo pasé a saludar 😊`,
            `¿Todo bien por acá, ${escaparHtml(cfgAsesor.nombreCorto)}? Si ocupas algo, pícame 👋`
        ];
        mostrarBurbuja(saluditos[Math.floor(Math.random() * saluditos.length)], null, false, false);
    }

    vidaLepa.timerOcultar = setTimeout(() => {
        if (vidaLepa.hoverPausa || (ui.panel && !ui.panel.classList.contains("oculto"))) return;
        if (ui.globo && !alertaActualId) ui.globo.classList.add("oculto");
        actualizarAvataresLepa();
        esconderLepaSuave();
    }, conMiniSaludo ? 5200 : 3800);
}

function ejecutarPaseoCaminando() {
    if (document.hidden || (ui.panel && !ui.panel.classList.contains("oculto"))) return;
    if (ui.globo && !ui.globo.classList.contains("oculto")) return;

    detenerAnimacionVida();
    const vw = window.innerWidth || 1200;
    const desdeIzq = Math.random() < 0.6;
    const inicioX = desdeIzq ? -105 : vw + 12;
    const finX = desdeIzq ? vw + 24 : -115;
    const pausaX = Math.round(vw * (0.25 + Math.random() * 0.45));
    const hacePausa = Math.random() < 0.65;
    let yaPauso = false;

    if (ui.actor) ui.actor.classList.remove("transicion-suave");
    vidaLepa.x = inicioX;
    vidaLepa.y = 0;
    vidaLepa.dir = desdeIzq ? 1 : -1;
    aplicarTransformActor();
    fijarEstadoMascota("caminando");
    actualizarAvataresLepa("normal", true);

    const velocidadPxSeg = 58;
    let ultimoTs = performance.now();

    const paso = (ahoraTs) => {
        if (document.hidden || (ui.panel && !ui.panel.classList.contains("oculto"))) {
            detenerAnimacionVida();
            return;
        }
        const dt = Math.min(0.05, (ahoraTs - ultimoTs) / 1000);
        ultimoTs = ahoraTs;

        if (vidaLepa.hoverPausa) {
            vidaLepa.rafId = requestAnimationFrame(paso);
            return;
        }

        vidaLepa.x += vidaLepa.dir * velocidadPxSeg * dt;
        aplicarTransformActor();

        // Pausa simpática en medio del paseo para saludar
        if (hacePausa && !yaPauso && ((desdeIzq && vidaLepa.x >= pausaX) || (!desdeIzq && vidaLepa.x <= pausaX))) {
            yaPauso = true;
            vidaLepa.rafId = null;
            fijarEstadoMascota("saludando");
            actualizarAvataresLepa("saludar", true);
            vidaLepa.timerOcultar = setTimeout(() => {
                if (ui.panel && !ui.panel.classList.contains("oculto")) return;
                if (ui.globo && !ui.globo.classList.contains("oculto")) return;
                fijarEstadoMascota("caminando");
                actualizarAvataresLepa("normal", true);
                ultimoTs = performance.now();
                vidaLepa.rafId = requestAnimationFrame(paso);
            }, 2600);
            return;
        }

        const termino = desdeIzq ? vidaLepa.x >= finX : vidaLepa.x <= finX;
        if (termino) {
            detenerAnimacionVida();
            vidaLepa.y = 126;
            aplicarTransformActor();
            fijarEstadoMascota("escondido");
            return;
        }

        vidaLepa.rafId = requestAnimationFrame(paso);
    };

    vidaLepa.rafId = requestAnimationFrame(paso);
}

function programarSiguienteAparicionVida() {
    if (vidaLepa.timerVida) clearTimeout(vidaLepa.timerVida);
    const segs = 32 + Math.random() * 38; // Entre 32 y 70 segundos
    vidaLepa.timerVida = setTimeout(() => {
        if (vidaLepa.paseosActivos && !document.hidden && ui.panel?.classList.contains("oculto") && ui.globo?.classList.contains("oculto")) {
            if (Math.random() < 0.55) {
                ejecutarPaseoCaminando();
            } else {
                ejecutarAsomarseYSaludar(Math.random() < 0.35);
            }
        }
        programarSiguienteAparicionVida();
    }, segs * 1000);
}
// #endregion
// #endregion

// #region 3. CLIMA Y NOTICIAS DE COATZACOALCOS (CON CACHÉ TTL)

function leerCacheTTL(key, ttlMs) {
    try {
        const raw = JSON.parse(localStorage.getItem(key) || "null");
        if (raw && raw.ts && (Date.now() - raw.ts) < ttlMs) return raw.data;
    } catch { /* ignorar */ }
    return null;
}

function guardarCacheTTL(key, data) {
    try { localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data })); } catch { /* cuota */ }
}

async function consultarClimaCoatza(forzarRed = false) {
    if (!forzarRed) {
        const cached = leerCacheTTL(CACHE_CLIMA_KEY, 40 * 60 * 1000);
        if (cached) {
            climaCoatza = cached;
            actualizarAvataresLepa();
            if (ui.subClima) ui.subClima.innerText = climaCoatza.texto;
            return;
        }
    }
    try {
        const res = await fetch("https://api.open-meteo.com/v1/forecast?latitude=18.1345&longitude=-94.4590&current_weather=true");
        if (!res.ok) return;
        const data = await res.json();
        if (data?.current_weather) {
            const temp = Math.round(data.current_weather.temperature);
            const viento = Math.round(data.current_weather.windspeed || 0);
            const code = Number(data.current_weather.weathercode || 0);
            const esNorte = viento >= 35;
            const esLluvia = code >= 51;
            const esCalor = temp >= 31;

            let texto = `Coatzacoalcos ${temp}°C · Viento ${viento} km/h. Excelente clima para entregas a tiempo.`;
            if (esNorte) {
                texto = `¡Norte en Coatza! ${temp}°C · Viento ${viento} km/h. Precaución al abrir puertas en recepción.`;
            } else if (esLluvia) {
                texto = `Lluvia en Coatza (${temp}°C): buen momento para ofrecer limpiaparabrisas y revisión de llantas.`;
            } else if (esCalor) {
                texto = `Calor en Coatza (${temp}°C): ofrece agua fría al cliente y revisa su filtro de A/C.`;
            }

            climaCoatza = { temp, viento, code, texto, esCalor, esNorte, esLluvia };
            guardarCacheTTL(CACHE_CLIMA_KEY, climaCoatza);
            actualizarAvataresLepa();
            if (ui.subClima) ui.subClima.innerText = climaCoatza.texto;
        }
    } catch {
        // mantener valor actual
    }
}

async function consultarNoticiaCoatza() {
    const cached = leerCacheTTL(CACHE_NOTICIA_KEY, 2 * 60 * 60 * 1000);
    if (cached) {
        noticiaCoatza = cached;
        return;
    }
    try {
        const rss = encodeURIComponent("https://news.google.com/rss/search?q=Coatzacoalcos&hl=es-419&gl=MX&ceid=MX:es-419");
        const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rss}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data && Array.isArray(data.items) && data.items.length > 0) {
            const item = data.items[0];
            const linkSeguro = typeof item.link === "string" && /^https?:\/\//i.test(item.link) ? item.link : "";
            if (item.title && linkSeguro) {
                noticiaCoatza = { titulo: String(item.title), link: linkSeguro };
                guardarCacheTTL(CACHE_NOTICIA_KEY, noticiaCoatza);
            }
        }
    } catch {
        noticiaCoatza = null;
    }
}
// #endregion

// #region 4. MOTOR OPERATIVO MEMOIZADO (UNA SOLA PASADA O(N))

function tieneCotizacionActiva(vin, fechaCita = "", modo = "dia") {
    return typeof window.tieneCotizacionVin === "function" && window.tieneCotizacionVin(vin, fechaCita, modo);
}

function recalcularResumenBase() {
    const citasValores = Object.values(cacheCitas);
    let maxDateInt = 0;
    let maxDateStr = "";

    for (let i = 0; i < citasValores.length; i++) {
        const c = citasValores[i];
        if (!c || !c.Fecha) continue;
        const v = fechaAEntero(c.Fecha);
        if (v > maxDateInt) {
            maxDateInt = v;
            maxDateStr = c.Fecha;
        }
    }

    if (!maxDateStr) {
        resumenBase = null;
        return null;
    }

    const esControlCitas = !cfgAsesor.id;
    const idAsesor = String(cfgAsesor.id || "").toUpperCase();
    const idComp = String(cfgAsesor.companero || "").toUpperCase();
    const partesMax = maxDateStr.split("/");
    const mesActual = partesMax.length === 3 ? `${partesMax[1].padStart(2, "0")}/${partesMax[2]}` : "";
    const hoyInt = fechaAEntero(obtenerFechaLocalDMY());
    const esHoyReal = maxDateInt === hoyInt;
    const ahoraMs = Date.now();

    const misHoy = [];
    const misHoyPendientes = [];
    const citasConCotizacionHoy = [];
    const compHoy = [];
    const sleepingSinBitacora = [];
    const noShowIncompletos = [];
    const indiceFolios = new Map();

    let misMesTotal = 0;
    let noShowMes = 0;
    let asisHoy = 0;
    let compAsis = 0;

    for (let i = 0; i < citasValores.length; i++) {
        const c = citasValores[i];
        if (!c || !c.Fecha) continue;

        if (c.Folio) indiceFolios.set(String(c.Folio).trim(), c);

        const aseUpper = String(c.Asesor || "").toUpperCase();
        const esMia = esControlCitas || aseUpper.includes(idAsesor);
        const fechaInt = fechaAEntero(c.Fecha);
        const esFechaMax = fechaInt === maxDateInt;

        const p = String(c.Fecha).split("/");
        const esMismoMes = p.length === 3 && `${p[1].padStart(2, "0")}/${p[2]}` === mesActual;

        if (esMia && esFechaMax) {
            misHoy.push(c);
            if (c.asistio === "Sí") asisHoy++;
            if (!c.oculto && !c.asistio) {
                misHoyPendientes.push({ cita: c, minsCita: parsearMinutosHora(c.Hora) });
            }
            if (!c.oculto && c.asistio !== "No" && tieneCotizacionActiva(c.VIN, c.Fecha, "dia")) {
                citasConCotizacionHoy.push(c);
            }
        }

        if (esMia && esMismoMes) {
            misMesTotal++;
            if (c.asistio === "No") {
                noShowMes++;
                if (esControlCitas && !c.oculto && (!c.motivo || !c.reagendo || (c.reagendo === "Sí" && !c.fechaReagendo))) {
                    noShowIncompletos.push(c);
                }
            }
        }

        if (!esControlCitas && idComp && aseUpper.includes(idComp) && esFechaMax) {
            compHoy.push(c);
            if (c.asistio === "Sí") compAsis++;
        }

        if (!esControlCitas && !c.oculto && c.asistio !== "No" && !esFechaMax && esMia) {
            if (!c.ultimo_seguimiento_ts || (ahoraMs - c.ultimo_seguimiento_ts) > 86400000) {
                sleepingSinBitacora.push(c);
            }
        }
    }

    let vpMes = 0;
    if (!esControlCitas) {
        const histVals = Object.values(cacheHistorial);
        for (let i = 0; i < histVals.length; i++) {
            const h = histVals[i];
            if (!h || !h.Fecha || !Array.isArray(h.venta_perdida_array) || h.venta_perdida_array.length === 0) continue;
            if (!String(h.Asesor || "").toUpperCase().includes(idAsesor)) continue;
            const ph = String(h.Fecha).split("/");
            if (ph.length === 3 && `${ph[1].padStart(2, "0")}/${ph[2]}` === mesActual) vpMes++;
        }
    }

    const pctNoShowMes = misMesTotal > 0 ? ((noShowMes / misMesTotal) * 100).toFixed(1) : "0.0";

    resumenBase = {
        esControlCitas,
        maxDateStr,
        mesActual,
        esHoyReal,
        misHoy,
        misHoyPendientes,
        citasConCotizacionHoy,
        asisHoy,
        compHoy,
        compAsis,
        sleepingSinBitacora,
        noShowIncompletos,
        noShowMes,
        misMesTotal,
        pctNoShowMes,
        vpMes,
        indiceFolios
    };
    return resumenBase;
}

function obtenerRetrasadasAhora() {
    if (!resumenBase || !resumenBase.esHoyReal) return [];
    const ahora = new Date();
    const minsAhora = ahora.getHours() * 60 + ahora.getMinutes();
    const retrasadas = [];
    for (let i = 0; i < resumenBase.misHoyPendientes.length; i++) {
        const item = resumenBase.misHoyPendientes[i];
        if (item.minsCita >= 0 && (minsAhora - item.minsCita) >= 20) {
            retrasadas.push({ cita: item.cita, minutos: minsAhora - item.minsCita });
        }
    }
    return retrasadas;
}
// #endregion

// #region 5. CEREBRO CONVERSACIONAL DE LEPA IA (ORIENTA Y APORTA EN VIVO)

function calcularDiasRestantesMes() {
    const hoy = new Date();
    const ultimoDia = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
    let habiles = 0;
    for (let d = hoy.getDate(); d <= ultimoDia; d++) {
        const diaSem = new Date(hoy.getFullYear(), hoy.getMonth(), d).getDay();
        if (diaSem !== 0) habiles++; // Lunes a sábado
    }
    return Math.max(1, habiles);
}

function buscarCitaEnTablero(textoNorm, textoOriginal) {
    if (!resumenBase) return null;

    // 1. Buscar por número de folio (5 o más dígitos)
    const matchFolio = textoOriginal.match(/\b(\d{4,8})\b/);
    if (matchFolio) {
        const folio = matchFolio[1];
        if (resumenBase.indiceFolios.has(folio)) {
            return resumenBase.indiceFolios.get(folio);
        }
    }

    // 2. Buscar por placas o nombre de cliente en citas de hoy / recientes
    if (textoNorm.length >= 4) {
        const palabras = textoNorm.split(" ").filter(w => w.length >= 4 && !["folio", "cliente", "auto", "carro", "placas", "buscar", "busca", "quien", "tiene", "como", "esta"].includes(w));
        if (palabras.length > 0) {
            for (const c of resumenBase.misHoy) {
                const hay = normalizarTexto(`${c.Cliente || ""} ${c.Placas || ""} ${c.VIN || ""}`);
                if (palabras.some(p => hay.includes(p))) return c;
            }
        }
    }
    return null;
}

function formatearFichaCita(cita) {
    const tieneCot = tieneCotizacionActiva(cita.VIN, cita.Fecha, "dia");
    const cot = tieneCot && typeof window.obtenerCotizacionPorVin === "function"
        ? window.obtenerCotizacionPorVin(cita.VIN, cita.Fecha, "dia")
        : null;
    const totalCot = cot?.totales?.total ? ` (${FMT_MXN_DEC.format(cot.totales.total)})` : "";
    const sol = cita.solicitud_asesor;
    const solTxt = sol && !sol.revisada
        ? `<br>• Solicitud pendiente 📌: <strong style="color:var(--color-error);">${escaparHtml(sol.texto)}</strong>`
        : "";

    return {
        modo: "hablando",
        html: `
            <strong>Aquí está lo del Folio ${escaparHtml(cita.Folio)}</strong><br>
            • Cliente: <strong>${escaparHtml(cita.Cliente || "Sin nombre")}</strong><br>
            • Auto: ${escaparHtml(cita.Vehiculo || "—")} · Placas: <strong>${escaparHtml(cita.Placas || "S/P")}</strong><br>
            • Cita: ${escaparHtml(cita.Fecha)} a las <strong>${escaparHtml(cita.Hora || "—")}</strong><br>
            • Servicio: ${escaparHtml(cita.Servicio || "—")}<br>
            • Asistencia: <strong>${escaparHtml(cita.asistio || "Pendiente")}</strong> · Calif: ${escaparHtml(cita.calif || "Sin calificar")}<br>
            • Presupuesto del día: ${tieneCot ? `<strong style="color:var(--color-ok);">Sí, ya está listo${escaparHtml(totalCot)}</strong>` : "Todavía sin cotización hoy"}${solTxt}
        `
    };
}

function evaluarCalculoIVA(textoNorm) {
    const pideSinIva = /\b(sin iva|quitar iva|desglosar|desglose|neto)\b/.test(textoNorm);
    const pideConIva = /\b(iva|mas iva|con iva|impuesto|calcular|calcula)\b/.test(textoNorm);
    if (!pideSinIva && !pideConIva) return null;

    const matchNum = textoNorm.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
    if (!matchNum) return null;
    const monto = parseFloat(matchNum[1]);
    if (Number.isNaN(monto) || monto <= 0) return null;

    if (pideSinIva) {
        const sub = monto / 1.16;
        const iva = monto - sub;
        return {
            modo: "hablando",
            html: `
                <strong>Desglose de IVA (16%)</strong><br>
                • Total ingresado: <strong>${FMT_MXN_DEC.format(monto)}</strong><br>
                • Subtotal sin IVA: <strong>${FMT_MXN_DEC.format(sub)}</strong><br>
                • IVA (16%): ${FMT_MXN_DEC.format(iva)}
            `
        };
    }

    const iva = monto * 0.16;
    const total = monto + iva;
    return {
        modo: "hablando",
        html: `
            <strong>Cálculo rápido (+16% IVA)</strong><br>
            • Subtotal: ${FMT_MXN_DEC.format(monto)}<br>
            • IVA (16%): ${FMT_MXN_DEC.format(iva)}<br>
            • <strong>Total con IVA: ${FMT_MXN_DEC.format(total)}</strong>
        `
    };
}

async function responderPreguntaIA(textoOriginal) {
    const q = normalizarTexto(textoOriginal);
    const contenido = await obtenerContenidoLepa();
    const res = resumenBase;
    const retrasadas = obtenerRetrasadasAhora();
    const nombre = escaparHtml(cfgAsesor.nombreCorto);

    // 1. Cálculo de IVA / Desglose en lenguaje natural
    const calcIva = evaluarCalculoIVA(q);
    if (calcIva) return calcIva;

    // 2. Búsqueda explícita de folio o cliente
    if (/\b(folio|buscar|busca|placas|estatus de|como va el cliente)\b/.test(q) || /^\d{4,8}$/.test(q)) {
        const cita = buscarCitaEnTablero(q, textoOriginal);
        if (cita) return formatearFichaCita(cita);
        if (/^\d{4,8}$/.test(q)) {
            return {
                modo: "pensando",
                html: `No encontré el folio <strong>${escaparHtml(q)}</strong> en las citas cargadas actualmente. Verifica el número o revisa si ya fue entregado.`
            };
        }
    }

    // 3. Cotizaciones / Presupuestos de Refacciones disponibles hoy
    if (/\b(cotizacion|cotizaciones|presupuesto|presupuestos|refacciones|llave|quien tiene)\b/.test(q)) {
        if (!res) return { modo: "normal", html: "Dame unos segunditos, todavía estoy cargando tus citas del tablero." };
        const lista = res.citasConCotizacionHoy;
        if (lista.length === 0) {
            return {
                modo: "normal",
                html: `Ahorita todavía no veo cotizaciones del día cargadas en Refacciones, ${nombre}. Apenas suban una nueva, te prendo el ícono 🔧 en la fila y te paso el pitazo.`
            };
        }
        const items = lista.slice(0, 6).map(c => {
            const cot = typeof window.obtenerCotizacionPorVin === "function" ? window.obtenerCotizacionPorVin(c.VIN, c.Fecha, "dia") : null;
            const totalTxt = cot?.totales?.total ? ` · <strong>${FMT_MXN.format(cot.totales.total)}</strong>` : "";
            return `• Folio <strong>${escaparHtml(c.Folio)}</strong> (${escaparHtml(c.Cliente || c.Vehiculo)})${totalTxt}`;
        }).join("<br>");
        return {
            modo: "exito",
            html: `
                <strong>¡Oye, ya tienes ${lista.length} cotización(es) del día listas 🔧!</strong><br>
                ${items}<br>
                <span class="lepa-ia-nota">Tip de compa: échales un ojo antes de recibir al cliente para llegar bien filoso a presentar el presupuesto.</span>
            `
        };
    }

    // 4. Retrasos / quién va tarde
    if (/\b(tarde|retraso|retrasad|sin llegar|falta de llegar|faltan|pendientes de llegar)\b/.test(q)) {
        if (!res) return { modo: "normal", html: "Todavía no veo citas cargadas en tu tablero." };
        if (retrasadas.length === 0) {
            const pend = res.misHoyPendientes.length;
            return {
                modo: "exito",
                html: pend > 0
                    ? `¡Todo tranquilo por acá, ${nombre}! Nadie va retrasado ahorita; solo te faltan <strong>${pend}</strong> cita(s) que llegan más al rato.`
                    : `¡Qué joya, ${nombre}! No traes ni un solo retraso hoy, todo en orden.`
            };
        }
        const items = retrasadas.slice(0, 5).map(r =>
            `• Folio <strong>${escaparHtml(r.cita.Folio)}</strong> · ${escaparHtml(r.cita.Cliente || "Cliente")} (${escaparHtml(r.cita.Hora)}, ya lleva +${r.minutos} min)`
        ).join("<br>");
        return {
            modo: "alerta",
            html: `
                <strong>¡Ojo, ${nombre}! Estos ya se pasaron más de 20 min sin llegar:</strong><br>
                ${items}<br>
                <span class="lepa-ia-nota">Mándales un WhatsApp rapidito para ver si vienen en camino y rescatarlos antes de que sean No Show.</span>
            `,
            waTexto: PLANTILLAS_WA_BASE[0].texto
        };
    }

    // 5. Sleeping Over / bitácora
    if (/\b(sleeping|bitacora|rezagad|quedaron|ayer|dias anteriores)\b/.test(q)) {
        if (!res) return { modo: "normal", html: "Aún no tengo datos del tablero cargados." };
        if (res.esControlCitas) {
            return { modo: "hablando", html: "En Control de Citas puedes ver todas las unidades de días anteriores en la pestaña <strong>Sleeping Over</strong> para coordinar seguimiento con los asesores." };
        }
        const sl = res.sleepingSinBitacora;
        if (sl.length === 0) {
            return { modo: "exito", html: `¡Muy bien, ${nombre}! Todos tus autos en <strong>Sleeping Over</strong> tienen seguimiento al día.` };
        }
        const items = sl.slice(0, 5).map(c => `• Folio <strong>${escaparHtml(c.Folio)}</strong> · ${escaparHtml(c.Cliente || c.Vehiculo)} (${escaparHtml(c.Fecha)})`).join("<br>");
        return {
            modo: "alerta",
            html: `
                <strong>Tienes ${sl.length} unidad(es) en Sleeping Over sin bitácora hoy:</strong><br>
                ${items}<br>
                <span class="lepa-ia-nota">Consejo: actualiza la bitácora antes de las 5:00 PM y avisa al cliente el estatus real para proteger tu calificación.</span>
            `
        };
    }

    // 6. Meta, Objetivos, Comisiones, Wurth, Paquete Oro
    if (/\b(meta|objetivo|comision|comisiones|alcance|cuanto me falta|cuanto llevo|wurth|paquete oro|kits|eficiencia|dinero ganado)\b/.test(q)) {
        if (res?.esControlCitas) {
            return {
                modo: "hablando",
                html: `En <strong>Control de Citas</strong> tu meta principal es mantener el <strong>No Show ≤ 5%</strong>. Actualmente el mes va en <strong>${res.pctNoShowMes}%</strong> (${res.noShowMes} de ${res.misMesTotal} citas).`
            };
        }
        if (!cacheObjetivo) {
            return { modo: "pensando", html: "Todavía no llegan los datos de <strong>Objetivos/Comisiones</strong> del mes. Entra al apartado <em>Objetivo</em> o espera unos segundos a que sincronice." };
        }
        const diasHab = calcularDiasRestantesMes();
        const ventaDiaria = cacheObjetivo.faltante > 0 ? Math.ceil(cacheObjetivo.faltante / diasHab) : 0;
        const consejos = [];
        if (cacheObjetivo.pctPaqueteOro < 50) consejos.push("ofrece <strong>aceite sintético 5W30</strong> en los mantenimientos de hoy para subir Paquete Oro");
        if (cacheObjetivo.pctWurth < 60) consejos.push("suma <strong>kits Wurth</strong> en servicios preventivos (cada kit suma directo a tu bono)");
        if (res?.citasConCotizacionHoy?.length > 0) consejos.push(`tienes <strong>${res.citasConCotizacionHoy.length} auto(s) hoy con presupuesto listo 🔧</strong> — enfócate en autorizarlos`);

        return {
            modo: cacheObjetivo.faltante === 0 ? "exito" : "hablando",
            html: `
                <strong>Diagnóstico de tu Meta · ${nombre}</strong><br>
                • Alcance actual: <strong>${cacheObjetivo.alcance.toFixed(1)}%</strong> (${FMT_MXN.format(cacheObjetivo.venta)} / ${FMT_MXN.format(cacheObjetivo.objetivo)})<br>
                • Faltante: <strong style="color:${cacheObjetivo.faltante === 0 ? "var(--color-ok)" : "var(--color-error)"};">${FMT_MXN.format(cacheObjetivo.faltante)}</strong>${ventaDiaria > 0 ? ` (~${FMT_MXN.format(ventaDiaria)}/día en ${diasHab} días hábiles)` : " ¡Meta superada!"}<br>
                • Comisión estimada: <strong style="color:var(--color-ok);">${FMT_MXN.format(cacheObjetivo.comisionTotal)}</strong> (Sábana ${FMT_MXN.format(cacheObjetivo.comisionSabana)} + Wurth ${FMT_MXN.format(cacheObjetivo.bonoWurth)})<br>
                • Eficiencia Wurth: <strong>${cacheObjetivo.pctWurth.toFixed(0)}%</strong> (${cacheObjetivo.totalKits} kits) · Paquete Oro: <strong>${cacheObjetivo.pctPaqueteOro.toFixed(0)}%</strong>
                ${consejos.length > 0 ? `<br><span class="lepa-ia-nota">Plan de acción: ${consejos.join("; ")}.</span>` : ""}
            `
        };
    }

    // 7. No Show
    if (/\b(no show|noshow|inasistencia|no asistio|cancelacion|amarilla|amarillas)\b/.test(q)) {
        if (!res) return { modo: "normal", html: "Aún no hay datos de citas cargados." };
        const pct = parseFloat(res.pctNoShowMes);
        const alerta = pct > 5;
        let extra = "";
        if (res.esControlCitas && res.noShowIncompletos.length > 0) {
            extra = `<br>• Tienes <strong>${res.noShowIncompletos.length} fila(s) amarilla(s)</strong> sin motivo o fecha de reagendo.`;
        }
        return {
            modo: alerta ? "alerta" : "exito",
            html: `
                <strong>Análisis de No Show (${res.mesActual})</strong><br>
                • Acumulado: <strong>${res.noShowMes} citas (${res.pctNoShowMes}%)</strong> · Meta ≤ 5%${extra}<br>
                <span class="lepa-ia-nota">Tip: confirmar 24 h antes por WhatsApp y contactar a los 15 min de retraso reduce hasta 40% los No Show.</span>
            `,
            waTexto: PLANTILLAS_WA_BASE[5].texto
        };
    }

    // 8. Resumen operativo / Cómo voy hoy / Prioridades / Qué hago
    if (/\b(como voy|resumen|prioridad|prioridades|pendiente|pendientes|que hago|que me falta|agenda|hoy|tablero)\b/.test(q)) {
        if (!res) return { modo: "normal", html: "Aún estoy esperando la sincronización de citas con Firebase." };
        const pasos = [];
        if (retrasadas.length > 0) pasos.push(`1. Atender <strong>${retrasadas.length} retraso(s) +20m</strong> (Folio ${escaparHtml(retrasadas[0].cita.Folio)}).`);
        if (res.esControlCitas && res.noShowIncompletos.length > 0) pasos.push(`• Completar <strong>${res.noShowIncompletos.length} fila(s) amarilla(s)</strong> en No Show.`);
        if (!res.esControlCitas && res.citasConCotizacionHoy.length > 0) pasos.push(`• Revisar <strong>${res.citasConCotizacionHoy.length} cotización(es) lista(s) 🔧</strong> de hoy para cierre adicional.`);
        if (!res.esControlCitas && res.sleepingSinBitacora.length > 0) pasos.push(`• Actualizar bitácora de <strong>${res.sleepingSinBitacora.length} Sleeping Over</strong>.`);
        if (pasos.length === 0) pasos.push("¡Todo bajo control! Aprovecha para documentar Ventas Perdidas y dar seguimiento a clientes en espera.");

        return {
            modo: retrasadas.length > 0 ? "alerta" : "hablando",
            html: `
                <strong>Tu pulso en vivo (${escaparHtml(res.maxDateStr)})</strong><br>
                • Recibidas hoy: <strong>${res.asisHoy} de ${res.misHoy.length}</strong> · Por confirmar: <strong>${res.misHoyPendientes.length}</strong><br>
                • No Show mes: <strong>${res.noShowMes} (${res.pctNoShowMes}%)</strong>${!res.esControlCitas ? ` · ${escaparHtml(cfgAsesor.nombreCompaneroCorto)}: <strong>${res.compAsis}/${res.compHoy.length}</strong>` : ""}<br>
                <strong>Prioridades sugeridas ahora:</strong><br>
                ${pasos.join("<br>")}
            `
        };
    }

    // 9. Redacción de mensajes WhatsApp
    if (/\b(whatsapp|mensaje|redact|escribirle|avisar|texto para)\b/.test(q)) {
        const plantillas = contenido?.PLANTILLAS_WA || PLANTILLAS_WA_BASE;
        let elegida = plantillas[0];
        if (/\b(retras|demor|tard|hora promesa)\b/.test(q)) elegida = plantillas.find(p => p.id === "retraso") || plantillas[0];
        else if (/\b(presupuest|cotizac|adicional|autoriz)\b/.test(q)) elegida = plantillas.find(p => p.id === "presupuesto") || plantillas[0];
        else if (/\b(listo|entreg|recog|termin)\b/.test(q)) elegida = plantillas.find(p => p.id === "listo") || plantillas[0];
        else if (/\b(no show|noshow|reagend|falto)\b/.test(q)) elegida = plantillas.find(p => p.id === "noshow") || plantillas[0];
        else if (/\b(proceso|rampa|taller)\b/.test(q)) elegida = plantillas.find(p => p.id === "proceso") || plantillas[0];

        return {
            modo: "hablando",
            html: `<strong>Mensaje sugerido (${escaparHtml(elegida.titulo)}):</strong><br><em>“${escaparHtml(elegida.texto)}”</em>`,
            waTexto: elegida.texto
        };
    }

    // 10. Guías de mantenimiento por kilometraje (10k, 20k, 40 mil, etc.)
    const matchKm = q.match(/\b(10|20|30|40|50|60|70|80|90|100)\s*(?:k|mil|000|,000)?\b/);
    if (matchKm && /\b(servicio|mant|mantenimiento|km|kilomet|incluye|toca|que lleva|guia)\b/.test(q)) {
        const kmNum = parseInt(matchKm[1], 10);
        const guias = contenido?.GUIAS_MANTENIMIENTO_HYUNDAI || {};
        const guia = guias[kmNum] || guias[kmNum >= 80 ? 80 : 40];
        if (guia) {
            return {
                modo: "hablando",
                html: `
                    <strong>${escaparHtml(guia.titulo)}</strong><br>
                    • <strong>Base:</strong> ${escaparHtml(guia.incluye)}<br>
                    • <strong>Adicionales recomendados:</strong> ${escaparHtml(guia.adicionales)}
                `
            };
        }
    }

    // 11. Coaching de objeciones y atención a clientes difíciles
    if (contenido?.GUIAS_OBJECIONES) {
        const objMatch = contenido.GUIAS_OBJECIONES.find(g => g.claves.some(c => q.includes(c)));
        if (objMatch && /\b(cliente|objecion|dice|quiere|rechaz|molest|enojad|caro|precio|pensar|prisa|afuera|taller|convenc|vender|ofrecer|retraso|backorder|queja|como le digo|ayuda con)\b/.test(q)) {
            return {
                modo: "hablando",
                html: `<strong>${escaparHtml(objMatch.titulo)}</strong><br>${objMatch.guion.map(l => escaparHtml(l)).join("<br>")}`
            };
        }
    }

    // 12. Diagnóstico / explicación sencilla de síntomas mecánicos
    if (contenido?.GUIAS_DIAGNOSTICO_SINTOMAS) {
        const diagMatch = contenido.GUIAS_DIAGNOSTICO_SINTOMAS.find(g => g.claves.some(c => q.includes(c)));
        if (diagMatch) {
            return {
                modo: "hablando",
                html: `
                    <strong>Orientación técnica: ${escaparHtml(diagMatch.sintoma)}</strong><br>
                    • <strong>Cómo explicarlo:</strong> ${escaparHtml(diagMatch.explicacion)}<br>
                    • <strong>Qué ofrecer:</strong> ${escaparHtml(diagMatch.recomendacion)}
                `
            };
        }
    }

    // 13. Fichas de modelos Hyundai y garantía
    if (contenido?.FICHAS_MODELOS_HYUNDAI) {
        const modMatch = contenido.FICHAS_MODELOS_HYUNDAI.find(m => m.claves.some(c => q.includes(c)));
        if (modMatch) {
            return {
                modo: "hablando",
                html: `<strong>${escaparHtml(modMatch.nombre)}</strong><br>${escaparHtml(modMatch.info)}`
            };
        }
    }

    if (/\b(garantia|garantias)\b/.test(q)) {
        return {
            modo: "hablando",
            html: `<strong>Garantía Hyundai México:</strong> 5 años o 100,000 km de defensa a defensa (lo que ocurra primero). Recuerda verificar siempre historial de mantenimientos y campañas vigentes.`
        };
    }

    // 14. Clima y noticias
    if (/\b(clima|calor|lluvia|norte|viento|temperatura|tiempo)\b/.test(q)) {
        return {
            modo: climaCoatza.esNorte ? "norte" : (climaCoatza.esCalor ? "calor" : "normal"),
            html: `<strong>Clima en Coatzacoalcos:</strong><br>${escaparHtml(climaCoatza.texto)}`
        };
    }

    if (/\b(noticia|noticias|coatza hoy)\b/.test(q)) {
        return noticiaCoatza
            ? {
                modo: "hablando",
                html: `<strong>Noticia local de hoy:</strong><br><a href="${escaparHtml(noticiaCoatza.link)}" target="_blank" rel="noopener" class="lepa-link-noticia">📰 ${escaparHtml(noticiaCoatza.titulo)}</a>`
            }
            : { modo: "normal", html: "Por ahora no pude cargar noticias locales, pero en cuanto haya conexión lo reviso." };
    }

    // 15. Chiste, dato Hyundai o tip aleatorio
    if (/\b(chiste|risa|broma)\b/.test(q) && contenido) {
        const chistes = contenido.FRASES_AMIGABLES.filter(f => f.toLowerCase().includes("chiste"));
        const elegido = chistes[Math.floor(Math.random() * chistes.length)] || contenido.FRASES_AMIGABLES[0];
        return { modo: "exito", html: escaparHtml(elegido.replaceAll("{nombre}", cfgAsesor.nombreCorto)) };
    }

    if (/\b(dato|curioso|hyundai)\b/.test(q) && contenido?.DATOS_CURIOSOS_HYUNDAI) {
        const dato = contenido.DATOS_CURIOSOS_HYUNDAI[Math.floor(Math.random() * contenido.DATOS_CURIOSOS_HYUNDAI.length)];
        return { modo: "hablando", html: escaparHtml(dato) };
    }

    if (/\b(tip|consejo|frase|motivacion|motiva)\b/.test(q) && contenido) {
        const pool = [...contenido.TIPS_MECANICA, ...contenido.FRASES_AMIGABLES, ...contenido.DATOS_CURIOSOS_HYUNDAI];
        const tip = pool[Math.floor(Math.random() * pool.length)];
        return { modo: "hablando", html: escaparHtml(tip.replaceAll("{nombre}", cfgAsesor.nombreCorto)) };
    }

    // 16. Intentar buscar si escribió directamente el nombre de un cliente o placa de hoy
    const citaDirecta = buscarCitaEnTablero(q, textoOriginal);
    if (citaDirecta) return formatearFichaCita(citaDirecta);

    // 17. Saludo / Ayuda general
    if (/\b(hola|buenos dias|buenas tardes|hey|que tal|gracias|ayuda|que puedes hacer)\b/.test(q)) {
        return {
            modo: "exito",
            html: `
                ¡Hola, <strong>${nombre}</strong>! Soy <strong>Lepa</strong>, tu asistente inteligente en Hyundai Coatza.<br>
                Puedo orientarte al instante con:<br>
                • <strong>Tu tablero en vivo:</strong> "cómo voy hoy", "quién va tarde", "quién tiene cotización", o escribe un número de folio.<br>
                • <strong>Metas y comisiones:</strong> "cómo voy en meta", "cuánto me falta".<br>
                • <strong>Ventas y clientes:</strong> "el cliente dice que está caro", "cliente molesto", "guía servicio 40k", "vibra al frenar".<br>
                • <strong>Cálculos y mensajes:</strong> "iva de 2850", "mensaje de retraso".
            `
        };
    }

    // Fallback constructivo
    return {
        modo: "pensando",
        html: `
            No estoy 100% seguro de a qué te refieres con <em>“${escaparHtml(textoOriginal)}”</em>, pero puedo ayudarte con:<br>
            • Escribir un <strong>número de folio</strong> o preguntar <strong>"cómo voy hoy"</strong><br>
            • Consultar <strong>"quién tiene cotización"</strong> o <strong>"cómo voy en meta"</strong><br>
            • Pedir apoyo con un cliente (ej. <em>"dice que está caro"</em>, <em>"servicio 40k"</em>, <em>"vibra al frenar"</em>)<br>
            • Calcular precios (ej. <em>"iva de 3200"</em>) o pedir un mensaje WhatsApp.
        `
    };
}
// #endregion

// #region 6. INTERFAZ DOM, CHAT IA, TRIVIA Y EVENTOS (DELEGADOS)

function obtenerChipsSugeridos() {
    const chips = [];
    const retrasadas = obtenerRetrasadasAhora();
    if (retrasadas.length > 0) chips.push("¿Quién va tarde?");
    if (resumenBase && !resumenBase.esControlCitas && resumenBase.citasConCotizacionHoy.length > 0) {
        chips.push("¿Quién tiene cotización?");
    }
    chips.push("¿Cómo voy hoy?");
    if (resumenBase?.esControlCitas) {
        chips.push("No Show del mes");
        chips.push("Mensaje confirmar cita");
    } else {
        chips.push("¿Cómo voy en meta?");
        chips.push("Cliente dice está caro");
        chips.push("Guía servicio 40k");
    }
    return chips.slice(0, 4);
}

function renderizarChipsChat() {
    if (!ui.chatChips) return;
    ui.chatChips.innerHTML = obtenerChipsSugeridos()
        .map(txt => `<button type="button" class="lepa-chip" data-q="${escaparHtml(txt)}">${escaparHtml(txt)}</button>`)
        .join("");
}

function agregarMensajeChat(rol, htmlContenido, opciones = {}) {
    if (!ui.chatMensajes) return null;
    const fila = document.createElement("div");
    fila.className = `lepa-msg lepa-msg-${rol}`;

    if (rol === "ia") {
        const modo = opciones.modo || "hablando";
        const btnCopiar = opciones.waTexto
            ? `<button type="button" class="lepa-msg-copiar" data-copy="${escaparHtml(opciones.waTexto)}">📋 Copiar WhatsApp</button>`
            : "";
        fila.innerHTML = `
            <span class="lepa-msg-avatar lepa-msg-avatar-ia" data-modo="${modo}">${generarSvgLepa(modo, 32, estiloAvatarActual, false)}</span>
            <div class="lepa-msg-globo">
                <div class="lepa-msg-cuerpo">${htmlContenido}</div>
                ${btnCopiar}
            </div>
        `;
    } else {
        fila.innerHTML = `
            <div class="lepa-msg-globo">${escaparHtml(htmlContenido)}</div>
            <span class="lepa-msg-avatar lepa-msg-avatar-user">${escaparHtml(obtenerIniciales(cfgAsesor.nombreCorto))}</span>
        `;
    }

    ui.chatMensajes.appendChild(fila);
    ui.chatMensajes.scrollTop = ui.chatMensajes.scrollHeight;
    return fila;
}

function iniciarSaludoChat() {
    if (chatInicializado || !ui.chatMensajes) return;
    chatInicializado = true;
    ui.chatMensajes.innerHTML = "";
    agregarMensajeChat(
        "ia",
        `¡Qué onda, <strong>${escaparHtml(cfgAsesor.nombreCorto)}</strong>! Aquí anda <strong>Lepa</strong> contigo. Pregúntame lo que necesites: cómo vas hoy, metas, cotizaciones del día, cómo responderle a un cliente o hasta sacar cuentas con IVA.`,
        { modo: "exito" }
    );
    renderizarChipsChat();
}

async function enviarPreguntaChat(texto) {
    const limpio = String(texto || "").trim();
    if (!limpio || !ui.chatMensajes) return;

    agregarMensajeChat("user", limpio);
    if (ui.chatInput) ui.chatInput.value = "";

    actualizarAvataresLepa("pensando");
    if (ui.estadoIa) ui.estadoIa.innerText = "Analizando tu consulta...";
    const pensandoEl = agregarMensajeChat("ia", `<span class="lepa-typing">Pensando<span>.</span><span>.</span><span>.</span></span>`, { modo: "pensando" });

    const [respuesta] = await Promise.all([
        responderPreguntaIA(limpio),
        new Promise(r => setTimeout(r, 260))
    ]);

    if (pensandoEl) pensandoEl.remove();
    agregarMensajeChat("ia", respuesta.html, { modo: respuesta.modo, waTexto: respuesta.waTexto });

    actualizarAvataresLepa(respuesta.modo === "exito" ? "exito" : null);
    actualizarSubtituloEstado();
    renderizarChipsChat();
}

function actualizarSubtituloEstado() {
    if (!ui.estadoIa) return;
    if (!resumenBase) {
        ui.estadoIa.innerText = "Sincronizando tablero...";
        return;
    }
    const retrasadas = obtenerRetrasadasAhora().length;
    const cotHoy = resumenBase.citasConCotizacionHoy.length;
    if (retrasadas > 0) {
        ui.estadoIa.innerText = `${retrasadas} retraso(s) por atender · En vivo`;
    } else if (!resumenBase.esControlCitas && cotHoy > 0) {
        ui.estadoIa.innerText = `${cotHoy} cotización(es) lista(s) hoy · En vivo`;
    } else {
        ui.estadoIa.innerText = "En línea · Listo para orientarte";
    }
}

function abrirOCerrarPanelLepa(forzarAbrir = null) {
    if (!ui.panel) return;
    const abrir = forzarAbrir === null ? ui.panel.classList.contains("oculto") : forzarAbrir;
    ui.panel.classList.toggle("oculto", !abrir);

    if (abrir) {
        traerLepaParaHablar(false);
        fijarEstadoMascota("panel");
        if (ui.globo) ui.globo.classList.add("oculto");
        iniciarSaludoChat();
        renderizarChipsChat();
        renderizarPanelLepa();
        actualizarSubtituloEstado();
        if (!document.getElementById("ltab-ia").classList.contains("oculto")) {
            setTimeout(() => ui.chatInput?.focus(), 60);
        }
    } else {
        actualizarAvataresLepa();
        vidaLepa.timerOcultar = setTimeout(() => esconderLepaSuave(), 2200);
    }
}

function construirInterfazLepa() {
    if (document.getElementById("lepaEscenario")) return;

    const opcionesAvatarHTML = ESTILOS_AVATAR.map(e => `
        <button type="button" class="lepa-avatar-opcion ${e.id === estiloAvatarActual ? "activo" : ""}" data-estilo="${e.id}" title="Lepa ${e.nombre}">
            <span>${generarSvgLepa("normal", 42, e.id, true)}</span>
            <small>${e.nombre}</small>
        </button>
    `).join("");

    document.body.insertAdjacentHTML("beforeend", `
        <!-- Escenario vivo sobre el riel inferior -->
        <div class="lepa-escenario" id="lepaEscenario">
            <div class="lepa-actor" id="lepaActor">
                <div class="lepa-globo-comic oculto" id="lepaBurbuja">
                    <div class="lepa-globo-texto" id="lepaBurbujaTexto"></div>
                    <div class="lepa-globo-acciones">
                        <button type="button" class="lepa-btn-chat-mini" id="lepaBtnAbrirChatGlobo" title="Platicar con Lepa">💬</button>
                        <button type="button" class="lepa-btn-leido" id="lepaBtnLeido">✓ Va</button>
                    </div>
                </div>

                <button type="button" class="lepa-personaje escondido" id="lepaPersonaje" title="¡Hola! Dale clic para platicar con Lepa">
                    <span id="lepaPersonajeSvg">${generarSvgLepa("normal", 94, estiloAvatarActual, true)}</span>
                    <span class="lepa-badge oculto" id="lepaBadge">0</span>
                </button>
            </div>
        </div>

        <!-- Orejitas discretas en la esquina para llamar a Lepa cuando está escondido -->
        <button type="button" class="lepa-llamador visible" id="lepaLlamador" title="Llamar a Lepa">
            <span id="lepaLlamadorSvg">${generarSvgOrejasLlamador(estiloAvatarActual)}</span>
            <span class="lepa-badge oculto" id="lepaBadgeLlamador">0</span>
        </button>

        <div class="lepa-panel-interactivo oculto" id="lepaPanelInteractivo" role="dialog" aria-label="Asistente Lepa IA">
            <div class="lepa-panel-head">
                <div class="lepa-head-identidad">
                    <span class="lepa-head-avatar" id="lepaHeaderAvatar">${generarSvgLepa("normal", 50, estiloAvatarActual, false)}</span>
                    <div>
                        <div class="lepa-head-titulo">
                            <strong>Lepa</strong>
                            <span class="lepa-ia-pill">IA</span>
                        </div>
                        <div class="lepa-head-estado" id="lepaEstadoIa">En línea · Listo para orientarte</div>
                    </div>
                </div>
                <button type="button" id="lepaCerrarPanel" class="lepa-btn-cerrar" title="Cerrar">✕</button>
            </div>

            <div class="lepa-tabs lepa-tabs-4" id="lepaTabsBar">
                <button type="button" class="lepa-tab activa" data-ltab="ia">Chat IA</button>
                <button type="button" class="lepa-tab" data-ltab="pulso">Pulso</button>
                <button type="button" class="lepa-tab" data-ltab="trivia">Trivia</button>
                <button type="button" class="lepa-tab" data-ltab="utiles">Útiles</button>
            </div>

            <!-- Pestaña 1: Chat IA -->
            <div class="lepa-tab-body" id="ltab-ia">
                <div class="lepa-chat-mensajes" id="lepaChatMensajes"></div>
                <div class="lepa-chat-chips" id="lepaChatChips"></div>
                <form class="lepa-chat-form" id="lepaChatForm" autocomplete="off">
                    <input type="text" id="lepaChatInput" class="lepa-chat-input" placeholder="Pregúntale a Lepa (ej. cómo voy, iva de 2500...)">
                    <button type="submit" class="lepa-chat-send" title="Enviar">➤</button>
                </form>
            </div>

            <!-- Pestaña 2: Pulso -->
            <div class="lepa-tab-body oculto" id="ltab-pulso">
                <div class="lepa-subclima-chip" id="lepaSubClima">Coatzacoalcos, Ver.</div>
                <div class="lepa-bloque" id="lepaAlertasBox"></div>
                <div class="lepa-bloque" id="lepaPulsoBox"></div>
                <div class="lepa-bloque oculto" id="lepaNoticiaBox"></div>
                <button type="button" class="btn-pildora lepa-btn-full" id="lepaOtroTip">Dame un tip / dato Hyundai</button>
            </div>

            <!-- Pestaña 3: Trivia -->
            <div class="lepa-tab-body oculto" id="ltab-trivia">
                <div class="lepa-bloque">
                    <div class="lepa-trivia-top">
                        <span id="lepaTriviaCat" class="lepa-label-mini">Mecánica</span>
                        <span id="lepaRacha" class="lepa-racha-txt">Aprendiz · Racha 0</span>
                    </div>
                    <div id="lepaTriviaPregunta" class="lepa-trivia-preg">Cargando pregunta...</div>
                    <div id="lepaTriviaOpciones" class="lepa-stack-5"></div>
                    <div id="lepaTriviaFeedback" class="lepa-trivia-fb"></div>
                </div>
                <button type="button" class="btn-pildora lepa-btn-full" id="lepaOtraTrivia">Siguiente pregunta</button>
            </div>

            <!-- Pestaña 4: Útiles (Color + Paseos + IVA + WhatsApp + Silencio) -->
            <div class="lepa-tab-body oculto" id="ltab-utiles">
                <div class="lepa-bloque">
                    <strong class="lepa-label-mini">Color de Lepa</strong>
                    <div class="lepa-avatar-grid" id="lepaAvatarGrid">${opcionesAvatarHTML}</div>
                    <div style="display:flex; gap:6px; margin-top:8px;">
                        <button type="button" class="lepa-op-btn" id="lepaBtnPasearAhora" style="flex:1; text-align:center;">🐾 Caminar ahora</button>
                        <button type="button" class="lepa-op-btn" id="lepaBtnTogglePaseos" style="flex:1; text-align:center;"></button>
                    </div>
                </div>

                <div class="lepa-bloque">
                    <strong class="lepa-label-mini">Calculadora rápida (+16% IVA)</strong>
                    <div class="lepa-iva-fila">
                        <input type="number" id="lepaIvaInput" class="lepa-iva-input" placeholder="Subtotal $">
                        <strong id="lepaIvaTotal" class="lepa-iva-total">$0.00</strong>
                    </div>
                </div>

                <div class="lepa-bloque">
                    <strong class="lepa-label-mini">Copiar mensaje WhatsApp</strong>
                    <div id="lepaWaLista" class="lepa-stack-5">
                        ${PLANTILLAS_WA_BASE.map((p, i) => `<button type="button" class="lepa-op-btn lepa-wa-btn" data-wa="${i}">📋 ${p.titulo}</button>`).join("")}
                    </div>
                </div>

                <button type="button" class="btn-pildora lepa-btn-full" id="lepaBtnSilencio">🔕 Silenciar burbujas (1 hr)</button>
            </div>
        </div>
    `);

    // Cachear referencias DOM
    ui.actor = document.getElementById("lepaActor");
    ui.personaje = document.getElementById("lepaPersonaje");
    ui.personajeSvg = document.getElementById("lepaPersonajeSvg");
    ui.llamador = document.getElementById("lepaLlamador");
    ui.llamadorSvg = document.getElementById("lepaLlamadorSvg");
    ui.badge = document.getElementById("lepaBadge");
    ui.badgeLlamador = document.getElementById("lepaBadgeLlamador");
    ui.globo = document.getElementById("lepaBurbuja");
    ui.burbuja = ui.globo;
    ui.burbujaTexto = document.getElementById("lepaBurbujaTexto");
    ui.btnLeido = document.getElementById("lepaBtnLeido");
    ui.headerAvatar = document.getElementById("lepaHeaderAvatar");
    ui.panel = document.getElementById("lepaPanelInteractivo");
    ui.estadoIa = document.getElementById("lepaEstadoIa");
    ui.subClima = document.getElementById("lepaSubClima");
    ui.alertasBox = document.getElementById("lepaAlertasBox");
    ui.pulsoBox = document.getElementById("lepaPulsoBox");
    ui.noticiaBox = document.getElementById("lepaNoticiaBox");
    ui.chatMensajes = document.getElementById("lepaChatMensajes");
    ui.chatChips = document.getElementById("lepaChatChips");
    ui.chatForm = document.getElementById("lepaChatForm");
    ui.chatInput = document.getElementById("lepaChatInput");
    ui.triviaCat = document.getElementById("lepaTriviaCat");
    ui.racha = document.getElementById("lepaRacha");
    ui.triviaPregunta = document.getElementById("lepaTriviaPregunta");
    ui.triviaOpciones = document.getElementById("lepaTriviaOpciones");
    ui.triviaFeedback = document.getElementById("lepaTriviaFeedback");
    ui.ivaInput = document.getElementById("lepaIvaInput");
    ui.ivaTotal = document.getElementById("lepaIvaTotal");
    ui.waLista = document.getElementById("lepaWaLista");
    ui.avatarGrid = document.getElementById("lepaAvatarGrid");
    ui.btnSilencio = document.getElementById("lepaBtnSilencio");
    ui.btnTogglePaseos = document.getElementById("lepaBtnTogglePaseos");
    ui.tabsBar = document.getElementById("lepaTabsBar");

    // Posición inicial escondido detrás del riel
    vidaLepa.x = 22;
    vidaLepa.y = 126;
    aplicarTransformActor();

    // Eventos del personaje y llamador
    ui.personaje.addEventListener("click", () => abrirOCerrarPanelLepa());
    ui.llamador.addEventListener("click", () => abrirOCerrarPanelLepa(true));
    document.getElementById("lepaBtnAbrirChatGlobo").addEventListener("click", () => abrirOCerrarPanelLepa(true));
    document.getElementById("lepaCerrarPanel").addEventListener("click", () => abrirOCerrarPanelLepa(false));

    // Reacción al pasar el mouse: frena la caminata y te saluda
    ui.personaje.addEventListener("mouseenter", () => {
        vidaLepa.hoverPausa = true;
        if (vidaLepa.estado === "caminando") {
            ui.personaje.classList.remove("caminando");
            ui.personaje.classList.add("saludando");
            actualizarAvataresLepa("saludar", true);
        }
    });
    ui.personaje.addEventListener("mouseleave", () => {
        vidaLepa.hoverPausa = false;
        if (vidaLepa.estado === "caminando") {
            ui.personaje.classList.remove("saludando");
            ui.personaje.classList.add("caminando");
            actualizarAvataresLepa("normal", true);
        }
    });

    // Delegación en pestañas
    ui.tabsBar.addEventListener("click", (e) => {
        const tab = e.target.closest(".lepa-tab");
        if (!tab) return;
        const destino = tab.dataset.ltab;
        ui.tabsBar.querySelectorAll(".lepa-tab").forEach(t => t.classList.toggle("activa", t === tab));
        ui.panel.querySelectorAll(".lepa-tab-body").forEach(b => b.classList.toggle("oculto", b.id !== `ltab-${destino}`));
        if (destino === "trivia" && !triviaInicializada) {
            triviaInicializada = true;
            cargarTriviaAleatoria();
        } else if (destino === "pulso") {
            renderizarPanelLepa();
        } else if (destino === "ia") {
            iniciarSaludoChat();
            renderizarChipsChat();
            setTimeout(() => ui.chatInput?.focus(), 40);
        }
    });

    // Chat IA submit + chips + botón copiar en respuestas
    ui.chatForm.addEventListener("submit", (e) => {
        e.preventDefault();
        enviarPreguntaChat(ui.chatInput.value);
    });

    ui.chatChips.addEventListener("click", (e) => {
        const chip = e.target.closest(".lepa-chip");
        if (chip) enviarPreguntaChat(chip.dataset.q);
    });

    ui.chatMensajes.addEventListener("click", async (e) => {
        const btn = e.target.closest(".lepa-msg-copiar");
        if (!btn) return;
        const ok = await copiarAlPortapapeles(btn.dataset.copy || "");
        const orig = btn.innerText;
        btn.innerText = ok ? "✓ Copiado" : "No se pudo copiar";
        setTimeout(() => { btn.innerText = orig; }, 1600);
    });

    // Globo de cómic: marcar leído y esconder suavemente
    ui.btnLeido.addEventListener("click", () => {
        if (alertaActualId === "aviso_objetivos_v1" && cfgAsesor.id) {
            localStorage.setItem(`lepa_aviso_objetivos_v1_${cfgAsesor.id}`, "confirmado");
        } else {
            marcarLeidoHoy(alertaActualId);
        }
        alertaActualId = null;
        ui.btnLeido.innerText = "✓ Va";
        ui.globo.classList.add("oculto");
        evaluarAlertasOperativas(false);
        setTimeout(() => esconderLepaSuave(), 900);
    });

    document.getElementById("lepaOtroTip").addEventListener("click", () => {
        abrirOCerrarPanelLepa(false);
        setTimeout(() => mostrarMensajeCasual(true), 120);
    });
    document.getElementById("lepaOtraTrivia").addEventListener("click", () => cargarTriviaAleatoria());

    // Delegación en opciones de trivia
    ui.triviaOpciones.addEventListener("click", (e) => {
        const btn = e.target.closest(".lepa-op-btn");
        if (!btn || btn.disabled || !triviaActual) return;

        const elegido = parseInt(btn.dataset.idx, 10);
        let rachaActual = parseInt(localStorage.getItem("lepa_racha_trivia") || "0", 10);
        if (elegido === triviaActual.correcta) {
            rachaActual++;
            btn.classList.add("ok");
            ui.triviaFeedback.innerHTML = `<strong style="color:var(--color-ok);">¡Correcto!</strong> ${escaparHtml(triviaActual.dato)}`;
            actualizarAvataresLepa("exito", true);
        } else {
            rachaActual = 0;
            btn.classList.add("err");
            const correctaBtn = ui.triviaOpciones.querySelector(`[data-idx="${triviaActual.correcta}"]`);
            if (correctaBtn) correctaBtn.classList.add("ok");
            ui.triviaFeedback.innerHTML = `<strong style="color:var(--color-error);">Casi.</strong> ${escaparHtml(triviaActual.dato)}`;
        }
        try { localStorage.setItem("lepa_racha_trivia", String(rachaActual)); } catch { /* cuota */ }
        ui.racha.innerText = `${obtenerRangoTrivia(rachaActual)} · Racha ${rachaActual}`;
        ui.triviaOpciones.querySelectorAll(".lepa-op-btn").forEach(b => { b.disabled = true; });
    });

    // Selector de color + paseos
    ui.avatarGrid.addEventListener("click", (e) => {
        const btn = e.target.closest(".lepa-avatar-opcion");
        if (btn) cambiarEstiloAvatar(btn.dataset.estilo);
    });

    const actualizarBtnPaseos = () => {
        ui.btnTogglePaseos.innerText = vidaLepa.paseosActivos ? "✨ Paseos: Sí" : "💤 Paseos: No";
    };
    actualizarBtnPaseos();

    ui.btnTogglePaseos.addEventListener("click", () => {
        vidaLepa.paseosActivos = !vidaLepa.paseosActivos;
        try { localStorage.setItem(PASEOS_ACTIVOS_KEY, vidaLepa.paseosActivos ? "1" : "0"); } catch { /* cuota */ }
        actualizarBtnPaseos();
    });

    document.getElementById("lepaBtnPasearAhora").addEventListener("click", () => {
        ui.panel.classList.add("oculto");
        ui.globo.classList.add("oculto");
        ejecutarPaseoCaminando();
    });

    // Calculadora IVA
    ui.ivaInput.addEventListener("input", (e) => {
        const val = parseFloat(e.target.value) || 0;
        ui.ivaTotal.innerText = FMT_MXN_DEC.format(val * 1.16);
    });

    // Delegación WhatsApp
    ui.waLista.addEventListener("click", async (e) => {
        const btn = e.target.closest(".lepa-wa-btn");
        if (!btn) return;
        const p = PLANTILLAS_WA_BASE[parseInt(btn.dataset.wa, 10)];
        if (!p) return;
        const ok = await copiarAlPortapapeles(p.texto);
        const orig = btn.innerText;
        btn.innerText = ok ? "✓ Copiado al portapapeles" : "⚠️ No se pudo copiar";
        setTimeout(() => { btn.innerText = orig; }, 1600);
    });

    // Silencio 1 hr
    const actualizarBtnSilencio = () => {
        ui.btnSilencio.innerText = estaEnSilencio() ? "🔔 Reactivar burbujas de Lepa" : "🔕 Silenciar burbujas (1 hr)";
    };
    actualizarBtnSilencio();
    ui.btnSilencio.addEventListener("click", () => {
        if (estaEnSilencio()) {
            localStorage.removeItem("lepa_silencio_hasta");
        } else {
            localStorage.setItem("lepa_silencio_hasta", String(Date.now() + 60 * 60 * 1000));
            ui.globo.classList.add("oculto");
            esconderLepaSuave();
        }
        actualizarBtnSilencio();
    });
}
// #endregion

// #region 7. GLOBO DE CÓMIC, TRIVIAS SIN REPETICIÓN Y PANEL PULSO

function mostrarBurbuja(htmlTexto, idUnico = null, esUrgente = false, traerAlFrente = true) {
    if (estaEnSilencio()) return;
    alertaActualId = idUnico;
    if (!ui.globo || !ui.burbujaTexto) return;

    if (traerAlFrente) traerLepaParaHablar(esUrgente);

    ui.burbujaTexto.innerHTML = htmlTexto;
    ui.globo.classList.toggle("urgente", esUrgente);
    ui.globo.classList.remove("oculto");
    requestAnimationFrame(() => ajustarPosicionGlobo());

    // Si es un mensaje casual (sin idUnico ni urgente), Lepa se despide sola a los 11s
    if (!esUrgente && !idUnico && traerAlFrente) {
        if (vidaLepa.timerOcultar) clearTimeout(vidaLepa.timerOcultar);
        vidaLepa.timerOcultar = setTimeout(() => {
            if (vidaLepa.hoverPausa || (ui.panel && !ui.panel.classList.contains("oculto"))) return;
            ui.globo.classList.add("oculto");
            actualizarAvataresLepa();
            esconderLepaSuave();
        }, 11000);
    }
}

async function cargarTriviaAleatoria() {
    const contenido = await obtenerContenidoLepa();
    const lista = contenido?.TRIVIAS_LEPA;
    if (!Array.isArray(lista) || lista.length === 0) return;

    if (triviaCola.length === 0) {
        triviaCola = lista.map((_, i) => i);
        for (let i = triviaCola.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [triviaCola[i], triviaCola[j]] = [triviaCola[j], triviaCola[i]];
        }
    }

    triviaActual = lista[triviaCola.pop()];
    const racha = parseInt(localStorage.getItem("lepa_racha_trivia") || "0", 10);

    ui.triviaCat.innerText = triviaActual.cat;
    ui.racha.innerText = `${obtenerRangoTrivia(racha)} · Racha ${racha}`;
    ui.triviaPregunta.innerText = triviaActual.pregunta;
    ui.triviaFeedback.innerText = "";
    ui.triviaOpciones.innerHTML = triviaActual.opciones
        .map((op, idx) => `<button type="button" class="lepa-op-btn" data-idx="${idx}">${escaparHtml(op)}</button>`)
        .join("");
}

function obtenerCotizacionesSinVerAtrasadas() {
    if (!resumenBase || resumenBase.esControlCitas) return [];
    const lista = [];
    for (let i = 0; i < resumenBase.citasConCotizacionHoy.length; i++) {
        const c = resumenBase.citasConCotizacionHoy[i];
        const vista = typeof window.fueCotizacionVistaHoy === "function" && window.fueCotizacionVistaHoy(c.VIN);
        if (vista) continue;
        const mins = typeof window.obtenerMinutosEsperaCotizacion === "function"
            ? window.obtenerMinutosEsperaCotizacion(c.VIN, c.Fecha, "dia")
            : 0;
        if (mins >= 20) {
            lista.push({ cita: c, minutos: mins });
        }
    }
    return lista.sort((a, b) => b.minutos - a.minutos);
}

function obtenerOrdenesSinCom3dGuardadas() {
    if (!cfgAsesor.id) return { total: 0, top: [] };
    try {
        const raw = localStorage.getItem(`lepa_ordenes_sin_com_${String(cfgAsesor.id).toUpperCase()}`);
        if (!raw) return { total: 0, top: [] };
        const parsed = JSON.parse(raw);
        // Vigente por 18 horas
        if (parsed && parsed.ts && (Date.now() - parsed.ts) < 18 * 3600000) {
            return { total: parsed.total || 0, top: Array.isArray(parsed.top) ? parsed.top : [] };
        }
    } catch { /* sin datos */ }
    return { total: 0, top: [] };
}

function obtenerMinutosSinRecibirNinguno() {
    if (!resumenBase || !resumenBase.esHoyReal || resumenBase.esControlCitas) return null;
    if (resumenBase.misHoy.length === 0 || resumenBase.asisHoy > 0) return null;
    const validas = resumenBase.misHoyPendientes.filter(x => x.minsCita >= 0);
    if (validas.length === 0) return null;
    validas.sort((a, b) => a.minsCita - b.minsCita);
    const ahora = new Date();
    const minsAhora = ahora.getHours() * 60 + ahora.getMinutes();
    const diff = minsAhora - validas[0].minsCita;
    if (diff < 25) return null;
    return { minutos: diff, horaPrimera: validas[0].cita.Hora || "", totalHoy: resumenBase.misHoy.length };
}

async function evaluarAlertasOperativas(mostrarBurbujaSiHay = true) {
    if (document.hidden && mostrarBurbujaSiHay) return;

    const res = resumenBase;
    if (!res) return;

    const leidos = obtenerLeidosHoy();
    const retrasadas = obtenerRetrasadasAhora();
    const pendientesRetraso = retrasadas.filter(r => !leidos.includes(`retraso_${r.cita.Folio}`));
    const sinRecibir = obtenerMinutosSinRecibirNinguno();
    const cotsSinVer = obtenerCotizacionesSinVerAtrasadas();
    const ordenesSinCom = obtenerOrdenesSinCom3dGuardadas();

    const totalAlertas =
        pendientesRetraso.length +
        cotsSinVer.length +
        (ordenesSinCom.total > 0 ? 1 : 0) +
        (res.esControlCitas ? res.noShowIncompletos.length : res.sleepingSinBitacora.length);

    hayAlertasActivas = totalAlertas > 0;
    if (ui.badge) {
        ui.badge.innerText = String(totalAlertas);
        ui.badge.classList.toggle("oculto", totalAlertas === 0);
    }
    if (ui.badgeLlamador) {
        ui.badgeLlamador.innerText = String(totalAlertas);
        ui.badgeLlamador.classList.toggle("oculto", totalAlertas === 0);
    }
    actualizarAvataresLepa();
    actualizarSubtituloEstado();

    if (!mostrarBurbujaSiHay) return;

    // Sin saludos ni mensajes de relleno: SOLO presiona cuando hay algo real detenido
    const fechaHoy = obtenerFechaLocalISO();

    // 1. Lleva rato desde su primera cita y sigue con 0 clientes recibidos
    if (sinRecibir) {
        const ceroId = `sin_recibir_${fechaHoy}_${Math.floor(sinRecibir.minutos / 30)}`;
        if (!leidos.includes(ceroId)) {
            mostrarBurbuja(
                `<strong>⏰ Atención, ${escaparHtml(cfgAsesor.nombreCorto)}:</strong> ya pasaron <strong>${sinRecibir.minutos} min</strong> desde tu primera cita (${escaparHtml(sinRecibir.horaPrimera)}) y aún no recibes ningún cliente (0 de ${sinRecibir.totalHoy}). Marca asistencia o No Show.`,
                ceroId,
                true
            );
            return;
        }
    }

    // 2. Cita puntual retrasada ≥ 20 min sin recibir
    if (pendientesRetraso.length > 0) {
        const primera = pendientesRetraso[0];
        mostrarBurbuja(
            `<strong>⏰ Folio ${escaparHtml(primera.cita.Folio)} (${escaparHtml(primera.cita.Hora)})</strong> lleva <strong>${primera.minutos} min</strong> sin marcar recepción. Confirma llegada o registra No Show.`,
            `retraso_${primera.cita.Folio}`,
            true
        );
        return;
    }

    // 3. Cotizaciones de Refacciones esperando ≥ 20 min sin que el asesor las abra
    if (!res.esControlCitas && cotsSinVer.length > 0) {
        const masVieja = cotsSinVer[0];
        const cotId = `cot_sin_ver_${fechaHoy}_${masVieja.cita.Folio}_${Math.floor(masVieja.minutos / 30)}`;
        if (!leidos.includes(cotId)) {
            mostrarBurbuja(
                `<strong>🔧 Cotización sin revisar:</strong> tienes <strong>${cotsSinVer.length}</strong> presupuesto(s) de Refacciones sin abrir (Folio <strong>${escaparHtml(masVieja.cita.Folio)}</strong> lleva ${masVieja.minutos} min). Ábrelo para cotizar al cliente.`,
                cotId,
                true
            );
            return;
        }
    }

    // 4. Órdenes abiertas con ≥ 3 días sin comentarios
    if (!res.esControlCitas && ordenesSinCom.total > 0) {
        const ej = ordenesSinCom.top[0];
        const ordId = `ord_sin_com_${fechaHoy}_${ordenesSinCom.total}`;
        if (!leidos.includes(ordId)) {
            const detalleEj = ej ? ` (ej. <strong>${escaparHtml(ej.orden)}</strong> con ${ej.dias} días)` : "";
            mostrarBurbuja(
                `<strong>📋 Órdenes sin comentar:</strong> tienes <strong>${ordenesSinCom.total}</strong> orden(es) con ≥ 3 días sin comentario${detalleEj}. Entra a <strong>Órdenes</strong> y actualízalas.`,
                ordId,
                true
            );
            return;
        }
    }

    // 5. Sleeping Over sin bitácora (>24h) o No Show incompletos en Citas
    if (!res.esControlCitas && res.sleepingSinBitacora.length > 0) {
        const slpId = `sleeping_pend_${fechaHoy}_${res.sleepingSinBitacora.length}`;
        if (!leidos.includes(slpId)) {
            mostrarBurbuja(
                `<strong>🚗 Sleeping Over pendiente:</strong> tienes <strong>${res.sleepingSinBitacora.length}</strong> unidad(es) sin bitácora en más de 24 h. Documenta el seguimiento.`,
                slpId,
                true
            );
            return;
        }
    }

    if (res.esControlCitas && res.noShowIncompletos.length > 0) {
        const nsId = `noshow_incomp_${fechaHoy}_${res.noShowIncompletos.length}`;
        if (!leidos.includes(nsId)) {
            mostrarBurbuja(
                `<strong>⚠ No Show por completar:</strong> hay <strong>${res.noShowIncompletos.length}</strong> fila(s) amarilla(s) sin motivo o reagendo. Complétalas para cerrar el KPI.`,
                nsId,
                true
            );
            return;
        }
    }

    // Si todo está al corriente, ocultar burbuja y esconder a Lepa para no estorbar
    if (ui.globo && !ui.globo.classList.contains("oculto")) {
        ui.globo.classList.add("oculto");
        esconderLepaSuave();
    }
}

function renderizarPanelLepa() {
    const res = resumenBase;
    if (ui.subClima) ui.subClima.innerText = climaCoatza.texto;
    if (!res || !ui.alertasBox || !ui.pulsoBox) return;

    const retrasadas = obtenerRetrasadasAhora();
    const cotsSinVer = obtenerCotizacionesSinVerAtrasadas();
    const ordenesSinCom = obtenerOrdenesSinCom3dGuardadas();
    const lineasAlerta = [];
    if (retrasadas.length > 0) {
        lineasAlerta.push(...retrasadas.map(r => `• Retraso +${r.minutos}m: Folio <strong>${escaparHtml(r.cita.Folio)}</strong> (${escaparHtml(r.cita.Hora)})`));
    }
    if (cotsSinVer.length > 0) {
        lineasAlerta.push(`• Cotizaciones sin abrir (≥20m): <strong>${cotsSinVer.length}</strong> (Folio <strong>${escaparHtml(cotsSinVer[0].cita.Folio)}</strong> · ${cotsSinVer[0].minutos} min).`);
    }
    if (ordenesSinCom.total > 0) {
        lineasAlerta.push(`• Órdenes ≥ 3 días sin comentario: <strong>${ordenesSinCom.total}</strong>.`);
    }
    if (res.sleepingSinBitacora.length > 0) {
        lineasAlerta.push(`• Sleeping Over: <strong>${res.sleepingSinBitacora.length}</strong> auto(s) sin bitácora hoy.`);
    }
    if (res.noShowIncompletos.length > 0) {
        lineasAlerta.push(`• No Show: <strong>${res.noShowIncompletos.length}</strong> fila(s) amarilla(s) por completar.`);
    }

    ui.alertasBox.innerHTML = lineasAlerta.length > 0
        ? `<strong class="lepa-label-mini lepa-txt-err">Atención</strong><div class="lepa-lista-txt">${lineasAlerta.join("<br>")}</div>`
        : `<div class="lepa-txt-ok">✓ Todo al corriente en tu tablero.</div>`;

    if (res.esControlCitas) {
        ui.pulsoBox.innerHTML = `
            <strong class="lepa-label-mini">Pulso Agencia (${escaparHtml(res.mesActual)})</strong>
            <div class="lepa-lista-txt">
                • Citas recibidas hoy: <strong>${res.asisHoy} de ${res.misHoy.length}</strong><br>
                • No Show mes: <strong>${res.noShowMes} (${res.pctNoShowMes}%)</strong> · Meta ≤ 5%
            </div>
        `;
    } else {
        const bloqueObj = cacheObjetivo ? `
            <div class="lepa-subbloque">
                <strong class="lepa-label-mini">Tu Objetivo y Comisiones</strong>
                <div class="lepa-lista-txt">
                    • Avance: <strong>${cacheObjetivo.alcance.toFixed(1)}%</strong> (${FMT_MXN.format(cacheObjetivo.venta)})<br>
                    • Faltante: <strong style="color:${cacheObjetivo.faltante === 0 ? "var(--color-ok)" : "var(--color-error)"};">${FMT_MXN.format(cacheObjetivo.faltante)}</strong><br>
                    • Comisión est.: <strong style="color:var(--color-ok);">${FMT_MXN.format(cacheObjetivo.comisionTotal)}</strong><br>
                    • Eficiencia Wurth: <strong>${cacheObjetivo.pctWurth.toFixed(0)}%</strong> · Kits: <strong>${cacheObjetivo.totalKits}</strong>
                </div>
            </div>
        ` : "";

        ui.pulsoBox.innerHTML = `
            <strong class="lepa-label-mini">Pulso (${escaparHtml(res.mesActual)})</strong>
            <div class="lepa-lista-txt">
                • Recibidas hoy: <strong>${res.asisHoy} de ${res.misHoy.length}</strong> · Con cotización 🔧: <strong>${res.citasConCotizacionHoy.length}</strong><br>
                • No Show del mes: <strong>${res.noShowMes} (${res.pctNoShowMes}%)</strong><br>
                • ${escaparHtml(cfgAsesor.nombreCompaneroCorto)} hoy: <strong>${res.compAsis} de ${res.compHoy.length}</strong> asistencias<br>
                • Ventas perdidas mes: <strong>${res.vpMes}</strong>${res.vpMes === 0 ? " <em>(documenta rechazos)</em>" : ""}
            </div>
            ${bloqueObj}
        `;
    }

    if (ui.noticiaBox && noticiaCoatza) {
        ui.noticiaBox.classList.remove("oculto");
        ui.noticiaBox.innerHTML = `
            <strong class="lepa-label-mini">Coatzacoalcos hoy</strong>
            <div class="lepa-lista-txt">
                <a href="${escaparHtml(noticiaCoatza.link)}" target="_blank" rel="noopener" class="lepa-link-noticia">📰 ${escaparHtml(noticiaCoatza.titulo)}</a>
            </div>
        `;
    }
}
// #endregion

// #region 8. MENSAJES PROACTIVOS CASUALES Y API EXPORTADA

async function mostrarMensajeCasual(forzar = false) {
    if (!forzar && (document.hidden || estaEnSilencio() || (ui.burbuja && !ui.burbuja.classList.contains("oculto")))) return;

    const contenido = await obtenerContenidoLepa();
    const pool = contenido
        ? [...contenido.FRASES_AMIGABLES, ...contenido.TIPS_MECANICA, ...contenido.DATOS_CURIOSOS_HYUNDAI]
        : ["Recuerda revisar tus cotizaciones listas y confirmar horas promesa."];

    if (climaCoatza.temp !== null) pool.push(climaCoatza.texto);

    if (cacheObjetivo) {
        if (cacheObjetivo.faltante === 0) {
            pool.push(`¡Felicidades, {nombre}! Ya superaste tu meta del mes (${cacheObjetivo.alcance.toFixed(1)}%). ¡A seguir sumando comisiones!`);
        } else {
            const dias = calcularDiasRestantesMes();
            const diario = Math.ceil(cacheObjetivo.faltante / dias);
            pool.push(`¡Ánimo, {nombre}! Vas al ${cacheObjetivo.alcance.toFixed(1)}% de tu meta; te faltan ${FMT_MXN.format(cacheObjetivo.faltante)} (~${FMT_MXN.format(diario)}/día).`);
        }
        pool.push(`Llevas ${FMT_MXN.format(cacheObjetivo.comisionTotal)} acumulados en comisiones (Sábana + Wurth) y ${cacheObjetivo.totalKits} kits vendidos.`);
        pool.push(`Tu eficiencia Wurth va en ${cacheObjetivo.pctWurth.toFixed(0)}% y Paquete Oro en ${cacheObjetivo.pctPaqueteOro.toFixed(0)}%. ¡Pregúntame en el Chat IA cómo subirlo!`);
    }

    const elegido = pool[Math.floor(Math.random() * pool.length)].replaceAll("{nombre}", cfgAsesor.nombreCorto);
    mostrarBurbuja(escaparHtml(elegido), null, false);
}

function programarSiguienteMensajeCasual() {
    if (timerCasual) clearTimeout(timerCasual);
    const minutosAleatorios = 10 + Math.random() * 15;
    timerCasual = setTimeout(() => {
        mostrarMensajeCasual(false);
        programarSiguienteMensajeCasual();
    }, minutosAleatorios * 60 * 1000);
}

export function iniciarLepa(configAsesor) {
    if (configAsesor) cfgAsesor = configAsesor;
    if (lepaIniciada) return;
    lepaIniciada = true;

    construirInterfazLepa();

    intervaloAlertas = setInterval(() => {
        if (!document.hidden) evaluarAlertasOperativas(true);
    }, 120 * 1000);
    if (vidaLepa.paseosActivos) {
        programarSiguienteMensajeCasual();
        programarSiguienteAparicionVida();
    }

    // Sin saludo inicial automático: Lepa solo interviene ante pendientes operativos reales
    window.addEventListener("lepa:cotizacion-vista", () => {
        evaluarAlertasOperativas(true);
        if (ui.panel && !ui.panel.classList.contains("oculto")) renderizarPanelLepa();
    });

    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) evaluarAlertasOperativas(true);
    });
}

export function actualizarDatosLepa(citas, historial) {
    if (citas) cacheCitas = citas;
    if (historial !== undefined && historial !== null) cacheHistorial = historial;
    recalcularResumenBase();
    evaluarAlertasOperativas(true);
    if (ui.panel && !ui.panel.classList.contains("oculto")) {
        renderizarPanelLepa();
        renderizarChipsChat();
    }
}

export function actualizarObjetivosLepa(resumenObjetivo) {
    cacheObjetivo = resumenObjetivo;
    if (ui.panel && !ui.panel.classList.contains("oculto")) {
        renderizarPanelLepa();
    }
}

export function notificarCotizacionesLepa() {
    if (!cacheCitas || Object.keys(cacheCitas).length === 0) return;
    recalcularResumenBase();
    evaluarAlertasOperativas(true);
    if (ui.panel && !ui.panel.classList.contains("oculto")) {
        renderizarPanelLepa();
        renderizarChipsChat();
    }
}

/**
 * Intercepción de Lepa al entregar: si la orden trae una solicitud/nota pendiente,
 * Lepa aparece con su avatar grande, pregunta si ya la revisó y se la muestra antes de entregar.
 */
export function mostrarAlertaSolicitudLepa({ folio, cliente, vehiculo, items = [], onContinuar, onCancelar }) {
    const prev = document.getElementById("modalLepaSolicitudEntrega");
    if (prev) prev.remove();

    const listaHTML = items.map(it => {
        const tipoTag = it.tipo ? `<span class="lepa-sol-tag">${escaparHtml(it.tipo)}</span>` : "";
        const autorTxt = it.autor ? `<small class="lepa-sol-meta">Anotado por ${escaparHtml(it.autor)}${it.fechaStr ? ` · ${escaparHtml(it.fechaStr)}` : ""}</small>` : "";
        return `
            <div class="lepa-sol-item">
                <div class="lepa-sol-item-top">${tipoTag}<strong>${escaparHtml(it.texto)}</strong></div>
                ${autorTxt}
            </div>
        `;
    }).join("");

    document.body.insertAdjacentHTML("beforeend", `
        <div id="modalLepaSolicitudEntrega" class="fondo-modal" style="display:flex; z-index:10050;">
            <div class="lepa-alerta-entrega-card">
                <div class="lepa-alerta-entrega-head">
                    <span class="lepa-alerta-avatar-grande lepa-personaje saltando">${generarSvgLepa("alerta", 96, estiloAvatarActual, true)}</span>
                    <div>
                        <div class="lepa-head-titulo">
                            <strong>¡Aguanta tantito, ${escaparHtml(cfgAsesor.nombreCorto)}!</strong>
                            <span class="lepa-ia-pill">LEPA</span>
                        </div>
                        <p class="lepa-alerta-sub">
                            Antes de entregar el folio <strong>${escaparHtml(folio)}</strong>
                            (${escaparHtml(cliente || "Cliente")}${vehiculo ? ` · ${escaparHtml(vehiculo)}` : ""}),
                            ¿ya revisaste ${items.length > 1 ? "estas solicitudes pendientes" : "esta solicitud que quedó anotada"}?
                        </p>
                    </div>
                </div>

                <div class="lepa-sol-lista">${listaHTML}</div>

                <div class="lepa-alerta-acciones">
                    <button type="button" id="lepaSolEsperar" class="btn-pildora">Espera, déjame revisarla</button>
                    <button type="button" id="lepaSolContinuar" class="btn-oscuro">✓ Sí, ya la revisé — Entregar</button>
                </div>
            </div>
        </div>
    `);

    const modal = document.getElementById("modalLepaSolicitudEntrega");
    document.getElementById("lepaSolEsperar").addEventListener("click", () => {
        modal.remove();
        if (typeof onCancelar === "function") onCancelar();
    });
    document.getElementById("lepaSolContinuar").addEventListener("click", () => {
        modal.remove();
        if (typeof onContinuar === "function") onContinuar();
    });
}
// #endregion
