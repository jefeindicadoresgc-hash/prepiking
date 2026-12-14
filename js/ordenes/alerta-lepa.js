// Alertas Lepa ligeras en Control de Órdenes (sin animaciones pesadas)
import { dbOrdenes, ref, update } from "../core/firebase-ordenes.js";
import { escaparHtml } from "../core/utils-ordenes.js";

const SVG_LEPA_MINI = `
    <svg viewBox="0 0 64 64" width="36" height="36" aria-hidden="true">
        <path d="M12 24 C4 20 3 13 9 14 C13 15 16 20 17 24 Z" fill="#ff5c8d"/>
        <path d="M52 24 C60 20 61 13 55 14 C51 15 48 20 47 24 Z" fill="#ff5c8d"/>
        <path d="M11 33 C4 32 4 26 10 27 C14 27 16 30 17 33 Z" fill="#db396c"/>
        <path d="M53 33 C60 32 60 26 54 27 C50 27 48 30 47 33 Z" fill="#db396c"/>
        <ellipse cx="32" cy="34" rx="20" ry="17" fill="#ffd2e0" stroke="#f5acc4" stroke-width="2"/>
        <circle cx="24" cy="32" r="2.7" fill="#181818"/>
        <circle cx="40" cy="32" r="2.7" fill="#181818"/>
        <circle cx="19" cy="36" r="3" fill="#ff7aa8" opacity="0.7"/>
        <circle cx="45" cy="36" r="3" fill="#ff7aa8" opacity="0.7"/>
        <path d="M27 40 Q32 37 37 40" fill="none" stroke="#181818" stroke-width="2" stroke-linecap="round"/>
    </svg>
`;

export function renderizarAlertaLepaAdmin(alertasMap) {
    const pendientes = Object.entries(alertasMap || {})
        .filter(([, a]) => a && !a.leida_miguel)
        .sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));

    let widget = document.getElementById("lepa-alerta-admin-widget");
    if (pendientes.length === 0) {
        widget?.remove();
        return;
    }

    if (!widget) {
        widget = document.createElement("div");
        widget.id = "lepa-alerta-admin-widget";
        widget.className = "lepa-admin-alert";
        document.body.appendChild(widget);
    }

    const itemsHtml = pendientes.map(([ordenKey, a]) => `
        <div class="lepa-admin-item">
            <div class="lepa-admin-item-head">
                <strong>Orden ${escaparHtml(a.orden || ordenKey)}</strong>
                <span>Cita: ${escaparHtml(a.fecha_cita_dmy || a.fecha_cita || "")}</span>
            </div>
            <div class="lepa-admin-item-body">
                ${escaparHtml(a.cliente || "")} · Placas: <strong>${escaparHtml(a.placas || "S/P")}</strong> · ${escaparHtml(a.asesor || "")}
            </div>
            <div class="lepa-admin-item-motivo">⚠ ${escaparHtml(a.motivo || "No asistió a cita")}</div>
            <div style="text-align:right; margin-top:6px;">
                <button type="button" class="btn-pildora ord-btn-sm" data-lepa-ack="${escaparHtml(ordenKey)}">✓ Enterado</button>
            </div>
        </div>
    `).join("");

    widget.innerHTML = `
        <div class="lepa-admin-head">
            <div class="lepa-admin-avatar">${SVG_LEPA_MINI}</div>
            <div>
                <div class="lepa-admin-titulo">Lepa · Alerta de Cita Incumplida (${pendientes.length})</div>
                <div class="lepa-admin-sub">Unidades con refacción citada que no llegaron</div>
            </div>
            <button type="button" class="ord-btn-cerrar-x" id="lepa-admin-minimizar" title="Minimizar">−</button>
        </div>
        <div class="lepa-admin-lista" id="lepa-admin-lista">${itemsHtml}</div>
    `;

    widget.querySelector("#lepa-admin-minimizar")?.addEventListener("click", () => {
        widget.querySelector("#lepa-admin-lista")?.classList.toggle("oculto");
    });

    widget.querySelectorAll("[data-lepa-ack]").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const key = e.currentTarget.dataset.lepaAck;
            update(ref(dbOrdenes, `alertas_admin_ordenes/${key}`), {
                leida_miguel: true,
                revisada_ts: Date.now()
            });
        });
    });
}

let presionCerradaEnSesion = false;

export function renderizarPresionOrdenesSinComentario({ ordenesSinCom, nombre, onFiltrarSinCom }) {
    const lista = Array.isArray(ordenesSinCom) ? ordenesSinCom : [];
    let widget = document.getElementById("lepa-presion-ordenes-widget");

    if (lista.length === 0 || presionCerradaEnSesion) {
        widget?.remove();
        return;
    }

    if (!widget) {
        widget = document.createElement("div");
        widget.id = "lepa-presion-ordenes-widget";
        widget.className = "lepa-admin-alert";
        document.body.appendChild(widget);
    }

    const top = [...lista].sort((a, b) => b.dias - a.dias).slice(0, 3);
    const resumenLista = top.map(o =>
        `• <strong>${escaparHtml(o.orden)}</strong> (${o.dias} días) — ${escaparHtml(o.nombre)}`
    ).join("<br>");
    const extra = lista.length > 3 ? `<div style="margin-top:3px; color:var(--texto-secundario);">…y ${lista.length - 3} orden(es) más sin comentario.</div>` : "";

    widget.innerHTML = `
        <div class="lepa-admin-head">
            <div class="lepa-admin-avatar">${SVG_LEPA_MINI}</div>
            <div>
                <div class="lepa-admin-titulo">Lepa · ${lista.length} orden(es) ≥ 3 días sin comentar</div>
                <div class="lepa-admin-sub">${escaparHtml(nombre)}, actualiza el comentario para no atrasar seguimiento</div>
            </div>
            <button type="button" class="ord-btn-cerrar-x" id="lepa-presion-cerrar" title="Ocultar aviso">✕</button>
        </div>
        <div class="lepa-admin-lista">
            <div class="lepa-admin-item">
                <div class="lepa-admin-item-body">${resumenLista}${extra}</div>
                <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:8px;">
                    <button type="button" class="btn-oscuro ord-btn-sm" id="lepa-presion-filtrar">Ver sin comentar</button>
                </div>
            </div>
        </div>
    `;

    widget.querySelector("#lepa-presion-cerrar")?.addEventListener("click", () => {
        presionCerradaEnSesion = true;
        widget.remove();
    });

    widget.querySelector("#lepa-presion-filtrar")?.addEventListener("click", () => {
        onFiltrarSinCom?.();
        presionCerradaEnSesion = true;
        widget.remove();
    });
}
