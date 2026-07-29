from pymongo import MongoClient
from pymongo.read_preferences import Secondary
from pymongo.errors import PyMongoError


URI = (
    "mongodb://mongo-primary:27017,"
    "mongo-secondary-1:27017,"
    "mongo-secondary-2:27017/"
    "?replicaSet=rs0"
)


def ejecutar_lectura() -> None:
    client = MongoClient(
        URI,
        read_preference=Secondary(),
        serverSelectionTimeoutMS=10000
    )

    db = client["produccion_distribuida"]
    coleccion = db["registros_produccion"]

    try:
        cursor = (
            coleccion
            .find({})
            .sort("fecha", -1)
            .limit(1)
        )

        documentos = list(cursor)

        print("Lectura realizada correctamente")
        print("Read Preference: secondary")
        print(f"Nodo que atendió la consulta: {cursor.address}")

        if documentos:
            documento = documentos[0]

            print("\nÚltimo registro encontrado:")
            print(f"Código: {documento.get('codigoRegistro')}")
            print(f"Línea: {documento.get('linea')}")
            print(f"Estado: {documento.get('estadoProceso')}")
        else:
            print("No se encontraron documentos.")

    except PyMongoError as error:
        print(f"Error al realizar la lectura: {error}")

    finally:
        client.close()


if __name__ == "__main__":
    ejecutar_lectura()