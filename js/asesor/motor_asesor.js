// #region 1. IMPORTACIONES Y CONEXIÓN FIREBASE
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-app.js";
import { getDatabase, ref, onValue, update, get, set } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-database.js";
import { getFirestore, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/10.4.0/firebase-firestore.js";
import { iniciarLepa, actualizarDatosLepa, actualizarObjetivosLepa, notificarCotizacionesLepa, mostrarAlertaSolicitudLepa } from "../lepa/lepa.js";
import { iniciarMensajeriaAsesor, abrirModalMensajeAsesor, abrirBandejaAsesor } from "../lepa/mensajeria_taller.js";
import { sincronizarVerificadorLlegadas } from "../ordenes/verificador.js";
import { cargarChartJs } from "../core/loaders.js";

const app = initializeApp({
    apiKey: "AIzaSyA-x8ZZvJXAOK7Q18PVWPybmfPZ7xDBNHo",
    authDomain: "tablero-pruebas.firebaseapp.com",
    databaseURL: "https://tablero-pruebas-default-rtdb.firebaseio.com",
    projectId: "tablero-pruebas"
});
const db = getDatabase(app);
const dbFirestore = getFirestore(app);
// #endregion

// #region 2. CONFIGURACIÓN Y ESTADO GLOBAL
const ASESOR = window.CONFIG_ASESOR || {
    id: "JARED",
    nombreCorto: "Luis Jared",
    nombreOficial: "01 ASE- LUIS JARED",
    companero: "EUGENIA",
    nombreCompaneroCorto: "Eugenia Narcia",
    rutaDiccionario: "config_jared"
};

let folioActivo = null;
let vpKeyActiva = null;
let noShowPendiente = null;
let vistaActual = "prepiking";
let vpMesSeleccionado = "";
let grafMesSeleccionado = "";
let chartAsesorPresupuestos = null;
let chartAsesorEfectivas = null;
let chartAsesorNoShow = null;
let listaAprendizajePiezas = [];
let datosCitasCache = {};
let datosHistorialCache = {};
let notasAsesorCache = {};
let folioSolicitudActiva = null;

const frasesExperiencia = [
    "Cada entrega a tiempo construye confianza duradera.",
    "Escuchar al cliente con claridad convierte una visita en lealtad.",
    "La precisión en el seguimiento define la experiencia Hyundai.",
    "Un detalle bien explicado evita dudas y fortalece la relación."
];
// #endregion

// #region 3. CONSTRUCCIÓN DE INTERFAZ (DOM)

// #region 3.1 ICONOS SVG REUTILIZABLES
const contenedorPrincipal = document.getElementById("app-asesor-root") || document.getElementById("app-asesor-contenedor");

const svgIconoRefacciones = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16" aria-hidden="true">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
    </svg>
`;

const svgFlechaUiverse = `
    <svg viewBox="0 0 46 40" xmlns="http://www.w3.org/2000/svg">
        <path d="M46 20.038c0-.7-.3-1.5-.8-2.1l-16-17c-1.1-1-3.2-1.4-4.4-.3-1.2 1.1-1.2 3.3 0 4.4l11.3 11.9H3c-1.7 0-3 1.3-3 3s1.3 3 3 3h33.1l-11.3 11.9c-1 1-1.2 3.3 0 4.4 1.2 1.1 3.3.8 4.4-.3l16-17c.5-.5.8-1.1.8-1.9z" transform="rotate(180 23 20)"></path>
    </svg>
`;
// #endregion

// #region 3.2 ESTRUCTURA PRINCIPAL (MENÚ LATERAL + TABLAS + CONFIG + RIEL)
if (contenedorPrincipal) {
    contenedorPrincipal.innerHTML = `
        <aside class="dock-flotante-izq" id="dockMenu" aria-label="Menú lateral retraíble">
            <div class="dock-columna">
                <div class="action-wrap">
                    <button type="button" class="action activa" data-view="prepiking">
                        <span class="action-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="9" x2="9" y2="21"/></svg>
                        </span>
                        <span class="action-content" data-content="Prepiking"></span>
                    </button>

                    <button type="button" class="action" id="btnIrOrdenesAsesor">
                        <span class="action-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                        </span>
                        <span class="action-content" data-content="Órdenes"></span>
                    </button>

                    <button type="button" class="action" data-view="perdidas">
                        <span class="action-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>
                        </span>
                        <span class="action-content" data-content="Ventas Perdidas"></span>
                    </button>

                    <button type="button" class="action" data-view="objetivo">
                        <span class="action-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
                        </span>
                        <span class="action-content" data-content="Objetivo"></span>
                    </button>

                    <button type="button" class="action" data-view="graficas">
                        <span class="action-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>
                        </span>
                        <span class="action-content" data-content="Gráficas"></span>
                    </button>

                    <button type="button" class="action" data-view="tareas">
                        <span class="action-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                        </span>
                        <span class="action-content" data-content="Tareas"></span>
                    </button>

                    <button type="button" class="action" id="btnMensajesTallerAsesor">
                        <span class="action-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                        </span>
                        <span class="action-content" data-content="Mensajes Taller"></span>
                    </button>

                    <button type="button" class="action" id="btnReportarFalla">
                        <span class="action-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                        </span>
                        <span class="action-content" data-content="Reportar Falla"></span>
                    </button>

                    <button type="button" class="action" id="btnConfigTabla">
                        <span class="action-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                        </span>
                        <span class="action-content" data-content="Configuración"></span>
                    </button>

                    <button type="button" class="action" onclick="location.href='../index.html'">
                        <span class="action-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                        </span>
                        <span class="action-content" data-content="Salida"></span>
                    </button>
                </div>
            </div>

            <div class="dock-flecha-wrap">
                <button type="button" class="dock-flecha-btn" id="btnToggleDock" title="Ocultar / Mostrar barra">
                    <div class="button-box">
                        <span class="button-elem">${svgFlechaUiverse}</span>
                        <span class="button-elem">${svgFlechaUiverse}</span>
                    </div>
                </button>
            </div>
        </aside>

        <main class="area-trabajo" id="areaTrabajo">
            <div class="barra-sobre-tabla" id="barraSobreTabla">
                <div class="capsula-izq-tabla" id="capsulaIzqTabla">
                    <button type="button" class="btn-icono-tabla activa" data-view="prepiking" title="Prepiking">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="9" x2="9" y2="21"/></svg>
                    </button>
                    <button type="button" class="btn-icono-tabla" data-view="companero" title="Ver Compañero">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/></svg>
                    </button>
                    <button type="button" class="btn-icono-tabla" data-view="sleeping" title="Sleeping Over">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="19" height="19"><path d="M5 17h14v-5l-2-5H7l-2 5v5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/><path d="M5 12h14"/></svg>
                    </button>
                    <button type="button" class="btn-icono-tabla" data-view="noshow" title="No Show de Hoy">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                    </button>
                    <button type="button" class="btn-icono-tabla" id="btnSinCita" title="Agregar Sin Cita">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" width="18" height="18"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    </button>
                </div>

                <div class="encabezado-centrado">
                    <h1 class="titulo-seccion titulo-asesor-click" id="tituloVista" title="Clic para ir a tus notas y solicitudes">Prepiking · ${ASESOR.nombreCorto}</h1>
                    <div class="subtitulo-centrado" id="relojEnVivo">Cargando hora...</div>
                </div>

                <div class="tira-kpis-der" id="panel-metricas">
                    <span class="kpi-cajita">Normales <strong id="m-normales">0</strong></span>
                    <span class="kpi-cajita">Mant. <strong id="m-mant" style="color:#1d4ed8;">0</strong></span>
                    <span class="kpi-cajita">Garantías <strong id="m-garantias">0</strong></span>
                    <span class="kpi-cajita">Sin cita <strong id="m-sincita">0</strong></span>
                    <span class="kpi-cajita">Asistencias <strong id="m-asis" style="color:var(--color-ok);">0</strong></span>
                    <span class="kpi-cajita">No show <strong id="m-noshow" style="color:var(--color-error);">0</strong></span>
                </div>
            </div>

            <!-- PREPIKING -->
            <section class="tarjeta-panel tabla-zoom" id="vista-prepiking">
                <div class="tabla-scroll">
                    <table>
                        <thead>
                            <tr>
                                <th>Ref.</th><th>Fecha</th><th>Hora</th><th>Folio</th>
                                <th>Cliente</th><th>Vehículo</th><th>Placas</th><th>Servicio</th><th>Tipo</th>
                                <th>Estatus</th><th>Asistencia</th><th>Calificación</th><th>Comentarios</th><th>Acción</th>
                            </tr>
                        </thead>
                        <tbody id="tbody-prepiking">
                            <tr><td colspan="14" style="text-align:center; color:var(--texto-secundario); padding:20px;">Cargando citas de Prepiking...</td></tr>
                        </tbody>
                    </table>
                </div>

                <!-- APARTADO DE NOTAS Y SOLICITUDES DEL ASESOR -->
                <div class="notas-asesor-panel" id="panelNotasAsesor">
                    <div class="notas-asesor-head">
                        <div>
                            <strong class="notas-asesor-titulo">📝 Notas y Solicitudes · ${ASESOR.nombreCorto}</strong>
                            <span class="notas-asesor-sub">Apunta pendientes o dale clic al nombre de un cliente en la tabla para anexar una solicitud que Lepa te recordará antes de entregar.</span>
                        </div>
                        <span class="notas-contador-pill" id="notasContador">0 pendientes</span>
                    </div>

                    <form class="notas-form" id="formNotaAsesor" autocomplete="off">
                        <select id="notaTipoSelect" class="notas-select">
                            <option value="Nota">Nota</option>
                            <option value="Cotizar">Cotizar</option>
                            <option value="Resolver">Resolver</option>
                            <option value="Avisar cliente">Avisar cliente</option>
                            <option value="Garantía">Garantía</option>
                        </select>
                        <select id="notaFolioSelect" class="notas-select notas-select-folio">
                            <option value="">General (sin folio)</option>
                        </select>
                        <input type="text" id="notaTextoInput" class="notas-input" placeholder="Ej. Cotizar balatas delanteras, resolver ruido en freno...">
                        <button type="submit" class="btn-oscuro notas-btn-add">+ Anotar</button>
                    </form>

                    <div class="notas-lista" id="listaNotasAsesor"></div>
                </div>
            </section>

            <!-- SLEEPING OVER -->
            <section class="tarjeta-panel tabla-zoom oculto" id="vista-sleeping">
                <div class="tabla-scroll">
                    <table>
                        <thead>
                            <tr>
                                <th>Ref.</th><th>Fecha</th><th>Hora</th><th>Folio</th>
                                <th>Cliente</th><th>Vehículo</th><th>Placas</th><th>Servicio</th><th>Tipo</th>
                                <th>Estatus</th><th>Asistencia</th><th>Calificación</th><th>Bitácora</th><th>Acción</th>
                            </tr>
                        </thead>
                        <tbody id="tbody-sleeping"></tbody>
                    </table>
                </div>
            </section>

            <!-- VER COMPAÑERO -->
            <section class="tarjeta-panel tabla-zoom oculto" id="vista-companero">
                <div class="tabla-scroll">
                    <table>
                        <thead>
                            <tr>
                                <th>Ref.</th><th>Fecha</th><th>Hora</th><th>Folio</th>
                                <th>Cliente</th><th>Vehículo</th><th>Placas</th><th>Servicio</th><th>Tipo</th>
                                <th>Estatus</th><th>Asistencia</th><th>Calificación</th><th>Comentarios</th>
                            </tr>
                        </thead>
                        <tbody id="tbody-companero"></tbody>
                    </table>
                </div>
            </section>

            <!-- NO SHOW DEL DÍA ACTUAL -->
            <section class="tarjeta-panel tabla-zoom oculto" id="vista-noshow">
                <div class="tabla-scroll">
                    <table>
                        <thead>
                            <tr>
                                <th>Fecha</th><th>Hora</th><th>Folio</th><th>Cliente</th>
                                <th>Vehículo</th><th>Placas</th><th>Servicio</th><th>Registro No Show</th><th>Acción</th>
                            </tr>
                        </thead>
                        <tbody id="tbody-noshow"></tbody>
                    </table>
                </div>
            </section>

            <!-- VENTAS PERDIDAS (DASHBOARD + TABLA CRM) -->
            <section class="tarjeta-panel tabla-zoom oculto" id="vista-perdidas">
                <div class="vp-dashboard" id="vpDashboard">
                    <div class="vp-topbar">
                        <strong style="font-size:0.9rem;">Análisis y Seguimiento de Ventas Perdidas</strong>
                        <select id="vpMesSelect" class="vp-select-mes"></select>
                    </div>
                    <div class="vp-kpis-grid" id="vpKpisGrid"></div>
                    <div class="vp-charts-grid" id="vpChartsGrid"></div>
                </div>

                <div class="tabla-scroll">
                    <table>
                        <thead>
                            <tr>
                                <th>Ref.</th><th>Fecha</th><th>Folio</th><th>Cliente</th><th>Vehículo</th><th>Placas</th>
                                <th>Refacciones / Trabajos Rechazados</th><th>Seguimiento</th><th>Acción</th>
                            </tr>
                        </thead>
                        <tbody id="tbody-perdidas"></tbody>
                    </table>
                </div>
            </section>

            <!-- OBJETIVO -->
            <section class="tarjeta-panel oculto" id="vista-objetivo">
                <h3 style="margin-top:0;">Objetivo Mensual</h3>
                <p style="color:var(--texto-secundario); margin-bottom:0;">
                    Espacio listo para mostrar las metas y avances de ${ASESOR.nombreCorto}.
                </p>
            </section>

            <!-- GRÁFICAS (PRESUPUESTOS, CITAS EFECTIVAS Y NO SHOW DIARIOS) -->
            <section class="tarjeta-panel oculto" id="vista-graficas">
                <div class="vp-dashboard" style="margin-bottom:0;">
                    <div class="vp-topbar">
                        <strong style="font-size:0.95rem;">Mis Gráficas Diarias · ${ASESOR.nombreCorto}</strong>
                        <select id="grafMesSelect" class="vp-select-mes"></select>
                    </div>

                    <div class="vp-chart-box" style="background:var(--fondo-tarjeta);">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                            <div class="vp-chart-title" style="margin:0;">Presupuestos (Refacciones) vs. Ventas Perdidas Registradas</div>
                            <span id="graf-presup-pill" style="font-size:0.74rem; font-weight:700; padding:4px 10px; border-radius:999px; background:var(--fondo-suave); color:var(--texto-principal);">Presupuestos: 0 · V. Perdidas: 0</span>
                        </div>
                        <div style="position:relative; height:240px; width:100%;">
                            <canvas id="chartAsesorPresupuestos"></canvas>
                        </div>
                    </div>

                    <div class="vp-chart-box" style="background:var(--fondo-tarjeta);">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                            <div class="vp-chart-title" style="margin:0;">Citas Efectivas Diarias</div>
                            <span id="graf-efectivas-pill" style="font-size:0.74rem; font-weight:700; padding:4px 10px; border-radius:999px; background:var(--fondo-suave); color:var(--color-ok);">Total mes: 0 · Promedio: 0.0 / día</span>
                        </div>
                        <div style="position:relative; height:240px; width:100%;">
                            <canvas id="chartAsesorEfectivas"></canvas>
                        </div>
                    </div>

                    <div class="vp-chart-box" style="background:var(--fondo-tarjeta);">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                            <div class="vp-chart-title" style="margin:0;">No Show Diarios (A la par de Citas)</div>
                            <span id="graf-noshow-pill" style="font-size:0.74rem; font-weight:700; padding:4px 10px; border-radius:999px; background:var(--fondo-suave); color:var(--color-error);">Total mes: 0 · Promedio: 0.0 / día</span>
                        </div>
                        <div style="position:relative; height:210px; width:100%;">
                            <canvas id="chartAsesorNoShow"></canvas>
                        </div>
                    </div>
                </div>
            </section>

            <!-- TAREAS -->
            <section class="tarjeta-panel oculto" id="vista-tareas">
                <h3 style="margin-top:0;">Tareas</h3>
                <p style="color:var(--texto-secundario); margin-bottom:0;">
                    Espacio listo para gestionar las tareas operativas de ${ASESOR.nombreCorto}.
                </p>
            </section>
        </main>

        <!-- Panel de Configuración (Zoom tabla) -->
        <div class="config-panel oculto" id="configPanel">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <strong style="font-size:0.86rem;">Ajuste de Tabla</strong>
                <button type="button" id="configCerrar" style="background:none; border:none; cursor:pointer;">✕</button>
            </div>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px;">
                <button type="button" class="btn-pildora" id="btnZoomOut" style="padding:4px 12px; font-weight:700;">−</button>
                <span id="zoomLevel" style="font-size:0.86rem; font-weight:700;">100%</span>
                <button type="button" class="btn-pildora" id="btnZoomIn" style="padding:4px 12px; font-weight:700;">+</button>
            </div>
            <button type="button" class="btn-pildora" id="btnZoomReset" style="width:100%; padding:6px; font-size:0.78rem;">Restablecer (100%)</button>
        </div>

        <footer class="riel-inferior" aria-label="Riel de experiencia al cliente">
            <div class="riel-pista" id="railTrack"></div>
        </footer>
    `;
}
// #endregion

// #region 4. MODALES DEL SISTEMA
document.body.insertAdjacentHTML("beforeend", `
    <div id="modalEntregar" class="fondo-modal">
        <div class="caja-modal">
            <h3 style="margin-top:0;">Cierre de Orden</h3>

            <label class="portal-etiqueta">¿Se le ofreció una cotización adicional al cliente?</label>
            <select id="cotizoAdicional" class="portal-campo">
                <option value="">Selecciona...</option>
                <option value="No">No, nada adicional</option>
                <option value="Sí">Sí, se le cotizó</option>
            </select>

            <div id="preguntaAutorizo" class="oculto">
                <label class="portal-etiqueta">¿El cliente AUTORIZÓ la compra? (Al menos una parte)</label>
                <select id="autorizoAlgo" class="portal-campo">
                    <option value="">Selecciona...</option>
                    <option value="Sí">Sí, autorizó (Venta Exitosa)</option>
                    <option value="No">No, RECHAZÓ TODO (Venta Perdida)</option>
                </select>
            </div>

            <div id="camposRechazo" class="oculto" style="background:var(--fondo-pagina); padding:12px; border-radius:12px; margin-top:12px;">
                <div style="font-weight:600; font-size:0.85rem; margin-bottom:8px;">Registro de Venta Perdida 100%</div>
                <div id="listaFilasRechazo"></div>
                <button type="button" id="btnAddFila" class="btn-pildora" style="width:100%; margin-top:6px;">+ Agregar otra pieza rechazada</button>
            </div>

            <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
                <button type="button" id="btnCancelEntregar" class="btn-pildora">Cancelar</button>
                <button type="button" id="btnConfirmEntregar" class="btn-oscuro">Finalizar Entrega</button>
            </div>
        </div>
    </div>

    <div id="modalSeguimiento" class="fondo-modal">
        <div class="caja-modal">
            <h3 style="margin-top:0;">Bitácora Sleeping Over</h3>
            <div id="historialBitacora" style="background:var(--fondo-pagina); padding:10px; border-radius:10px; max-height:190px; overflow-y:auto; margin-bottom:12px; font-size:0.85rem;"></div>
            <label class="portal-etiqueta">Añadir seguimiento (Día de hoy):</label>
            <textarea id="nuevoSeguimientoTexto" rows="3" placeholder="Ej. El cliente no contesta..." style="width:100%; padding:8px; border-radius:10px; border:1px solid var(--borde-suave); margin-bottom:12px;"></textarea>
            <div style="display:flex; justify-content:flex-end; gap:10px;">
                <button type="button" id="btnCancelSeguimiento" class="btn-pildora">Cerrar</button>
                <button type="button" id="btnSaveSeguimiento" class="btn-oscuro">Guardar Seguimiento</button>
            </div>
        </div>
    </div>

    <div id="modalFalla" class="fondo-modal">
        <div class="caja-modal">
            <h3 style="margin-top:0;">Reportar Falla al Administrador</h3>
            <label class="portal-etiqueta">Apartado</label>
            <select id="fallaApartado" class="portal-campo">
                <option value="Prepiking">Prepiking</option>
                <option value="Control de Órdenes">Control de Órdenes</option>
                <option value="Cotización / Presupuesto">Cotización / Presupuesto</option>
                <option value="Sleeping Over">Sleeping Over</option>
                <option value="No Show">No Show</option>
                <option value="Otro">Otro</option>
            </select>

            <label class="portal-etiqueta">Describe la falla</label>
            <textarea id="fallaDescripcion" rows="3" placeholder="Ej. No me carga el presupuesto del folio..." style="width:100%; padding:10px; border-radius:12px; border:1px solid var(--borde-suave); background:var(--fondo-pagina); margin-bottom:14px;"></textarea>

            <div style="display:flex; justify-content:flex-end; gap:10px;">
                <button type="button" id="btnCancelFalla" class="btn-pildora">Cancelar</button>
                <button type="button" id="btnEnviarFalla" class="btn-oscuro">Enviar Reporte</button>
            </div>
        </div>
    </div>

    <div id="modalConfirmNoShow" class="fondo-modal">
        <div class="noshow-card">
            <div class="noshow-header">
                <span class="noshow-icon">
                    <svg fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path clip-rule="evenodd" d="M18 3a1 1 0 00-1.447-.894L8.763 6H5a3 3 0 000 6h.28l1.771 5.316A1 1 0 008 18h1a1 1 0 001-1v-4.382l6.553 3.276A1 1 0 0018 15V3z" fill-rule="evenodd"></path>
                    </svg>
                </span>
                <p class="noshow-alert" style="margin:0;">Confirmar No Show</p>
            </div>

            <p class="noshow-message" id="msgConfirmNoShow">
                ¿Confirmas que esta unidad no asistió a su cita? Podrás regresarla hoy mismo desde tu apartado de No Show si llega tarde.
            </p>

            <div class="noshow-actions">
                <button type="button" class="noshow-btn-confirm" id="btnConfirmNoShowOk">Sí, marcar No Asistió</button>
                <button type="button" class="noshow-btn-cancel" id="btnConfirmNoShowCancel">Cancelar</button>
            </div>
        </div>
    </div>

    <div id="modalSeguimientoVP" class="fondo-modal">
        <div class="caja-modal">
            <h3 style="margin-top:0;">Seguimiento de Venta Perdida</h3>
            <div id="vpResumenCliente" style="font-size:0.82rem; color:var(--texto-secundario); margin-bottom:10px;"></div>

            <div id="vpHistorialNotas" style="background:var(--fondo-pagina); padding:10px; border-radius:10px; max-height:150px; overflow-y:auto; margin-bottom:12px; font-size:0.82rem;"></div>

            <label class="portal-etiqueta" style="margin-top:0;">Estatus del Rescate</label>
            <select id="vpEstatusSelect" class="portal-campo">
                <option value="En seguimiento">En seguimiento (Cliente interesado / pendiente)</option>
                <option value="Recuperada">Recuperada / Vendida</option>
                <option value="Perdida definitiva">Perdida definitiva</option>
            </select>

            <div id="vpOrdenWrap" class="oculto">
                <label class="portal-etiqueta">No. de Orden o Factura (Opcional)</label>
                <input type="text" id="vpOrdenFactura" class="portal-campo" placeholder="Ej. N-18420">
            </div>

            <label class="portal-etiqueta">Nota del contacto (Hoy)</label>
            <textarea id="vpNuevaNota" rows="2" placeholder="Ej. Se llamó al cliente, viene el viernes por balatas..." style="width:100%; padding:8px; border-radius:10px; border:1px solid var(--borde-suave); margin-bottom:14px;"></textarea>

            <div style="display:flex; justify-content:flex-end; gap:10px;">
                <button type="button" id="btnCancelVP" class="btn-pildora">Cerrar</button>
                <button type="button" id="btnGuardarVP" class="btn-oscuro">Guardar Seguimiento</button>
            </div>
        </div>
    </div>

    <div id="modalSolicitudOrden" class="fondo-modal">
        <div class="caja-modal" style="max-width:460px;">
            <h3 style="margin-top:0;">📌 Solicitud / Nota para esta orden</h3>
            <div id="solResumenOrden" style="font-size:0.82rem; color:var(--texto-secundario); margin-bottom:10px;"></div>

            <label class="portal-etiqueta" style="margin-top:0;">Tipo de solicitud</label>
            <div class="sol-chips-tipo" id="solChipsTipo">
                <button type="button" class="sol-chip activo" data-tipo="Cotizar">Cotizar</button>
                <button type="button" class="sol-chip" data-tipo="Resolver">Resolver</button>
                <button type="button" class="sol-chip" data-tipo="Avisar cliente">Avisar cliente</button>
                <button type="button" class="sol-chip" data-tipo="Garantía">Garantía</button>
                <button type="button" class="sol-chip" data-tipo="Pendiente">Pendiente</button>
            </div>

            <label class="portal-etiqueta">¿Qué hay que revisar o hacer antes de entregar?</label>
            <textarea id="solTextoInput" rows="3" placeholder="Ej. Cotizar balatas delanteras y confirmar si autoriza antes de entregar..." style="width:100%; padding:10px; border-radius:12px; border:1px solid var(--borde-suave); background:var(--fondo-pagina); margin-bottom:14px;"></textarea>

            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <button type="button" id="btnQuitarSol" class="btn-pildora oculto" style="color:var(--color-error); border-color:var(--color-error);">✓ Marcar resuelta</button>
                <div style="display:flex; gap:8px; margin-left:auto;">
                    <button type="button" id="btnCancelSol" class="btn-pildora">Cancelar</button>
                    <button type="button" id="btnGuardarSol" class="btn-oscuro">Guardar Solicitud</button>
                </div>
            </div>
        </div>
    </div>

    <datalist id="dictPiezas"></datalist>
`);
// #endregion

// #region 5. CONTROL DE NAVEGACIÓN, ZOOM, RELOJ Y LEPA

// #region 5.1 NAVEGACIÓN ENTRE VISTAS Y MENÚ RETRAÍBLE
const titulosPorVista = {
    prepiking: `Prepiking · ${ASESOR.nombreCorto}`,
    sleeping: `Sleeping Over · ${ASESOR.nombreCorto}`,
    companero: `Agenda de ${ASESOR.nombreCompaneroCorto}`,
    noshow: `No Show (Hoy) · ${ASESOR.nombreCorto}`,
    perdidas: `Ventas Perdidas · ${ASESOR.nombreCorto}`,
    objetivo: `Objetivo · ${ASESOR.nombreCorto}`,
    graficas: `Gráficas · ${ASESOR.nombreCorto}`,
    tareas: `Tareas · ${ASESOR.nombreCorto}`
};

// Navegación multi-página en la misma pestaña para liberar 100% de RAM en PCs de 4 GB
document.getElementById("btnIrOrdenesAsesor")?.addEventListener("click", () => {
    sessionStorage.setItem("hyundai_ordenes_sesion", JSON.stringify({
        clave: ASESOR.clave || ASESOR.id,
        nombre: ASESOR.nombreCorto,
        rol: "Asesor",
        esAdmin: false,
        esRefacciones: false,
        modoCitas: false,
        secciones: ["N", "S", "V", "A"],
        seccionesPedido: ["N"],
        filtrarPorAsesor: ASESOR.id,
        volverUrl: window.location.href,
        volverTexto: "Prepiking"
    }));
    window.location.href = "ordenes.html";
});

let historialSuscrito = false;
function asegurarHistorialCompletado() {
    if (historialSuscrito) return;
    historialSuscrito = true;
    onValue(ref(db, "historial_completado"), (snapshot) => {
        datosHistorialCache = snapshot.val() || {};
        if (vistaActual === "perdidas") renderizarVentasPerdidas();
        if (vistaActual === "graficas") renderizarGraficasAsesor();
        if (lepaAsesorLista) actualizarDatosLepa(datosCitasCache, datosHistorialCache);
    });
}

let comisionesSuscritas = false;
function asegurarComisionesApp() {
    if (comisionesSuscritas) return;
    comisionesSuscritas = true;
    onSnapshot(collection(dbFirestore, "comisiones_app"), (snapshot) => {
        const live = { caratula: {}, kpi_config: {}, kpi_data: {}, kpi_lineas_data: {}, servicios_data: {}, historial_auditorias: {} };
        snapshot.forEach(doc => {
            const d = doc.data()?.datos || {};
            if (doc.id === "datos_caratula") live.caratula = d;
            if (doc.id === "kpi_config") live.kpi_config = d;
            if (doc.id === "kpi_data") live.kpi_data = d;
            if (doc.id === "kpi_lineas_data") live.kpi_lineas_data = d;
            if (doc.id === "servicios_data") live.servicios_data = d;
            if (doc.id === "historial_auditorias") live.historial_auditorias = d;
        });
        datosComisionesCache = live;
        if (vistaActual === "objetivo") renderizarObjetivosAsesor();
    }, (error) => {
        console.error("Error leyendo comisiones_app:", error);
    });
}

function cambiarVista(vista) {
    vistaActual = vista;
    const esVistaOperativa = ["prepiking", "companero", "sleeping", "noshow"].includes(vista);

    document.querySelectorAll(".action[data-view]").forEach(btn => {
        btn.classList.toggle("activa", btn.dataset.view === vista || (esVistaOperativa && btn.dataset.view === "prepiking"));
    });
    document.querySelectorAll(".btn-icono-tabla[data-view]").forEach(btn => {
        btn.classList.toggle("activa", btn.dataset.view === vista);
    });

    document.getElementById("capsulaIzqTabla").classList.toggle("oculto", !esVistaOperativa);
    document.getElementById("panel-metricas").classList.toggle("oculto", !esVistaOperativa);

    document.querySelectorAll('[id^="vista-"]').forEach(sec => sec.classList.add("oculto"));
    document.getElementById(`vista-${vista}`)?.classList.remove("oculto");
    document.getElementById("tituloVista").innerText = titulosPorVista[vista] || ASESOR.nombreCorto;

    // Lazy Render & Lazy Data: solo dibuja la pestaña visible actualmente
    if (esVistaOperativa) {
        renderizarTablasAsesor();
    } else if (vista === "graficas") {
        asegurarHistorialCompletado();
        setTimeout(() => renderizarGraficasAsesor(), 40);
    } else if (vista === "perdidas") {
        asegurarHistorialCompletado();
        renderizarVentasPerdidas();
    } else if (vista === "objetivo") {
        asegurarComisionesApp();
        renderizarObjetivosAsesor();
    }

    actualizarKPIsPorVista();
}

document.querySelectorAll("[data-view]").forEach(el => {
    el.addEventListener("click", () => cambiarVista(el.dataset.view));
});

const dockMenu = document.getElementById("dockMenu");
const areaTrabajo = document.getElementById("areaTrabajo");
document.getElementById("btnToggleDock").addEventListener("click", () => {
    const escondido = dockMenu.classList.toggle("escondido");
    areaTrabajo.classList.toggle("dock-oculto", escondido);
});
// #endregion

// #region 5.2 ZOOM DE TABLA, RELOJ, RIEL E INICIO DE LEPA
const configPanel = document.getElementById("configPanel");
document.getElementById("btnConfigTabla").addEventListener("click", () => configPanel.classList.toggle("oculto"));
document.getElementById("configCerrar").addEventListener("click", () => configPanel.classList.add("oculto"));

let currentZoom = parseFloat(localStorage.getItem("tableFontSizeGlobal")) || 0.80;
function applyZoom() {
    document.documentElement.style.setProperty("--table-font-size", currentZoom.toFixed(2) + "rem");
    document.getElementById("zoomLevel").innerText = Math.round((currentZoom / 0.80) * 100) + "%";
}
applyZoom();

document.getElementById("btnZoomIn").addEventListener("click", () => {
    if (currentZoom < 1.25) { currentZoom += 0.06; localStorage.setItem("tableFontSizeGlobal", currentZoom.toFixed(2)); applyZoom(); }
});
document.getElementById("btnZoomOut").addEventListener("click", () => {
    if (currentZoom > 0.60) { currentZoom -= 0.06; localStorage.setItem("tableFontSizeGlobal", currentZoom.toFixed(2)); applyZoom(); }
});
document.getElementById("btnZoomReset").addEventListener("click", () => {
    currentZoom = 0.80; localStorage.setItem("tableFontSizeGlobal", "0.80"); applyZoom();
});

function actualizarReloj() {
    const ahora = new Date();
    document.getElementById("relojEnVivo").innerText =
        ahora.toLocaleDateString("es-MX", { weekday: "long", day: "2-digit", month: "short" }) +
        " · " +
        ahora.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
setInterval(actualizarReloj, 1000);
actualizarReloj();

document.getElementById("railTrack").innerHTML =
    `<span>✦ ${frasesExperiencia[Math.floor(Math.random() * frasesExperiencia.length)]}</span>`;

document.getElementById("btnMensajesTallerAsesor")?.addEventListener("click", abrirBandejaAsesor);

setTimeout(() => {
    iniciarMensajeriaAsesor({ db, asesorId: ASESOR.id, asesorNombre: ASESOR.nombreCorto });
}, 1400);

let lepaAsesorLista = false;
setTimeout(() => {
    iniciarLepa(ASESOR);
    lepaAsesorLista = true;
    if (Object.keys(datosCitasCache).length > 0) {
        actualizarDatosLepa(datosCitasCache, datosHistorialCache);
    }
}, 2200);

// Cargar migracion.js (Firestore Refacciones) de forma diferida para no frenar el arranque en Celeron
setTimeout(() => {
    import("./migracion.js").then(() => {
        if (typeof window.suscribirCotizacionesRefacciones === "function") {
            window.suscribirCotizacionesRefacciones(() => {
                if (Object.keys(datosCitasCache).length > 0) renderizarTablasAsesor();
                if (vistaActual === "perdidas") renderizarVentasPerdidas();
                if (vistaActual === "graficas") renderizarGraficasAsesor();
                if (lepaAsesorLista) notificarCotizacionesLepa();
            });
        }
    }).catch(err => console.warn("No se pudo cargar migracion.js:", err));
}, 1800);
// #endregion

// #endregion

// #region 6. LECTURA DE FIREBASE EN TIEMPO REAL
const CACHE_CITAS_KEY = "hyundai_cache_citas_v1";
let datosComisionesCache = {
    caratula: {},
    kpi_config: {},
    kpi_data: {},
    kpi_lineas_data: {},
    servicios_data: {},
    historial_auditorias: {}
};

// 1. Pintado instantáneo desde caché local (evita los 3 segundos de espera inicial)
try {
    const cacheLocal = localStorage.getItem(CACHE_CITAS_KEY);
    if (cacheLocal) {
        datosCitasCache = JSON.parse(cacheLocal) || {};
        if (Object.keys(datosCitasCache).length > 0) {
            renderizarTablasAsesor();
        }
    }
} catch { /* sin caché previa */ }

// 2. Prioridad 1: citas_diarias en tiempo real
onValue(ref(db, "citas_diarias"), (snapshot) => {
    datosCitasCache = snapshot.val() || {};
    try { localStorage.setItem(CACHE_CITAS_KEY, JSON.stringify(datosCitasCache)); } catch { /* cuota llena */ }
    renderizarTablasAsesor();
    if (vistaActual === "graficas") renderizarGraficasAsesor();
    if (vistaActual === "perdidas") renderizarVentasPerdidas();
    if (lepaAsesorLista) actualizarDatosLepa(datosCitasCache, datosHistorialCache);
    // Verificación automática ultra-ligera de llegadas de órdenes citadas
    sincronizarVerificadorLlegadas(datosCitasCache, db);
}, (error) => {
    console.error("Error leyendo citas_diarias:", error);
    document.getElementById("tbody-prepiking").innerHTML =
        `<tr><td colspan="14" style="text-align:center; color:#b83227; padding:18px;">Error al conectar con Firebase: ${error.message}</td></tr>`;
});

// 3. Prioridad 2 (solo datos ligeros del arranque; Órdenes, Historial y Comisiones se cargan bajo demanda)
setTimeout(() => {
    get(ref(db, `${ASESOR.rutaDiccionario}/dict_piezas`)).then((snap) => {
        listaAprendizajePiezas = snap.val() || ["Frenos", "Llantas", "Batería"];
        document.getElementById("dictPiezas").innerHTML = listaAprendizajePiezas.map(p => `<option value="${p}">`).join("");
    }).catch(() => {});

    onValue(ref(db, `notas_asesor/${ASESOR.id}`), (snap) => {
        notasAsesorCache = snap.val() || {};
        renderizarNotasAsesor();
    });
}, 1200);
// #endregion

// #region 7. MOTOR DE RENDERIZADO

// #region 7.1 UTILIDADES, DETECTOR DE SERVICIO Y KPIS DINÁMICOS
const OPCIONES_TIPO_SERVICIO = [
    "Mant. 10k", "Mant. 20k", "Mant. 30k", "Mant. 40k", "Mant. 50k",
    "Mant. 60k", "Mant. 70k", "Mant. 80k", "Mant. 90k", "Mant. 100k+",
    "Mant. Otro", "Reparación", "Diagnóstico"
];

function detectarTipoServicio(cita) {
    if (!cita) return "";
    if (cita.tipo_servicio) return cita.tipo_servicio;

    const ase = String(cita.Asesor || "").toUpperCase();
    const tipoIng = String(cita.tipo_ingreso || "").toUpperCase();
    if (ase.includes("GARANT") || tipoIng.includes("GARANT")) return "Reparación";

    const txt = String(cita.Servicio || "").toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    // Detectar kilometraje de mantenimiento (ej. 10,000 / 20000 / 80,000 / 110,000)
    const matchKm = txt.match(/\b(\d{2,3})[,.]?000\b/);
    if (matchKm) {
        const km = parseInt(matchKm[1], 10);
        if (km >= 100) return "Mant. 100k+";
        if (km >= 10 && km <= 90 && km % 10 === 0) return `Mant. ${km}k`;
        return "Mant. Otro";
    }

    if (txt.includes("MANTENIMIENTO")) return "Mant. Otro";
    if (txt.includes("DIAGNOSTICO")) return "Diagnóstico";
    if (txt.includes("REPARACION") || txt.includes("INSTALACION") || txt.includes("INSTALAR")) return "Reparación";

    return "";
}

function construirSelectTipo(cita) {
    const actual = detectarTipoServicio(cita);
    const esMant = actual.startsWith("Mant.");
    const colorEstilo = esMant
        ? "color:#1d4ed8; font-weight:700;"
        : (actual === "Reparación" ? "color:#b7791f; font-weight:600;" : "color:var(--texto-principal);");

    const opts = `<option value="">Sin definir...</option>` +
        OPCIONES_TIPO_SERVICIO.map(op => `<option value="${op}" ${actual === op ? "selected" : ""}>${op}</option>`).join("");

    return `<select class="sel-tipo-servicio" data-folio="${cita.Folio}" style="max-width:112px; ${colorEstilo}">${opts}</select>`;
}

function fechaAEntero(fechaStr) {
    if (!fechaStr || typeof fechaStr !== "string") return 0;
    const p = fechaStr.split("/");
    if (p.length !== 3) return 0;
    return parseInt(`${p[2]}${p[1].padStart(2, "0")}${p[0].padStart(2, "0")}`, 10) || 0;
}

function fechaCorta(fechaStr) {
    if (!fechaStr || typeof fechaStr !== "string") return "";
    const p = fechaStr.split("/");
    return p.length >= 2 ? `${p[0]}/${p[1]}` : fechaStr;
}

function obtenerFechaLocalISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

function escaparHtmlAsesor(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function renderBotonRefacciones(vin, fechaCita = "", modo = "dia") {
    const vinLimpio = String(vin || "").trim().toUpperCase();
    if (!vinLimpio || vinLimpio === "S/V" || vinLimpio === "N/A" || vinLimpio === "-") return "";
    if (typeof window.tieneCotizacionVin !== "function" || !window.tieneCotizacionVin(vinLimpio, fechaCita, modo)) return "";
    const vinSeguro = vinLimpio.replace(/[^A-Z0-9-]/g, "");
    return `<button type="button" class="btn-refacciones" title="Ver Presupuesto de Refacciones (del día)" onclick="window.abrirPresupuesto('${vinSeguro}', this)">${svgIconoRefacciones}</button>`;
}

function renderCeldaClienteConSolicitud(cita) {
    const sol = cita.solicitud_asesor;
    const activa = sol && !sol.revisada && sol.texto;
    const badge = activa
        ? `<div class="badge-solicitud-fila" title="${escaparHtmlAsesor(sol.texto)}">📌 ${escaparHtmlAsesor(sol.tipo || "Solicitud")}: ${escaparHtmlAsesor(sol.texto)}</div>`
        : "";
    return `
        <button type="button" class="btn-nombre-solicitud" data-folio="${escaparHtmlAsesor(cita.Folio)}" title="Clic para anexar o ver solicitud / nota de esta orden">
            ${escaparHtmlAsesor(cita.Cliente || "Sin nombre")}
        </button>
        ${badge}
    `;
}

function autoAjustarTextarea(el) {
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
}

function actualizarKPIsPorVista() {
    const datosFull = Object.values(datosCitasCache).filter(c => c && c.Fecha);
    if (datosFull.length === 0) return;

    const maxDateStr = datosFull
        .map(c => ({ o: c.Fecha, v: fechaAEntero(c.Fecha) }))
        .sort((a, b) => b.v - a.v)[0].o;

    const idObjetivo = vistaActual === "companero" ? ASESOR.companero : ASESOR.id;
    const citasHoy = datosFull.filter(c => c.Asesor && c.Asesor.toUpperCase().includes(idObjetivo) && c.Fecha === maxDateStr);

    let gHoy = 0, scHoy = 0, normHoy = 0, mantHoy = 0, asisHoy = 0, noHoy = 0;
    citasHoy.forEach(c => {
        if ((c.Asesor || "").includes("GARANTÍA")) gHoy++;
        else if (c.tipo_ingreso === "Sin Cita") scHoy++;
        else normHoy++;

        if (detectarTipoServicio(c).startsWith("Mant.")) mantHoy++;
        if (c.asistio === "Sí") asisHoy++;
        if (c.asistio === "No") noHoy++;
    });

    document.getElementById("m-normales").innerText = normHoy;
    const elMant = document.getElementById("m-mant");
    if (elMant) elMant.innerText = mantHoy;
    document.getElementById("m-garantias").innerText = gHoy;
    document.getElementById("m-sincita").innerText = scHoy;
    document.getElementById("m-asis").innerText = asisHoy;
    document.getElementById("m-noshow").innerText = noHoy;
}
// #endregion

// #region 7.2 TABLAS OPERATIVAS (PREPIKING, SLEEPING, COMPAÑERO Y NO SHOW)
function renderizarTablasAsesor() {
    const tbodyPrepiking = document.getElementById("tbody-prepiking");
    const tbodySleep = document.getElementById("tbody-sleeping");
    const tbodyComp = document.getElementById("tbody-companero");
    const tbodyNoShow = document.getElementById("tbody-noshow");

    const datosFull = Object.values(datosCitasCache).filter(c => c && c.Fecha);
    if (datosFull.length === 0) {
        tbodyPrepiking.innerHTML = `<tr><td colspan="14" style="text-align:center; color:var(--texto-secundario); padding:20px;">No hay citas registradas en la base de datos.</td></tr>`;
        tbodySleep.innerHTML = "";
        tbodyComp.innerHTML = "";
        tbodyNoShow.innerHTML = "";
        return;
    }

    const maxDateStr = datosFull
        .map(c => ({ o: c.Fecha, v: fechaAEntero(c.Fecha) }))
        .sort((a, b) => b.v - a.v)[0].o;

    actualizarKPIsPorVista();

    const citasActivas = datosFull.filter(c => !c.oculto && c.asistio !== "No");
    const misCitasActivas = citasActivas.filter(c => c.Asesor && c.Asesor.toUpperCase().includes(ASESOR.id));
    let arrPrepiking = misCitasActivas.filter(c => c.Fecha === maxDateStr).sort((a, b) => (a.Hora || "").localeCompare(b.Hora || ""));

    if (arrPrepiking.length === 0 && misCitasActivas.length > 0) {
        arrPrepiking = [...misCitasActivas].sort((a, b) => (a.Hora || "").localeCompare(b.Hora || ""));
    }

    const arrSleep = misCitasActivas
        .filter(c => c.Fecha !== maxDateStr && !arrPrepiking.includes(c))
        .sort((a, b) => {
            const cmp = fechaAEntero(a.Fecha) - fechaAEntero(b.Fecha);
            return cmp !== 0 ? cmp : (a.Hora || "").localeCompare(b.Hora || "");
        });

    const citasCompanero = citasActivas
        .filter(c => c.Asesor && c.Asesor.toUpperCase().includes(ASESOR.companero) && c.Fecha === maxDateStr)
        .sort((a, b) => (a.Hora || "").localeCompare(b.Hora || ""));

    const misNoShowHoy = datosFull
        .filter(c => !c.oculto && c.asistio === "No" && c.Fecha === maxDateStr && c.Asesor && c.Asesor.toUpperCase().includes(ASESOR.id))
        .sort((a, b) => (a.Hora || "").localeCompare(b.Hora || ""));

    const btnEntregarHTML = (folio) => `
        <div style="display:inline-flex; align-items:center; gap:5px;">
            <button type="button" class="btn-msg-taller" data-folio="${folio}" title="Mensaje oficial de Lepa al Técnico / Taller">💬</button>
            <button type="button" class="btn-entregar-min btn-abrir-modal" data-folio="${folio}" title="Finalizar entrega">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" width="13" height="13"><polyline points="20 6 9 17 4 12"/></svg>
                <span>Entregar</span>
            </button>
        </div>
    `;

    // Renderizado perezoso (Modo PC Ligera): solo construye el DOM de la pestaña visible
    if (vistaActual === "prepiking") {
        tbodyPrepiking.innerHTML = arrPrepiking.length === 0
            ? `<tr><td colspan="14" style="text-align:center; color:var(--texto-secundario); padding:20px;">Sin citas activas para ${ASESOR.nombreCorto}.</td></tr>`
            : arrPrepiking.map(cita => {
                const btnCotiza = renderBotonRefacciones(cita.VIN, cita.Fecha, "dia");
                const clsAsistio = cita.asistio === "Sí" ? 'class="fila-asistio"' : "";
                return `
                    <tr ${clsAsistio}>
                        <td style="text-align:center;">${btnCotiza}</td>
                        <td>${fechaCorta(cita.Fecha)}</td>
                        <td><strong>${cita.Hora || ""}</strong></td>
                        <td>${cita.Folio}</td>
                        <td>${renderCeldaClienteConSolicitud(cita)}</td>
                        <td><strong>${cita.Vehiculo || ""}</strong></td>
                        <td><input type="text" class="inp-placas" data-folio="${cita.Folio}" value="${cita.Placas || ""}" style="width:86px; text-align:center;"></td>
                        <td>${cita.Servicio || ""}</td>
                        <td>${construirSelectTipo(cita)}</td>
                        <td style="text-align:center; color:var(--texto-secundario);">${cita.estatus || "—"}</td>
                        <td>
                            <select class="sel-asistencia" data-folio="${cita.Folio}" data-cliente="${cita.Cliente || ""}" data-prev="${cita.asistio || ""}" data-hora="${cita.Hora || ""}">
                                <option value="">Pendiente...</option>
                                <option value="Sí" ${cita.asistio === "Sí" ? "selected" : ""}>Sí Asistió</option>
                                <option value="No" ${cita.asistio === "No" ? "selected" : ""}>No Asistió</option>
                            </select>
                        </td>
                        <td>
                            <select class="sel-calif" data-folio="${cita.Folio}" ${cita.asistio !== "Sí" ? "disabled" : ""}>
                                <option value="">Calificar...</option>
                                <option value="molesto" ${cita.calif === "molesto" ? "selected" : ""}>Molesto</option>
                                <option value="dudoso" ${cita.calif === "dudoso" ? "selected" : ""}>Dudoso</option>
                                <option value="contento" ${cita.calif === "contento" ? "selected" : ""}>Contento</option>
                                <option value="excelente" ${cita.calif === "excelente" ? "selected" : ""}>Excelente</option>
                            </select>
                        </td>
                        <td><textarea rows="1" class="inp-comentario textarea-comentario" data-folio="${cita.Folio}" placeholder="Escribe aquí...">${cita.comentarios || ""}</textarea></td>
                        <td>${btnEntregarHTML(cita.Folio)}</td>
                    </tr>
                `;
            }).join("");
    } else if (vistaActual === "sleeping") {
        tbodySleep.innerHTML = arrSleep.map(cita => {
            const sinSegReciente = !cita.ultimo_seguimiento_ts || (Date.now() - cita.ultimo_seguimiento_ts) > 86400000;
            const btnCotiza = renderBotonRefacciones(cita.VIN, cita.Fecha, "sleeping");
            const clsAsistio = cita.asistio === "Sí" ? 'class="fila-asistio"' : 'style="background:#faf8f2;"';
            return `
                <tr ${clsAsistio}>
                    <td style="text-align:center;">${btnCotiza}</td>
                    <td>${fechaCorta(cita.Fecha)}</td>
                    <td><strong>${cita.Hora || ""}</strong></td>
                    <td>${cita.Folio}</td>
                    <td>${renderCeldaClienteConSolicitud(cita)}</td>
                    <td><strong>${cita.Vehiculo || ""}</strong></td>
                    <td><input type="text" class="inp-placas" data-folio="${cita.Folio}" value="${cita.Placas || ""}" style="width:86px; text-align:center;"></td>
                    <td>${cita.Servicio || ""}</td>
                    <td>${construirSelectTipo(cita)}</td>
                    <td style="text-align:center; color:var(--texto-secundario);">${cita.estatus || "—"}</td>
                    <td>
                        <select class="sel-asistencia" data-folio="${cita.Folio}" data-cliente="${cita.Cliente || ""}" data-prev="${cita.asistio || ""}" data-hora="${cita.Hora || ""}">
                            <option value="">Pendiente...</option>
                            <option value="Sí" ${cita.asistio === "Sí" ? "selected" : ""}>Sí Asistió</option>
                            <option value="No" ${cita.asistio === "No" ? "selected" : ""}>No Asistió</option>
                        </select>
                    </td>
                    <td>
                        <select class="sel-calif" data-folio="${cita.Folio}" ${cita.asistio !== "Sí" ? "disabled" : ""}>
                            <option value="">Calificar...</option>
                            <option value="molesto" ${cita.calif === "molesto" ? "selected" : ""}>Molesto</option>
                            <option value="dudoso" ${cita.calif === "dudoso" ? "selected" : ""}>Dudoso</option>
                            <option value="contento" ${cita.calif === "contento" ? "selected" : ""}>Contento</option>
                            <option value="excelente" ${cita.calif === "excelente" ? "selected" : ""}>Excelente</option>
                        </select>
                    </td>
                    <td><button type="button" class="btn-pildora btn-seguimiento" data-folio="${cita.Folio}" style="padding:5px 12px; font-size:0.76rem; ${sinSegReciente ? "border-color:#b83227; color:#b83227; font-weight:700;" : ""}">Bitácora</button></td>
                    <td>${btnEntregarHTML(cita.Folio)}</td>
                </tr>
            `;
        }).join("");
    } else if (vistaActual === "companero") {
        tbodyComp.innerHTML = citasCompanero.map(cita => {
            const btnCotiza = renderBotonRefacciones(cita.VIN, cita.Fecha, "dia");
            const clsAsistio = cita.asistio === "Sí" ? 'class="fila-asistio"' : "";
            const tipoDet = detectarTipoServicio(cita) || "—";
            return `
                <tr ${clsAsistio}>
                    <td style="text-align:center;">${btnCotiza}</td>
                    <td>${fechaCorta(cita.Fecha)}</td>
                    <td><strong>${cita.Hora || ""}</strong></td>
                    <td>${cita.Folio}</td>
                    <td>${cita.Cliente || ""}</td>
                    <td><strong>${cita.Vehiculo || ""}</strong></td>
                    <td><strong>${cita.Placas || "S/P"}</strong></td>
                    <td>${cita.Servicio || ""}</td>
                    <td><strong>${tipoDet}</strong></td>
                    <td style="text-align:center; color:var(--texto-secundario);">${cita.estatus || "—"}</td>
                    <td>${cita.asistio || "Pendiente"}</td>
                    <td>${cita.calif ? cita.calif.toUpperCase() : "Sin calificar"}</td>
                    <td>${cita.comentarios || "-"}</td>
                </tr>
            `;
        }).join("");
    } else if (vistaActual === "noshow") {
        tbodyNoShow.innerHTML = misNoShowHoy.length === 0
            ? `<tr><td colspan="9" style="text-align:center; color:var(--texto-secundario); padding:20px;">Sin No Show registrados hoy (${fechaCorta(maxDateStr)}).</td></tr>`
            : misNoShowHoy.map(cita => `
                <tr>
                    <td>${fechaCorta(cita.Fecha)}</td>
                    <td><strong>${cita.Hora || ""}</strong></td>
                    <td>${cita.Folio}</td>
                    <td>${cita.Cliente || ""}</td>
                    <td><strong>${cita.Vehiculo || ""}</strong></td>
                    <td><strong>${cita.Placas || "S/P"}</strong></td>
                    <td>${cita.Servicio || ""}</td>
                    <td style="color:var(--color-error); font-weight:600;">${cita.fechaHoraNoShow || "Registrado"}</td>
                    <td><button type="button" class="btn-pildora btn-regresar-noshow" data-folio="${cita.Folio}" style="padding:5px 12px; font-size:0.76rem;">↩ Regresar a Prepiking</button></td>
                </tr>
            `).join("");
    }

    document.querySelectorAll(".textarea-comentario").forEach(autoAjustarTextarea);
    actualizarSelectorFoliosNotas([...arrPrepiking, ...arrSleep]);
    asignarEventosTabla();
}

function actualizarSelectorFoliosNotas(citasActivasLista) {
    const sel = document.getElementById("notaFolioSelect");
    if (!sel) return;
    const prev = sel.value;
    const opciones = citasActivasLista.map(c =>
        `<option value="${escaparHtmlAsesor(c.Folio)}">${escaparHtmlAsesor(c.Folio)} · ${escaparHtmlAsesor((c.Cliente || "").slice(0, 22))}</option>`
    ).join("");
    sel.innerHTML = `<option value="">General (sin folio)</option>${opciones}`;
    if (prev && sel.querySelector(`option[value="${prev}"]`)) sel.value = prev;
}

function renderizarNotasAsesor() {
    const listaEl = document.getElementById("listaNotasAsesor");
    const contEl = document.getElementById("notasContador");
    if (!listaEl) return;

    const notas = Object.values(notasAsesorCache)
        .filter(n => n && n.texto)
        .sort((a, b) => Number(Boolean(a.hecha)) - Number(Boolean(b.hecha)) || (b.ts || 0) - (a.ts || 0));

    const pendientes = notas.filter(n => !n.hecha).length;
    if (contEl) {
        contEl.innerText = pendientes === 1 ? "1 pendiente" : `${pendientes} pendientes`;
        contEl.classList.toggle("tiene-pendientes", pendientes > 0);
    }

    if (notas.length === 0) {
        listaEl.innerHTML = `<div class="notas-vacio">Todavía no hay notas. Escribe arriba algún pendiente del día o da clic en el nombre de un cliente en la tabla.</div>`;
        return;
    }

    listaEl.innerHTML = notas.map(n => {
        const folioChip = n.folio ? `<span class="nota-folio-tag">Folio ${escaparHtmlAsesor(n.folio)}${n.cliente ? ` · ${escaparHtmlAsesor(n.cliente)}` : ""}</span>` : "";
        return `
            <div class="nota-item ${n.hecha ? "hecha" : ""}">
                <button type="button" class="nota-check-btn" data-id="${n.id}" title="${n.hecha ? "Marcar pendiente" : "Marcar lista"}">${n.hecha ? "✓" : ""}</button>
                <div class="nota-contenido">
                    <div class="nota-meta-row">
                        <span class="nota-tipo-tag">${escaparHtmlAsesor(n.tipo || "Nota")}</span>
                        ${folioChip}
                        <span class="nota-fecha">${escaparHtmlAsesor(n.fechaStr || "")}</span>
                    </div>
                    <div class="nota-texto">${escaparHtmlAsesor(n.texto)}</div>
                </div>
                <button type="button" class="nota-del-btn" data-id="${n.id}" title="Eliminar nota">✕</button>
            </div>
        `;
    }).join("");
}
// #endregion

// #region 7.3 DASHBOARD Y NORMALIZADOR DE VENTAS PERDIDAS (MINI CRM)
function normalizarMotivoVP(texto = "") {
    const t = texto.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (t.includes("NO HAY") || t.includes("NO HABIA") || t.includes("REFACCION") || t.includes("EXISTENCIA") || t.includes("BACKORDER")) {
        return "Sin existencia en Refacciones";
    }
    if (t.includes("PRESUPUESTO") || t.includes("DINERO") || t.includes("PRECIO") || t.includes("CARO")) {
        return "Falta de presupuesto";
    }
    if (t.includes("TIEMPO")) return "Falta de tiempo";
    if (t.includes("QUISO") || t.includes("MOMENTO") || t.includes("CONSULTA") || t.includes("POSPUSO") || t.includes("DESPUES")) {
        return "Cliente lo pospuso";
    }
    return "Otro";
}

function normalizarPiezaVP(texto = "", categoriaGuardada = "") {
    if (categoriaGuardada) return categoriaGuardada;
    const t = texto.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (t.includes("BALATA") || t.includes("FRENO") || t.includes("DISCO")) return "Frenos / Balatas";
    if (t.includes("LLANTA") || t.includes("NEUMATICO")) return "Llantas";
    if (t.includes("BATERIA") || t.includes("ACUMULADOR")) return "Batería";
    if (t.includes("AMORTIGUADOR") || t.includes("HORQUILLA") || t.includes("SUSPENSION")) return "Suspensión";
    if (t.includes("BANDA")) return "Bandas";
    if (t.includes("FILTRO") || t.includes("ACEITE") || t.includes("BUJIA")) return "Mantenimiento";
    return texto.trim() ? texto.trim().toUpperCase() : "Otro";
}

function normalizarModeloVP(vehiculo = "") {
    const v = vehiculo.toUpperCase();
    if (v.includes("CRETA GRAND")) return "CRETA GRAND";
    if (v.includes("CRETA")) return "CRETA";
    if (v.includes("HB20")) return "HB20";
    if (v.includes("GRAND") && v.includes("10")) return "GRAND i10";
    if (v.includes("TUCSON")) return "TUCSON";
    if (v.includes("ELANTRA")) return "ELANTRA";
    if (v.includes("ACCENT")) return "ACCENT";
    if (v.includes("SANTA FE")) return "SANTA FE";
    if (v.includes("PALISADE")) return "PALISADE";
    if (v.includes("SEDAN")) return "SEDÁN";
    return v.split(" ")[0] || "OTRO";
}

function renderBarrasHTML(mapaConteo, totalBase, esAlerta = false) {
    const ordenado = Object.entries(mapaConteo).sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (ordenado.length === 0) return `<div style="font-size:0.76rem; color:var(--texto-secundario);">Sin registros en este periodo.</div>`;
    const maxVal = ordenado[0][1] || 1;
    return ordenado.map(([nombre, cant]) => {
        const pct = totalBase > 0 ? Math.round((cant / totalBase) * 100) : 0;
        const ancho = Math.round((cant / maxVal) * 100);
        return `
            <div class="vp-bar-row">
                <div class="vp-bar-meta">
                    <span>${nombre}</span>
                    <strong>${cant} (${pct}%)</strong>
                </div>
                <div class="vp-bar-track">
                    <div class="vp-bar-fill ${esAlerta ? "alerta" : ""}" style="width:${ancho}%;"></div>
                </div>
            </div>
        `;
    }).join("");
}

function renderizarVentasPerdidas() {
    const tbodyVentas = document.getElementById("tbody-perdidas");
    const selectMes = document.getElementById("vpMesSelect");
    const kpisGrid = document.getElementById("vpKpisGrid");
    const chartsGrid = document.getElementById("vpChartsGrid");
    if (!tbodyVentas || !selectMes) return;
    tbodyVentas.innerHTML = "";

    const todas = Object.entries(datosHistorialCache)
        .map(([key, c]) => ({ ...c, _idKey: key }))
        .filter(c => c && c.Fecha && c.Asesor && c.Asesor.toUpperCase().includes(ASESOR.id) && Array.isArray(c.venta_perdida_array) && c.venta_perdida_array.length > 0)
        .sort((a, b) => (b.timestampEntrega || 0) - (a.timestampEntrega || 0));

    const mesesSet = new Set(todas.map(c => c.Fecha.split("/").slice(1).join("/")));
    const mesesOrdenados = [...mesesSet].sort((a, b) => {
        const [ma, ya] = a.split("/").map(Number);
        const [mb, yb] = b.split("/").map(Number);
        return (yb * 100 + mb) - (ya * 100 + ma);
    });

    if (!vpMesSeleccionado && mesesOrdenados.length > 0) vpMesSeleccionado = mesesOrdenados[0];

    selectMes.innerHTML = `<option value="TODOS" ${vpMesSeleccionado === "TODOS" ? "selected" : ""}>Todos los meses</option>` +
        mesesOrdenados.map(m => `<option value="${m}" ${vpMesSeleccionado === m ? "selected" : ""}>Mes ${m}</option>`).join("");

    const filtradas = vpMesSeleccionado && vpMesSeleccionado !== "TODOS"
        ? todas.filter(c => c.Fecha.endsWith(vpMesSeleccionado))
        : todas;

    const recibidosMes = Object.values(datosCitasCache).filter(c =>
        c && c.Fecha && c.Asesor && c.Asesor.toUpperCase().includes(ASESOR.id) && c.asistio === "Sí" &&
        (!vpMesSeleccionado || vpMesSeleccionado === "TODOS" || c.Fecha.endsWith(vpMesSeleccionado))
    );
    const totalRecibidos = recibidosMes.length;
    const pctPerdidaVsRecibidos = totalRecibidos > 0 ? ((filtradas.length / totalRecibidos) * 100).toFixed(1) : "0.0";

    let totalPiezas = 0, porFaltaRefaccion = 0, porCliente = 0, recuperadas = 0, contactadas = 0;
    const conteoPiezas = {}, conteoMotivos = {}, conteoModelos = {}, conteoSinStock = {};

    filtradas.forEach(cita => {
        const modelo = normalizarModeloVP(cita.Vehiculo);
        conteoModelos[modelo] = (conteoModelos[modelo] || 0) + 1;

        const seg = cita.seguimiento_vp;
        if (seg && seg.estatus) {
            contactadas++;
            if (seg.estatus === "Recuperada") recuperadas++;
        }

        cita.venta_perdida_array.forEach(r => {
            totalPiezas++;
            const motivoStd = normalizarMotivoVP(r.motivo);
            const piezaStd = normalizarPiezaVP(r.pieza, r.categoria);

            conteoMotivos[motivoStd] = (conteoMotivos[motivoStd] || 0) + 1;
            conteoPiezas[piezaStd] = (conteoPiezas[piezaStd] || 0) + 1;

            if (motivoStd === "Sin existencia en Refacciones") {
                porFaltaRefaccion++;
                conteoSinStock[piezaStd] = (conteoSinStock[piezaStd] || 0) + 1;
            } else {
                porCliente++;
            }
        });
    });

    const pctRef = totalPiezas > 0 ? Math.round((porFaltaRefaccion / totalPiezas) * 100) : 0;
    const pctRecup = filtradas.length > 0 ? Math.round((recuperadas / filtradas.length) * 100) : 0;
    const topPieza = Object.entries(conteoPiezas).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";
    const topModelo = Object.entries(conteoModelos).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

    kpisGrid.innerHTML = `
        <div class="vp-kpi-card">
            <div class="vp-kpi-label">Autos Recibidos</div>
            <div class="vp-kpi-val" style="color:var(--color-ok);">${totalRecibidos}</div>
            <div class="vp-kpi-sub">Con venta perdida: <strong>${filtradas.length} (${pctPerdidaVsRecibidos}%)</strong></div>
        </div>
        <div class="vp-kpi-card">
            <div class="vp-kpi-label">Tasa de Recuperación</div>
            <div class="vp-kpi-val" style="color:var(--color-ok);">${pctRecup}%</div>
            <div class="vp-kpi-sub">${recuperadas} recuperadas · ${contactadas}/${filtradas.length} contactadas</div>
        </div>
        <div class="vp-kpi-card">
            <div class="vp-kpi-label">Falta en Refacciones</div>
            <div class="vp-kpi-val" style="color:var(--color-error);">${pctRef}%</div>
            <div class="vp-kpi-sub">${porFaltaRefaccion} de ${totalPiezas} piezas</div>
        </div>
        <div class="vp-kpi-card">
            <div class="vp-kpi-label">Pieza más perdida</div>
            <div class="vp-kpi-val" style="font-size:1.05rem;">${topPieza}</div>
            <div class="vp-kpi-sub">Modelo top: ${topModelo}</div>
        </div>
    `;

    chartsGrid.innerHTML = `
        <div class="vp-chart-box">
            <div class="vp-chart-title">Top Piezas Rechazadas</div>
            ${renderBarrasHTML(conteoPiezas, totalPiezas)}
        </div>
        <div class="vp-chart-box">
            <div class="vp-chart-title">Motivos de Rechazo</div>
            ${renderBarrasHTML(conteoMotivos, totalPiezas)}
        </div>
        <div class="vp-chart-box">
            <div class="vp-chart-title">Modelos con Más Rechazos</div>
            ${renderBarrasHTML(conteoModelos, filtradas.length)}
        </div>
        <div class="vp-chart-box">
            <div class="vp-chart-title">Faltantes en Refacciones (Sin Stock)</div>
            ${renderBarrasHTML(conteoSinStock, porFaltaRefaccion, true)}
        </div>
    `;

    if (filtradas.length === 0) {
        tbodyVentas.innerHTML = `<tr><td colspan="9" style="text-align:center; color:var(--texto-secundario); padding:20px;">Sin ventas perdidas en este periodo.</td></tr>`;
        return;
    }

    const ahora = Date.now();
    tbodyVentas.innerHTML = filtradas.map(cita => {
        const btnCotiza = renderBotonRefacciones(cita.VIN, cita.Fecha, "historial");
        const htmlRechazos = cita.venta_perdida_array
            .map(r => `• <strong style="color:#b83227;">${r.pieza}</strong> <em>(${r.motivo})</em>`)
            .join("<br>");

        const seg = cita.seguimiento_vp || null;
        const diasTrans = cita.timestampEntrega ? Math.max(0, Math.floor((ahora - cita.timestampEntrega) / 86400000)) : 0;

        let badgeSeg = "";
        if (!seg || !seg.estatus) {
            const colorDias = diasTrans >= 7 ? "var(--color-error)" : (diasTrans >= 3 ? "#b7791f" : "var(--texto-secundario)");
            badgeSeg = `<span style="color:${colorDias}; font-weight:700;">Sin contacto</span><br><span style="font-size:0.72rem; color:${colorDias};">Lleva ${diasTrans} día(s)</span>`;
        } else {
            const colorEst = seg.estatus === "Recuperada" ? "var(--color-ok)" : (seg.estatus === "Perdida definitiva" ? "var(--color-error)" : "#1d4ed8");
            const extraOrden = seg.ordenFactura ? ` · Ord: ${seg.ordenFactura}` : "";
            const diasTxt = seg.diasPrimerContacto !== undefined ? `Contactado a los ${seg.diasPrimerContacto} d` : "Contactado";
            badgeSeg = `<strong style="color:${colorEst};">${seg.estatus}</strong>${extraOrden}<br><span style="font-size:0.72rem; color:var(--texto-secundario);">${diasTxt}</span>`;
        }

        return `
            <tr>
                <td style="text-align:center;">${btnCotiza}</td>
                <td><strong>${fechaCorta(cita.Fecha)}</strong></td>
                <td><strong>${cita.Folio}</strong></td>
                <td>${cita.Cliente || ""}</td>
                <td>${cita.Vehiculo || ""}</td>
                <td><strong>${cita.Placas || ""}</strong></td>
                <td>${htmlRechazos}</td>
                <td>${badgeSeg}</td>
                <td>
                    <button type="button" class="btn-pildora btn-seg-vp" data-key="${cita._idKey}" style="padding:5px 11px; font-size:0.74rem;">Seguimiento</button>
                </td>
            </tr>
        `;
    }).join("");

    if (typeof window.verificarVinsFaltantes === "function") {
        window.verificarVinsFaltantes(filtradas.map(c => c.VIN).filter(Boolean));
    }

    document.querySelectorAll(".btn-seg-vp").forEach(btn => {
        btn.addEventListener("click", (e) => abrirModalSeguimientoVP(e.currentTarget.dataset.key));
    });
}
// #endregion

// #region 7.4 APARTADO DE OBJETIVOS, COMISIONES Y EFICIENCIA DEL ASESOR
const fmtMxnAsesor = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: 2 });

function buscarClaveAsesor(objMapa) {
    if (!objMapa) return null;
    const idBuscado = String(ASESOR.id || "").toUpperCase();
    return Object.keys(objMapa).find(k => k.toUpperCase().includes(idBuscado)) || null;
}

function esConceptoAceiteSintetico(texto = "") {
    const t = String(texto).toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return t.includes("5W30") || t.includes("5W-30") || t.includes("SINTETICO");
}

function renderizarObjetivosAsesor() {
    const cont = document.getElementById("vista-objetivo");
    if (!cont) return;

    const { caratula, kpi_config, kpi_data, kpi_lineas_data, servicios_data, historial_auditorias } = datosComisionesCache;
    const claveAsesor = buscarClaveAsesor(caratula) || buscarClaveAsesor(kpi_data) || buscarClaveAsesor(servicios_data);

    if (!claveAsesor) {
        cont.innerHTML = `
            <h3 style="margin-top:0;">Objetivo Mensual · ${ASESOR.nombreCorto}</h3>
            <p style="color:var(--texto-secundario); margin-bottom:0;">Aún no hay datos sincronizados para ${ASESOR.nombreCorto} en este mes.</p>
        `;
        return;
    }

    const misCaratula = caratula[claveAsesor] || {};
    const misKpis = kpi_data[claveAsesor] || {};
    const misLineas = kpi_lineas_data[claveAsesor] || {};
    const misServicios = servicios_data[claveAsesor] || {};
    const miHistorial = historial_auditorias[claveAsesor] || {};

    // Reparto de meta agencia: 60% Jared (mayor experiencia) / 40% Eugenia
    const porcentajeMeta = String(ASESOR.id || "").toUpperCase() === "JARED" ? 0.60 : 0.40;
    const etiquetaPorcentaje = Math.round(porcentajeMeta * 100) + "%";

    // 1. Ventas, Objetivo y Faltante
    const objetivo = parseFloat(misCaratula.objetivo) || 0;
    const venta = parseFloat(misCaratula.venta) || 0;
    const faltante = Math.max(0, objetivo - venta);
    const alcance = objetivo > 0 ? (venta / objetivo) * 100 : 0;
    const comisionSabana = parseFloat(misCaratula.comision) || 0;

    // 2. Bonos Wurth, Kits y Aceite Sintético
    let bonoWurth = 0;
    let totalKits = 0;
    let aceiteSintQty = 0;
    let aceiteSintLineas = 0;

    for (const [concepto, cantRaw] of Object.entries(misKpis)) {
        const cant = parseFloat(cantRaw) || 0;
        const cUpper = String(concepto).trim().toUpperCase();
        if (cUpper.startsWith("KIT")) {
            totalKits += cant;
            bonoWurth += cUpper === "KIT ESTETICA EXTERIOR" ? (cant * 25) : (cant * 50);
        }
        if (esConceptoAceiteSintetico(cUpper)) {
            aceiteSintQty += cant;
        }
    }

    for (const [concepto, lineasRaw] of Object.entries(misLineas)) {
        if (esConceptoAceiteSintetico(concepto)) {
            aceiteSintLineas += parseInt(lineasRaw, 10) || 0;
        }
    }

    const comisionTotal = comisionSabana + bonoWurth;

    // 3. Servicios y Eficiencia
    const categoriasServ = ["10", "20", "30", "40", "50", "60", "70", "80", "90", "100 o más"];
    const totalServicios = categoriasServ.reduce((acc, cat) => acc + (parseInt(misServicios[cat], 10) || 0), 0);

    const pctWurth = totalServicios > 0 ? (totalKits / totalServicios) * 100 : 0;
    const promAceite = totalServicios > 0 ? (aceiteSintQty / totalServicios) : 0;
    const pctPaqueteOro = totalServicios > 0 ? (aceiteSintLineas / totalServicios) * 100 : 0;

    // 4. Filas de KPIs Refacciones (une kpi_config + misKpis para que no falte el aceite sintético)
    const todosLosConceptos = Array.from(new Set([...Object.keys(kpi_config || {}), ...Object.keys(misKpis || {})]));

    const filasKpis = todosLosConceptos.length > 0
        ? todosLosConceptos.map((concepto) => {
            const metaAgencia = parseFloat(kpi_config[concepto]) || 0;
            const miMeta = metaAgencia > 0 ? Math.round(metaAgencia * porcentajeMeta) : 0;
            const cant = parseFloat(misKpis[concepto]) || 0;
            const faltanteItem = Math.max(0, miMeta - cant);
            const cUpper = String(concepto).trim().toUpperCase();

            let bonoItem = 0;
            if (cUpper.startsWith("KIT")) {
                bonoItem = cUpper === "KIT ESTETICA EXTERIOR" ? (cant * 25) : (cant * 50);
            }

            const esAceite = esConceptoAceiteSintetico(cUpper);
            const colorFalt = miMeta === 0 ? "var(--texto-secundario)" : (faltanteItem === 0 ? "var(--color-ok)" : "var(--color-error)");
            const textoFalt = miMeta === 0 ? "—" : (faltanteItem === 0 ? "✓ Cumplida" : faltanteItem);

            return `
                <tr ${esAceite ? 'style="background:#fff9eb;"' : ""}>
                    <td style="text-align:left; font-weight:600;">${concepto}${esAceite ? ' <span style="font-size:0.7rem; color:#b7791f;">(Sintético)</span>' : ""}</td>
                    <td><strong>${cant}</strong></td>
                    <td style="font-weight:600;">${miMeta > 0 ? miMeta : "—"}</td>
                    <td style="color:${colorFalt}; font-weight:700;">${textoFalt}</td>
                    <td style="color:var(--color-ok); font-weight:600;">${bonoItem > 0 ? fmtMxnAsesor.format(bonoItem) : "—"}</td>
                </tr>
            `;
        }).join("")
        : `<tr><td colspan="5" style="text-align:center; color:var(--texto-secundario); padding:14px;">Sin KPIs configurados.</td></tr>`;

    // 5. Filas de Servicios
    const filasServ = categoriasServ.map(cat => {
        const cant = parseInt(misServicios[cat], 10) || 0;
        return `<tr><td style="text-align:left; font-weight:600;">Servicio ${cat}k</td><td><strong>${cant}</strong></td></tr>`;
    }).join("");

    const colorAlc = alcance >= 100 ? "var(--color-ok)" : (alcance >= 75 ? "#b7791f" : "var(--color-error)");
    const anchoBarra = Math.min(100, Math.round(alcance));

    cont.innerHTML = `
        <div class="vp-dashboard">
            <div class="vp-topbar">
                <div>
                    <strong style="font-size:0.95rem;">Mi Avance Mensual · ${ASESOR.nombreCorto}</strong>
                    <div style="font-size:0.74rem; color:var(--texto-secundario);">
                        Última actualización: ${miHistorial.fecha || "En vivo"} · Participación en meta agencia: <strong>${etiquetaPorcentaje}</strong>
                    </div>
                </div>
                <span style="font-size:0.82rem; font-weight:700; color:${colorAlc};">Alcance: ${alcance.toFixed(1)}%</span>
            </div>

            <div class="vp-kpis-grid">
                <div class="vp-kpi-card">
                    <div class="vp-kpi-label">Venta Acumulada</div>
                    <div class="vp-kpi-val">${fmtMxnAsesor.format(venta)}</div>
                    <div class="vp-kpi-sub">Meta: <strong>${fmtMxnAsesor.format(objetivo)}</strong></div>
                    <div class="vp-bar-track" style="margin-top:8px;">
                        <div class="vp-bar-fill" style="width:${anchoBarra}%; background:${colorAlc};"></div>
                    </div>
                </div>

                <div class="vp-kpi-card">
                    <div class="vp-kpi-label">Faltante para Meta</div>
                    <div class="vp-kpi-val" style="color:${faltante === 0 ? "var(--color-ok)" : "var(--color-error)"};">${fmtMxnAsesor.format(faltante)}</div>
                    <div class="vp-kpi-sub">${faltante === 0 ? "¡Meta superada!" : "Por cubrir este mes"}</div>
                </div>

                <div class="vp-kpi-card">
                    <div class="vp-kpi-label">Comisión Total Estimada</div>
                    <div class="vp-kpi-val" style="color:var(--color-ok);">${fmtMxnAsesor.format(comisionTotal)}</div>
                    <div class="vp-kpi-sub">Sábana: <strong>${fmtMxnAsesor.format(comisionSabana)}</strong> · Wurth: <strong>${fmtMxnAsesor.format(bonoWurth)}</strong></div>
                </div>

                <div class="vp-kpi-card">
                    <div class="vp-kpi-label">Aceite Sintético (5W30)</div>
                    <div class="vp-kpi-val" style="color:#b7791f;">${aceiteSintQty} <span style="font-size:0.82rem; font-weight:600; color:var(--texto-secundario);">uds/L</span></div>
                    <div class="vp-kpi-sub">Órdenes: <strong>${aceiteSintLineas}</strong> · Paquete Oro: <strong>${pctPaqueteOro.toFixed(0)}%</strong></div>
                </div>

                <div class="vp-kpi-card">
                    <div class="vp-kpi-label">Eficiencia Wurth</div>
                    <div class="vp-kpi-val">${pctWurth.toFixed(0)}%</div>
                    <div class="vp-kpi-sub">Kits: <strong>${totalKits}</strong> · Prom. 5W30: <strong>${promAceite.toFixed(2)}</strong>/ord</div>
                </div>
            </div>

            <div class="vp-charts-grid">
                <div class="vp-chart-box">
                    <div class="vp-chart-title">Mis Kits y Refacciones (Mi Meta: ${etiquetaPorcentaje} de Agencia)</div>
                    <div class="tabla-scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th style="text-align:left;">Concepto</th>
                                    <th>Mis Ventas</th>
                                    <th>Mi Meta (${etiquetaPorcentaje})</th>
                                    <th>Faltante</th>
                                    <th>Bono Wurth</th>
                                </tr>
                            </thead>
                            <tbody>${filasKpis}</tbody>
                        </table>
                    </div>
                </div>

                <div class="vp-chart-box">
                    <div class="vp-chart-title">Servicios de Mantenimiento (${totalServicios} totales · ${aceiteSintLineas} con Sintético)</div>
                    <div class="tabla-scroll">
                        <table>
                            <thead><tr><th style="text-align:left;">Kilometraje</th><th>Cantidad</th></tr></thead>
                            <tbody>
                                ${filasServ}
                                <tr style="background:var(--fondo-suave); font-weight:700;">
                                    <td style="text-align:left;">TOTAL SERVICIOS</td>
                                    <td>${totalServicios}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Enviar resumen en vivo a Lepa
    actualizarObjetivosLepa({
        objetivo,
        venta,
        faltante,
        alcance,
        comisionSabana,
        bonoWurth,
        comisionTotal,
        totalKits,
        totalServicios,
        pctWurth,
        pctPaqueteOro,
        aceiteSintQty,
        aceiteSintLineas,
        fechaAct: miHistorial.fecha || "Reciente"
    });
}
// #endregion

// #region 7.5 GRÁFICAS DEL ASESOR (PRESUPUESTOS, CITAS EFECTIVAS Y NO SHOW DIARIOS)
async function renderizarGraficasAsesor() {
    const canvasPre = document.getElementById("chartAsesorPresupuestos");
    const canvasEf = document.getElementById("chartAsesorEfectivas");
    const canvasNs = document.getElementById("chartAsesorNoShow");
    const selectMes = document.getElementById("grafMesSelect");
    if (!canvasPre || !canvasEf || !canvasNs || !selectMes) return;
    if (typeof Chart === "undefined") {
        try { await cargarChartJs(); } catch { return; }
    }

    if (!selectMes.dataset.bound) {
        selectMes.dataset.bound = "1";
        selectMes.addEventListener("change", (e) => {
            grafMesSeleccionado = e.target.value;
            renderizarGraficasAsesor();
        });
    }

    const misCitas = Object.values(datosCitasCache).filter(c =>
        c && c.Fecha && c.Asesor && c.Asesor.toUpperCase().includes(ASESOR.id)
    );

    const mesesSet = new Set(
        misCitas.map(c => {
            const p = String(c.Fecha).split("/");
            return p.length === 3 ? `${p[1].trim().padStart(2, "0")}/${p[2].trim()}` : "";
        }).filter(Boolean)
    );

    const mesesOrdenados = [...mesesSet].sort((a, b) => {
        const [ma, ya] = a.split("/").map(Number);
        const [mb, yb] = b.split("/").map(Number);
        return (yb * 100 + mb) - (ya * 100 + ma);
    });

    if (!grafMesSeleccionado && mesesOrdenados.length > 0) {
        grafMesSeleccionado = mesesOrdenados[0];
    }

    selectMes.innerHTML = mesesOrdenados.length > 0
        ? mesesOrdenados.map(m => `<option value="${m}" ${grafMesSeleccionado === m ? "selected" : ""}>Mes ${m}</option>`).join("")
        : `<option value="">Sin registros</option>`;

    // Consultar cotizaciones de Refacciones en caché para cruzar por VIN
    const cotizacionesRef = typeof window.obtenerCotizacionesRefacciones === "function"
        ? await window.obtenerCotizacionesRefacciones()
        : [];
    const vinsConPresupuesto = new Set(
        cotizacionesRef.map(q => String(q.vin || "").trim().toUpperCase()).filter(v => v && v !== "S/V")
    );

    const efectivasPorDia = {};
    const noShowPorDia = {};
    const presupuestosPorDia = {};
    const vpPorDia = {};
    const diasActivos = new Set();

    misCitas.forEach(c => {
        const p = String(c.Fecha).split("/");
        if (p.length !== 3) return;
        const d = p[0].trim().padStart(2, "0");
        const mY = `${p[1].trim().padStart(2, "0")}/${p[2].trim()}`;
        if (grafMesSeleccionado && mY !== grafMesSeleccionado) return;

        diasActivos.add(d);
        const asis = String(c.asistio || "").toLowerCase().trim();
        if (asis === "sí" || asis === "si") {
            efectivasPorDia[d] = (efectivasPorDia[d] || 0) + 1;
        } else if (asis === "no") {
            noShowPorDia[d] = (noShowPorDia[d] || 0) + 1;
        }

        const vinLimpio = String(c.VIN || "").trim().toUpperCase();
        if (vinLimpio && vinLimpio !== "S/V" && vinsConPresupuesto.has(vinLimpio)) {
            presupuestosPorDia[d] = (presupuestosPorDia[d] || 0) + 1;
        }
    });

    // Contar Ventas Perdidas registradas por día
    Object.values(datosHistorialCache).forEach(c => {
        if (!c || !c.Fecha || !c.Asesor || !c.Asesor.toUpperCase().includes(ASESOR.id)) return;
        if (!Array.isArray(c.venta_perdida_array) || c.venta_perdida_array.length === 0) return;
        const p = String(c.Fecha).split("/");
        if (p.length !== 3) return;
        const d = p[0].trim().padStart(2, "0");
        const mY = `${p[1].trim().padStart(2, "0")}/${p[2].trim()}`;
        if (grafMesSeleccionado && mY !== grafMesSeleccionado) return;

        diasActivos.add(d);
        vpPorDia[d] = (vpPorDia[d] || 0) + 1;
    });

    const diasOrd = [...diasActivos].sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    const hayDatos = diasOrd.length > 0;
    const labels = hayDatos ? diasOrd.map(d => `Día ${parseInt(d, 10)}`) : ["Sin citas"];
    const dataPresup = hayDatos ? diasOrd.map(d => presupuestosPorDia[d] || 0) : [0];
    const dataVP = hayDatos ? diasOrd.map(d => vpPorDia[d] || 0) : [0];
    const dataEf = hayDatos ? diasOrd.map(d => efectivasPorDia[d] || 0) : [0];
    const dataNs = hayDatos ? diasOrd.map(d => noShowPorDia[d] || 0) : [0];

    const sumPresup = dataPresup.reduce((a, b) => a + b, 0);
    const sumVP = dataVP.reduce((a, b) => a + b, 0);
    const sumEf = dataEf.reduce((a, b) => a + b, 0);
    const promEf = hayDatos ? (sumEf / dataEf.length) : 0;
    const sumNs = dataNs.reduce((a, b) => a + b, 0);
    const promNs = hayDatos ? (sumNs / dataNs.length) : 0;

    const pillPre = document.getElementById("graf-presup-pill");
    if (pillPre) pillPre.innerText = `Presupuestos Ref.: ${sumPresup} · Ventas Perdidas Reg.: ${sumVP}`;

    const pillEf = document.getElementById("graf-efectivas-pill");
    if (pillEf) pillEf.innerText = `Total mes: ${sumEf} · Promedio: ${promEf.toFixed(1)} / día`;

    const pillNs = document.getElementById("graf-noshow-pill");
    if (pillNs) {
        pillNs.innerText = `Total mes: ${sumNs} · Promedio: ${promNs.toFixed(1)} / día`;
        pillNs.style.color = sumNs > 0 ? "var(--color-error)" : "var(--color-ok)";
    }

    const crearPluginEtiquetas = (coloresPorDataset) => ({
        id: "etiquetasPuntosAsesor",
        afterDatasetsDraw(chart) {
            if (!hayDatos) return;
            const { ctx } = chart;
            ctx.save();
            ctx.font = "700 11px 'DM Sans', sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "bottom";

            chart.data.datasets.forEach((ds, dsIdx) => {
                const meta = chart.getDatasetMeta(dsIdx);
                if (meta.hidden) return;
                ctx.fillStyle = Array.isArray(coloresPorDataset) ? coloresPorDataset[dsIdx] : coloresPorDataset;
                meta.data.forEach((punto, i) => {
                    const val = ds.data[i];
                    if (val === undefined || val === null) return;
                    ctx.fillText(String(val), punto.x, punto.y - 6);
                });
            });
            ctx.restore();
        }
    });

    const pluginPromedioEf = {
        id: "lineaPromedioEfectivas",
        afterDatasetsDraw(chart) {
            if (!hayDatos) return;
            const { ctx, chartArea: { left, right }, scales: { y } } = chart;
            const yPos = y.getPixelForValue(promEf);
            ctx.save();
            ctx.beginPath();
            ctx.lineWidth = 1.8;
            ctx.strokeStyle = "#256d47";
            ctx.moveTo(left, yPos);
            ctx.lineTo(right, yPos);
            ctx.stroke();

            ctx.fillStyle = "#256d47";
            ctx.font = "700 11px 'DM Sans', sans-serif";
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillText(`X̄ = ${promEf.toFixed(1)}`, right + 8, yPos);
            ctx.restore();
        }
    };

    // 1. Gráfica Presupuestos vs. Ventas Perdidas
    if (chartAsesorPresupuestos) chartAsesorPresupuestos.destroy();
    chartAsesorPresupuestos = new Chart(canvasPre.getContext("2d"), {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: "Presupuestos (Refacciones)",
                    data: dataPresup,
                    backgroundColor: "rgba(24, 24, 24, 0.78)",
                    borderRadius: 6,
                    maxBarThickness: 22
                },
                {
                    label: "Ventas Perdidas Registradas",
                    data: dataVP,
                    backgroundColor: "rgba(184, 50, 39, 0.82)",
                    borderRadius: 6,
                    maxBarThickness: 22
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { right: 75, top: 20 } },
            plugins: {
                legend: { position: "top", align: "end", labels: { boxWidth: 10, usePointStyle: true, pointStyle: "circle", font: { size: 11 } } },
                tooltip: { backgroundColor: "#181818", padding: 10, cornerRadius: 8 }
            },
            scales: {
                x: { grid: { display: false }, ticks: { color: "#5c5950", font: { size: 11, weight: "600" } } },
                y: {
                    beginAtZero: true,
                    suggestedMax: Math.max(...dataPresup, ...dataVP, 4) + 2,
                    grid: { color: "#ece8dc" },
                    ticks: { stepSize: 1, precision: 0, color: "#5c5950", font: { size: 11 } }
                }
            }
        },
        plugins: [crearPluginEtiquetas(["#181818", "#b83227"])]
    });

    // 2. Gráfica Citas Efectivas Diarias
    if (chartAsesorEfectivas) chartAsesorEfectivas.destroy();
    chartAsesorEfectivas = new Chart(canvasEf.getContext("2d"), {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: "Citas Efectivas",
                data: dataEf,
                borderColor: "#1d4ed8",
                backgroundColor: "#1d4ed8",
                borderWidth: 2,
                tension: 0,
                pointBackgroundColor: "#1d4ed8",
                pointBorderColor: "#ffffff",
                pointBorderWidth: 1.5,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { right: 75, top: 22 } },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: "#181818",
                    padding: 10,
                    cornerRadius: 8,
                    callbacks: { label: (ctx) => ` Citas efectivas: ${ctx.parsed.y || 0}` }
                }
            },
            scales: {
                x: { grid: { display: false }, ticks: { color: "#5c5950", font: { size: 11, weight: "600" } } },
                y: {
                    beginAtZero: true,
                    suggestedMax: Math.max(...dataEf, 6) + 2,
                    grid: { color: "#ece8dc" },
                    ticks: { stepSize: 1, precision: 0, color: "#5c5950", font: { size: 11 } }
                }
            }
        },
        plugins: [pluginPromedioEf, crearPluginEtiquetas("#181818")]
    });

    // 3. Gráfica No Show Diarios
    if (chartAsesorNoShow) chartAsesorNoShow.destroy();
    chartAsesorNoShow = new Chart(canvasNs.getContext("2d"), {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: "No Show",
                data: dataNs,
                borderColor: "#b83227",
                backgroundColor: "rgba(184, 50, 39, 0.08)",
                fill: true,
                borderWidth: 2,
                tension: 0,
                pointBackgroundColor: "#b83227",
                pointBorderColor: "#ffffff",
                pointBorderWidth: 1.5,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { right: 75, top: 22 } },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: "#181818",
                    padding: 10,
                    cornerRadius: 8,
                    callbacks: { label: (ctx) => ` No Show: ${ctx.parsed.y || 0}` }
                }
            },
            scales: {
                x: { grid: { display: false }, ticks: { color: "#5c5950", font: { size: 11, weight: "600" } } },
                y: {
                    beginAtZero: true,
                    suggestedMax: Math.max(...dataNs, 3) + 1,
                    grid: { color: "#ece8dc" },
                    ticks: { stepSize: 1, precision: 0, color: "#5c5950", font: { size: 11 } }
                }
            }
        },
        plugins: [crearPluginEtiquetas("#b83227")]
    });
}
// #endregion

// #region 8. EVENTOS E INTERACCIONES

// #region 8.1 EVENTOS DE TABLA
document.getElementById("vpMesSelect").addEventListener("change", (e) => {
    vpMesSeleccionado = e.target.value;
    renderizarVentasPerdidas();
});

function asignarEventosTabla() {
    document.querySelectorAll(".inp-placas").forEach(el => {
        el.addEventListener("change", (e) => {
            update(ref(db, `citas_diarias/${e.currentTarget.dataset.folio}`), { Placas: e.currentTarget.value.toUpperCase() });
        });
    });

    document.querySelectorAll(".sel-tipo-servicio").forEach(el => {
        el.addEventListener("change", (e) => {
            update(ref(db, `citas_diarias/${e.currentTarget.dataset.folio}`), { tipo_servicio: e.currentTarget.value });
        });
    });

    document.querySelectorAll(".inp-comentario").forEach(el => {
        el.addEventListener("input", (e) => autoAjustarTextarea(e.currentTarget));
        el.addEventListener("change", (e) => {
            update(ref(db, `citas_diarias/${e.currentTarget.dataset.folio}`), { comentarios: e.currentTarget.value });
        });
    });

    document.querySelectorAll(".sel-asistencia").forEach(el => {
        el.addEventListener("change", (e) => {
            const target = e.currentTarget;
            const val = target.value;
            const folio = target.dataset.folio;
            const cliente = target.dataset.cliente || folio;

            if (val === "No") {
                noShowPendiente = { selectEl: target, folio, prevVal: target.dataset.prev || "" };
                document.getElementById("msgConfirmNoShow").innerHTML =
                    `¿Confirmas que <strong>${cliente}</strong> (Folio ${folio}) no asistió? Podrás regresarla hoy mismo desde tu apartado de No Show si llega tarde.`;
                document.getElementById("modalConfirmNoShow").style.display = "flex";
                return;
            }

            const actualizaciones = { asistio: val };
            if (val === "Sí") {
                actualizaciones.timeAsis = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                actualizaciones.fechaHoraNoShow = "";
            } else {
                actualizaciones.fechaHoraNoShow = "";
                actualizaciones.timeAsis = "";
            }
            update(ref(db, `citas_diarias/${folio}`), actualizaciones);
        });
    });

    document.querySelectorAll(".sel-calif").forEach(el => {
        el.addEventListener("change", (e) => {
            update(ref(db, `citas_diarias/${e.currentTarget.dataset.folio}`), { calif: e.currentTarget.value });
        });
    });

    document.querySelectorAll(".btn-regresar-noshow").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const folio = e.currentTarget.dataset.folio;
            update(ref(db, `citas_diarias/${folio}`), { asistio: "", timeAsis: "", fechaHoraNoShow: "" });
        });
    });

    document.querySelectorAll(".btn-nombre-solicitud").forEach(btn => {
        btn.addEventListener("click", (e) => {
            abrirModalSolicitudOrden(e.currentTarget.dataset.folio);
        });
    });

    document.querySelectorAll(".btn-msg-taller").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const folio = e.currentTarget.dataset.folio;
            const cita = datosCitasCache[folio] || { Folio: folio };
            abrirModalMensajeAsesor(cita);
        });
    });

    document.querySelectorAll(".btn-abrir-modal").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const folio = e.currentTarget.dataset.folio;
            get(ref(db, `citas_diarias/${folio}`)).then(snap => {
                const data = snap.val() || {};
                if (!data.calif) {
                    alert("Primero califica el estado de la unidad en la tabla antes de entregar.");
                    return;
                }

                const abrirModalEntregaFinal = () => {
                    folioActivo = folio;
                    document.getElementById("cotizoAdicional").value = "";
                    document.getElementById("autorizoAlgo").value = "";
                    document.getElementById("listaFilasRechazo").innerHTML = "";
                    actualizarVisibilidadRechazo();
                    document.getElementById("modalEntregar").style.display = "flex";
                };

                // Revisar si hay solicitud pendiente en la orden o notas vinculadas a este folio
                const itemsPendientes = [];
                if (data.solicitud_asesor && !data.solicitud_asesor.revisada && data.solicitud_asesor.texto) {
                    itemsPendientes.push({
                        tipo: data.solicitud_asesor.tipo || "Solicitud",
                        texto: data.solicitud_asesor.texto,
                        autor: data.solicitud_asesor.autor || ASESOR.nombreCorto,
                        fechaStr: data.solicitud_asesor.fechaStr || ""
                    });
                }

                const notasFolioPendientes = Object.values(notasAsesorCache).filter(
                    n => n && !n.hecha && String(n.folio || "") === String(folio)
                );
                notasFolioPendientes.forEach(n => {
                    itemsPendientes.push({
                        tipo: n.tipo || "Nota",
                        texto: n.texto,
                        autor: n.autor || ASESOR.nombreCorto,
                        fechaStr: n.fechaStr || ""
                    });
                });

                if (itemsPendientes.length > 0) {
                    mostrarAlertaSolicitudLepa({
                        folio,
                        cliente: data.Cliente || "",
                        vehiculo: data.Vehiculo || "",
                        items: itemsPendientes,
                        onContinuar: () => {
                            if (data.solicitud_asesor && !data.solicitud_asesor.revisada) {
                                update(ref(db, `citas_diarias/${folio}/solicitud_asesor`), {
                                    revisada: true,
                                    revisadaTs: Date.now()
                                });
                            }
                            notasFolioPendientes.forEach(n => {
                                update(ref(db, `notas_asesor/${ASESOR.id}/${n.id}`), { hecha: true });
                            });
                            abrirModalEntregaFinal();
                        }
                    });
                    return;
                }

                abrirModalEntregaFinal();
            });
        });
    });

    document.querySelectorAll(".btn-seguimiento").forEach(btn => {
        btn.addEventListener("click", (e) => {
            folioActivo = e.currentTarget.dataset.folio;
            get(ref(db, `citas_diarias/${folioActivo}`)).then(snap => {
                const data = snap.val() || {};
                const cajon = document.getElementById("historialBitacora");
                if (data.bitacora_seguimiento) {
                    const logs = Object.values(data.bitacora_seguimiento).sort((a, b) => b.ts - a.ts);
                    cajon.innerHTML = logs.map(lg =>
                        `<div style="border-bottom:1px solid var(--borde-suave); padding:6px 0;"><strong>${lg.fechaStr}</strong><div>${lg.comentario}</div></div>`
                    ).join("");
                } else {
                    cajon.innerHTML = "<em style='color:var(--texto-secundario);'>No hay seguimientos registrados.</em>";
                }
                document.getElementById("nuevoSeguimientoTexto").value = "";
                document.getElementById("modalSeguimiento").style.display = "flex";
            });
        });
    });
}
// #endregion

// #region 8.2 MODALES (NO SHOW, REPORTAR FALLA, BITÁCORA, ENTREGA Y SEGUIMIENTO VP)
document.getElementById("btnConfirmNoShowOk").addEventListener("click", () => {
    if (!noShowPendiente) return;
    const { folio } = noShowPendiente;
    update(ref(db, `citas_diarias/${folio}`), {
        asistio: "No",
        fechaHoraNoShow: new Date().toLocaleString("es-MX"),
        timeAsis: ""
    });
    noShowPendiente = null;
    document.getElementById("modalConfirmNoShow").style.display = "none";
});

document.getElementById("btnConfirmNoShowCancel").addEventListener("click", () => {
    if (noShowPendiente) {
        noShowPendiente.selectEl.value = noShowPendiente.prevVal;
        noShowPendiente = null;
    }
    document.getElementById("modalConfirmNoShow").style.display = "none";
});

document.getElementById("btnReportarFalla").addEventListener("click", () => {
    document.getElementById("fallaDescripcion").value = "";
    document.getElementById("modalFalla").style.display = "flex";
});

document.getElementById("btnCancelFalla").addEventListener("click", () => {
    document.getElementById("modalFalla").style.display = "none";
});

document.getElementById("btnEnviarFalla").addEventListener("click", () => {
    const apartado = document.getElementById("fallaApartado").value;
    const descripcion = document.getElementById("fallaDescripcion").value.trim();
    if (!descripcion) return alert("Describe brevemente la falla antes de enviar.");
    const ts = Date.now();
    const reporte = {
        id: ts,
        ts,
        fechaStr: new Date().toLocaleString("es-MX"),
        asesor: ASESOR.nombreCorto,
        apartado,
        descripcion,
        leido: false
    };
    set(ref(db, `reportes_fallas/${ts}`), reporte).then(() => {
        document.getElementById("modalFalla").style.display = "none";
        alert("Reporte enviado al Administrador.");
    });
});

function actualizarVisibilidadRechazo() {
    const cotizo = document.getElementById("cotizoAdicional").value;
    const divAuto = document.getElementById("preguntaAutorizo");
    const divRechazo = document.getElementById("camposRechazo");
    if (cotizo === "Sí") {
        divAuto.classList.remove("oculto");
        if (document.getElementById("autorizoAlgo").value === "No") {
            divRechazo.classList.remove("oculto");
            if (document.getElementById("listaFilasRechazo").children.length === 0) agregarFilaRechazo();
        } else {
            divRechazo.classList.add("oculto");
        }
    } else {
        divAuto.classList.add("oculto");
        divRechazo.classList.add("oculto");
        document.getElementById("autorizoAlgo").value = "";
    }
}

function agregarFilaRechazo() {
    document.getElementById("listaFilasRechazo").insertAdjacentHTML("beforeend", `
        <div class="fila-dinamica" style="display:grid; grid-template-columns:1fr 1fr 1fr auto; gap:6px; margin-bottom:8px;">
            <select class="cat-pieza" style="padding:6px; border-radius:8px; border:1px solid var(--borde-suave); background:var(--fondo-tarjeta); font-size:0.78rem;">
                <option value="">Categoría...</option>
                <option value="Frenos / Balatas">Frenos / Balatas</option>
                <option value="Llantas">Llantas</option>
                <option value="Batería">Batería</option>
                <option value="Suspensión">Suspensión</option>
                <option value="Bandas">Bandas</option>
                <option value="Mantenimiento">Mantenimiento</option>
                <option value="Otro">Otro</option>
            </select>
            <input type="text" class="desc-pieza" list="dictPiezas" placeholder="Detalle (ej. Balatas del.)" style="padding:6px; border-radius:8px; border:1px solid var(--borde-suave); font-size:0.78rem;">
            <select class="desc-motivo" style="padding:6px; border-radius:8px; border:1px solid var(--borde-suave); background:var(--fondo-tarjeta); font-size:0.78rem;">
                <option value="">Motivo...</option>
                <option value="Sin existencia en Refacciones">Sin existencia en Refacciones</option>
                <option value="Falta de presupuesto">Falta de presupuesto</option>
                <option value="Falta de tiempo">Falta de tiempo</option>
                <option value="Cliente lo pospuso">Cliente lo pospuso</option>
                <option value="Otro">Otro</option>
            </select>
            <button type="button" onclick="this.parentElement.remove()" class="btn-pildora" style="padding:4px 9px;">✕</button>
        </div>
    `);
}

document.getElementById("cotizoAdicional").addEventListener("change", actualizarVisibilidadRechazo);
document.getElementById("autorizoAlgo").addEventListener("change", actualizarVisibilidadRechazo);
document.getElementById("btnAddFila").addEventListener("click", agregarFilaRechazo);

document.getElementById("btnSaveSeguimiento").addEventListener("click", () => {
    const texto = document.getElementById("nuevoSeguimientoTexto").value.trim();
    if (!texto) return alert("Escribe un comentario de seguimiento.");
    if (!folioActivo) return;
    const ts = Date.now();
    const log = { ts, fechaStr: new Date().toLocaleString("es-MX"), comentario: texto };
    update(ref(db, `citas_diarias/${folioActivo}/bitacora_seguimiento/${ts}`), log).then(() => {
        update(ref(db, `citas_diarias/${folioActivo}`), { ultimo_seguimiento_ts: ts }).then(() => {
            document.getElementById("modalSeguimiento").style.display = "none";
            folioActivo = null;
        });
    });
});

document.getElementById("btnCancelSeguimiento").addEventListener("click", () => {
    document.getElementById("modalSeguimiento").style.display = "none";
    folioActivo = null;
});

document.getElementById("btnConfirmEntregar").addEventListener("click", () => {
    const cot = document.getElementById("cotizoAdicional").value;
    if (!cot) return alert("Debes indicar si hubo cotización adicional.");

    const arrRechazos = [];
    let flagError = false;
    const nuevasPiezas = [];

    if (cot === "Sí") {
        const autorizo = document.getElementById("autorizoAlgo").value;
        if (!autorizo) return alert("Indica si el cliente autorizó o no la cotización.");
        if (autorizo === "No") {
            const filas = document.querySelectorAll("#listaFilasRechazo .fila-dinamica");
            if (filas.length === 0) return alert("Agrega al menos una pieza rechazada.");
            filas.forEach(f => {
                const cat = f.querySelector(".cat-pieza").value;
                const p = f.querySelector(".desc-pieza").value.trim() || cat;
                const m = f.querySelector(".desc-motivo").value;
                if (!cat || !m) flagError = true;
                arrRechazos.push({ categoria: cat, pieza: p.toUpperCase(), motivo: m });
                if (p && !listaAprendizajePiezas.includes(p)) nuevasPiezas.push(p);
            });
            if (flagError) return alert("Selecciona categoría y motivo en todas las piezas rechazadas.");
        }
    }

    if (folioActivo) {
        get(ref(db, `citas_diarias/${folioActivo}`)).then(snap => {
            const data = snap.val();
            if (!data) return;
            data.tipo_servicio = data.tipo_servicio || detectarTipoServicio(data);
            data.timestampEntrega = Date.now();
            data.venta_perdida_array = arrRechazos;
            set(ref(db, `historial_completado/${folioActivo}_${data.timestampEntrega}`), data).then(() => {
                update(ref(db, `citas_diarias/${folioActivo}`), { oculto: true, tipo_servicio: data.tipo_servicio });
                if (nuevasPiezas.length > 0) set(ref(db, `${ASESOR.rutaDiccionario}/dict_piezas`), [...listaAprendizajePiezas, ...nuevasPiezas]);
                folioActivo = null;
                document.getElementById("modalEntregar").style.display = "none";
            });
        });
    }
});

document.getElementById("btnCancelEntregar").addEventListener("click", () => {
    document.getElementById("modalEntregar").style.display = "none";
    folioActivo = null;
});

function abrirModalSeguimientoVP(idKey) {
    vpKeyActiva = idKey;
    const cita = datosHistorialCache[idKey];
    if (!cita) return;

    const seg = cita.seguimiento_vp || {};
    document.getElementById("vpResumenCliente").innerHTML =
        `<strong>${cita.Cliente || ""}</strong> · Folio ${cita.Folio} · ${cita.Vehiculo || ""} (${cita.Placas || "S/P"})`;

    const cajon = document.getElementById("vpHistorialNotas");
    if (seg.bitacora) {
        const logs = Object.values(seg.bitacora).sort((a, b) => b.ts - a.ts);
        cajon.innerHTML = logs.map(lg =>
            `<div style="border-bottom:1px solid var(--borde-suave); padding:5px 0;"><strong>${lg.fechaStr}</strong> (${lg.estatus})<div>${lg.nota}</div></div>`
        ).join("");
    } else {
        cajon.innerHTML = "<em style='color:var(--texto-secundario);'>Sin contactos registrados aún.</em>";
    }

    const sel = document.getElementById("vpEstatusSelect");
    sel.value = seg.estatus || "En seguimiento";
    document.getElementById("vpOrdenFactura").value = seg.ordenFactura || "";
    document.getElementById("vpOrdenWrap").classList.toggle("oculto", sel.value !== "Recuperada");
    document.getElementById("vpNuevaNota").value = "";
    document.getElementById("modalSeguimientoVP").style.display = "flex";
}

document.getElementById("vpEstatusSelect").addEventListener("change", (e) => {
    document.getElementById("vpOrdenWrap").classList.toggle("oculto", e.target.value !== "Recuperada");
});

document.getElementById("btnCancelVP").addEventListener("click", () => {
    document.getElementById("modalSeguimientoVP").style.display = "none";
    vpKeyActiva = null;
});

document.getElementById("btnGuardarVP").addEventListener("click", () => {
    if (!vpKeyActiva) return;
    const cita = datosHistorialCache[vpKeyActiva];
    if (!cita) return;

    const estatus = document.getElementById("vpEstatusSelect").value;
    const ordenFactura = document.getElementById("vpOrdenFactura").value.trim().toUpperCase();
    const nota = document.getElementById("vpNuevaNota").value.trim();
    if (!nota) return alert("Escribe una breve nota del seguimiento antes de guardar.");

    const ts = Date.now();
    const segPrevio = cita.seguimiento_vp || {};
    const diasPrimerContacto = segPrevio.diasPrimerContacto !== undefined
        ? segPrevio.diasPrimerContacto
        : (cita.timestampEntrega ? Math.max(0, Math.floor((ts - cita.timestampEntrega) / 86400000)) : 0);

    const actualizacion = {
        estatus,
        ordenFactura: estatus === "Recuperada" ? ordenFactura : "",
        diasPrimerContacto,
        ultimoContactoTs: ts
    };

    update(ref(db, `historial_completado/${vpKeyActiva}/seguimiento_vp`), actualizacion).then(() => {
        update(ref(db, `historial_completado/${vpKeyActiva}/seguimiento_vp/bitacora/${ts}`), {
            ts,
            fechaStr: new Date().toLocaleString("es-MX"),
            estatus,
            nota
        }).then(() => {
            document.getElementById("modalSeguimientoVP").style.display = "none";
            vpKeyActiva = null;
        });
    });
});
// #endregion

// #region 8.2B NOTAS DEBAJO DE LA TABLA Y SOLICITUDES POR ORDEN
let tipoSolicitudSeleccionado = "Cotizar";

function abrirModalSolicitudOrden(folio) {
    folioSolicitudActiva = folio;
    const cita = datosCitasCache[folio] || {};
    const sol = cita.solicitud_asesor && !cita.solicitud_asesor.revisada ? cita.solicitud_asesor : null;

    document.getElementById("solResumenOrden").innerHTML =
        `<strong>${escaparHtmlAsesor(cita.Cliente || "Cliente")}</strong> · Folio ${escaparHtmlAsesor(folio)} · ${escaparHtmlAsesor(cita.Vehiculo || "")}`;

    tipoSolicitudSeleccionado = sol?.tipo || "Cotizar";
    document.querySelectorAll("#solChipsTipo .sol-chip").forEach(ch => {
        ch.classList.toggle("activo", ch.dataset.tipo === tipoSolicitudSeleccionado);
    });
    document.getElementById("solTextoInput").value = sol?.texto || "";
    document.getElementById("btnQuitarSol").classList.toggle("oculto", !sol);
    document.getElementById("modalSolicitudOrden").style.display = "flex";
    setTimeout(() => document.getElementById("solTextoInput").focus(), 50);
}

document.getElementById("solChipsTipo").addEventListener("click", (e) => {
    const chip = e.target.closest(".sol-chip");
    if (!chip) return;
    tipoSolicitudSeleccionado = chip.dataset.tipo;
    document.querySelectorAll("#solChipsTipo .sol-chip").forEach(ch => ch.classList.toggle("activo", ch === chip));
});

document.getElementById("btnCancelSol").addEventListener("click", () => {
    document.getElementById("modalSolicitudOrden").style.display = "none";
    folioSolicitudActiva = null;
});

document.getElementById("btnGuardarSol").addEventListener("click", () => {
    if (!folioSolicitudActiva) return;
    const texto = document.getElementById("solTextoInput").value.trim();
    if (!texto) return alert("Escribe qué hay que cotizar, resolver o revisar.");

    const payload = {
        tipo: tipoSolicitudSeleccionado,
        texto,
        autor: ASESOR.nombreCorto,
        fechaStr: new Date().toLocaleString("es-MX", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
        ts: Date.now(),
        revisada: false
    };

    update(ref(db, `citas_diarias/${folioSolicitudActiva}`), { solicitud_asesor: payload }).then(() => {
        document.getElementById("modalSolicitudOrden").style.display = "none";
        folioSolicitudActiva = null;
    });
});

document.getElementById("btnQuitarSol").addEventListener("click", () => {
    if (!folioSolicitudActiva) return;
    update(ref(db, `citas_diarias/${folioSolicitudActiva}/solicitud_asesor`), {
        revisada: true,
        revisadaTs: Date.now()
    }).then(() => {
        document.getElementById("modalSolicitudOrden").style.display = "none";
        folioSolicitudActiva = null;
    });
});

// Clic en el nombre del asesor en el título -> lleva directo al apartado de notas
document.getElementById("tituloVista")?.addEventListener("click", () => {
    if (vistaActual !== "prepiking") cambiarVista("prepiking");
    const panel = document.getElementById("panelNotasAsesor");
    if (panel) {
        panel.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => document.getElementById("notaTextoInput")?.focus(), 250);
    }
});

// Formulario de notas debajo de la tabla
document.getElementById("formNotaAsesor")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = document.getElementById("notaTextoInput").value.trim();
    if (!texto) return;

    const tipo = document.getElementById("notaTipoSelect").value;
    const folio = document.getElementById("notaFolioSelect").value;
    const citaRef = folio ? datosCitasCache[folio] : null;
    const id = String(Date.now());

    const nuevaNota = {
        id,
        ts: Date.now(),
        tipo,
        folio: folio || "",
        cliente: citaRef?.Cliente || "",
        texto,
        autor: ASESOR.nombreCorto,
        fechaStr: new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }),
        hecha: false
    };

    set(ref(db, `notas_asesor/${ASESOR.id}/${id}`), nuevaNota).then(() => {
        document.getElementById("notaTextoInput").value = "";
        document.getElementById("notaFolioSelect").value = "";
    });
});

// Delegación marcar/eliminar notas
document.getElementById("listaNotasAsesor")?.addEventListener("click", (e) => {
    const btnCheck = e.target.closest(".nota-check-btn");
    if (btnCheck) {
        const id = btnCheck.dataset.id;
        const actual = notasAsesorCache[id];
        if (actual) update(ref(db, `notas_asesor/${ASESOR.id}/${id}`), { hecha: !actual.hecha });
        return;
    }
    const btnDel = e.target.closest(".nota-del-btn");
    if (btnDel) {
        const id = btnDel.dataset.id;
        set(ref(db, `notas_asesor/${ASESOR.id}/${id}`), null);
    }
});
// #endregion

// #region 8.3 ALTA RÁPIDA SIN CITA
document.getElementById("btnSinCita").addEventListener("click", () => {
    const rowId = "row-sin-cita";
    if (document.getElementById(rowId)) return;
    cambiarVista("prepiking");
    const tbody = document.getElementById("tbody-prepiking");
    const hoyHora = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
    const hoyFecha = obtenerFechaLocalISO();

    tbody.insertAdjacentHTML("afterbegin", `
        <tr id="${rowId}" style="background:var(--fondo-suave);">
            <td style="text-align:center;">—</td>
            <td><input type="date" id="${rowId}-fecha" value="${hoyFecha}"></td>
            <td><input type="text" id="${rowId}-hora" placeholder="HH:MM" maxlength="5" value="${hoyHora}" oninput="let v=this.value.replace(/[^0-9]/g,''); if(v.length>2) v=v.slice(0,2)+':'+v.slice(2); this.value=v.slice(0,5);" style="width:74px; text-align:center;"></td>
            <td><input type="text" id="${rowId}-folio" placeholder="Folio" style="width:80px;"></td>
            <td><input type="text" id="${rowId}-cliente" placeholder="Nombre"></td>
            <td><input type="text" id="${rowId}-vehiculo" placeholder="Auto"></td>
            <td><input type="text" id="${rowId}-placas" placeholder="Placas" style="width:85px; text-align:center;"></td>
            <td><input type="text" id="${rowId}-servicio" placeholder="Servicio"></td>
            <td colspan="6">
                <button type="button" id="btnSave-${rowId}" class="btn-oscuro" style="height:32px; padding:0 12px; font-size:0.8rem;">Guardar</button>
                <button type="button" onclick="document.getElementById('${rowId}').remove()" class="btn-pildora" style="padding:4px 10px; font-size:0.8rem;">✕</button>
            </td>
        </tr>
    `);

    document.getElementById(`btnSave-${rowId}`).addEventListener("click", () => {
        const f = document.getElementById(`${rowId}-folio`).value.trim().replace(/[.#$\[\]\/]/g, "");
        const h = document.getElementById(`${rowId}-hora`).value.trim();
        const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
        if (!f) return alert("El Folio es obligatorio.");
        if (!timeRegex.test(h)) return alert("Formato de hora inválido (HH:MM).");
        const pDate = document.getElementById(`${rowId}-fecha`).value.split("-");
        const nCita = {
            Folio: f,
            Fecha: `${pDate[2]}/${pDate[1]}/${pDate[0]}`,
            Asesor: ASESOR.nombreOficial,
            Hora: h,
            Cliente: document.getElementById(`${rowId}-cliente`).value.toUpperCase(),
            Vehiculo: document.getElementById(`${rowId}-vehiculo`).value.toUpperCase(),
            VIN: "S/V",
            Placas: document.getElementById(`${rowId}-placas`).value.toUpperCase() || "S/P",
            Servicio: document.getElementById(`${rowId}-servicio`).value.toUpperCase(),
            estatus: "",
            asistio: "",
            timeAsis: "",
            calif: "",
            comentarios: "",
            oculto: false,
            tipo_ingreso: "Sin Cita"
        };
        update(ref(db, `citas_diarias/${f}`), nCita).then(() => document.getElementById(rowId).remove());
    });
});
// #endregion

// #endregion