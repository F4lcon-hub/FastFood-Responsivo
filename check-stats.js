/**
 * check-stats.js
 * Utilitário pequeno para ler estatísticas persistidas e emitir um resumo no console.
 */

const Restaurant = require('./src/restaurant');

const r = new Restaurant({ cookDelayMs: [20,20], cookTickMs: 100 });

r.customerPlaceOrder('A', ['1']);
setTimeout(() => r.customerPlaceOrder('B', ['2']), 100);
setTimeout(() => r.customerPlaceOrder('C', ['3']), 200);

setTimeout(() => {
  console.log('stats:', r.stats);
  process.exit(0);
}, 1200);
