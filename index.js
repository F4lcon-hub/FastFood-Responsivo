/**
 * index.js
 * Arquivo de conveniência / alias. Pode ser usado como ponto de entrada alternativo.
 */

const Restaurant = require('./src/restaurant');

const restaurant = new Restaurant();

console.log('\n=== Fast Food Simulation (demo) ===');

// Simula chegada de 6 clientes a cada 400ms
let counter = 1;
const stop = restaurant.startCustomerArrival(() => {
  if (counter > 6) return null; // retorna null para pular
  const name = 'Customer' + counter;
  const items = ['Item' + counter];
  counter += 1;
  return { name, items };
}, 400);

// Para demo, parar após 6 clientes e aguardar todos serem processados
setTimeout(() => {
  stop();
  console.log('Demo: stop arrival');
}, 400 * 7);
