
# Fast Food Simulation — Simulador de Take-away

Uma demonstração interativa que simula a operação de um take-away com chegada de clientes, tomada de pedidos, preparo e entrega.

Principais conceitos
- Papéis: Customer, OrderTaker, Cook, Server e Restaurant (orquestrador).
- Cada pedido possui duas Promises: uma que é resolvida quando o preparo termina (ready) e outra quando o pedido é entregue/pego (pickup).
- Persistência mínima: `data/orders.json` guarda o histórico de pedidos entre reinícios.

Requisitos
- Node.js (>= 14)

Instalação
1. Instale dependências:

```powershell
npm install
```

Como rodar

```powershell
npm start
# abre o servidor em http://localhost:3000
```

Interface e controle
- Abra `http://localhost:3000` no navegador.
- Controles disponíveis:
	- Intervalo de chegada de clientes (ms)
	- Intervalo de preparo / cook tick (ms)
	- Tempo do Order Taker (ms)
	- Tempo do Server para entregar (ms) — atraso entre ready e disponibilidade no balcão
	- Duração total da simulação (ms) — 0 = contínua
	- Modo compacto (reduz espaçamentos)
	- Mostrar/Esconder detalhes (oculta lista e área de inspeção)

Visualização
- Painel animado com 4 lanes: Order Line, Order Area, Kitchen, Pickup.
- Tokens animados representam pedidos e se movem entre as lanes.
- Clique ou passe o mouse sobre um token para ver o histórico do pedido (via `/orders/:id`).

API (resumo)
- GET /status — retorna o estado da simulação (filas, ids em preparo/taking, stats, `simulationEndsAt`).
- POST /control/start — inicia a simulação; aceita JSON: { cookTickMs, customerIntervalMs, orderTakerMs, deliveryDelayMs, simulationDurationMs }
- POST /control/stop — para a simulação
- POST /orders — criar pedido manual: { name, items }
- GET /orders/:id — retorna detalhes + history do pedido

Persistência
- Os pedidos são salvos em `data/orders.json`. A persistência é simples (leitura/escrita do arquivo) e serve apenas para demo/inspeção.

Testes
- Há testes de API com Jest + Supertest em `tests/`.

```powershell
npm run test:api
```

Observações
- O projeto é uma base de demonstração para simular filas e coordenação via Promises nativas. É intencionalmente simples e fácil de estender.
- Se quiser persistência mais robusta (SQLite, LevelDB) ou múltiplos workers, posso ajudar a integrar.

---

Autor: Falcon
Projeto sem fins lucrativos, apenas para estudo de javascript.