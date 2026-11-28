// The core rule of the system: invoices raise a client's balance and
// payment receipts lower it.
const request = require('supertest');
const { app, setConnection } = require('../server');
const { fakeDb } = require('./fakeDb');

let db;
beforeEach(() => { db = fakeDb(); setConnection(db); jest.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => jest.restoreAllMocks());

const tx = (overrides = {}) => ({
  tipo_movimiento: 'DB', tipo_documento_id: 1, numero_documento: '10001',
  fecha: '2024-09-01', cliente_id: '00123456789', monto: 1000, ...overrides,
});

test('a sales invoice adds the amount to the balance', async () => {
  db.returns([{ descripcion: 'Factura de Venta' }]).returns({ insertId: 21 }).returns({ affectedRows: 1 });
  const res = await request(app).post('/api/transacciones').send(tx());
  expect(res.status).toBe(201);
  expect(res.body).toMatchObject({ id: 21, balanceAdjustment: 1000 });
  expect(db.calls[2].sql).toBe('UPDATE balances SET monto = monto + ? WHERE cliente_id = ?');
  expect(db.calls[2].params).toEqual([1000, '00123456789']);
});

test('a payment receipt subtracts the amount from the balance', async () => {
  db.returns([{ descripcion: 'Recibo de Pago' }]).returns({ insertId: 22 }).returns({ affectedRows: 1 });
  const res = await request(app).post('/api/transacciones').send(tx({ tipo_movimiento: 'CR', tipo_documento_id: 3, monto: 250 }));
  expect(res.status).toBe(201);
  expect(res.body.balanceAdjustment).toBe(-250);
  expect(db.calls[2].params).toEqual([-250, '00123456789']);
});

test('an amount sent as text is still treated as a number', async () => {
  db.returns([{ descripcion: 'Recibo de Pago' }]).returns({ insertId: 23 }).returns({ affectedRows: 1 });
  const res = await request(app).post('/api/transacciones').send(tx({ monto: '99.50' }));
  expect(res.body.balanceAdjustment).toBe(-99.5);
});

test('a document type that does not move the balance is rejected and nothing is saved', async () => {
  db.returns([{ descripcion: 'Nota de Crédito' }]);
  const res = await request(app).post('/api/transacciones').send(tx({ tipo_documento_id: 2 }));
  expect(res.status).toBe(400);
  expect(db.calls).toHaveLength(1);
  expect(db.calls[0].sql).toMatch(/^SELECT descripcion FROM tipos_documentos/);
});

test('an unknown document type is rejected and nothing is saved', async () => {
  db.returns([]);
  const res = await request(app).post('/api/transacciones').send(tx({ tipo_documento_id: 99 }));
  expect(res.status).toBe(400);
  expect(res.text).toBe('Tipo de documento no encontrado');
  expect(db.calls).toHaveLength(1);
});

test('if the insert fails, the balance is not touched', async () => {
  db.returns([{ descripcion: 'Factura de Venta' }]).fails();
  const res = await request(app).post('/api/transacciones').send(tx());
  expect(res.status).toBe(500);
  expect(db.calls.some(c => c.sql.startsWith('UPDATE balances'))).toBe(false);
});

test('GET /api/transacciones/:id is 404 when missing', async () => {
  db.returns([]);
  expect((await request(app).get('/api/transacciones/1')).status).toBe(404);
});
