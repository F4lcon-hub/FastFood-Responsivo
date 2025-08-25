/**
 * src/customer.js
 * Simula um cliente que faz um pedido e aguarda a Promise de pickup.
 *
 * Importante: o arquivo evita o uso de async/await na API pública para seguir a
 * restrição original (usar Promises nativas e .then/.catch).
 */

class Customer {
  /**
   * @param {string} name
   * @param {Restaurant} restaurant
   */
  constructor(name, restaurant) {
    this.name = name;
    this.restaurant = restaurant;
  }

  /**
   * Inicia um pedido usando OrderTaker e retorna a Promise de pickup do pedido.
   * Nota: usa `.then` em vez de async/await por design do exercício.
   * @param {Array<string>} items
   * @returns {Promise<void>} resolvida quando o pedido for pego
   */
  placeOrder(items) {
    console.log(`[Customer:${this.name}] Fazendo pedido: ${items.join(', ')}`);
    const order = this.restaurant.orderTaker.takeOrder(this.name, items);
    // Retorna a Promise nativa que será resolvida quando o pickup estiver disponível
    return order.pickupPromise.then(() => {
      console.log(`[Customer:${this.name}] Pegou o pedido #${order.id} e foi para área de refeições`);
    });
  }
}

module.exports = Customer;
