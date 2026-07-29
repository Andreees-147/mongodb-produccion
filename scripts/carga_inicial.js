use("produccion_distribuida");

const coleccion = db.getCollection("registros_produccion");

const cantidadActual = coleccion.countDocuments({
  origen: "CARGA_INICIAL"
});

if (cantidadActual >= 1000) {
  print(`La carga inicial ya existe: ${cantidadActual} documentos.`);
} else {
  print("Generando 1000 registros de producción...");

  const productos = [
    {
      nombre: "Brócoli congelado",
      categoria: "Vegetales",
      presentacion: "Florete"
    },
    {
      nombre: "Coliflor congelada",
      categoria: "Vegetales",
      presentacion: "Florete"
    },
    {
      nombre: "Espinaca congelada",
      categoria: "Vegetales",
      presentacion: "Picada"
    },
    {
      nombre: "Zanahoria congelada",
      categoria: "Vegetales",
      presentacion: "Cubos"
    },
    {
      nombre: "Arveja congelada",
      categoria: "Vegetales",
      presentacion: "Grano"
    }
  ];

  const lineas = [
    "LINEA-01",
    "LINEA-02",
    "LINEA-03",
    "LINEA-04"
  ];

  const turnos = [
    "MAÑANA",
    "TARDE",
    "NOCHE"
  ];

  const supervisores = [
    "María López",
    "Carlos Pérez",
    "Ana Torres",
    "José Ramírez"
  ];

  const documentos = [];

  for (let i = 1; i <= 1000; i++) {
    const producto =
      productos[Math.floor(Math.random() * productos.length)];

    const kilosIngresados =
      Math.floor(Math.random() * 2001) + 1000;

    const kilosMerma =
      Math.floor(Math.random() * 301) + 50;

    const kilosBuenos =
      kilosIngresados - kilosMerma;

    const rendimiento = Number(
      ((kilosBuenos / kilosIngresados) * 100).toFixed(2)
    );

    const porcentajeDefectos = Number(
      (Math.random() * 10).toFixed(2)
    );

    documentos.push({
      codigoRegistro: `REG-${String(i).padStart(4, "0")}`,

      fecha: new Date(
        2026,
        Math.floor(Math.random() * 7),
        Math.floor(Math.random() * 28) + 1
      ),

      producto: producto,

      linea: lineas[
        Math.floor(Math.random() * lineas.length)
      ],

      turno: turnos[
        Math.floor(Math.random() * turnos.length)
      ],

      supervisor: supervisores[
        Math.floor(Math.random() * supervisores.length)
      ],

      produccion: {
        kilosIngresados: kilosIngresados,
        kilosBuenos: kilosBuenos,
        kilosMerma: kilosMerma,
        rendimiento: rendimiento
      },

      calidad: {
        porcentajeDefectos: porcentajeDefectos,
        materialExtrano: Math.random() < 0.05,
        estadoInspeccion:
          porcentajeDefectos <= 5
            ? "APROBADO"
            : "RECHAZADO"
      },

      estadoProceso: "FINALIZADO",
      origen: "CARGA_INICIAL"
    });
  }

  const resultado = coleccion.insertMany(documentos);

  const cantidadInsertada = Object.keys(
    resultado.insertedIds
    ).length;

    print(
    `${cantidadInsertada} documentos insertados correctamente.`
    );
}