# MongoDB Replica Set con Docker

## Descripción

Este proyecto implementa una infraestructura distribuida de MongoDB con alta disponibilidad mediante un Replica Set de tres nodos desplegado con Docker Compose.

El caso de uso corresponde a un sistema de monitoreo de producción y control de calidad de una planta procesadora de vegetales congelados.

## Arquitectura

El Replica Set `rs0` está formado por:

- `mongo-primary`
- `mongo-secondary-1`
- `mongo-secondary-2`

Todos los nodos se comunican mediante una red Docker de tipo `bridge` y utilizan volúmenes independientes para conservar sus datos.

## Tecnologías

- MongoDB 8.0
- Docker
- Docker Compose
- Python
- PyMongo
- JavaScript para mongosh

## Estructura

```text
mongodb-produccion/
├── docker-compose.yml
├── README.md
├── requirements.txt
├── .gitignore
└── scripts/
    ├── init-replica.js
    ├── carga_inicial.js
    ├── indices.js
    ├── explain_indices.js
    ├── carga_continua.py
    └── lectura_secondary.py