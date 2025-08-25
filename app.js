/**
 * app.js
 * Configura a aplicação Express que expõe a API para controlar e inspecionar a simulação.
 *
 * Rotas principais:
 * - POST /control/start  -> iniciar simulação (aceita parâmetros de tick/delays)
 * - POST /control/stop   -> parar simulação
 * - GET  /status         -> snapshot para frontend
 * - POST /orders         -> criar pedido via API
 * - GET  /orders/:id     -> inspecionar pedido
 *
 * O arquivo instancia `Restaurant`, restaura pedidos persistidos (se houver) e
 * cria objetos Cook/Server/OrderTaker conforme necessário.
 */

const express = require('express');
const path = require('path');
const Restaurant = require('./src/restaurant');
const persistence = require('./src/persistence');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const restaurant = new Restaurant();

// load persisted orders into memory at startup
const restored = persistence.readAll();
restored.forEach(r => {
  // minimal restore: create order objects and set status/fields
  const order = restaurant.createOrder(r.id, r.customerName, r.items);
  order.status = r.status;
  order.createdAt = r.createdAt;
  if (r.readyAt) order.readyAt = r.readyAt;
  if (r.pickedAt) order.pickedAt = r.pickedAt;
  order.history = r.history || [{ status: r.status, ts: r.createdAt }];
});

app.get('/orders', (req, res) => {
  const list = Array.from(restaurant.orders.values()).map(o => ({
    id: o.id,
    customerName: o.customerName,
    items: o.items,
    status: o.status
  }));
  res.json(list);
});

app.post('/orders', (req, res) => {
  const { name, items } = req.body;
  if (!name || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'invalid payload' });
  }
  restaurant.customerPlaceOrder(name, items);
  const id = restaurant._nextId - 1;
  res.json({ id });
});

app.post('/control/start', (req, res) => {
  const { cookTickMs, customerIntervalMs, orderTakerMs, deliveryDelayMs, simulationDurationMs } = req.body || {};
  restaurant.startSimulation({
    cookTickMs: Number(cookTickMs) || undefined,
    customerIntervalMs: Number(customerIntervalMs) || undefined,
    orderTakerMs: Number(orderTakerMs) || undefined,
    deliveryDelayMs: Number(deliveryDelayMs) || undefined,
    simulationDurationMs: Number(simulationDurationMs) || undefined
  });
  res.json({ ok: true });
});

app.post('/control/stop', (req, res) => {
  restaurant.stopSimulation();
  res.json({ ok: true });
});

app.get('/status', (req, res) => {
  res.json(restaurant.getStatus());
});

app.get('/orders/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'invalid id' });
  const o = restaurant.orders.get(id);
  if (!o) return res.status(404).json({ error: 'order not found' });
  res.json(o.serialize ? o.serialize() : { id: o.id, customerName: o.customerName, items: o.items, status: o.status });
});

module.exports = { app, restaurant };
