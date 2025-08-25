/**
 * src/orderTaker.js
 * Simula o operador que recebe pagamentos/entra pedidos no sistema. O OrderTaker
 * retira pedidos da fila de chegada e os transforma em pedidos registrados na
 * simulação (chama restaurant.createOrder e enfileira para cozinhar).
 */

class OrderTaker {
  constructor(restaurant) {
    this.restaurant = restaurant;
  }

  /**
   * Recebe informações do cliente e cria um pedido na simulação.
   * @param {string} customerName
   * @param {Array<string>} items
   * @returns {Order} o pedido criado
   */
  takeOrder(customerName, items) {
    const id = this.restaurant.nextOrderId();
    const order = this.restaurant.createOrder(id, customerName, items);
    this.restaurant.stats.ordersPlaced += 1;
    console.log(`[OrderTaker] Pedido #${id} recebido de ${customerName}`);
    // Enfileira para o cozinheiro
    this.restaurant.enqueueForCooking(order);
    return order;
  }
}

module.exports = OrderTaker;
