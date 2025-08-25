/**
 * src/restaurant.js
 * Orquestrador principal da simulação.
 *
 * Responsabilidades:
 * - Controlar chegada de clientes/ordens
 * - Routear pedidos entre OrderTaker -> Cook -> Server
 * - Manter mapa de orders e histórica mínima para exposição via API
 * - Gerenciar timers de tick (order taker, cook tick) e parada automática
 *
 * API pública (exemplos):
 * - startSimulation(opts): inicia timers com opções configuráveis
 * - stopSimulation(): interrompe timers e trabalho em andamento
 * - createOrder(...): cria e registra novo pedido
 * - getStatus(): retorna snapshot para frontend
 */

const EventEmitter = require('events');
const Order = require('./order');
const OrderTaker = require('./orderTaker');
const Cook = require('./cook');
const Server = require('./server');
const Customer = require('./customer');

/** @typedef {import('./types').StatusSnapshot} StatusSnapshot */
/** @typedef {import('./types').SimulationOptions} SimulationOptions */

class Restaurant {
  constructor({ cookDelayMs = [100, 400], cookTickMs = 200, customerIntervalMs = 300, deliveryDelayMs = 50 } = {}) {
    this.emitter = new EventEmitter();
    this._nextId = 1;
    this.orders = new Map();
  // pickupResolvers removed: we use the Order.pickupPromise directly
    this.orderQueue = [];
    this.stats = {
      ordersPlaced: 0,
      ordersPrepared: 0,
      ordersPickedUp: 0
    };

  this.orderTaker = new OrderTaker(this);
    this.cook = new Cook({ restaurant: this, delayRange: cookDelayMs });
    this.server = new Server(this, { deliveryDelayMs });

  // worker loop (event-driven)
  this._cooking = false;
  this.emitter.setMaxListeners(100);
  // do not start processing automatically; start when simulation starts

  // arrival queue for customers waiting to place orders
  this.arrivalQueue = [];
  this._orderTakerTimer = null;
  this._cookTimer = null;
  this._customerArrivalTimerStop = null;
  this._customerIntervalMs = customerIntervalMs;
  this._orderTakerMs = 100; // default time for Order Taker to create ticket
  this._cookTickMs = cookTickMs;
  this._takingOrderId = null;
  this._preparingOrderId = null;
  this._lastReadyOrderId = null;
  this._arrivalCounter = 1;
  }

  /**
   * Cria um novo identificador sequencial para pedidos.
   * @returns {number} Próximo id disponível
   */
  nextOrderId() {
    return this._nextId++;
  }

  /**
   * Cria e registra um novo pedido no mapa interno.
   * @param {number} id - Identificador do pedido (gerado externamente)
   * @param {string} customerName - Nome do cliente
   * @param {Array<string>} items - Lista de itens pedidos
   * @returns {Order} Instância do pedido criada
   */
  createOrder(id, customerName, items) {
    const order = new Order(id, customerName, items);
    this.orders.set(id, order);
    return order;
  }

  /**
   * Enfileira um pedido para ser preparado pelo cozinheiro.
   * Emite o evento interno 'newOrder' para notificar workers.
   * @param {Order} order - Objeto Order
   */
  enqueueForCooking(order) {
    this.orderQueue.push(order);
    // notifica worker que há um novo pedido
    this.emitter.emit('newOrder');
  }

  /**
   * (Interno) Inicia o loop de processamento de fila do cozinheiro.
   * @param {number} cookTickMs - intervalo de tick (ms)
   * @private
   */
  _processQueue(cookTickMs) {
    if (this._cooking) return;
    this._cooking = true;

    const tick = () => {
      if (this.orderQueue.length === 0) return;
      const order = this.orderQueue.shift();
      this._preparingOrderId = order.id;
      this.cook.prepare(order).then(() => {
        // clear preparing id after short moment
        setTimeout(() => { this._preparingOrderId = null; }, 50);
      });
    };

    this._cookTimer = setInterval(tick, cookTickMs);
  }

  /**
   * Inicia os timers e o loop da simulação.
   * @param {Object} [opts]
   * @param {number} [opts.cookTickMs] - intervalo do cook tick (ms)
   * @param {number} [opts.customerIntervalMs] - intervalo de chegada de clientes (ms)
   * @param {number} [opts.orderTakerMs] - tempo que o OrderTaker leva para anotar o pedido (ms)
   * @param {number} [opts.deliveryDelayMs] - atraso aplicado pelo Server antes da entrega (ms)
   * @param {number} [opts.simulationDurationMs] - se >0, tempo total após o qual a simulação é parada automaticamente (ms)
   */
  startSimulation(opts) {
    var cookTick = (opts && opts.cookTickMs) || this._cookTickMs;
    var customerInterval = (opts && opts.customerIntervalMs) || this._customerIntervalMs;
  var orderTakerMs = (opts && opts.orderTakerMs) || this._orderTakerMs;
     // start cook processing
     this._deliveryDelayMs = (opts && opts.deliveryDelayMs) || 50; // default delivery delay
    this._processQueue(cookTick);
    // if a simulation duration is specified, schedule stop
    if (opts && typeof opts.simulationDurationMs !== 'undefined' && Number.isFinite(opts.simulationDurationMs) && opts.simulationDurationMs > 0) {
      if (this._simulationStopTimer) clearTimeout(this._simulationStopTimer);
      const dur = Number(opts.simulationDurationMs);
      const endTs = Date.now() + dur;
      this._simulationEndTs = endTs;
      this._simulationStopTimer = setTimeout(() => {
        this.stopSimulation();
        this._simulationStopTimer = null;
        this._simulationEndTs = null;
      }, dur);
    }

    // start order taker tick (process arrival queue at small fixed rate)
    if (!this._orderTakerTimer) {
      this._orderTakerTimer = setInterval(() => {
        if (this.arrivalQueue.length === 0) return;
        const info = this.arrivalQueue.shift();
        // simulate order taking with orderTakerMs delay
        setTimeout(() => {
          const order = this.orderTaker.takeOrder(info.name, info.items);
          this._takingOrderId = order.id;
          setTimeout(() => { this._takingOrderId = null; }, Math.max(50, orderTakerMs / 2));
        }, orderTakerMs);
      }, Math.max(50, orderTakerMs));
    }

    // start customer arrivals (generator that creates names)
    if (!this._customerArrivalTimerStop) {
      let counter = this._arrivalCounter;
      const id = setInterval(() => {
        const name = 'C' + (counter++);
        const items = ['Item' + Math.ceil(Math.random()*3)];
        this.enqueueArrival({ name, items });
      }, customerInterval);
      this._customerArrivalTimerStop = () => { clearInterval(id); this._arrivalCounter = counter; };
    }
     // configure server delivery delay if server exists
     if (this.server && typeof this.server === 'object') {
       if (typeof this.server.deliveryDelayMs !== 'undefined') {
         // already configured on the server instance
       } else {
         // if server has a field we can set it
         try {
           this.server.deliveryDelayMs = this._deliveryDelayMs;
         } catch (e) {
           // ignore
         }
       }
     }
  }

  /**
   * Para a simulação interrompendo timers e limpando estados de worker.
   */
  stopSimulation() {
    if (this._cookTimer) { clearInterval(this._cookTimer); this._cookTimer = null; this._cooking = false; }
    if (this._orderTakerTimer) { clearInterval(this._orderTakerTimer); this._orderTakerTimer = null; }
    if (this._customerArrivalTimerStop) { this._customerArrivalTimerStop(); this._customerArrivalTimerStop = null; }
  if (this._simulationStopTimer) { clearTimeout(this._simulationStopTimer); this._simulationStopTimer = null; this._simulationEndTs = null; }
  }

  /**
   * Registrar callback executado quando um pedido fica pronto (evento interno).
   * @param {function(Order)} cb - callback que recebe o pedido pronto
   */
  onReady(cb) {
    this.emitter.on('ready', cb);
  }

  /**
   * Emite interna que um pedido está pronto.
   * @param {Order} order - pedido que ficou pronto
   */
  announceReady(order) {
    this.emitter.emit('ready', order);
  }

  /**
   * Marca o pedido como coletado pelo cliente/servido e resolve a pickupPromise.
   * Persiste o estado de forma segura (tenta salvar, ignora falhas de I/O).
   * @param {Order} order
   */
  notifyPickup(order) {
    // resolve the order's pickup promise
    if (typeof order._resolvePickup === 'function') {
      this.stats.ordersPickedUp += 1;
  order.pickedAt = Date.now();
  order.history.push({ status: 'picked', ts: order.pickedAt });
  try { require('./persistence').saveOrUpdate(order.serialize()); } catch (e) {}
  order._resolvePickup(order);
    }
  }

  /**
   * Retorna uma Promise que será resolvida quando o pedido for pego (pickup).
   * Se o pedido já estiver pronto, resolve imediatamente (e incrementa estatística).
   * @param {number} orderId
   * @returns {Promise<void>}
   */
  waitForOrderPickup(orderId) {
    const o = this.orders.get(orderId);
    if (!o) return Promise.reject(new Error('Order not found'));
    if (o.status === 'ready') {
      this.stats.ordersPickedUp += 1;
      return Promise.resolve();
    }
    return o.pickupPromise;
  }

  /**
   * Cria um cliente sintético e o instrui a realizar o pedido.
   * Retorna a Promise de pickup do pedido, conforme contrato do Customer.placeOrder.
   * @param {string} name
   * @param {Array<string>} items
   * @returns {Promise}
   */
  customerPlaceOrder(name, items) {
    const customer = new Customer(name, this);
    return customer.placeOrder(items);
  }

  /**
   * Inicia a chegada de clientes usando um generatorFn fornecido pelo usuário.
   * Retorna uma função que, ao ser chamada, para a chegada.
   * @param {function():{name:string,items:Array<string>} } generatorFn
   * @param {number} intervalMs
   * @returns {function():void} função que para o intervalo
   */
  startCustomerArrival(generatorFn, intervalMs) {
    // generatorFn: () => ({ name, items })
    const id = setInterval(() => {
      const info = generatorFn();
      if (!info) return; // generator can return null to skip
      this.enqueueArrival(info);
    }, intervalMs || this._customerIntervalMs);
    return () => clearInterval(id);
  }

  /**
   * Enfileira uma chegada de cliente (utilitário interno).
   * @param {{name:string,items:Array<string>}} info
   */
  enqueueArrival(info) {
    this.arrivalQueue.push(info);
  }

  /**
   * Retorna um snapshot do estado da simulação usado pelo frontend.
   * @returns {Object} snapshot contendo filas, ids atuais e estatísticas
   */
  getStatus() {
    const waitingToPlace = this.arrivalQueue.length;
    const currentTaking = this._takingOrderId || null;
    const currentPreparing = this._preparingOrderId || null;
    const waitingOrders = this.orderQueue.map(o => o.id);
    const waitingOrdersCount = this.orderQueue.length;
    const readyOrders = Array.from(this.orders.values()).filter(o => o.status === 'ready' && !o.pickedAt).map(o => o.id);
    const currentPickup = readyOrders.length > 0 ? readyOrders[0] : null;
    const servingLineCount = readyOrders.length;
    return {
      waitingToPlace,
      currentTaking,
      currentPreparing,
      waitingOrders,
      waitingOrdersCount,
      currentPickup,
      servingLineCount,
  simulationEndsAt: this._simulationEndTs || null,
      stats: this.stats
    };
  }
}

module.exports = Restaurant;
