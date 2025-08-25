/**
 * tests/simulation.test.js
 * Testa comportamento da simulação: start com `simulationDurationMs` e espera que
 * a simulação pare automaticamente após o tempo configurado.
 */

const request = require('supertest');
const { app, restaurant } = require('../app');
const persistence = require('../src/persistence');

describe('Simulation auto-stop', () => {
  beforeEach(() => {
    persistence.clear();
  });

  test('simulation stops after given duration', async () => {
    // start simulation for 500ms
    await request(app).post('/control/start').send({ cookTickMs: 50, customerIntervalMs: 50, orderTakerMs: 20, simulationDurationMs: 500 });
    // create a few orders quickly
    await request(app).post('/orders').send({ name: 'T1', items: ['A'] });
    await request(app).post('/orders').send({ name: 'T2', items: ['B'] });
    // wait longer than the simulation duration
    await new Promise(r => setTimeout(r, 1200));

    // read status
    const res = await request(app).get('/status');
    expect(res.statusCode).toBe(200);
    // simulation should have ended: simulationEndsAt should be null
    expect(res.body.simulationEndsAt === null || typeof res.body.simulationEndsAt === 'undefined').toBe(true);

    // take snapshot of stats
    const prepared = res.body.stats.ordersPrepared || 0;

    // wait a bit more and ensure stats do not increase (no more processing after stop)
    await new Promise(r => setTimeout(r, 600));
    const res2 = await request(app).get('/status');
    expect(res2.body.stats.ordersPrepared).toBe(prepared);
  }, 10000);
});
