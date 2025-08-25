/**
 * src/cook.js
 * Simula o comportamento de um cozinheiro.
 *
 * Responsabilidade principal: receber um pedido e resolvê-lo após um tempo de preparo
 * interno. O cozinheiro marca o pedido como 'preparing' e quando finaliza atualiza
 * o pedido para 'ready' e resolve a Promise de prepare.
 *
 * Contrato:
 * - prepare(order): retorna void; resolve a promise interna do order quando pronto
 */

class Cook {
  /**
   * @param {Object} param0
   * @param {Restaurant} param0.restaurant
   * @param {number[]} [param0.delayRange=[100, 500]] - intervalo de tempo para o preparo em milissegundos
   */
  constructor({ restaurant, delayRange = [100, 500] } = {}) {
    this.restaurant = restaurant;
    this.delayRange = delayRange; // ms min,max
  }

  /**
   * Cook.prepare
   * Recebe um pedido e simula o tempo de preparo. Ao finalizar:
   * - marca o pedido como pronto
   * - registra readyAt e adiciona ao history
   * - persiste o estado via persistence.saveOrUpdate
   * - resolve a Promise order._resolvePrepare
   * @param {Order} order
   * @returns {Promise<void>} Promise resolvida quando o preparo terminar
   */
  prepare(order) {
    // Mark preparing and immediately mark ready (the tick controls when this is invoked)
    order.markPreparing();
    order.history.push({ status: 'preparing', ts: Date.now() });
    console.log(`[Cook] Preparando pedido #${order.id}`);
    return new Promise(resolve => {
      const delay = Math.floor(Math.random() * (this.delayRange[1] - this.delayRange[0] + 1)) + this.delayRange[0];
      setTimeout(() => {
        order.markReady();
        order.readyAt = Date.now();
        order.history.push({ status: 'ready', ts: order.readyAt });
        console.log(`[Cook] Pedido #${order.id} pronto`);
        this.restaurant.stats.ordersPrepared += 1;
        if (typeof order._resolvePrepare === 'function') order._resolvePrepare(order);
        this.restaurant.announceReady(order);
        // persist
        try { require('./persistence').saveOrUpdate(order.serialize()); } catch (e) {}
        resolve(order);
      }, delay);
    });
  }

  _randomDelay() {
    const [min, max] = this.delayRange;
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}

module.exports = Cook;
