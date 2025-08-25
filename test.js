/**
 * test.js
 * Script utilitário para executar interações manuais rápidas contra a simulação.
 * Mantido para conveniência durante desenvolvimento.
 */

const Restaurant = require('./src/restaurant');
const assert = require('assert');

// Configuração: cookTickMs define taxa fixa de preparo
const restaurant = new Restaurant({ cookDelayMs: [20, 20], cookTickMs: 100 });

// Criar 3 clientes em taxa fixa de chegada
const createdPromises = [];
createdPromises.push(restaurant.customerPlaceOrder('Test1', ['A']));
setTimeout(() => createdPromises.push(restaurant.customerPlaceOrder('Test2', ['B'])), 100);
setTimeout(() => createdPromises.push(restaurant.customerPlaceOrder('Test3', ['C'])), 200);

// timeout para falhar se algo ficar pendente
const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout waiting orders')), 5000));

Promise.race([Promise.all(createdPromises), timeout]).then(() => {
  try {
    assert.strictEqual(restaurant.stats.ordersPlaced, 3, 'ordersPlaced should be 3');
    assert.strictEqual(restaurant.stats.ordersPrepared, 3, 'ordersPrepared should be 3');
    assert.strictEqual(restaurant.stats.ordersPickedUp, 3, 'ordersPickedUp should be 3');
    console.log('All tests passed.');
  } catch (err) {
    console.error('Test failed:', err);
    process.exit(1);
  }
}).catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
