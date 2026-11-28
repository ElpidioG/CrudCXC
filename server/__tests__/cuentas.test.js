// Balances, document types and accounting entries.
const request = require('supertest');
const { app, setConnection } = require('../server');
const { fakeDb } = require('./fakeDb');

let db;
beforeEach(() => { db = fakeDb(); setConnection(db); jest.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => jest.restoreAllMocks());

describe('balances', () => {
  test('GET /api/balances joins each balance with the client name', async () => {
    db.returns([{ id: 1, cliente_id: '00123456789', nombre: 'Juan Perez', monto: '15000.00' }]);
    const res = await request(app).get('/api/balances');
    expect(res.status).toBe(200);
    expect(res.body[0].nombre).toBe('Juan Perez');
    expect(db.calls[0].sql).toMatch(/join clientes on balances.cliente_id = clientes.cedula/i);
  });

  test('POST /api/balances returns the new id', async () => {
    db.returns({ insertId: 7 });
    const body = { cliente_id: '00123456789', fecha_corte: '2024-09-01', antiguedad_promedio_saldos: 30, monto: 15000 };
    const res = await request(app).post('/api/balances').send(body);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: 7, ...body });
  });

  test('GET /api/balances/:id is 404 when missing', async () => {
    db.returns([]);
    expect((await request(app).get('/api/balances/42')).status).toBe(404);
  });

  test('PUT and DELETE /api/balances/:id', async () => {
    db.returns({ affectedRows: 1 }).returns({ affectedRows: 1 });
    const put = await request(app).put('/api/balances/1').send({ cliente_id: 'x', fecha_corte: '2024-10-01', antiguedad_promedio_saldos: 10, monto: 1 });
    expect(put.status).toBe(200);
    expect(db.calls[0].params.at(-1)).toBe('1');
    expect((await request(app).delete('/api/balances/1')).status).toBe(204);
  });

  test('a failed insert is a 500', async () => {
    db.fails();
    expect((await request(app).post('/api/balances').send({})).status).toBe(500);
  });
});

describe('tipos de documentos', () => {
  test('POST returns the new id and the ledger account', async () => {
    db.returns({ insertId: 3 });
    const res = await request(app).post('/api/tipos_documentos').send({ descripcion: 'Recibo de Pago', cuenta_contable: '4310', estado: 'Activo' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 3, cuenta_contable: '4310' });
  });

  test('GET /:id is 404 when missing', async () => {
    db.returns([]);
    expect((await request(app).get('/api/tipos_documentos/99')).status).toBe(404);
  });

  test('GET /api/tipos_documentosid lists ids', async () => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
    db.returns([{ id: 1 }, { id: 3 }]);
    expect((await request(app).get('/api/tipos_documentosid')).body).toEqual([{ id: 1 }, { id: 3 }]);
  });
});

describe('asientos contables', () => {
  test('POST creates a debit entry', async () => {
    db.returns({ insertId: 11 });
    const body = { cliente_id: '00123456789', descripcion: 'Venta producto A', fecha: '2024-09-01', monto: 1000, tipo_movimiento: 'DB' };
    const res = await request(app).post('/api/asientos_contables').send(body);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: 11, ...body });
    expect(db.calls[0].params).toEqual(['00123456789', 'Venta producto A', '2024-09-01', 1000, 'DB']);
  });

  test('GET /:id is 404 when missing and 200 when found', async () => {
    db.returns([]).returns([{ id: 1 }]);
    expect((await request(app).get('/api/asientos_contables/5')).status).toBe(404);
    expect((await request(app).get('/api/asientos_contables/1')).status).toBe(200);
  });
});
