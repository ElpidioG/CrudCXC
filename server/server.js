require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const saltRounds = 10;
const bcrypt = require('bcryptjs');
const app = express();
const PORT = process.env.PORT || 3001; // El puerto en el que correrá el servidor
const jwt = require('jsonwebtoken');
// Secretos y credenciales vienen del entorno (.env), no del código.
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret';
// Middleware para CORS y para poder trabajar con JSON
app.use(cors());
app.use(express.json());

// La conexión se crea al arrancar el servidor (ver el final del archivo).
// Las pruebas inyectan una conexión falsa con setConnection().
let connection;
const setConnection = (c) => { connection = c; };


//Balances


// Ruta para obtener los balances
app.get('/api/balances', (req, res) => {
    const query = `
     SELECT balances.id,
    balances.cliente_id,clientes.nombre,
    balances.fecha_corte,
    balances.antiguedad_promedio_saldos,
    balances.monto
FROM crudcxc.balances join clientes on balances.cliente_id = clientes.cedula;


    `; // Ajusta el nombre de la tabla según tu base de datos

    connection.query(query, (error, results) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }
        res.json(results); // Enviar los resultados al frontend
    });
});


// Ruta para crear un nuevo balance
app.post('/api/balances', (req, res) => {
    const { cliente_id, fecha_corte, antiguedad_promedio_saldos, monto } = req.body;
    const query = 'INSERT INTO balances (cliente_id, fecha_corte, antiguedad_promedio_saldos, monto) VALUES (?, ?, ?, ?)';

    connection.query(query, [cliente_id, fecha_corte, antiguedad_promedio_saldos, monto], (err, result) => {
        if (err) {
            console.error("Error al insertar en la base de datos:", err);
            return res.status(500).send('Error al crear el balance');
        }

        // Devuelve el nuevo balance
        res.status(201).json({
            id: result.insertId,
            cliente_id,
            fecha_corte,
            antiguedad_promedio_saldos,
            monto
        });
    });
});


// Editar balance
app.get('/api/balances/:id', (req, res) => {
    const balanceId = req.params.id;
    const query = 'SELECT * FROM balances WHERE id = ?';

    connection.query(query, [balanceId], (error, results) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Balance no encontrado' });
        }
        res.json(results[0]); // Devuelve el balance encontrado
    });
});
// Ruta para actualizar un balance
app.put('/api/balances/:id', (req, res) => {
    const { id } = req.params; // Obtener el ID de los parámetros de la URL
    const { cliente_id, fecha_corte, antiguedad_promedio_saldos, monto } = req.body;
    
    const query = `
        UPDATE balances 
        SET cliente_id = ?, fecha_corte = ?, antiguedad_promedio_saldos = ?, monto = ?
        WHERE id = ?`;
    
    connection.query(query, [cliente_id, fecha_corte, antiguedad_promedio_saldos, monto, id], (err, result) => {
        if (err) {
            console.error("Error al actualizar en la base de datos:", err);
            return res.status(500).send('Error al actualizar el balance');
        }
        
        res.status(200).json({
            id,
            cliente_id,
            fecha_corte,
            antiguedad_promedio_saldos,
            monto
        });
    });
});

// Ruta para eliminar un balance
app.delete('/api/balances/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM balances WHERE id = ?';
    connection.query(query, [id], (err, result) => {
        if (err) {
            console.error("Error al eliminar el balance:", err);
            return res.status(500).send('Error al eliminar el balance');
        }
        res.status(204).send(); // No content
    });
});



// Asientos Contables



// Ruta para obtener todos los asientos contables
app.get('/api/asientos_contables', (req, res) => {
    const query = 'SELECT * FROM asientos_contables';

    connection.query(query, (error, results) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }
        res.json(results); // Enviar los resultados al frontend
    });
});

// Ruta para crear un nuevo asiento contable
app.post('/api/asientos_contables', (req, res) => {
    const { cliente_id, descripcion, fecha, monto, tipo_movimiento } = req.body;
    const query = 'INSERT INTO asientos_contables (cliente_id, descripcion, fecha, monto, tipo_movimiento) VALUES (?, ?, ?, ?, ?)';

    connection.query(query, [cliente_id, descripcion, fecha, monto, tipo_movimiento], (err, result) => {
        if (err) {
            console.error("Error al insertar en la base de datos:", err);
            return res.status(500).send('Error al crear el asiento contable');
        }

        res.status(201).json({
            id: result.insertId,
            cliente_id,
            descripcion,
            fecha,
            monto,
            tipo_movimiento
        });
    });
});

// Ruta para obtener un asiento contable específico
app.get('/api/asientos_contables/:id', (req, res) => {
    const asientoId = req.params.id;
    const query = 'SELECT * FROM asientos_contables WHERE id = ?';

    connection.query(query, [asientoId], (error, results) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Asiento contable no encontrado' });
        }
        res.json(results[0]); // Devuelve el asiento contable encontrado
    });
});

// Ruta para actualizar un asiento contable
app.put('/api/asientos_contables/:id', (req, res) => {
    const { id } = req.params; // Obtener el ID de los parámetros de la URL
    const { cliente_id, descripcion, fecha, monto, tipo_movimiento } = req.body;

    const query = `
        UPDATE asientos_contables 
        SET cliente_id = ?, descripcion = ?, fecha = ?, monto = ?, tipo_movimiento = ?
        WHERE id = ?`;

    connection.query(query, [cliente_id, descripcion, fecha, monto, tipo_movimiento, id], (err, result) => {
        if (err) {
            console.error("Error al actualizar en la base de datos:", err);
            return res.status(500).send('Error al actualizar el asiento contable');
        }

        res.status(200).json({
            id,
            cliente_id,
            descripcion,
            fecha,
            monto,
            tipo_movimiento
        });
    });
});

// Ruta para eliminar un asiento contable
app.delete('/api/asientos_contables/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM asientos_contables WHERE id = ?';

    connection.query(query, [id], (err, result) => {
        if (err) {
            console.error("Error al eliminar el asiento contable:", err);
            return res.status(500).send('Error al eliminar el asiento contable');
        }
        res.status(204).send(); // No content
    });
});



//Clientes
// Ruta para obtener todos los clientes
app.get('/api/clientes', (req, res) => {
    const query = 'SELECT * FROM clientes';

    connection.query(query, (error, results) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }
        res.json(results); // Enviar los resultados al frontend
    });
});
// Ruta para crear un nuevo cliente
app.post('/api/clientes', (req, res) => {
    const { nombre, cedula, limite_credito, estado } = req.body;
    const query = 'INSERT INTO clientes (cedula, nombre, limite_credito, estado) VALUES (?, ?, ?, ?)';

    connection.query(query, [cedula, nombre, limite_credito, estado], (err, result) => {
        if (err) {
            console.error("Error al insertar en la base de datos:", err);
            return res.status(500).send('Error al crear el cliente');
        }

        res.status(201).json({
            cedula,
            nombre,
            limite_credito,
            estado
        });
    });
});

// Ruta para obtener un cliente específico por cédula
app.get('/api/clientes/:cedula', (req, res) => {
    const { cedula } = req.params;
    const query = 'SELECT * FROM clientes WHERE cedula = ?';

    connection.query(query, [cedula], (error, results) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Cliente no encontrado' });
        }
        res.json(results[0]); // Devuelve el cliente encontrado
    });
});

// Ruta para actualizar un cliente por cédula
app.put('/api/clientes/:cedula', (req, res) => {
    const { cedula } = req.params;
    const { nombre, limite_credito, estado } = req.body;

    const query = `
        UPDATE clientes 
        SET nombre = ?, limite_credito = ?, estado = ?
        WHERE cedula = ?`;

    connection.query(query, [nombre, limite_credito, estado, cedula], (err, result) => {
        if (err) {
            console.error("Error al actualizar en la base de datos:", err);
            return res.status(500).send('Error al actualizar el cliente');
        }

        res.status(200).json({
            cedula,
            nombre,
            limite_credito,
            estado
        });
    });
});

// Ruta para eliminar un cliente por cédula
app.delete('/api/clientes/:cedula', (req, res) => {
    const { cedula } = req.params;
    const query = 'DELETE FROM clientes WHERE cedula = ?';

    connection.query(query, [cedula], (err, result) => {
        if (err) {
            console.error("Error al eliminar el cliente:", err);
            return res.status(500).send('Error al eliminar el cliente');
        }
        res.status(204).send(); // No content
    });
});

// Ruta para obtener todas las cédulas de los clientes
app.get('/api/clientesid', (req, res) => {
    const query = 'SELECT cedula FROM clientes';
    
    connection.query(query, (err, result) => { 
        if (err) {
            console.error("Error al obtener clientes:", err);
            return res.status(500).json({ error: 'Error al obtener clientes' });
        }
        res.json(result);
    });
});


//Tipo de documento


// Ruta para obtener todos los tipos de documentos
app.get('/api/tipos_documentos', (req, res) => {
    const query = 'SELECT * FROM tipos_documentos';

    connection.query(query, (error, results) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }
        res.json(results); // Enviar los resultados al frontend
    });
});

// Ruta para crear un nuevo tipo de documento
app.post('/api/tipos_documentos', (req, res) => {
    const { descripcion, cuenta_contable, estado } = req.body;
    const query = 'INSERT INTO tipos_documentos (descripcion, cuenta_contable, estado) VALUES (?, ?, ?)';

    connection.query(query, [descripcion, cuenta_contable, estado], (err, result) => {
        if (err) {
            console.error("Error al insertar en la base de datos:", err);
            return res.status(500).send('Error al crear el tipo de documento');
        }

        res.status(201).json({
            id: result.insertId,
            descripcion,
            cuenta_contable,
            estado
        });
    });
});

// Ruta para obtener un tipo de documento específico
app.get('/api/tipos_documentos/:id', (req, res) => {
    const tipoDocumentoId = req.params.id;
    const query = 'SELECT * FROM tipos_documentos WHERE id = ?';

    connection.query(query, [tipoDocumentoId], (error, results) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Tipo de documento no encontrado' });
        }
        res.json(results[0]); // Devuelve el tipo de documento encontrado
    });
});

// Ruta para actualizar un tipo de documento
app.put('/api/tipos_documentos/:id', (req, res) => {
    const { id } = req.params; // Obtener el ID de los parámetros de la URL
    const { descripcion, cuenta_contable, estado } = req.body;

    const query = `
        UPDATE tipos_documentos 
        SET descripcion = ?, cuenta_contable = ?, estado = ?
        WHERE id = ?`;

    connection.query(query, [descripcion, cuenta_contable, estado, id], (err, result) => {
        if (err) {
            console.error("Error al actualizar en la base de datos:", err);
            return res.status(500).send('Error al actualizar el tipo de documento');
        }

        res.status(200).json({
            id,
            descripcion,
            cuenta_contable,
            estado
        });
    });
});

// Ruta para eliminar un tipo de documento
app.delete('/api/tipos_documentos/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM tipos_documentos WHERE id = ?';

    connection.query(query, [id], (err, result) => {
        if (err) {
            console.error("Error al eliminar el tipo de documento:", err);
            return res.status(500).send('Error al eliminar el tipo de documento');
        }
        res.status(204).send(); // No content
    });
});

// Obtener Id de tipos de documentos
app.get('/api/tipos_documentosid', (req, res) => {
    console.log('Solicitud recibida en /api/tipos_documentosid'); // Log para verificar la solicitud
    const query = 'SELECT id FROM tipos_documentos';
    connection.query(query, (err, result) => { 
        if (err) {
            console.error("Error al obtener tipos de documentos:", err);
            return res.status(500).json({ error: 'Error al obtener tipos de documentos' });
        }
        res.json(result);
    });
});


//Lista de transacciones


// Ruta para obtener todas las transacciones
app.get('/api/transacciones', (req, res) => {
    const query = 'SELECT * FROM transacciones';

    connection.query(query, (error, results) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }
        res.json(results); // Enviar los resultados al frontend
    });
});
// Ruta para crear una nueva transacción y actualizar el balance
app.post('/api/transacciones', (req, res) => {
    const { tipo_movimiento, tipo_documento_id, numero_documento, fecha, cliente_id, monto } = req.body;

    // Primero se verifica el tipo de documento, para no guardar una
    // transacción que luego no se puede aplicar al balance.
    const queryGetTipoDocumento = 'SELECT descripcion FROM tipos_documentos WHERE id = ?';

    connection.query(queryGetTipoDocumento, [tipo_documento_id], (err, rows) => {
        if (err) {
            console.error("Error al obtener el tipo de documento:", err);
            return res.status(500).send('Error al verificar el tipo de documento');
        }

        if (rows.length === 0) {
            return res.status(400).send('Tipo de documento no encontrado');
        }

        const descripcion = rows[0].descripcion.toLowerCase();

        // Determinar el ajuste del balance
        const balanceAdjustment = descripcion.includes('factura de venta')
            ? Number(monto) // Factura de venta: suma al balance
            : descripcion.includes('recibo de pago')
            ? -Number(monto) // Recibo de pago: resta al balance
            : 0;

        if (balanceAdjustment === 0) {
            return res.status(400).send('El tipo de documento no afecta el balance');
        }

        // Insertar la nueva transacción
        const queryInsertTransaccion = `
            INSERT INTO transacciones (tipo_movimiento, tipo_documento_id, numero_documento, fecha, cliente_id, monto) 
            VALUES (?, ?, ?, ?, ?, ?)`;

        connection.query(
            queryInsertTransaccion,
            [tipo_movimiento, tipo_documento_id, numero_documento, fecha, cliente_id, monto],
            (err, result) => {
                if (err) {
                    console.error("Error al insertar en la base de datos:", err);
                    return res.status(500).send('Error al crear la transacción');
                }

                // Actualizar el balance del cliente
                const queryUpdateBalance = `
                    UPDATE balances 
                    SET monto = monto + ? 
                    WHERE cliente_id = ?`;

                connection.query(queryUpdateBalance, [balanceAdjustment, cliente_id], (err) => {
                    if (err) {
                        console.error("Error al actualizar el balance:", err);
                        return res.status(500).send('Error al actualizar el balance');
                    }

                    // Respuesta exitosa
                    res.status(201).json({
                        id: result.insertId,
                        tipo_movimiento,
                        tipo_documento_id,
                        numero_documento,
                        fecha,
                        cliente_id,
                        monto,
                        balanceAdjustment,
                    });
                });
            }
        );
    });
});
// Ruta para obtener una transacción específica
app.get('/api/transacciones/:id', (req, res) => {
    const transaccionId = req.params.id;
    const query = 'SELECT * FROM transacciones WHERE id = ?';

    connection.query(query, [transaccionId], (error, results) => {
        if (error) {
            return res.status(500).json({ error: error.message });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Transacción no encontrada' });
        }
        res.json(results[0]); // Devuelve la transacción encontrada
    });
});

// Ruta para actualizar una transacción
app.put('/api/transacciones/:id', (req, res) => {
    const { id } = req.params; // Obtener el ID de los parámetros de la URL
    const { tipo_movimiento, tipo_documento_id, numero_documento, fecha, cliente_id, monto } = req.body;

    const query = `
        UPDATE transacciones 
        SET tipo_movimiento = ?, tipo_documento_id = ?, numero_documento = ?, fecha = ?, cliente_id = ?, monto = ?
        WHERE id = ?`;

    connection.query(query, [tipo_movimiento, tipo_documento_id, numero_documento, fecha, cliente_id, monto, id], (err, result) => {
        if (err) {
            console.error("Error al actualizar en la base de datos:", err);
            return res.status(500).send('Error al actualizar la transacción');
        }

        res.status(200).json({
            id,
            tipo_movimiento,
            tipo_documento_id,
            numero_documento,
            fecha,
            cliente_id,
            monto
        });
    });
});

// Ruta para eliminar una transacción
app.delete('/api/transacciones/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM transacciones WHERE id = ?';

    connection.query(query, [id], (err, result) => {
        if (err) {
            console.error("Error al eliminar la transacción:", err);
            return res.status(500).send('Error al eliminar la transacción');
        }
        res.status(204).send(); // No content
    });
});

// Obtener Id de transacciones
app.get('/api/transaccionesid', (req, res) => {
    console.log('Solicitud recibida en /api/transaccionesid'); // Log para verificar la solicitud
    const query = 'SELECT id FROM transacciones';
    connection.query(query, (err, result) => { 
        if (err) {
            console.error("Error al obtener transacciones:", err);
            return res.status(500).json({ error: 'Error al obtener transacciones' });
        }
        res.json(result);
    });
});
// Rutas de registro y login

// Ruta para registro
app.post('/api/register', async (req, res) => {
    const { username, password, role } = req.body;

    // Validar el rol
    if (!['admin', 'user'].includes(role)) {
        return res.status(400).send('Rol no válido');
    }

    try {
        // Encriptar la contraseña
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Insertar el nuevo usuario en la base de datos
        const query = 'INSERT INTO users (username, password, role) VALUES (?, ?, ?)';
        connection.query(query, [username, hashedPassword, role], (err, result) => {
            if (err) {
                console.error("Error al registrar el usuario:", err);
                return res.status(500).send('Error al registrar el usuario');
            }
            res.status(201).send('Usuario registrado con éxito');
        });
    } catch (error) {
        console.error("Error al encriptar la contraseña:", error);
        res.status(500).send('Error al procesar la solicitud');
    }
});
// Ruta para login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    const query = 'SELECT * FROM users WHERE username = ?';
    connection.query(query, [username], async (err, results) => {
        if (err) {
            console.error("Error al buscar el usuario:", err);
            return res.status(500).send('Error al buscar el usuario');
        }
        if (results.length === 0) {
            return res.status(401).send('Usuario no encontrado');
        }

        const user = results[0];

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).send('Contraseña incorrecta');
        }

        // Crear un token JWT que incluye el rol
        const token = jwt.sign({ id: user.id, username: user.username, role: user.role },JWT_SECRET, {
            expiresIn: '1h' 
        });

        res.json({ token });
    });
});

module.exports = { app, setConnection };

// Arrancar el servidor solo cuando se ejecuta `node server.js`
// (las pruebas importan la app sin abrir puertos ni conectarse a MySQL).
if (require.main === module) {
    // Configuración de la conexión con la base de datos MySQL
    connection = mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'CrudCxC',
    });

    // Conectar a la base de datos
    connection.connect((err) => {
        if (err) {
            console.error('Error conectando a la base de datos:', err.stack);
            return;
        }
        console.log('Conexión exitosa a la base de datos.');
    });

    // Iniciar el servidor
    app.listen(PORT, () => {
        console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
}
