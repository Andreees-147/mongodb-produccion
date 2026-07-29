import random
import time
from datetime import datetime, timezone

from pymongo import MongoClient
from pymongo.errors import PyMongoError


URI = (
    "mongodb://mongo-primary:27017,"
    "mongo-secondary-1:27017,"
    "mongo-secondary-2:27017/"
    "?replicaSet=rs0"
)

client = MongoClient(
    URI,
    serverSelectionTimeoutMS=5000,
    connectTimeoutMS=5000,
    retryWrites=True
)

db = client["produccion_distribuida"]
coleccion = db["registros_produccion"]

productos = [
    {
        "nombre": "Brócoli congelado",
        "categoria": "Vegetales",
        "presentacion": "Florete"
    },
    {
        "nombre": "Coliflor congelada",
        "categoria": "Vegetales",
        "presentacion": "Florete"
    },
    {
        "nombre": "Espinaca congelada",
        "categoria": "Vegetales",
        "presentacion": "Picada"
    },
    {
        "nombre": "Zanahoria congelada",
        "categoria": "Vegetales",
        "presentacion": "Cubos"
    },
    {
        "nombre": "Arveja congelada",
        "categoria": "Vegetales",
        "presentacion": "Grano"
    }
]

lineas = [
    "LINEA-01",
    "LINEA-02",
    "LINEA-03",
    "LINEA-04"
]

turnos = [
    "MAÑANA",
    "TARDE",
    "NOCHE"
]

supervisores = [
    "María López",
    "Carlos Pérez",
    "Ana Torres",
    "José Ramírez"
]


def crear_documento(numero: int) -> dict:
    producto = random.choice(productos)

    kilos_ingresados = random.randint(1000, 3000)
    kilos_merma = random.randint(50, 350)
    kilos_buenos = kilos_ingresados - kilos_merma

    rendimiento = round(
        (kilos_buenos / kilos_ingresados) * 100,
        2
    )

    porcentaje_defectos = round(
        random.uniform(0, 10),
        2
    )

    return {
        "codigoRegistro": f"CARGA-{numero:06d}",
        "fecha": datetime.now(timezone.utc),

        "producto": producto,

        "linea": random.choice(lineas),
        "turno": random.choice(turnos),
        "supervisor": random.choice(supervisores),

        "produccion": {
            "kilosIngresados": kilos_ingresados,
            "kilosBuenos": kilos_buenos,
            "kilosMerma": kilos_merma,
            "rendimiento": rendimiento
        },

        "calidad": {
            "porcentajeDefectos": porcentaje_defectos,
            "materialExtrano": random.random() < 0.05,
            "estadoInspeccion": (
                "APROBADO"
                if porcentaje_defectos <= 5
                else "RECHAZADO"
            )
        },

        "estadoProceso": "FINALIZADO",
        "origen": "SCRIPT_CARGA"
    }


def obtener_primary() -> str:
    informacion = client.admin.command("hello")
    return informacion.get("primary", "No identificado")


def ejecutar_carga() -> None:
    contador = 1

    client.admin.command("ping")

    print("Conexión establecida con el Replica Set rs0")
    print(f"Primary actual: {obtener_primary()}")
    print("Insertando un documento cada 2 segundos")
    print("Presiona Ctrl + C para detener el script")
    print("-" * 60)

    while True:
        try:
            documento = crear_documento(contador)
            resultado = coleccion.insert_one(documento)

            print(
                f"[{datetime.now().strftime('%H:%M:%S')}] "
                f"{documento['codigoRegistro']} insertado | "
                f"Primary: {obtener_primary()} | "
                f"ID: {resultado.inserted_id}"
            )

            contador += 1
            time.sleep(2)

        except PyMongoError as error:
            print(
                f"[{datetime.now().strftime('%H:%M:%S')}] "
                f"Error temporal: {error}"
            )
            print("Esperando la elección o reconexión del Replica Set...")
            time.sleep(3)


if __name__ == "__main__":
    try:
        ejecutar_carga()

    except KeyboardInterrupt:
        print("\nCarga detenida por el usuario.")

    except PyMongoError as error:
        print(f"\nNo se pudo conectar con MongoDB: {error}")