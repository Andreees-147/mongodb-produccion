try {
  const estado = rs.status();

  print("El Replica Set ya está inicializado.");
  print(`Nombre: ${estado.set}`);

  estado.members.forEach((miembro) => {
    print(`${miembro.name} - ${miembro.stateStr}`);
  });

} catch (error) {
  print("Inicializando el Replica Set rs0...");

  const resultado = rs.initiate({
    _id: "rs0",
    members: [
      {
        _id: 0,
        host: "mongo-primary:27017",
        priority: 2
      },
      {
        _id: 1,
        host: "mongo-secondary-1:27017",
        priority: 1
      },
      {
        _id: 2,
        host: "mongo-secondary-2:27017",
        priority: 1
      }
    ]
  });

  printjson(resultado);
}