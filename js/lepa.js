// #region 1. BANCOS DE CONTENIDO (FRASES, TIPS, DATOS HYUNDAI, TRIVIAS Y PLANTILLAS)

// #region 1.1 SALUDOS Y FRASES POR DÍA
const SALUDOS_MANANA = [
    "¡Buen día, {nombre}! Café listo y a darle con todo hoy.",
    "¡Hola, {nombre}! Hoy tienes {citas} citas en agenda. ¡Éxito en recepción!",
    "¡Arrancamos, {nombre}! Recuerda saludar con energía desde el primer cliente.",
    "¡Buenos días, {nombre}! Todo listo en el tablero para un gran día en Hyundai Coatza.",
    "¡Qué tal, {nombre}! Que hoy todas las autorizaciones salgan a la primera.",
    "¡Buen inicio de jornada, {nombre}! Una sonrisa en recepción cambia todo el día del cliente.",
    "¡Listos para despegar, {nombre}! Revisa tus primeras citas para recibirlas sin contratiempos.",
    "¡Buenos días, {nombre}! Hoy es un excelente día para dejar el No Show en ceros.",
    "¡Hola, {nombre}! Ya calentando motores en el tablero. ¡Mucho éxito hoy!",
    "¡Arriba ese ánimo, {nombre}! Hoy toca romper récord de entregas a tiempo."
];

const FRASES_POR_DIA = {
    1: "¡Feliz lunes, {nombre}! Arrancamos la semana con energía y agenda limpia.",
    2: "¡Buen martes, {nombre}! Hoy agarramos buen ritmo en piso.",
    3: "¡Mitad de semana, {nombre}! Vamos con todo por esas metas del mes.",
    4: "¡Jueves con actitud, {nombre}! Ya casi cerramos semana, revisa tus Sleeping Over.",
    5: "¡Por fin viernes, {nombre}! A cerrar la semana sin pendientes en el tablero.",
    6: "¡Buen sábado, {nombre}! Turno rápido y clientes felices para cerrar la semana."
};
// #endregion

// #region 1.2 FRASES AMIGABLES, CHISTES DE TALLER Y MOTIVACIÓN
const FRASES_AMIGABLES = [
    "Un cliente que entiende su presupuesto autoriza mucho más rápido.",
    "¿Notaste algún detalle raro en la tabla? Usa el botón de Reportar Falla en el menú.",
    "Explicar el porqué de cada servicio genera confianza inmediata.",
    "Recuerda registrar tus Ventas Perdidas al entregar; esos datos ayudan a pedir stock a Refacciones.",
    "Un minuto extra escuchando al cliente ahorra diez minutos de aclaraciones después.",
    "Chiste de taller: —Oiga, mi coche hace un ruido raro. —¿Y cómo hace? —Dice 'llévame al servicio ya'.",
    "Tip de atención: menciona siempre el nombre del cliente al recibirlo y al despedirlo.",
    "¡Vas muy bien, {nombre}! No olvides hidratarte, el calor de Coatza no perdona.",
    "Si un cliente duda, muéstrale el desgaste o explícale el beneficio en seguridad.",
    "Cada entrega puntual es una recomendación segura para el taller.",
    "Chiste rápido: ¿Por qué el mecánico nunca discute con las llantas? Porque siempre le dan la vuelta.",
    "Un buen seguimiento por WhatsApp evita que el cliente llame molesto preguntando por su auto.",
    "¡Ojo con la hora promesa! Si algo se retrasa, avisar antes siempre salva la calificación.",
    "Chiste de recepción: —¿Desde cuándo le falla? —Desde que lo lavé, jefe.",
    "No vendemos refacciones, vendemos tranquilidad para que el cliente viaje seguro con su familia.",
    "¿Ya te diste un respiro de 30 segundos, {nombre}? Estira la espalda y sigue con todo.",
    "Cuando un cliente dice 'lo voy a pensar', casi siempre significa que aún tiene una duda sin resolver.",
    "Preguntar '¿cómo ha sentido su auto últimamente?' abre la puerta a detectar adicionales fácil.",
    "Chiste de taller: El cliente dice 'solo es un ruidito'... y el mecánico ya escuchó tres quincenas.",
    "Una recepción ordenada desde el minuto uno se traduce en una entrega sin estrés.",
    "Recuerda que un 'Excelente' en satisfacción empieza desde cómo saludas al abrir la puerta.",
    "Si hoy toca día pesado, respira hondo: una orden a la vez y todo sale.",
    "Chiste rápido: ¿Cuál es el colmo de un asesor de servicio? Que su propio coche traiga el check engine prendido.",
    "Confirmar las placas y el kilometraje al inicio evita correcciones de último minuto.",
    "Un cliente informado no se sorprende al pasar a caja. ¡Siempre da montos claros!",
    "¿Sabías que agradecer al cliente por su puntualidad mejora muchísimo el ambiente de la cita?",
    "Chiste de taller: —¿Trae cita? —Sí, con el destino... pero también para cambio de aceite.",
    "Cuando ofrezcas alineación y balanceo, recuérdale al cliente cuánto cuesta una llanta nueva.",
    "Un comentario claro en la bitácora de Sleeping Over te ahorra dolores de cabeza mañana.",
    "¡Buen trabajo, {nombre}! Cada detalle que cuidas se nota en los números del mes.",
    "Si el cliente llega con prisa, dale prioridad a los datos clave y confírmale hora de salida.",
    "Chiste rápido: ¿Qué le dijo un amortiguador a otro? 'Aguanta, que ahí viene un tope en Coatza'.",
    "La diferencia entre un buen servicio y uno inolvidable suele estar en entregar el auto limpio y a tiempo.",
    "No dejes pasar los No Show sin registrar; así Control de Citas puede rescatar a ese cliente.",
    "Cuando un cliente pregunta '¿es urgente?', respóndele con honestidad: eso fideliza para siempre.",
    "Chiste de oficina: Mi café ya pidió servicio mayor de los 60,000 km.",
    "Mantener tu tablero actualizado en tiempo real ayuda a todo el equipo de piso y refacciones.",
    "¿Ya probaste la trivia de hoy? Dale clic a mi icono para subir tu racha.",
    "Un mensaje corto avisando 'su unidad ya entró a rampa' da muchísima paz mental al cliente.",
    "Recuerda revisar si el cliente trae algún testigo encendido en el tablero antes de despedirlo.",
    "Chiste rápido: —¿Y qué tiene mi coche? —Tiene sed... de aceite nuevo.",
    "Ofrecer revisión de puntos de seguridad gratis siempre suma valor a la visita.",
    "¡Ánimo, {nombre}! En Coatzacoalcos hará calor, pero tu atención está al 100.",
    "Si el cliente rechaza una cotización, pregúntale amablemente el motivo: es oro para mejorar.",
    "Una explicación sin tecnicismos complicados vale más que mil folletos.",
    "Chiste de taller: 'No le muevas nada, solo échale aire'... y traía la llanta en el rin.",
    "Verificar si el auto tiene campaña o garantía vigente siempre te hace quedar como experto.",
    "Recuerda que puedes usar la calculadora de IVA dentro de mi pestaña de Útiles.",
    "¡Excelente ritmo, {nombre}! Sigue cuidando esos pequeños detalles que marcan la diferencia.",
    "Cuando un cliente se va contento, no solo regresa: te recomienda con su familia."
];
// #endregion

// #region 1.3 TIPS DE MECÁNICA Y SERVICIO PARA ASESORES
const TIPS_MECANICA = [
    "Tip mecánico: Las balatas se recomiendan cuando les queda menos de 3 mm de pasta para evitar rayar el disco.",
    "Tip mecánico: El líquido de frenos absorbe humedad; se recomienda cambiarlo cada 2 años o 40,000 km.",
    "Tip mecánico: En climas cálidos como Coatzacoalcos, las baterías suelen durar entre 2.5 y 3.5 años.",
    "Tip mecánico: La rotación de llantas cada 10,000 km ayuda a que el desgaste sea parejo y duren más.",
    "Tip mecánico: Un filtro de cabina sucio reduce el flujo del aire acondicionado y genera malos olores.",
    "Tip mecánico: Si el volante vibra al frenar, normalmente indica discos alabeados por temperatura.",
    "Tip mecánico: Un amortiguador vencido alarga la distancia de frenado y desgasta las llantas de forma irregular.",
    "Tip mecánico: El filtro de aire del motor tapado aumenta el consumo de gasolina y resta potencia.",
    "Tip mecánico: Las bujías desgastadas provocan jalones, dificultad al encender y mayor gasto de combustible.",
    "Tip mecánico: Si las llantas se desgastan solo por las orillas, suele ser señal de baja presión o falta de alineación.",
    "Tip mecánico: Un rechinido agudo al encender el auto en frío suele ser la banda de accesorios floja o reseca.",
    "Tip mecánico: El cuerpo de aceleración sucio puede provocar que las revoluciones suban y bajen en semáforos.",
    "Tip mecánico: Cambiar las plumas limpiaparabrisas cada año evita que el parabrisas se raye en temporada de lluvias.",
    "Tip mecánico: El aceite sintético soporta mejor las altas temperaturas y protege más el motor en tráfico pesado.",
    "Tip mecánico: Nunca se debe abrir el tapón del radiador con el motor caliente por riesgo de quemadura.",
    "Tip mecánico: Si el pedal del freno se siente esponjoso, puede haber aire o humedad en el sistema hidráulico.",
    "Tip mecánico: Un balero de rueda dañado genera un zumbido que aumenta conforme sube la velocidad.",
    "Tip mecánico: Las llantas tienen una fecha de caducidad recomendada de 5 a 6 años, aunque aún tengan dibujo.",
    "Tip mecánico: El balanceo elimina vibraciones en el volante entre 80 y 110 km/h.",
    "Tip mecánico: Usar agua en lugar de anticongelante genera óxido y daña la bomba de agua y el radiador.",
    "Tip mecánico: Si el aire acondicionado tarda en enfriar en Coatza, revisar carga de gas y limpieza de condensador ayuda mucho.",
    "Tip mecánico: Los inyectores sucios reducen la respuesta al acelerar y elevan emisiones contaminantes.",
    "Tip mecánico: Un soporte de motor roto hace que la cabina vibre demasiado al poner reversa o Drive.",
    "Tip mecánico: La profundidad mínima segura del dibujo de una llanta es de 1.6 mm (se recomienda cambiar antes de 2 mm).",
    "Tip mecánico: Revisar la presión de la llanta de refacción en cada servicio evita sorpresas en carretera.",
    "Tip mecánico: El líquido de transmisión automática también requiere inspección; si huele a quemado urge atención.",
    "Tip mecánico: Un alternador fallando descarga incluso una batería nueva en cuestión de horas.",
    "Tip mecánico: Al lavar el motor, siempre hay que proteger módulos electrónicos y sensores.",
    "Tip mecánico: Los faros opacos reducen hasta un 40% la visibilidad nocturna; ofrecer pulido es un gran adicional.",
    "Tip mecánico: Si el cliente maneja mucho en zonas con salitre como el malecón, revisar bajos y terminales de batería es clave."
];
// #endregion

// #region 1.4 DATOS CURIOSOS DE HYUNDAI
const DATOS_CURIOSOS_HYUNDAI = [
    "Dato Hyundai: La palabra 'Hyundai' significa 'modernidad' en coreano.",
    "Dato Hyundai: El logo de la 'H' inclinada simboliza a dos personas dándose la mano: la marca y el cliente.",
    "Dato Hyundai: Hyundai Motor Company fue fundada en 1967 por Chung Ju-yung en Corea del Sur.",
    "Dato Hyundai: La planta de Hyundai en Ulsan, Corea del Sur, es la fábrica de autos integrada más grande del mundo.",
    "Dato Hyundai: El primer auto diseñado 100% por Hyundai fue el Hyundai Pony en 1975.",
    "Dato Hyundai: Hyundai es de las pocas marcas que fabrica su propio acero para los chasis de sus vehículos.",
    "Dato Hyundai: El nombre 'Tucson' viene de la ciudad de Tucson, Arizona, igual que 'Santa Fe' viene de Nuevo México.",
    "Dato Hyundai: El nombre 'Creta' está inspirado en la isla griega de Creta, símbolo de aventura y dinamismo.",
    "Dato Hyundai: 'HB20' significa 'Hyundai Brasil 20', ya que nació originalmente para Latinoamérica antes de llegar a México.",
    "Dato Hyundai: La división deportiva 'N' de Hyundai se llama así por Namyang (su centro de I+D) y Nürburgring (la pista alemana).",
    "Dato Hyundai: El Hyundai IONIQ 5 ganó el premio al Auto Mundial del Año (World Car of the Year) en 2022.",
    "Dato Hyundai: El Hyundai IONIQ 6 repitió la hazaña ganando el Auto Mundial del Año en 2023.",
    "Dato Hyundai: Hyundai llegó oficialmente a México como marca independiente en 2014 y creció rapidísimo en ventas.",
    "Dato Hyundai: El Grand i10 es uno de los modelos más rendidores y queridos en México para ciudad.",
    "Dato Hyundai: La transmisión IVT de Hyundai usa una cadena metálica en lugar de banda tradicional para mayor durabilidad.",
    "Dato Hyundai: El paquete de asistencias Hyundai SmartSense incluye frenado autónomo y mantenimiento de carril.",
    "Dato Hyundai: Hyundai también produce autos impulsados por hidrógeno, como el Hyundai NEXO, que solo emite vapor de agua.",
    "Dato Hyundai: En 2020, Hyundai adquirió Boston Dynamics, la famosa empresa de robots como el perro robot Spot.",
    "Dato Hyundai: El Hyundai Elantra es uno de los sedanes más vendidos en la historia mundial, superando 15 millones de unidades.",
    "Dato Hyundai: El nombre 'Palisade' hace referencia a una serie de acantilados costeros en California.",
    "Dato Hyundai: La planta de Hyundai en Pesquería, Nuevo León (junto con el grupo), produce modelos clave para la región.",
    "Dato Hyundai: Hyundai ofrece en México una de las garantías de fábrica más competitivas del mercado: 5 años o 100,000 km.",
    "Dato Hyundai: El Hyundai Accent debutó en 1994 como sucesor del clásico Hyundai Excel.",
    "Dato Hyundai: Muchos modelos Hyundai tienen un botón de 'Auto Hold' que mantiene el freno puesto en semáforos sin pisar el pedal.",
    "Dato Hyundai: El diseño 'Parametric Dynamics' de la Tucson moderna usa figuras geométricas para ocultar las luces diurnas en la parrilla.",
    "Dato Hyundai: Hyundai Motor Group es uno de los 3 fabricantes de automóviles más grandes del planeta por volumen.",
    "Dato Hyundai: El Hyundai Kona toma su nombre del distrito costero de Kona en la isla grande de Hawái.",
    "Dato Hyundai: La marca de lujo del grupo Hyundai se llama Genesis y compite directamente contra marcas europeas premium.",
    "Dato Hyundai: En rallies mundiales (WRC), Hyundai Motorsport ha ganado múltiples campeonatos de constructores con el i20 N.",
    "Dato Hyundai: La mayoría de los Hyundai modernos permiten ajustar el modo de manejo (Eco, Normal, Sport) desde la consola central."
];
// #endregion

// #region 1.5 TRIVIAS SENCILLAS NIVEL ASESOR (MECÁNICA, HYUNDAI, ATENCIÓN Y SEGURIDAD)
const TRIVIAS_LEPA = [
    // Mecánica básica
    { cat: "Mecánica", pregunta: "¿Cuál es la presión promedio recomendada en llantas para un Grand i10 o HB20?", opciones: ["25 PSI", "32 - 35 PSI", "45 PSI"], correcta: 1, dato: "Lo ideal suele estar entre 32 y 35 PSI (revisar etiqueta de la puerta)." },
    { cat: "Mecánica", pregunta: "¿Cada cuántos kilómetros se recomienda normalmente la rotación de llantas?", opciones: ["Cada 10,000 km", "Cada 50,000 km", "Nunca"], correcta: 0, dato: "Rotarlas cada 10,000 km empareja el desgaste entre ambos ejes." },
    { cat: "Mecánica", pregunta: "¿Qué indica un chillido agudo al pisar el pedal de freno?", opciones: ["Falta de gasolina", "Testigo de balata gastada", "Llanta baja"], correcta: 1, dato: "Es la laminilla avisadora de la balata indicando que ya requiere cambio." },
    { cat: "Mecánica", pregunta: "¿Qué fluido evita que el motor se sobrecaliente?", opciones: ["Líquido de frenos", "Anticongelante", "Aceite de transmisión"], correcta: 1, dato: "El anticongelante regula la temperatura y protege contra corrosión." },
    { cat: "Mecánica", pregunta: "Si el auto se jala hacia un lado en recta, ¿qué servicio necesita?", opciones: ["Alineación", "Cambio de bujías", "Lavado de motor"], correcta: 0, dato: "La alineación corrige los ángulos de las ruedas y evita desgaste irregular." },
    { cat: "Mecánica", pregunta: "¿Qué ocurre si se circula mucho tiempo con un filtro de cabina muy sucio?", opciones: ["Sube la velocidad", "Baja el flujo de A/C y hay mal olor", "Se apaga el motor"], correcta: 1, dato: "Restringe el aire hacia el habitáculo y fuerza el ventilador." },
    { cat: "Mecánica", pregunta: "¿Qué componente recarga la batería mientras el motor está encendido?", opciones: ["Marcha", "Alternador", "Radiador"], correcta: 1, dato: "El alternador genera energía eléctrica para el auto y recarga la batería." },
    { cat: "Mecánica", pregunta: "¿Qué significa que el volante vibre a 90-100 km/h sin frenar?", opciones: ["Falta de balanceo en llantas", "Batería baja", "Falta de anticongelante"], correcta: 0, dato: "El balanceo corrige el peso irregular en rines y llantas." },
    { cat: "Mecánica", pregunta: "Si el volante vibra únicamente al frenar en carretera, ¿qué suele estar dañado?", opciones: ["Discos de freno alabeados", "Filtro de gasolina", "Plumas limpiaparabrisas"], correcta: 0, dato: "El calor excesivo deforma los discos; requieren rectificado o cambio." },
    { cat: "Mecánica", pregunta: "¿Cada cuánto tiempo se recomienda cambiar el líquido de frenos?", opciones: ["Cada 2 años o 40,000 km", "Cada 10 años", "Solo cuando se acaba"], correcta: 0, dato: "El líquido de frenos absorbe humedad y pierde punto de ebullición." },
    { cat: "Mecánica", pregunta: "¿Qué color de testigo en el tablero indica una alerta grave que requiere detenerse?", opciones: ["Verde", "Azul", "Rojo"], correcta: 2, dato: "Los testigos rojos indican peligro inmediato (aceite, temperatura, frenos)." },
    { cat: "Mecánica", pregunta: "¿Para qué sirve el filtro de aceite en el motor?", opciones: ["Enfriar el aire", "Retener impurezas y partículas metálicas", "Dar más presión a las llantas"], correcta: 1, dato: "Mantiene limpio el aceite para evitar desgaste prematuro interno." },
    { cat: "Mecánica", pregunta: "¿Qué parte absorbe los golpes de baches y topes para mantener las llantas pegadas al piso?", opciones: ["Amortiguadores", "Bujías", "Inyectores"], correcta: 0, dato: "Los amortiguadores controlan el rebote y la estabilidad al frenar." },
    { cat: "Mecánica", pregunta: "¿Cuál es el espesor mínimo recomendado para cambiar balatas antes de dañar el disco?", opciones: ["Menos de 3 mm", "15 mm", "Cuando desaparece el disco"], correcta: 0, dato: "Por debajo de 3 mm ya es recomendable reemplazarlas por seguridad." },
    { cat: "Mecánica", pregunta: "¿Qué síntoma provoca una batería a punto de fallar?", opciones: ["Arranque lento o pesado al encender", "Aire acondicionado muy frío", "Llantas desinfladas"], correcta: 0, dato: "La falta de amperaje hace que la marcha gire con dificultad." },
    { cat: "Mecánica", pregunta: "¿Qué revisamos si el cliente reporta que su auto gasta más gasolina de lo normal?", opciones: ["Filtro de aire, bujías y presión de llantas", "Solo los tapetes", "El estéreo"], correcta: 0, dato: "Una afinación completa y llantas bien calibradas optimizan el consumo." },
    { cat: "Mecánica", pregunta: "¿Para qué sirve el sistema ABS en los frenos?", opciones: ["Para frenar más suave en reversa", "Evita que las llantas se bloqueen en frenado de emergencia", "Aumenta la velocidad máxima"], correcta: 1, dato: "Permite mantener el control de la dirección al frenar fuerte." },
    { cat: "Mecánica", pregunta: "¿Qué indica el testigo amarillo con forma de llanta y signo de admiración (TPMS)?", opciones: ["Falta de aceite", "Presión baja en alguna llanta", "Puerta abierta"], correcta: 1, dato: "El sistema TPMS avisa cuando alguna llanta perdió presión." },
    { cat: "Mecánica", pregunta: "¿Por qué no se recomienda usar agua de la llave en el radiador?", opciones: ["Porque se congela en Coatza", "Genera óxido, sarro y hierve antes", "Porque mancha las llantas"], correcta: 1, dato: "El anticongelante eleva el punto de ebullición y protege contra corrosión." },
    { cat: "Mecánica", pregunta: "¿Qué provoca un zumbido constante que sube de volumen al acelerar en carretera?", opciones: ["Balero de rueda desgastado", "Falta de líquido limpiaparabrisas", "Batería nueva"], correcta: 0, dato: "Los baleros dañados producen un zumbido característico con la velocidad." },

    // Hyundai
    { cat: "Hyundai", pregunta: "¿Cada cuántos kilómetros es el intervalo estándar de servicio preventivo Hyundai en México?", opciones: ["Cada 5,000 km", "Cada 10,000 km o 6 meses", "Cada 30,000 km"], correcta: 1, dato: "El plan estándar Hyundai marca cada 10,000 km o 6 meses, lo que ocurra primero." },
    { cat: "Hyundai", pregunta: "¿Qué modelo Hyundai cuenta con versión de 3 filas de asientos en el segmento SUV compacto?", opciones: ["Grand i10", "Creta Grand", "HB20"], correcta: 1, dato: "Creta Grand ofrece configuración para 7 pasajeros." },
    { cat: "Hyundai", pregunta: "¿Qué significa la transmisión IVT que equipan modelos como Creta o Elantra?", opciones: ["Transmisión Variable Inteligente", "Inyección Vertical Turbo", "Inducción Variable Total"], correcta: 0, dato: "IVT es la evolución de Hyundai sobre la transmisión CVT con cadena." },
    { cat: "Hyundai", pregunta: "¿Cuál es el hatchback subcompacto de entrada de Hyundai en México?", opciones: ["Tucson", "Grand i10", "Santa Fe"], correcta: 1, dato: "Grand i10 es el modelo compacto más popular de entrada." },
    { cat: "Hyundai", pregunta: "¿Qué significa la palabra 'Hyundai' en coreano?", opciones: ["Velocidad", "Modernidad", "Montaña"], correcta: 1, dato: "Hyundai se traduce como 'modernidad' o 'era moderna'." },
    { cat: "Hyundai", pregunta: "¿Qué representan las dos figuras en el logo de la 'H' inclinada de Hyundai?", opciones: ["Dos montañas", "La marca y el cliente dándose la mano", "Dos llantas"], correcta: 1, dato: "Simboliza confianza y trato cercano entre Hyundai y el cliente." },
    { cat: "Hyundai", pregunta: "¿Cuál es la garantía estándar de defensa a defensa de Hyundai en México?", opciones: ["2 años", "5 años o 100,000 km", "1 año"], correcta: 1, dato: "Hyundai ofrece 5 años o 100,000 km (lo que ocurra primero)." },
    { cat: "Hyundai", pregunta: "¿Qué significan las siglas 'HB20'?", opciones: ["Hyundai Brasil 20", "Hybrid Basic 20", "High Brake 20"], correcta: 0, dato: "Nació en Hyundai Brasil y luego conquistó el mercado mexicano." },
    { cat: "Hyundai", pregunta: "¿Cómo se llama el paquete de asistencias avanzadas de seguridad de Hyundai?", opciones: ["Hyundai SmartSense", "Hyundai TurboSafe", "Hyundai AutoStop"], correcta: 0, dato: "SmartSense agrupa asistencias como mantenimiento de carril y frenado autónomo." },
    { cat: "Hyundai", pregunta: "¿Cuál es la SUV insignia de 3 filas más grande de Hyundai en México?", opciones: ["Creta", "Palisade", "Kona"], correcta: 1, dato: "Palisade es la SUV más grande y equipada de la gama." },
    { cat: "Hyundai", pregunta: "¿En qué país nació Hyundai Motor Company en 1967?", opciones: ["Japón", "Corea del Sur", "Estados Unidos"], correcta: 1, dato: "Hyundai fue fundada en Seúl, Corea del Sur." },
    { cat: "Hyundai", pregunta: "¿Cómo se llama la familia de vehículos 100% eléctricos de Hyundai?", opciones: ["IONIQ", "ACCENT", "ELANTRA"], correcta: 0, dato: "IONIQ 5 e IONIQ 6 han ganado premios mundiales de diseño y tecnología." },
    { cat: "Hyundai", pregunta: "¿Para qué sirve el botón 'Auto Hold' en modelos Hyundai equipados?", opciones: ["Mantiene frenado el auto en altos sin pisar el pedal", "Enciende el radio", "Abre la cajuela"], correcta: 0, dato: "Es muy cómodo en tráfico pesado; se libera al pisar el acelerador." },
    { cat: "Hyundai", pregunta: "¿Cuál de estos modelos Hyundai es un sedán compacto muy conocido?", opciones: ["Elantra", "Tucson", "Palisade"], correcta: 0, dato: "Elantra es uno de los sedanes más vendidos a nivel mundial." },
    { cat: "Hyundai", pregunta: "¿Qué letra identifica a la división deportiva de alto desempeño de Hyundai?", opciones: ["Letra X", "Letra N", "Letra Z"], correcta: 1, dato: "La 'N' viene de Namyang y el circuito de Nürburgring." },

    // Atención al cliente y proceso de taller
    { cat: "Atención", pregunta: "¿Qué es lo primero que se debe hacer si un cliente llega molesto a recepción?", opciones: ["Interrumpirlo para justificarse", "Escucharlo con atención y empatía", "Ignorarlo"], correcta: 1, dato: "Escuchar sin interrumpir baja la tensión y permite resolver el problema." },
    { cat: "Atención", pregunta: "Al ofrecer un adicional (ej. balatas), ¿qué ayuda más a que el cliente autorice?", opciones: ["Solo decir el precio", "Explicar el beneficio en seguridad y mostrar evidencia", "Apurarlo"], correcta: 1, dato: "La transparencia y la evidencia visual generan confianza inmediata." },
    { cat: "Atención", pregunta: "¿Por qué es clave confirmar la hora promesa de entrega?", opciones: ["Para llenar un campo", "Porque el cliente organiza su día con base en esa hora", "No es importante"], correcta: 1, dato: "Cumplir la hora promesa es uno de los factores más valorados en satisfacción." },
    { cat: "Atención", pregunta: "Si una refacción no llegó a tiempo y se retrasará la entrega, ¿cuándo debes avisar?", opciones: ["Cuando el cliente llegue a recogerlo", "En cuanto se detecte el retraso, antes de la hora promesa", "Al día siguiente"], correcta: 1, dato: "Avisar con anticipación evita molestias y demuestra profesionalismo." },
    { cat: "Atención", pregunta: "¿Por qué es importante registrar el motivo real de una Venta Perdida?", opciones: ["Solo por trámite", "Para detectar faltantes de stock y oportunidades de mejora", "No sirve de nada"], correcta: 1, dato: "Esos datos permiten pedir a Refacciones las piezas que más se rechazan por falta de stock." },
    { cat: "Atención", pregunta: "¿Qué ayuda a reducir el porcentaje de No Show en el mes?", opciones: ["No llamar al cliente", "Confirmar citas un día antes y dar seguimiento a reagendos", "Cerrar temprano"], correcta: 1, dato: "Una confirmación amable recuerda la cita y permite ajustar horarios a tiempo." },
    { cat: "Atención", pregunta: "Al entregar la unidad, ¿qué detalle cierra con broche de oro la experiencia?", opciones: ["Dar solo las llaves", "Explicar trabajos realizados, factura y acompañar al auto", "Decir que pase a caja sin explicar"], correcta: 1, dato: "Explicar la factura y revisar el auto juntos elimina dudas y eleva el NPS." },
    { cat: "Atención", pregunta: "¿Qué debemos evitar al explicar una falla mecánica al cliente?", opciones: ["Hablar claro", "Usar demasiados tecnicismos que lo confundan", "Mostrarle la pieza"], correcta: 1, dato: "Hablar en lenguaje sencillo genera seguridad y facilita la autorización." },
    { cat: "Atención", pregunta: "¿Qué hace la bitácora de Sleeping Over en el tablero?", opciones: ["Borra las citas", "Lleva control diario de autos que se quedan más de un día", "Cambia el color de la tabla"], correcta: 1, dato: "Evita que una unidad en taller se quede sin seguimiento al cliente." },
    { cat: "Atención", pregunta: "¿Qué se recomienda hacer si un cliente trae una cita pero llega 25 minutos tarde?", opciones: ["Ignorarlo", "Recibirlo con buena actitud y reagendar/ajustar tiempo de entrega", "Decirle que vuelva otro mes"], correcta: 1, dato: "Regresar su folio desde No Show y acordar nueva hora promesa salva la relación." }
];
// #endregion

// #region 1.6 PLANTILLAS WHATSAPP
const PLANTILLAS_WA = [
    { titulo: "Confirmar cita", texto: "Hola, buen día. Le saludamos de Hyundai Coatzacoalcos para confirmar su cita de servicio programada para hoy. ¡Le esperamos!" },
    { titulo: "Auto en proceso", texto: "Hola, buen día. Le informamos de Hyundai Coatzacoalcos que su unidad ya se encuentra en proceso de servicio. Cualquier novedad le mantenemos al tanto." },
    { titulo: "Auto listo", texto: "Hola, buen día. Le informamos de Hyundai Coatzacoalcos que su unidad ya se encuentra lista para entrega. Quedamos a sus órdenes." },
    { titulo: "Seguimiento No Show", texto: "Hola, buen día. Notamos que no pudo asistir a su cita de servicio en Hyundai Coatzacoalcos. ¿Le gustaría que la reagendemos para otro día?" }
];
// #endregion

// #endregion

// #region 2. ESTADO INTERNO, EXPRESIONES SVG Y CLIMA/NOTICIAS DE COATZACOALCOS

// #region 2.1 VARIABLES DE ESTADO Y UTILIDADES
let cfgAsesor = { id: "JARED", nombreCorto: "Asesor", companero: "EUGENIA", nombreCompaneroCorto: "Compañero" };
let cacheCitas = {};
let cacheHistorial = {};
let cacheObjetivo = null;
let climaCoatza = { temp: null, viento: 0, texto: "Coatzacoalcos, Ver.", esCalor: false, esNorte: false };
let noticiaCoatza = null;
let alertaActualId = null;
let timerCasual = null;

function obtenerLeidosHoy() {
    const hoyKey = `lepa_leidos_${new Date().toISOString().split("T")[0]}`;
    try { return JSON.parse(localStorage.getItem(hoyKey) || "[]"); } catch { return []; }
}

function marcarLeidoHoy(id) {
    if (!id) return;
    const hoyKey = `lepa_leidos_${new Date().toISOString().split("T")[0]}`;
    const lista = obtenerLeidosHoy();
    if (!lista.includes(id)) {
        lista.push(id);
        localStorage.setItem(hoyKey, JSON.stringify(lista));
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
// #endregion

// #region 2.2 EXPRESIONES SVG DE LEPA
function generarSvgLepa(modo = "normal") {
    const colorBranquias = modo === "alerta" ? "#b83227" : "#d88c9a";
    let ojos = `<circle cx="21" cy="20" r="2.6" fill="#f5f3ec"/><circle cx="35" cy="20" r="2.6" fill="#f5f3ec"/>`;
    let boca = `<path d="M24.5 25.5 Q28 28.5 31.5 25.5" stroke="#f5f3ec" stroke-width="2" stroke-linecap="round" fill="none"/>`;
    let extra = "";

    if (modo === "calor") {
        ojos = `<rect x="16" y="16.5" width="10" height="6.5" rx="2" fill="#f5f3ec"/><rect x="30" y="16.5" width="10" height="6.5" rx="2" fill="#f5f3ec"/><line x1="26" y1="19.5" x2="30" y2="19.5" stroke="#f5f3ec" stroke-width="1.8"/>`;
    } else if (modo === "alerta") {
        boca = `<line x1="24" y1="26.5" x2="32" y2="26.5" stroke="#f5f3ec" stroke-width="2" stroke-linecap="round"/>`;
    } else if (modo === "exito") {
        extra = `<circle cx="28" cy="5.5" r="2.2" fill="#256d47"/>`;
    }

    return `
        <svg viewBox="0 0 56 44" width="38" height="30" aria-hidden="true">
            ${extra}
            <path d="M13 15 C5 9, 4 15, 11 18" stroke="${colorBranquias}" stroke-width="3" stroke-linecap="round" fill="none"/>
            <path d="M11 22 C3 21, 4 27, 11 25" stroke="${colorBranquias}" stroke-width="3" stroke-linecap="round" fill="none"/>
            <path d="M43 15 C51 9, 52 15, 45 18" stroke="${colorBranquias}" stroke-width="3" stroke-linecap="round" fill="none"/>
            <path d="M45 22 C53 21, 52 27, 45 25" stroke="${colorBranquias}" stroke-width="3" stroke-linecap="round" fill="none"/>
            <rect x="12" y="9" width="32" height="25" rx="12.5" fill="#181818"/>
            ${ojos}
            <circle cx="17.5" cy="24.5" r="2.2" fill="${colorBranquias}" opacity="0.65"/>
            <circle cx="38.5" cy="24.5" r="2.2" fill="${colorBranquias}" opacity="0.65"/>
            ${boca}
        </svg>
    `;
}

function actualizarExpresionLepa(hayAlertas = false, esExito = false) {
    const svgBox = document.getElementById("lepaAvatarSvg");
    if (!svgBox) return;
    let modo = "normal";
    if (hayAlertas) modo = "alerta";
    else if (esExito) modo = "exito";
    else if (climaCoatza.esCalor) modo = "calor";
    svgBox.innerHTML = generarSvgLepa(modo);
}
// #endregion

// #region 2.3 CLIMA Y NOTICIAS DE COATZACOALCOS
async function consultarClimaCoatza() {
    try {
        const res = await fetch("https://api.open-meteo.com/v1/forecast?latitude=18.1345&longitude=-94.4590&current_weather=true");
        const data = await res.json();
        if (data && data.current_weather) {
            const temp = Math.round(data.current_weather.temperature);
            const viento = Math.round(data.current_weather.windspeed || 0);
            const code = data.current_weather.weathercode;
            climaCoatza.temp = temp;
            climaCoatza.viento = viento;
            climaCoatza.esCalor = temp >= 31;
            climaCoatza.esNorte = viento >= 35;

            if (viento >= 35) {
                climaCoatza.texto = `¡Norte en Coatza! ${temp}°C · Viento ${viento} km/h. Precaución al abrir puertas en recepción.`;
            } else if (code >= 51) {
                climaCoatza.texto = `Lluvia en Coatza (${temp}°C): buen momento para ofrecer limpiaparabrisas y revisión de llantas.`;
            } else if (temp >= 31) {
                climaCoatza.texto = `Calor en Coatza (${temp}°C): ofrece agua fría al cliente y revisa su filtro de A/C.`;
            } else {
                climaCoatza.texto = `Coatzacoalcos ${temp}°C · Viento ${viento} km/h. Excelente clima para entregas a tiempo.`;
            }
            actualizarExpresionLepa(false);
        }
    } catch {
        climaCoatza.texto = "Coatzacoalcos, Ver.";
    }
}

async function consultarNoticiaCoatza() {
    try {
        const rss = encodeURIComponent("https://news.google.com/rss/search?q=Coatzacoalcos&hl=es-419&gl=MX&ceid=MX:es-419");
        const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rss}`);
        const data = await res.json();
        if (data && Array.isArray(data.items) && data.items.length > 0) {
            const item = data.items[0];
            noticiaCoatza = { titulo: item.title, link: item.link };
        }
    } catch {
        noticiaCoatza = null;
    }
}
// #endregion

// #endregion

// #region 3. INTERFAZ INFERIOR IZQUIERDA (AVATAR + BURBUJA + PANEL CON 3 PESTAÑAS)

// #region 3.1 CONSTRUCCIÓN DEL DOM Y EVENTOS
function construirInterfazLepa() {
    if (document.getElementById("lepaDockInferior")) return;

    document.body.insertAdjacentHTML("beforeend", `
        <div class="lepa-dock-inferior" id="lepaDockInferior">
            <button type="button" class="lepa-avatar-btn" id="lepaAvatarBtn" title="Abrir a Lepa">
                <span id="lepaAvatarSvg">${generarSvgLepa("normal")}</span>
                <span class="lepa-badge oculto" id="lepaBadge">0</span>
            </button>

            <div class="lepa-burbuja oculto" id="lepaBurbuja">
                <div class="lepa-burbuja-texto" id="lepaBurbujaTexto"></div>
                <button type="button" class="lepa-btn-leido" id="lepaBtnLeido">✓ Leído</button>
            </div>
        </div>

        <div class="lepa-panel-interactivo oculto" id="lepaPanelInteractivo">
            <div class="lepa-panel-head">
                <div>
                    <strong style="font-size:0.9rem;">Lepa · Asistente</strong>
                    <div style="font-size:0.7rem; color:var(--texto-secundario);" id="lepaSubClima">Coatzacoalcos, Ver.</div>
                </div>
                <button type="button" id="lepaCerrarPanel" style="background:none; border:none; cursor:pointer; font-size:0.95rem;">✕</button>
            </div>

            <div class="lepa-tabs">
                <button type="button" class="lepa-tab activa" data-ltab="pulso">Pulso</button>
                <button type="button" class="lepa-tab" data-ltab="trivia">Trivia</button>
                <button type="button" class="lepa-tab" data-ltab="utiles">Útiles</button>
            </div>

            <!-- Pestaña 1: Pulso -->
            <div class="lepa-tab-body" id="ltab-pulso">
                <div class="lepa-bloque" id="lepaAlertasBox"></div>
                <div class="lepa-bloque" id="lepaPulsoBox"></div>
                <div class="lepa-bloque oculto" id="lepaNoticiaBox"></div>
                <button type="button" class="btn-pildora" id="lepaOtroTip" style="width:100%; margin-top:8px; padding:6px; font-size:0.76rem;">Dame un tip / frase</button>
            </div>

            <!-- Pestaña 2: Trivia -->
            <div class="lepa-tab-body oculto" id="ltab-trivia">
                <div class="lepa-bloque">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                        <span id="lepaTriviaCat" style="font-size:0.68rem; font-weight:700; text-transform:uppercase; color:var(--texto-secundario);">Mecánica</span>
                        <span id="lepaRacha" style="font-size:0.72rem; font-weight:700; color:var(--color-ok);">Aprendiz · Racha 0</span>
                    </div>
                    <div id="lepaTriviaPregunta" style="font-size:0.8rem; margin-bottom:8px; line-height:1.35;"></div>
                    <div id="lepaTriviaOpciones" style="display:flex; flex-direction:column; gap:5px;"></div>
                    <div id="lepaTriviaFeedback" style="font-size:0.75rem; margin-top:6px; color:var(--texto-secundario);"></div>
                </div>
                <button type="button" class="btn-pildora" id="lepaOtraTrivia" style="width:100%; margin-top:8px; padding:6px; font-size:0.76rem;">Siguiente pregunta</button>
            </div>

            <!-- Pestaña 3: Útiles (IVA + WhatsApp + Silencio) -->
            <div class="lepa-tab-body oculto" id="ltab-utiles">
                <div class="lepa-bloque">
                    <strong style="font-size:0.72rem; text-transform:uppercase; color:var(--texto-secundario);">Calculadora rápida (+16% IVA)</strong>
                    <div style="display:flex; gap:6px; align-items:center; margin-top:6px;">
                        <input type="number" id="lepaIvaInput" placeholder="Subtotal $" style="flex:1; padding:6px 8px; border-radius:8px; border:1px solid var(--borde-suave); background:var(--fondo-tarjeta); font-size:0.8rem;">
                        <strong id="lepaIvaTotal" style="font-size:0.86rem; color:var(--color-ok); min-width:80px; text-align:right;">$0.00</strong>
                    </div>
                </div>

                <div class="lepa-bloque">
                    <strong style="font-size:0.72rem; text-transform:uppercase; color:var(--texto-secundario);">Copiar mensaje WhatsApp</strong>
                    <div id="lepaWaLista" style="display:flex; flex-direction:column; gap:5px; margin-top:6px;">
                        ${PLANTILLAS_WA.map((p, i) => `<button type="button" class="lepa-op-btn lepa-wa-btn" data-wa="${i}">📋 ${p.titulo}</button>`).join("")}
                    </div>
                </div>

                <button type="button" class="btn-pildora" id="lepaBtnSilencio" style="width:100%; margin-top:8px; padding:6px; font-size:0.76rem;">🔕 Silenciar burbujas (1 hr)</button>
            </div>
        </div>
    `);

    document.getElementById("lepaAvatarBtn").addEventListener("click", () => {
        const panel = document.getElementById("lepaPanelInteractivo");
        panel.classList.toggle("oculto");
        if (!panel.classList.contains("oculto")) renderizarPanelLepa();
    });

    document.getElementById("lepaCerrarPanel").addEventListener("click", () => {
        document.getElementById("lepaPanelInteractivo").classList.add("oculto");
    });

    document.querySelectorAll(".lepa-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".lepa-tab").forEach(t => t.classList.remove("activa"));
            tab.classList.add("activa");
            document.querySelectorAll(".lepa-tab-body").forEach(b => b.classList.add("oculto"));
            document.getElementById(`ltab-${tab.dataset.ltab}`)?.classList.remove("oculto");
        });
    });

    document.getElementById("lepaBtnLeido").addEventListener("click", () => {
        if (alertaActualId === "aviso_objetivos_v1" && cfgAsesor.id) {
            localStorage.setItem(`lepa_aviso_objetivos_v1_${cfgAsesor.id}`, "confirmado");
        } else {
            marcarLeidoHoy(alertaActualId);
        }
        alertaActualId = null;
        const btnLeido = document.getElementById("lepaBtnLeido");
        if (btnLeido) btnLeido.innerText = "✓ Leído";
        document.getElementById("lepaBurbuja").classList.add("oculto");
        evaluarAlertasOperativas(false);
    });

    document.getElementById("lepaOtroTip").addEventListener("click", () => mostrarMensajeCasual(true));
    document.getElementById("lepaOtraTrivia").addEventListener("click", () => cargarTriviaAleatoria());

    document.getElementById("lepaIvaInput").addEventListener("input", (e) => {
        const val = parseFloat(e.target.value) || 0;
        document.getElementById("lepaIvaTotal").innerText = "$" + (val * 1.16).toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    });

    document.querySelectorAll(".lepa-wa-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const p = PLANTILLAS_WA[parseInt(btn.dataset.wa, 10)];
            if (p && navigator.clipboard) {
                navigator.clipboard.writeText(p.texto);
                const orig = btn.innerText;
                btn.innerText = "✓ Copiado al portapapeles";
                setTimeout(() => { btn.innerText = orig; }, 1600);
            }
        });
    });

    const btnSilencio = document.getElementById("lepaBtnSilencio");
    const actualizarBtnSilencio = () => {
        btnSilencio.innerText = estaEnSilencio() ? "🔔 Reactivar burbujas de Lepa" : "🔕 Silenciar burbujas (1 hr)";
    };
    actualizarBtnSilencio();
    btnSilencio.addEventListener("click", () => {
        if (estaEnSilencio()) {
            localStorage.removeItem("lepa_silencio_hasta");
        } else {
            localStorage.setItem("lepa_silencio_hasta", String(Date.now() + 60 * 60 * 1000));
            document.getElementById("lepaBurbuja").classList.add("oculto");
        }
        actualizarBtnSilencio();
    });

    cargarTriviaAleatoria();
}
// #endregion

// #region 3.2 BURBUJAS Y MOTOR DE TRIVIAS
function mostrarBurbuja(texto, idUnico = null, esUrgente = false) {
    if (!esUrgente && estaEnSilencio()) return;
    alertaActualId = idUnico;
    const burbuja = document.getElementById("lepaBurbuja");
    const txt = document.getElementById("lepaBurbujaTexto");
    if (!burbuja || !txt) return;
    txt.innerHTML = texto;
    burbuja.classList.toggle("urgente", esUrgente);
    burbuja.classList.remove("oculto");
}

function cargarTriviaAleatoria() {
    const trivia = TRIVIAS_LEPA[Math.floor(Math.random() * TRIVIAS_LEPA.length)];
    const racha = parseInt(localStorage.getItem("lepa_racha_trivia") || "0", 10);
    document.getElementById("lepaTriviaCat").innerText = trivia.cat;
    document.getElementById("lepaRacha").innerText = `${obtenerRangoTrivia(racha)} · Racha ${racha}`;
    document.getElementById("lepaTriviaPregunta").innerText = trivia.pregunta;
    document.getElementById("lepaTriviaFeedback").innerText = "";

    const cont = document.getElementById("lepaTriviaOpciones");
    cont.innerHTML = trivia.opciones.map((op, idx) =>
        `<button type="button" class="lepa-op-btn" data-idx="${idx}">${op}</button>`
    ).join("");

    cont.querySelectorAll(".lepa-op-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const elegido = parseInt(btn.dataset.idx, 10);
            const fb = document.getElementById("lepaTriviaFeedback");
            let rachaActual = parseInt(localStorage.getItem("lepa_racha_trivia") || "0", 10);
            if (elegido === trivia.correcta) {
                rachaActual++;
                btn.classList.add("ok");
                fb.innerHTML = `<strong style="color:var(--color-ok);">¡Correcto!</strong> ${trivia.dato}`;
                actualizarExpresionLepa(false, true);
            } else {
                rachaActual = 0;
                btn.classList.add("err");
                fb.innerHTML = `<strong style="color:var(--color-error);">Casi.</strong> ${trivia.dato}`;
            }
            localStorage.setItem("lepa_racha_trivia", String(rachaActual));
            document.getElementById("lepaRacha").innerText = `${obtenerRangoTrivia(rachaActual)} · Racha ${rachaActual}`;
            cont.querySelectorAll(".lepa-op-btn").forEach(b => b.disabled = true);
        });
    });
}
// #endregion

// #endregion

// #region 4. MOTOR OPERATIVO (ASESORES VS CONTROL DE CITAS)

// #region 4.1 CÁLCULO DE RESUMEN OPERATIVO
function fechaAEntero(fechaStr) {
    const p = String(fechaStr || "").split("/");
    if (p.length !== 3) return 0;
    return parseInt(`${p[2]}${p[1].padStart(2, "0")}${p[0].padStart(2, "0")}`, 10) || 0;
}

function minutosRetraso(horaStr) {
    if (!horaStr || !horaStr.includes(":")) return -1;
    const [h, m] = horaStr.split(":").map(Number);
    if (isNaN(h) || isNaN(m)) return -1;
    const ahora = new Date();
    return (ahora.getHours() * 60 + ahora.getMinutes()) - (h * 60 + m);
}

function obtenerResumenOperativo() {
    const datosFull = Object.values(cacheCitas).filter(c => c && c.Fecha);
    if (datosFull.length === 0) return null;

    const esControlCitas = !cfgAsesor.id;
    const maxDateStr = datosFull.map(c => ({ o: c.Fecha, v: fechaAEntero(c.Fecha) })).sort((a, b) => b.v - a.v)[0].o;
    const mesActual = maxDateStr.split("/").slice(1).join("/");
    const hoyStr = new Date().toLocaleDateString("es-MX", { day: "2-digit", month: "2-digit", year: "numeric" });
    const esHoyReal = maxDateStr === hoyStr;

    const misHoy = datosFull.filter(c => c.Fecha === maxDateStr && (esControlCitas || (c.Asesor && c.Asesor.toUpperCase().includes(cfgAsesor.id))));
    const misMes = datosFull.filter(c => c.Fecha.endsWith(mesActual) && (esControlCitas || (c.Asesor && c.Asesor.toUpperCase().includes(cfgAsesor.id))));
    const compHoy = esControlCitas ? [] : datosFull.filter(c => c.Asesor && c.Asesor.toUpperCase().includes(cfgAsesor.companero) && c.Fecha === maxDateStr);

    const retrasadas = esHoyReal ? misHoy.filter(c => !c.oculto && !c.asistio && minutosRetraso(c.Hora) >= 20) : [];
    const sleepingSinBitacora = esControlCitas ? [] : datosFull.filter(c =>
        !c.oculto && c.asistio !== "No" && c.Fecha !== maxDateStr &&
        c.Asesor && c.Asesor.toUpperCase().includes(cfgAsesor.id) &&
        (!c.ultimo_seguimiento_ts || (Date.now() - c.ultimo_seguimiento_ts) > 86400000)
    );
    const noShowIncompletos = esControlCitas ? misMes.filter(c =>
        !c.oculto && c.asistio === "No" && (!c.motivo || !c.reagendo || (c.reagendo === "Sí" && !c.fechaReagendo))
    ) : [];

    const noShowMes = misMes.filter(c => c.asistio === "No").length;
    const pctNoShowMes = misMes.length > 0 ? ((noShowMes / misMes.length) * 100).toFixed(1) : "0.0";
    const asisHoy = misHoy.filter(c => c.asistio === "Sí").length;
    const compAsis = compHoy.filter(c => c.asistio === "Sí").length;

    const vpMes = esControlCitas ? 0 : Object.values(cacheHistorial).filter(c =>
        c && c.Fecha && c.Fecha.endsWith(mesActual) &&
        c.Asesor && c.Asesor.toUpperCase().includes(cfgAsesor.id) &&
        Array.isArray(c.venta_perdida_array) && c.venta_perdida_array.length > 0
    ).length;

    return { esControlCitas, maxDateStr, mesActual, misHoy, asisHoy, compHoy, compAsis, retrasadas, sleepingSinBitacora, noShowIncompletos, noShowMes, pctNoShowMes, vpMes };
}
// #endregion

// #region 4.2 EVALUACIÓN DE ALERTAS Y RENDERIZADO DEL PANEL
function evaluarAlertasOperativas(mostrarBurbujaSiHay = true) {
    // Aviso único de estreno del apartado de Objetivos (solo Jared y Eugenia)
    const avisoObjKey = `lepa_aviso_objetivos_v1_${cfgAsesor.id}`;
    const faltaConfirmarObj = Boolean(cfgAsesor.id) && !localStorage.getItem(avisoObjKey);

    if (mostrarBurbujaSiHay && faltaConfirmarObj) {
        const btnLeido = document.getElementById("lepaBtnLeido");
        if (btnLeido) btnLeido.innerText = "✓ Enterado";
        mostrarBurbuja(
            `<strong>¡Novedad, ${cfgAsesor.nombreCorto}!</strong> Ya tienes disponible el apartado de <strong>Objetivo</strong> en tu menú lateral para consultar tu avance, faltante, comisiones y eficiencia en vivo.`,
            "aviso_objetivos_v1",
            true
        );
        return;
    }

    const res = obtenerResumenOperativo();
    if (!res) return;

    const leidos = obtenerLeidosHoy();
    const pendientes = res.retrasadas.filter(c => !leidos.includes(`retraso_${c.Folio}`));
    const totalAlertas = pendientes.length + (res.esControlCitas ? res.noShowIncompletos.length : res.sleepingSinBitacora.length);

    const badge = document.getElementById("lepaBadge");
    if (badge) {
        badge.innerText = totalAlertas;
        badge.classList.toggle("oculto", totalAlertas === 0);
    }
    actualizarExpresionLepa(totalAlertas > 0);

    if (mostrarBurbujaSiHay && pendientes.length > 0) {
        const primera = pendientes[0];
        const min = minutosRetraso(primera.Hora);
        mostrarBurbuja(
            `<strong>¡Ojo, ${cfgAsesor.nombreCorto}!</strong> Folio <strong>${primera.Folio}</strong> (${primera.Hora}) lleva ${min} min sin confirmar.`,
            `retraso_${primera.Folio}`,
            true
        );
        return;
    }

    // Resumen de cierre (5:30 PM en adelante)
    const ahora = new Date();
    const cierreId = `cierre_${ahora.toISOString().split("T")[0]}`;
    if (mostrarBurbujaSiHay && ahora.getHours() >= 17 && ahora.getMinutes() >= 30 && !leidos.includes(cierreId)) {
        mostrarBurbuja(
            `<strong>Resumen del día:</strong> llevas ${res.asisHoy} de ${res.misHoy.length} citas recibidas hoy. ¡Buen cierre, ${cfgAsesor.nombreCorto}!`,
            cierreId,
            false
        );
        return;
    }

    // Saludo matutino único
    const saludoId = `saludo_${ahora.toISOString().split("T")[0]}`;
    if (mostrarBurbujaSiHay && !leidos.includes(saludoId)) {
        const diaSem = ahora.getDay();
        const plantilla = FRASES_POR_DIA[diaSem] || SALUDOS_MANANA[Math.floor(Math.random() * SALUDOS_MANANA.length)];
        const msg = plantilla.replace("{nombre}", cfgAsesor.nombreCorto).replace("{citas}", res.misHoy.length);
        mostrarBurbuja(msg, saludoId, false);
    }
}

function renderizarPanelLepa() {
    const res = obtenerResumenOperativo();
    const subClima = document.getElementById("lepaSubClima");
    if (subClima) subClima.innerText = climaCoatza.texto;

    const alertasBox = document.getElementById("lepaAlertasBox");
    const pulsoBox = document.getElementById("lepaPulsoBox");
    const noticiaBox = document.getElementById("lepaNoticiaBox");
    if (!res || !alertasBox || !pulsoBox) return;

    const lineasAlerta = [];
    if (res.retrasadas.length > 0) {
        lineasAlerta.push(...res.retrasadas.map(c => `• Retraso +20m: Folio <strong>${c.Folio}</strong> (${c.Hora})`));
    }
    if (res.sleepingSinBitacora.length > 0) {
        lineasAlerta.push(`• Sleeping Over: <strong>${res.sleepingSinBitacora.length}</strong> auto(s) sin bitácora hoy.`);
    }
    if (res.noShowIncompletos.length > 0) {
        lineasAlerta.push(`• No Show: <strong>${res.noShowIncompletos.length}</strong> fila(s) amarilla(s) por completar.`);
    }

    alertasBox.innerHTML = lineasAlerta.length > 0
        ? `<strong style="font-size:0.72rem; text-transform:uppercase; color:var(--color-error);">Atención</strong><div style="font-size:0.78rem; margin-top:4px; line-height:1.4;">${lineasAlerta.join("<br>")}</div>`
        : `<div style="font-size:0.78rem; color:var(--color-ok);">✓ Todo al corriente en tu tablero.</div>`;

    if (res.esControlCitas) {
        pulsoBox.innerHTML = `
            <strong style="font-size:0.72rem; text-transform:uppercase; color:var(--texto-secundario);">Pulso Agencia (${res.mesActual})</strong>
            <div style="font-size:0.78rem; margin-top:5px; line-height:1.45;">
                • Citas recibidas hoy: <strong>${res.asisHoy} de ${res.misHoy.length}</strong><br>
                • No Show mes: <strong>${res.noShowMes} (${res.pctNoShowMes}%)</strong> · Meta ≤ 5%
            </div>
        `;
    } else {
        const fmt = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
        const bloqueObj = cacheObjetivo ? `
            <div style="margin-top:8px; padding-top:8px; border-top:1px solid var(--borde-suave);">
                <strong style="font-size:0.72rem; text-transform:uppercase; color:var(--texto-secundario);">Tu Objetivo y Comisiones</strong>
                <div style="font-size:0.78rem; margin-top:4px; line-height:1.45;">
                    • Avance: <strong>${cacheObjetivo.alcance.toFixed(1)}%</strong> (${fmt.format(cacheObjetivo.venta)})<br>
                    • Faltante: <strong style="color:${cacheObjetivo.faltante === 0 ? "var(--color-ok)" : "var(--color-error)"};">${fmt.format(cacheObjetivo.faltante)}</strong><br>
                    • Comisión est.: <strong style="color:var(--color-ok);">${fmt.format(cacheObjetivo.comisionTotal)}</strong><br>
                    • Eficiencia Wurth: <strong>${cacheObjetivo.pctWurth.toFixed(0)}%</strong> · Kits: <strong>${cacheObjetivo.totalKits}</strong>
                </div>
            </div>
        ` : "";

        pulsoBox.innerHTML = `
            <strong style="font-size:0.72rem; text-transform:uppercase; color:var(--texto-secundario);">Pulso (${res.mesActual})</strong>
            <div style="font-size:0.78rem; margin-top:5px; line-height:1.45;">
                • No Show del mes: <strong>${res.noShowMes} (${res.pctNoShowMes}%)</strong><br>
                • ${cfgAsesor.nombreCompaneroCorto} hoy: <strong>${res.compAsis} de ${res.compHoy.length}</strong> asistencias<br>
                • Ventas perdidas mes: <strong>${res.vpMes}</strong>${res.vpMes === 0 ? " <em>(documenta rechazos)</em>" : ""}
            </div>
            ${bloqueObj}
        `;
    }

    if (noticiaBox && noticiaCoatza) {
        noticiaBox.classList.remove("oculto");
        noticiaBox.innerHTML = `
            <strong style="font-size:0.7rem; text-transform:uppercase; color:var(--texto-secundario);">Coatzacoalcos hoy</strong>
            <div style="font-size:0.76rem; margin-top:4px; line-height:1.35;">
                <a href="${noticiaCoatza.link}" target="_blank" rel="noopener" style="color:var(--texto-principal); text-decoration:none;">📰 ${noticiaCoatza.titulo}</a>
            </div>
        `;
    }
}
// #endregion

// #endregion

// #region 5. MENSAJES ALEATORIOS (10 A 25 MIN) Y ARRANQUE EXPORTADO

// #region 5.1 MENSAJES CASUALES CON OBJETIVOS EN VIVO
function mostrarMensajeCasual(forzar = false) {
    const burbuja = document.getElementById("lepaBurbuja");
    if (!forzar && (estaEnSilencio() || (burbuja && !burbuja.classList.contains("oculto")))) return;

    const pool = [...FRASES_AMIGABLES, ...TIPS_MECANICA];
    if (climaCoatza.temp !== null) pool.push(climaCoatza.texto);

    if (cacheObjetivo) {
        const fmt = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
        if (cacheObjetivo.faltante === 0) {
            pool.push(`¡Felicidades, {nombre}! Ya superaste tu meta del mes (${cacheObjetivo.alcance.toFixed(1)}%). ¡A seguir sumando comisiones!`);
        } else {
            pool.push(`¡Ánimo, {nombre}! Vas al ${cacheObjetivo.alcance.toFixed(1)}% de tu meta; te faltan ${fmt.format(cacheObjetivo.faltante)} para cerrar al 100%.`);
        }
        pool.push(`Llevas ${fmt.format(cacheObjetivo.comisionTotal)} acumulados en comisiones (Sábana + Wurth) y ${cacheObjetivo.totalKits} kits vendidos.`);
        pool.push(`Tu eficiencia Wurth va en ${cacheObjetivo.pctWurth.toFixed(0)}% y Paquete Oro en ${cacheObjetivo.pctPaqueteOro.toFixed(0)}%. ¡Tú puedes subirlo hoy!`);
    }

    const elegido = pool[Math.floor(Math.random() * pool.length)].replace("{nombre}", cfgAsesor.nombreCorto);
    mostrarBurbuja(elegido, null, false);
}

function programarSiguienteMensajeCasual() {
    if (timerCasual) clearTimeout(timerCasual);
    const minutosAleatorios = 10 + Math.random() * 15; // Rango de 10 a 25 minutos
    timerCasual = setTimeout(() => {
        mostrarMensajeCasual(false);
        programarSiguienteMensajeCasual();
    }, minutosAleatorios * 60 * 1000);
}
// #endregion

// #region 5.2 FUNCIONES EXPORTADAS
export function iniciarLepa(configAsesor) {
    if (configAsesor) cfgAsesor = configAsesor;
    construirInterfazLepa();
    consultarClimaCoatza();
    consultarNoticiaCoatza();
    setInterval(() => evaluarAlertasOperativas(true), 60 * 1000);
    programarSiguienteMensajeCasual();
}

export function actualizarDatosLepa(citas, historial) {
    if (citas) cacheCitas = citas;
    if (historial) cacheHistorial = historial;
    evaluarAlertasOperativas(true);
    const panel = document.getElementById("lepaPanelInteractivo");
    if (panel && !panel.classList.contains("oculto")) renderizarPanelLepa();
}

export function actualizarObjetivosLepa(resumenObjetivo) {
    cacheObjetivo = resumenObjetivo;
    const panel = document.getElementById("lepaPanelInteractivo");
    if (panel && !panel.classList.contains("oculto")) renderizarPanelLepa();
}
// #endregion

// #endregion