use("produccion_distribuida");

const coleccion = db.getCollection("registros_produccion");

function contieneEtapa(plan, etapaBuscada) {
  if (!plan || typeof plan !== "object") {
    return false;
  }

  if (plan.stage === etapaBuscada) {
    return true;
  }

  for (const propiedad in plan) {
    if (
      typeof plan[propiedad] === "object" &&
      contieneEtapa(plan[propiedad], etapaBuscada)
    ) {
      return true;
    }
  }

  return false;
}

function resumirExplain(nombre, resultado) {
  const plan = resultado.queryPlanner.winningPlan;
  const estadisticas = resultado.executionStats;

  let tipoEscaneo = "OTRO";

  if (contieneEtapa(plan, "IXSCAN")) {
    tipoEscaneo = "IXSCAN";
  } else if (contieneEtapa(plan, "COLLSCAN")) {
    tipoEscaneo = "COLLSCAN";
  }

  print(`\n========== ${nombre} ==========`);

  printjson({
    tipoEscaneo: tipoEscaneo,
    tiempoMilisegundos: estadisticas.executionTimeMillis,
    documentosExaminados: estadisticas.totalDocsExamined,
    clavesExaminadas: estadisticas.totalKeysExamined,
    documentosDevueltos: estadisticas.nReturned
  });
}

print("COMPARACIÓN DE RENDIMIENTO CON EXPLAIN");
print("--------------------------------------");


// ==========================================================
// CONSULTA 1: ESTADO DE INSPECCIÓN
// ==========================================================

const filtroEstado = {
  "calidad.estadoInspeccion": "RECHAZADO"
};

// Fuerza recorrido completo de la colección
const estadoSinIndice = coleccion
  .find(filtroEstado)
  .hint({ $natural: 1 })
  .explain("executionStats");

resumirExplain(
  "Consulta 1 - Estado RECHAZADO sin índice",
  estadoSinIndice
);

// Permite que MongoDB seleccione el índice
const estadoConIndice = coleccion
  .find(filtroEstado)
  .explain("executionStats");

resumirExplain(
  "Consulta 1 - Estado RECHAZADO con índice",
  estadoConIndice
);


// ==========================================================
// CONSULTA 2: LÍNEA Y RANGO DE FECHAS
// ==========================================================

const filtroLineaFecha = {
  linea: "LINEA-01",
  fecha: {
    $gte: ISODate("2026-04-01T00:00:00Z"),
    $lte: ISODate("2026-07-31T23:59:59Z")
  }
};

// Fuerza recorrido completo de la colección
const lineaFechaSinIndice = coleccion
  .find(filtroLineaFecha)
  .hint({ $natural: 1 })
  .explain("executionStats");

resumirExplain(
  "Consulta 2 - Línea y fecha sin índice",
  lineaFechaSinIndice
);

// Permite que MongoDB seleccione el índice compuesto
const lineaFechaConIndice = coleccion
  .find(filtroLineaFecha)
  .explain("executionStats");

resumirExplain(
  "Consulta 2 - Línea y fecha con índice",
  lineaFechaConIndice
);
