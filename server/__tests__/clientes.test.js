const request = require('supertest');
const { app, setConnection } = require('../server');
const { fakeDb } = require('./fakeDb');

let db;
beforeEach(() => { db = fakeDb(); setConnection(db); jest.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => jest.restoreAllMocks());

const juan = { cedula: '00123456789', nombre: 'Juan Perez', limite_credito: 50000, estado: 'Activo' };

describe('clientes', () => {
  test('GET /api/clientes returns every client', async () => {
    db.returns([juan]);
    const res = await request(app).get('/api/clientes');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([juan]);
    expect(db.calls[0].sql).toBe('SELECT * FROM clientes');
  });

  test('POST /api/clientes inserts with parameters in column order', async () => {
    db.returns({ affectedRows: 1 });
    const res = await request(app).post('/api/clientes').send(juan);
    expect(res.status).toBe(201);
    expect(res.body).toEqual(juan);
    expect(db.calls[0].params).toEqual(['00123456789', 'Juan Perez', 50000, 'Activo']);
  });

  test('GET /api/clientes/:cedula returns 404 when the client does not exist', async () => {
    db.returns([]);
    const res = await request(app).get('/api/clientes/999');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Cliente no encontrado');
  });

  test('GET /api/clientes/:cedula passes the cedula as a parameter, not inside the SQL', async () => {
    db.returns([juan]);
    const res = await request(app).get(`/api/clientes/${encodeURIComponent("1' OR '1'='1")}`);
    expect(res.status).toBe(200);
    expect(db.calls[0].sql).toBe('SELECT * FROM clientes WHERE cedula = ?');
    expect(db.calls[0].params).toEqual(["1' OR '1'='1"]);
  });

  test('PUT /api/clientes/:cedula updates name, limit and state', async () => {
    db.returns({ affectedRows: 1 });
    const res = await request(app).put('/api/clientes/00123456789').send({ nombre: 'Juan P.', limite_credito: 60000, estado: 'Inactivo' });
    expect(res.status).toBe(200);
    expect(db.calls[0].params).toEqual(['Juan P.', 60000, 'Inactivo', '00123456789']);
  });

  test('DELETE /api/clientes/:cedula answers 204 with no body', async () => {
    db.returns({ affectedRows: 1 });
    const res = await request(app).delete('/api/clientes/00123456789');
    expect(res.status).toBe(204);
    expect(res.text).toBe('');
  });

  test('GET /api/clientesid lists only the cedulas', async () => {
    db.returns([{ cedula: '00123456789' }]);
    const res = await request(app).get('/api/clientesid');
    expect(res.body).toEqual([{ cedula: '00123456789' }]);
    expect(db.calls[0].sql).toBe('SELECT cedula FROM clientes');
  });

  test('a database error becomes a 500', async () => {
    db.fails();
    const res = await request(app).get('/api/clientes');
    expect(res.status).toBe(500);
  });
});
