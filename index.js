// SIMULACIÓN DE DATOS EN MEMORIA (CAPA DE PERSISTENCIA)
const db_restaurante = { id: 1, lat: -34.603722, lng: -58.381592 }; // Pizzería Central

let db_pedido = { id: 101, id_restaurante: 1, pedido_activo: true, id_repartidor: null };

let db_repartidores = [
    { id: 1, nombre: "Juan (Cercano)", lat: -34.613000, lng: -58.390000, estadoRepartidor: "disponible" },
    { id: 2, nombre: "Pedro (Ocupado)", lat: -34.620000, lng: -58.370000, estadoRepartidor: "noDisponible" },
    { id: 3, nombre: "Ana (Lejos)", lat: -34.650000, lng: -58.320000, estadoRepartidor: "disponible" }
];

// ELEMENTOS DE LA UI
const btnAsignar = document.getElementById('btn-asignar');
const btnAceptar = document.getElementById('btn-aceptar');
const btnRechazar = document.getElementById('btn-rechazar');
const txtEstadoPedido = document.getElementById('txt-estado-pedido');
const panelRepartidor = document.getElementById('panel-repartidor');
const feedback = document.getElementById('feedback');

let repartidorAsignadoLocal = null;

// ACCIÓN: El restaurante presiona el botón de asignar pedido
btnAsignar.addEventListener('click', () => {
    // Datos enviados desde la UI (Simulación del Payload)
    const payload = {
        idPedido: db_pedido.id,
        idRestaurante: db_pedido.id_restaurante,
        ubicacionRestaurante: { lat: db_restaurante.lat, lng: db_restaurante.lng },
        pedidoActivo: db_pedido.pedido_activo
    };

    // Llamado al Backend para procesamiento
    const respuestaBackend = backendAsignarRepartidor(payload);

    // CAPA 4: RETORNO Y VISUALIZACIÓN (FEEDBACK)
    if (respuestaBackend.status === "success") {
        repartidorAsignadoLocal = respuestaBackend.repartidor;
        
        // Actualización Visual en pantalla del pedido
        txtEstadoPedido.innerText = "Pedido asignado";
        txtEstadoPedido.className = "badge assigned";
        btnAsignar.style.display = "none"; // Desaparece el botón de asignar
        
        // Mostrar mensaje de éxito
        mostrarFeedback(respuestaBackend.msg, "success");

        // Mostrar Panel para el repartidor afectado
        document.getElementById('txt-nombre-repartidor').innerText = repartidorAsignadoLocal.nombre;
        document.getElementById('txt-distancia-repartidor').innerText = respuestaBackend.distancia.toFixed(2);
        panelRepartidor.style.display = "block";
    } else {
        // Mostrar mensaje de error
        mostrarFeedback(respuestaBackend.msg, "error");
    }
});

// =======================================================
// CAPA 2: LÓGICA Y VALIDACIÓN DE DATOS (BACKEND SIMULADO)
// =======================================================
function backendAsignarRepartidor(datos) {
    // VALIDACIÓN 2: Verificar que el pedido esté activo
    if (!datos.pedidoActivo) {
        return { status: "error", msg: "Pedido cancelado." };
    }

    // CONSULTAS PREVIAS (Lectura a la DB)
    const latRest = datos.ubicacionRestaurante.lat;
    const lngRest = datos.ubicacionRestaurante.lng;
    
    // Filtrar todos los repartidores que están "disponible"
    const disponibles = db_repartidores.filter(rep => rep.estadoRepartidor === "disponible");

    let repartidorMasCercano = null;
    let menorDistancia = Infinity;

    // PROCESAMIENTO MATEMÁTICO: Calcular distancias
    disponibles.forEach(repartidor => {
        let dist = calcularDistanciaHaversine(latRest, lngRest, repartidor.lat, repartidor.lng);
        
        if (dist < menorDistancia) {
            menorDistancia = dist;
            repartidorMasCercano = repartidor;
        }
    });

    // VALIDACIÓN 1 y 3: Comprobar que exista al menos uno dentro del radio de 3 km
    if (!repartidorMasCercano || menorDistancia > 3) {
        return { status: "error", msg: "No hay repartidores disponibles dentro del radio de 3 km." };
    }

    // OPERACIÓN DE ESCRITURA (Actualización de Estado en DB)
    repartidorMasCercano.estadoRepartidor = "noDisponible";
    db_pedido.id_repartidor = repartidorMasCercano.id;

    return {
        status: "success",
        msg: `¡Sistema! El repartidor ${repartidorMasCercano.nombre} ha sido asignado automáticamente.`,
        repartidor: repartidorMasCercano,
        distancia: menorDistancia
    };
}

// PROCESAMIENTO MATEMÁTICO: Fórmula de Haversine (Km de distancia reales)
function calcularDistanciaHaversine(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radio de la Tierra en Kilómetros
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; 
}

// ACCIONES DE LA VISTA DEL REPARTIDOR
btnAceptar.addEventListener('click', () => {
    mostrarFeedback(`Pedido aceptado por el repartidor de forma exitosa.`, "success");
    panelRepartidor.style.display = "none";
});

btnRechazar.addEventListener('click', () => {
    // Si rechaza, simulamos que vuelve a estar disponible en la base de datos
    if(repartidorAsignadoLocal) {
        repartidorAsignadoLocal.estadoRepartidor = "disponible";
    }
    mostrarFeedback(`El repartidor rechazó el pedido. El viaje vuelve a la cola de asignación.`, "error");
    
    // Restaurar el botón original para volver a probar
    panelRepartidor.style.display = "none";
    btnAsignar.style.display = "block";
    txtEstadoPedido.innerText = "Asignar pedido";
    txtEstadoPedido.className = "badge active";
});

function mostrarFeedback(mensaje, tipo) {
    feedback.innerText = mensaje;
    feedback.className = `feedback-msg ${tipo}`;
    feedback.style.display = "block";
}