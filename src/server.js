/**
 * src/server.js
 * Classe que simula o servidor/entregador que pega pedidos prontos e os entrega aos clientes.
 *
 * Observações:
 * - Recebe uma instância de Restaurant para notificar pickups
 * - Suporta um delay configurável (deliveryDelayMs) antes de chamar notifyPickup
 */

class Server {
  /**
   * @param {Restaurant} restaurant - instância do orquestrador
   * @param {{deliveryDelayMs?: number}} [opts]
   */
  constructor(restaurant, { deliveryDelayMs = 50 } = {}) {
    this.restaurant = restaurant;
    this.deliveryDelayMs = deliveryDelayMs;
    // Assina anúncios de pedidos prontos
    this.restaurant.onReady((order) => this.putOnPickup(order));
  }

  /**
   * Simula a ação de colocar o pedido disponível para pickup após um delay.
   * @param {Order} order
   */
  putOnPickup(order) {
    console.log(`[Server] Pedido #${order.id} pronto; entregando em ${this.deliveryDelayMs}ms`);
    setTimeout(() => {
      console.log(`[Server] Colocando pedido #${order.id} no balcão`);
      this.restaurant.notifyPickup(order);
    }, this.deliveryDelayMs);
  }
}

module.exports = Server;
