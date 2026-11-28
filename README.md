# CrudCXC

[![API tests](https://github.com/ElpidioG/CrudCXC/actions/workflows/api-tests.yml/badge.svg)](https://github.com/ElpidioG/CrudCXC/actions/workflows/api-tests.yml)

Pasos para usar en caso de que no funcione



1 - Hacer configuración básica de react.js y node.js
2 - Instalar 'react-router-dom' en terminal
3 - Instalar axios en terminal
4 - Instalar mysql2 en terminal
5 - Crear base de datos (el archivo sql está en la carpeta server)
6 - Copiar server/.env.example a server/.env y poner la contraseña de MySQL y un JWT_SECRET




Pasos para correr

En la terminal dirigirse a la carpeta server para correr el servidor

1 - cd crudcxc
2 - cd server 
3 - node server.js

Crear otra terminal y dirigirse a la carpeta client para correr el cliente

1 - cd crudcxc
2 - cd client 
3 - npm start


Pruebas de la API

1 - cd server
2 - npm install
3 - npm test

30 pruebas con Jest y Supertest cubren clientes, balances, tipos de documento, asientos, transacciones (la regla de
que una factura suma al balance y un recibo resta) y el registro y login con bcrypt y JWT. Usan una conexión
falsa a la base de datos, así que no necesitan MySQL. GitHub Actions las corre en cada push y pull request.
