/**
 * test-api.js
 * Script de teste manual para executar algumas chamadas HTTP à API Express
 * (por exemplo para iniciar/parar a simulação e inspecionar status).
 */

const fetch = require('node-fetch');

async function run() {
  const base = 'http://localhost:3000';
  const create = await fetch(`${base}/orders`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'APIUser', items: ['X', 'Y'] })
  });
  const created = await create.json();
  console.log('Created:', created);

  // wait a bit and list
  await new Promise(r => setTimeout(r, 500));
  const list = await (await fetch(`${base}/orders`)).json();
  console.log('List length:', list.length);
}

run().catch(console.error);
