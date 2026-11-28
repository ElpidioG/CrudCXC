const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { app, setConnection } = require('../server');
const { fakeDb } = require('./fakeDb');

let db;
beforeEach(() => { db = fakeDb(); setConnection(db); jest.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => jest.restoreAllMocks());

describe('POST /api/register', () => {
  test('rejects a role other than admin or user without touching the database', async () => {
    const res = await request(app).post('/api/register').send({ username: 'a', password: 'b', role: 'root' });
    expect(res.status).toBe(400);
    expect(db.calls).toHaveLength(0);
  });

  test('stores a bcrypt hash, never the plain password', async () => {
    db.returns({ insertId: 1 });
    const res = await request(app).post('/api/register').send({ username: 'ana', password: 'S3creta!', role: 'user' });
    expect(res.status).toBe(201);
    const [username, stored, role] = db.calls[0].params;
    expect(username).toBe('ana');
    expect(role).toBe('user');
    expect(stored).not.toBe('S3creta!');
    expect(await bcrypt.compare('S3creta!', stored)).toBe(true);
  });
});

describe('POST /api/login', () => {
  const user = async () => ({ id: 4, username: 'ana', role: 'admin', password: await bcrypt.hash('S3creta!', 4) });

  test('returns a JWT carrying the user id and role', async () => {
    db.returns([await user()]);
    const res = await request(app).post('/api/login').send({ username: 'ana', password: 'S3creta!' });
    expect(res.status).toBe(200);
    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET || 'dev-only-secret');
    expect(payload).toMatchObject({ id: 4, username: 'ana', role: 'admin' });
    expect(payload.exp - payload.iat).toBe(3600);
  });

  test('unknown user and wrong password are both 401', async () => {
    db.returns([]);
    expect((await request(app).post('/api/login').send({ username: 'nadie', password: 'x' })).status).toBe(401);
    db.returns([await user()]);
    expect((await request(app).post('/api/login').send({ username: 'ana', password: 'wrong' })).status).toBe(401);
  });

  test('a failed login never writes the password to the logs', async () => {
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    db.returns([await user()]);
    await request(app).post('/api/login').send({ username: 'ana', password: 'wrong-guess' });
    const logged = [...log.mock.calls, ...console.error.mock.calls].flat().join(' ');
    expect(logged).not.toContain('wrong-guess');
  });
});
