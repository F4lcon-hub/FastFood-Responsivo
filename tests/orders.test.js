/**
 * tests/orders.test.js
 * Testes de integração mínima para a rota /orders/:id usando supertest.
 * Verifica que 404 é retornado para um ID desconhecido e que um pedido existente
 * retorna a estrutura esperada.
 */

const request = require('supertest');
const fs = require('fs');
const path = require('path');
const { app } = require('../app');
const persistence = require('../src/persistence');

const DATA_FILE = path.join(__dirname, '..', 'data', 'orders.json');

describe('GET /orders/:id', () => {
  beforeEach(() => {
    // clear persistence
    persistence.clear();
  });

  test('returns 404 for non existing order', async () => {
    const res = await request(app).get('/orders/999');
    expect(res.statusCode).toBe(404);
    expect(res.body.error).toBe('order not found');
  });

  test('returns created order with history', async () => {
    // start simulation with ticks small
    await request(app).post('/control/start').send({ cookTickMs: 50, customerIntervalMs: 50, orderTakerMs: 20 });
    // create order
    const create = await request(app).post('/orders').send({ name: 'Tester', items: ['X'] });
    expect(create.statusCode).toBe(200);
    const id = create.body.id;
    // wait enough for processing
    await new Promise(r => setTimeout(r, 300));

    const res = await request(app).get('/orders/' + id);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(id);
    expect(Array.isArray(res.body.history)).toBe(true);
    expect(res.body.history.length).toBeGreaterThanOrEqual(2);
  });
});
