// ============================================================================
// MENSAJERÍA OFICIAL DE LEPA — PREPIKING (ASESORES DE SERVICIO)
// Conecta directamente con Progreso de Trabajo (Técnicos y Jefe/Asesor Técnico)
// mediante el nodo compartido RTDB `mensajes_lepa`.
// ============================================================================
import { ref, onValue, push, set, update } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-database.js";

const DESTINATARIOS = [
    { id: "taller:jefe",    nombre: "Jefe de Taller · Asesor Técnico" },
    { id: "taller:daniel",  nombre: "Daniel · Técnico" },
    { id: "taller:jorge",   nombre: "Jorge · Técnico" },
    { id: "taller:luis",    nombre: "Luis · Técnico" },
    { id: "asesor:jared",   nombre: "Luis Jared · Asesor" },
    { id: "asesor:eugenia", nombre: "Eugenia Narcia · Asesora" }
];

const CHIPS_ENVIAR_ASESOR = [
    "Cliente autorizó adicional",
    "Cliente NO autorizó adicional",
    "Cliente pregunta hora de entrega",
    "Unidad con prioridad (cliente esperando)",
    "Favor de confirmar avance"
];

const CHIPS_RESPUESTA_ASESOR = [
    "Enterado, ya le cotizo al cliente",
    "Autorizado, adelante con el trabajo",
    "Voy a bahía en un momento",
    "Le marco al cliente ahora mismo",
    "Recibido, gracias"
];

let dbRef = null;
let miId = "";
let miNombre = "";
let mensajesCache = [];
let colaBloqueo = [];
let mensajeActivo = null;
let sonidoTocado = new Set();
let contextoEnvio = null;
let domMontado = false;
let reconocimientoActivo = null;

function esc(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function horaAhora() {
    return new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function nombreDestino(id) {
    return DESTINATARIOS.find(d => d.id === id)?.nombre || id;
}

function reproducirChime() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        [659.25, 880].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.value = freq;
            const t0 = ctx.currentTime + i * 0.14;
            gain.gain.setValueAtTime(0.001, t0);
            gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t0);
            osc.stop(t0 + 0.34);
        });
    } catch { /* autoplay bloqueado */ }
}

function svgLepaMsg(alerta = true) {
    const ink = "#3a2630";
    const ojos = alerta
        ? `<circle cx="45" cy="49" r="6.6" fill="#261921"/><circle cx="43" cy="46.8" r="2.3" fill="#fff"/>
           <circle cx="75" cy="49" r="6.6" fill="#261921"/><circle cx="73" cy="46.8" r="2.3" fill="#fff"/>`
        : `<path d="M39 50 Q45 43.5 51 50" stroke="#261921" stroke-width="3" stroke-linecap="round" fill="none"/>
           <path d="M69 50 Q75 43.5 81 50" stroke="#261921" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    const badge = alerta
        ? `<circle cx="98" cy="20" r="11" fill="#b83227" stroke="#fff" stroke-width="2"/><text x="98" y="25" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">!</text>`
        : `<circle cx="98" cy="20" r="11" fill="#256d47" stroke="#fff" stroke-width="2"/><text x="98" y="25" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">✓</text>`;
    return `
        <svg viewBox="6 8 108 80" width="64" height="48" aria-hidden="true">
            <path d="M29 36 C15 24, 10 31, 22 41" fill="#ff5c8d" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
            <path d="M25 46 C8 42, 7 52, 23 53" fill="#ff5c8d" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
            <path d="M91 36 C105 24, 110 31, 98 41" fill="#ff5c8d" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
            <path d="M95 46 C112 42, 113 52, 97 53" fill="#ff5c8d" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
            <ellipse cx="60" cy="49" rx="35" ry="29" fill="#ffd2e0" stroke="${ink}" stroke-width="2.6"/>
            <ellipse cx="34" cy="56" rx="5.5" ry="3.2" fill="#ff7aa8" opacity="0.72"/>
            <ellipse cx="86" cy="56" rx="5.5" ry="3.2" fill="#ff7aa8" opacity="0.72"/>
            ${ojos}
            <path d="M53 58 Q60 64 67 58" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" fill="none"/>
            ${badge}
        </svg>
    `;
}

function detenerDictado() {
    if (reconocimientoActivo) {
        try { reconocimientoActivo.stop(); } catch { /* noop */ }
        reconocimientoActivo = null;
    }
    document.querySelectorAll(".lp-btn-voz").forEach(b => {
        b.classList.remove("escuchando");
        b.querySelector(".voz-lbl").textContent = "Dictar por voz";
    });
}

function toggleVoz(textarea, btn, estadoEl) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
        if (estadoEl) estadoEl.textContent = "Usa Chrome o Edge para dictado por voz, o escribe tu mensaje.";
        return;
    }
    if (reconocimientoActivo) {
        detenerDictado();
        return;
    }
    const rec = new SpeechRec();
    rec.lang = "es-MX";
    rec.continuous = false;
    rec.interimResults = true;
    const base = textarea.value.trim();
    reconocimientoActivo = rec;
    btn.classList.add("escuchando");
    btn.querySelector(".voz-lbl").textContent = "Escuchando...";
    if (estadoEl) estadoEl.textContent = "Habla claro cerca del micrófono...";

    rec.onresult = (e) => {
        let trans = "";
        for (let i = 0; i < e.results.length; i++) trans += e.results[i][0].transcript;
        textarea.value = base ? `${base} ${trans.trim()}` : trans.trim();
    };
    rec.onerror = () => detenerDictado();
    rec.onend = () => {
        detenerDictado();
        if (estadoEl) estadoEl.textContent = "Texto listo para enviar.";
    };
    try { rec.start(); } catch { detenerDictado(); }
}

function montarDom() {
    if (domMontado) return;
    domMontado = true;

    const root = document.createElement("div");
    root.id = "lepaMensajeriaAsesorRoot";
    root.innerHTML = `
        <!-- Modal Enviar Mensaje a Taller -->
        <div id="modalLepaAsesorEnviar" class="lp-msg-overlay">
            <div class="lp-msg-card">
                <div class="lp-msg-head">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <span>${svgLepaMsg(false)}</span>
                        <div>
                            <h3 style="margin:0; font-size:1.15rem;">Mensaje Oficial a Taller</h3>
                            <div id="lpAsesorEnvCtx" style="font-size:0.78rem; color:var(--texto-secundario);"></div>
                        </div>
                    </div>
                    <button type="button" id="lpCerrarEnv" style="background:none; border:none; font-size:1rem; cursor:pointer;">✕</button>
                </div>

                <form id="lpFormEnviar" autocomplete="off">
                    <label class="portal-etiqueta" for="lpEnvDestino">Enviar a</label>
                    <select id="lpEnvDestino" class="portal-campo"></select>

                    <label class="portal-etiqueta">Mensajes rápidos</label>
                    <div class="lp-chips" id="lpEnvChips">
                        ${CHIPS_ENVIAR_ASESOR.map(c => `<button type="button" class="lp-chip" data-lp-env="${esc(c)}">${esc(c)}</button>`).join("")}
                    </div>

                    <div class="lp-voz-row">
                        <label class="portal-etiqueta" for="lpEnvTexto" style="margin:0;">Mensaje *</label>
                        <button type="button" class="lp-btn-voz" id="lpBtnVozEnv">🎤 <span class="voz-lbl">Dictar por voz</span></button>
                    </div>
                    <textarea id="lpEnvTexto" class="lp-textarea" rows="3" placeholder="Escribe o dicta tu aviso oficial para el técnico o Jefe de Taller..."></textarea>
                    <div id="lpEnvEstado" class="lp-voz-est"></div>

                    <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:12px;">
                        <button type="button" class="btn-pildora" id="lpCancelEnv">Cancelar</button>
                        <button type="submit" class="btn-oscuro" id="lpSubmitEnv">Enviar Aviso Oficial</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Ventana Central Bloqueante (Mensajes desde Taller) -->
        <div id="modalLepaAsesorBloqueo" class="lp-bloq-overlay" role="alertdialog" aria-modal="true">
            <div class="lp-bloq-card">
                <div class="lp-bloq-head">
                    <span>${svgLepaMsg(true)}</span>
                    <div style="flex:1;">
                        <span class="lp-bloq-tag" id="lpBloqCola">MENSAJE OFICIAL DE LEPA · TALLER</span>
                        <h2 id="lpBloqTitulo" style="margin:4px 0 0 0; font-size:1.3rem;">Mensaje del Taller</h2>
                        <div id="lpBloqMeta" style="font-size:0.76rem; color:var(--texto-secundario);"></div>
                    </div>
                </div>

                <div id="lpBloqVehiculo" class="lp-bloq-veh oculto"></div>
                <div id="lpBloqTexto" class="lp-bloq-texto"></div>

                <div>
                    <div class="lp-voz-row">
                        <span class="portal-etiqueta" style="margin:0;">Responder al Técnico / Taller (opcional)</span>
                        <button type="button" class="lp-btn-voz" id="lpBtnVozResp">🎤 <span class="voz-lbl">Dictar por voz</span></button>
                    </div>
                    <div class="lp-chips" id="lpBloqChips">
                        ${CHIPS_RESPUESTA_ASESOR.map(c => `<button type="button" class="lp-chip" data-lp-resp="${esc(c)}">${esc(c)}</button>`).join("")}
                    </div>
                    <textarea id="lpBloqResp" class="lp-textarea" rows="2" placeholder="Escribe o dicta una respuesta..."></textarea>
                    <div id="lpBloqEst" class="lp-voz-est"></div>
                </div>

                <div class="lp-bloq-actions">
                    <button type="button" class="btn-pildora" id="lpBtnEnterado" style="height:44px; width:100%;">✓ Enterado / Atendido</button>
                    <button type="button" class="btn-oscuro" id="lpBtnResponder" style="height:44px; width:100%;">Enviar Respuesta y Cerrar</button>
                </div>
            </div>
        </div>

        <!-- Bandeja / Historial de Mensajes -->
        <div id="modalLepaAsesorBandeja" class="lp-msg-overlay">
            <div class="lp-msg-card">
                <div class="lp-msg-head">
                    <div>
                        <h3 style="margin:0; font-size:1.15rem;">Mensajería Oficial con Taller</h3>
                        <div style="font-size:0.76rem; color:var(--texto-secundario);">Avisos y respuestas en vivo con Técnicos y Jefe de Taller</div>
                    </div>
                    <button type="button" id="lpCerrarBandeja" style="background:none; border:none; font-size:1rem; cursor:pointer;">✕</button>
                </div>
                <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
                    <button type="button" class="btn-oscuro" id="lpNuevoDesdeBandeja">+ Nuevo Mensaje a Taller</button>
                    <button type="button" class="btn-pildora" id="lpAbrirGuiaBtn">¿Cómo funciona?</button>
                </div>
                <div id="lpBandejaLista" class="lp-bandeja-lista"></div>
            </div>
        </div>

        <!-- Guía Fase de Prueba por Lepa -->
        <div id="modalLepaAsesorGuia" class="lp-msg-overlay">
            <div class="lp-msg-card">
                <div class="lp-msg-head">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <span>${svgLepaMsg(false)}</span>
                        <div>
                            <h3 style="margin:0; font-size:1.15rem;">¡Nuevo! Mensajería Oficial de Lepa</h3>
                            <div style="font-size:0.76rem; color:var(--texto-secundario);">Fase de prueba · Conexión directa Prepiking ↔ Taller</div>
                        </div>
                    </div>
                    <button type="button" id="lpCerrarGuia" style="background:none; border:none; font-size:1rem; cursor:pointer;">✕</button>
                </div>
                <div class="lp-guia-lista">
                    <div class="lp-guia-it"><strong>1. Avisos directos desde Taller:</strong> Cuando un técnico o el Jefe de Taller necesite cotización o autorización de un carro tuyo, te saldrá una ventana grande al centro con aviso sonoro hasta que lo atiendas.</div>
                    <div class="lp-guia-it"><strong>2. Escríbeles desde cualquier fila:</strong> Usa el botón 💬 junto a <em>Entregar</em> en Prepiking o Sleeping Over (o el icono de Mensajes en tu barra izquierda) para avisar directo al técnico del carro o al Asesor Técnico.</div>
                    <div class="lp-guia-it"><strong>3. Respuestas rápidas y Dictado por Voz:</strong> Contesta en un clic con chips rápidos o dicta con el micrófono 🎤. Al técnico le llegará tu respuesta al instante en su pantalla.</div>
                </div>
                <button type="button" class="btn-oscuro" id="lpGuiaOk" style="width:100%; margin-top:14px;">¡Entendido!</button>
            </div>
        </div>
    `;
    document.body.appendChild(root);

    const cerrarEnv = () => { detenerDictado(); document.getElementById("modalLepaAsesorEnviar").classList.remove("abierto"); };
    document.getElementById("lpCerrarEnv").addEventListener("click", cerrarEnv);
    document.getElementById("lpCancelEnv").addEventListener("click", cerrarEnv);

    document.getElementById("lpEnvChips").addEventListener("click", (e) => {
        const b = e.target.closest("[data-lp-env]");
        if (!b) return;
        const ta = document.getElementById("lpEnvTexto");
        ta.value = ta.value.trim() ? `${ta.value.trim()}. ${b.dataset.lpEnv}` : b.dataset.lpEnv;
    });
    document.getElementById("lpBtnVozEnv").addEventListener("click", (e) => {
        toggleVoz(document.getElementById("lpEnvTexto"), e.currentTarget, document.getElementById("lpEnvEstado"));
    });

    document.getElementById("lpFormEnviar").addEventListener("submit", async (e) => {
        e.preventDefault();
        detenerDictado();
        const para = document.getElementById("lpEnvDestino").value;
        const texto = document.getElementById("lpEnvTexto").value.trim();
        const est = document.getElementById("lpEnvEstado");
        if (!para || !texto) { est.textContent = "Selecciona destinatario y escribe tu mensaje."; return; }
        const btn = document.getElementById("lpSubmitEnv");
        btn.disabled = true;
        try {
            await enviarMensaje({ para, texto, cita: contextoEnvio });
            cerrarEnv();
        } catch (err) {
            console.error(err);
            est.textContent = "Error al enviar el mensaje.";
        } finally {
            btn.disabled = false;
        }
    });

    document.getElementById("lpBloqChips").addEventListener("click", (e) => {
        const b = e.target.closest("[data-lp-resp]");
        if (b) document.getElementById("lpBloqResp").value = b.dataset.lpResp;
    });
    document.getElementById("lpBtnVozResp").addEventListener("click", (e) => {
        toggleVoz(document.getElementById("lpBloqResp"), e.currentTarget, document.getElementById("lpBloqEst"));
    });
    document.getElementById("lpBtnEnterado").addEventListener("click", () => atenderActivo(false));
    document.getElementById("lpBtnResponder").addEventListener("click", () => atenderActivo(true));

    const cerrarBand = () => document.getElementById("modalLepaAsesorBandeja").classList.remove("abierto");
    document.getElementById("lpCerrarBandeja").addEventListener("click", cerrarBand);
    document.getElementById("lpNuevoDesdeBandeja").addEventListener("click", () => { cerrarBand(); abrirModalMensajeAsesor(null); });
    document.getElementById("lpAbrirGuiaBtn").addEventListener("click", () => { cerrarBand(); abrirGuiaAsesor(true); });

    const cerrarGuia = () => {
        document.getElementById("modalLepaAsesorGuia").classList.remove("abierto");
        try { localStorage.setItem(`lepa_guia_asesor_v1_${miId}`, "1"); } catch { /* noop */ }
    };
    document.getElementById("lpCerrarGuia").addEventListener("click", cerrarGuia);
    document.getElementById("lpGuiaOk").addEventListener("click", cerrarGuia);
}

async function enviarMensaje({ para, texto, cita = null, esRespuestaDe = "" }) {
    const newRef = push(ref(dbRef, "mensajes_lepa"));
    await set(newRef, {
        id: newRef.key,
        de: miId,
        deNombre: miNombre,
        para,
        paraNombre: nombreDestino(para),
        folio: String(cita?.Folio || cita?.folio || ""),
        vehiculo: String(cita?.Vehiculo || cita?.vehiculo || ""),
        placas: String(cita?.Placas || cita?.placas || ""),
        cliente: String(cita?.Cliente || cita?.cliente || ""),
        texto,
        esRespuestaDe,
        estado: "pendiente",
        ts: Date.now(),
        hora: horaAhora(),
        atendidoTs: null,
        respuestaTexto: ""
    });
}

function mostrarSiguienteBloqueo() {
    const ov = document.getElementById("modalLepaAsesorBloqueo");
    if (!ov) return;
    if (colaBloqueo.length === 0) {
        mensajeActivo = null;
        detenerDictado();
        ov.classList.remove("abierto");
        return;
    }
    const msg = colaBloqueo[0];
    mensajeActivo = msg;

    document.getElementById("lpBloqCola").textContent = colaBloqueo.length > 1
        ? `MENSAJE OFICIAL DE LEPA (${colaBloqueo.length} PENDIENTES) · TALLER`
        : "MENSAJE OFICIAL DE LEPA · TALLER";
    document.getElementById("lpBloqTitulo").textContent = msg.esRespuestaDe
        ? `Respuesta de ${msg.deNombre || msg.de}`
        : `Aviso de ${msg.deNombre || msg.de}`;
    document.getElementById("lpBloqMeta").textContent = `Enviado a las ${msg.hora || "-"}`;

    const veh = document.getElementById("lpBloqVehiculo");
    if (msg.vehiculo || msg.placas || msg.folio) {
        veh.classList.remove("oculto");
        veh.innerHTML = `<strong>${esc(msg.vehiculo || "Unidad")}</strong> ${msg.placas ? `· <strong>${esc(msg.placas)}</strong>` : ""} ${msg.folio ? `· Folio ${esc(msg.folio)}` : ""} ${msg.cliente ? `· ${esc(msg.cliente)}` : ""}`;
    } else {
        veh.classList.add("oculto");
    }

    document.getElementById("lpBloqTexto").textContent = msg.texto || "";
    document.getElementById("lpBloqResp").value = "";
    document.getElementById("lpBloqEst").textContent = "";
    ov.classList.add("abierto");

    if (!sonidoTocado.has(msg.id)) {
        sonidoTocado.add(msg.id);
        reproducirChime();
    }
}

async function atenderActivo(conRespuesta) {
    if (!mensajeActivo || !dbRef) return;
    detenerDictado();
    const msg = mensajeActivo;
    const resp = document.getElementById("lpBloqResp").value.trim();
    if (conRespuesta && !resp) {
        document.getElementById("lpBloqEst").textContent = "Escribe o dicta tu respuesta (o presiona Enterado).";
        return;
    }
    const b1 = document.getElementById("lpBtnEnterado");
    const b2 = document.getElementById("lpBtnResponder");
    b1.disabled = true; b2.disabled = true;
    try {
        await update(ref(dbRef, `mensajes_lepa/${msg.id}`), {
            estado: "atendido",
            atendidoTs: Date.now(),
            atendidoHora: horaAhora(),
            respuestaTexto: conRespuesta ? resp : "Enterado / Atendido"
        });
        if (conRespuesta && resp && msg.de && msg.de !== miId) {
            await enviarMensaje({
                para: msg.de,
                texto: resp,
                cita: { Folio: msg.folio, Vehiculo: msg.vehiculo, Placas: msg.placas, Cliente: msg.cliente },
                esRespuestaDe: msg.id
            });
        }
        colaBloqueo = colaBloqueo.filter(m => m.id !== msg.id);
        mostrarSiguienteBloqueo();
    } catch (err) {
        console.error(err);
        document.getElementById("lpBloqEst").textContent = "Error al guardar. Reintenta.";
    } finally {
        b1.disabled = false; b2.disabled = false;
    }
}

function renderBandeja() {
    const cont = document.getElementById("lpBandejaLista");
    if (!cont) return;
    const mios = mensajesCache
        .filter(m => m.de === miId || m.para === miId)
        .sort((a, b) => (b.ts || 0) - (a.ts || 0))
        .slice(0, 35);
    if (mios.length === 0) {
        cont.innerHTML = `<div style="padding:18px; text-align:center; color:var(--texto-secundario); font-size:0.82rem;">Sin mensajes oficiales con Taller hoy.</div>`;
        return;
    }
    cont.innerHTML = mios.map(m => {
        const propio = m.de === miId;
        const est = m.estado === "atendido"
            ? `✓ Atendido ${m.atendidoHora || ""}${m.respuestaTexto ? ` · "${m.respuestaTexto}"` : ""}`
            : "⏳ Pendiente de atender";
        return `
            <div class="lp-bandeja-it ${propio ? "propio" : "recibido"}">
                <div style="display:flex; justify-content:space-between; font-size:0.78rem;">
                    <span>${propio ? `Para: <strong>${esc(m.paraNombre || m.para)}</strong>` : `De: <strong>${esc(m.deNombre || m.de)}</strong>`}</span>
                    <span style="color:var(--texto-secundario);">${esc(m.hora || "")}</span>
                </div>
                ${(m.vehiculo || m.placas) ? `<div style="font-size:0.74rem; color:var(--texto-secundario);">${esc(m.vehiculo)} · ${esc(m.placas)}</div>` : ""}
                <div style="font-size:0.84rem; font-weight:600; margin-top:4px;">${esc(m.texto)}</div>
                <div style="font-size:0.72rem; margin-top:4px; color:${m.estado === "atendido" ? "var(--color-ok)" : "#9a6309"}; font-weight:700;">${esc(est)}</div>
            </div>
        `;
    }).join("");
}

export function abrirModalMensajeAsesor(cita = null) {
    montarDom();
    contextoEnvio = cita;
    const sel = document.getElementById("lpEnvDestino");
    const opts = DESTINATARIOS.filter(d => d.id !== miId);
    sel.innerHTML = opts.map(d => `<option value="${d.id}">${esc(d.nombre)}</option>`).join("");

    if (cita) {
        const tec = String(cita.tecnico || "").trim().toLowerCase();
        const destTec = tec ? `taller:${tec}` : "taller:jefe";
        sel.value = opts.some(o => o.id === destTec) ? destTec : "taller:jefe";
        document.getElementById("lpAsesorEnvCtx").textContent =
            `${cita.Vehiculo || "Unidad"} · ${cita.Placas || "S/P"} · Folio ${cita.Folio || "-"}`;
    } else {
        sel.value = "taller:jefe";
        document.getElementById("lpAsesorEnvCtx").textContent = "Aviso directo con ventana emergente en Taller.";
    }

    document.getElementById("lpEnvTexto").value = "";
    document.getElementById("lpEnvEstado").textContent = "";
    document.getElementById("modalLepaAsesorEnviar").classList.add("abierto");
}

export function abrirBandejaAsesor() {
    montarDom();
    renderBandeja();
    document.getElementById("modalLepaAsesorBandeja").classList.add("abierto");
}

export function abrirGuiaAsesor(forzar = false) {
    montarDom();
    if (!forzar) {
        try { if (localStorage.getItem(`lepa_guia_asesor_v1_${miId}`) === "1") return; } catch { /* noop */ }
    }
    document.getElementById("modalLepaAsesorGuia").classList.add("abierto");
}

export function iniciarMensajeriaAsesor({ db, asesorId, asesorNombre }) {
    dbRef = db;
    miId = `asesor:${String(asesorId || "").toLowerCase()}`;
    miNombre = `${asesorNombre} (Asesor)`;
    montarDom();

    onValue(ref(dbRef, "mensajes_lepa"), (snap) => {
        const raw = snap.val() || {};
        mensajesCache = Object.entries(raw)
            .map(([k, v]) => (v ? { ...v, id: v.id || k } : null))
            .filter(Boolean);

        const limite = Date.now() - 48 * 3600 * 1000;
        colaBloqueo = mensajesCache
            .filter(m => m.para === miId && m.estado === "pendiente" && (m.ts || Date.now()) >= limite)
            .sort((a, b) => (a.ts || 0) - (b.ts || 0));

        mostrarSiguienteBloqueo();
        if (document.getElementById("modalLepaAsesorBandeja")?.classList.contains("abierto")) {
            renderBandeja();
        }
    }, (err) => console.error("Error escuchando mensajes_lepa en Prepiking:", err));

    setTimeout(() => {
        if (colaBloqueo.length === 0) abrirGuiaAsesor(false);
    }, 3000);
}
