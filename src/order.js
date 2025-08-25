/**
 * src/order.js
 * Modelo de domínio para um pedido na simulação.
 *
 * Fornece duas Promises nativas por pedido:
 *  - preparePromise: resolvida quando o cozinheiro marcar o pedido como pronto
 *  - pickupPromise: resolvida quando o servidor entregar o pedido ao cliente
 *
 * Estados principais: 'created', 'preparing', 'ready', 'picked'
 * Histórico: array de eventos com timestamp para inspeção via API (/orders/:id)
 *
 * Contrato (resumido):
 * - Construtor recebe {id, customerName, items}
 * - Métodos de marcação atualizam timestamps e history
 * - `serialize()` retorna um objeto seguro para persistência/transmissão
 */

/**
 * Order
 * Representa um pedido na simulação com duas Promises nativas:
 * - preparePromise: resolvida quando o cozinheiro conclui o preparo
 * - pickupPromise: resolvida quando o pedido é entregue/pego pelo cliente
 */
class Order {
  /**
   * @param {number} id - identificador do pedido
   * @param {string} customerName - nome do cliente
   * @param {Array<string>} items - itens do pedido
   */
  constructor(id, customerName, items) {
    this.id = id;
    this.customerName = customerName;
    this.items = items;
    this.status = 'placed'; // placed -> preparing -> ready -> picked
    this.createdAt = Date.now();

    // Promise que será resolvida quando o cozinheiro finalizar o preparo
    this.preparePromise = new Promise((resolve) => { this._resolvePrepare = resolve; });

    // Promise que será resolvida quando o servidor colocar no balcão e o cliente puder pegar
    this.pickupPromise = new Promise((resolve) => { this._resolvePickup = resolve; });
    // history of status changes
    this.history = [{ status: this.status, ts: this.createdAt }];
  }

  /**
   * Marca o pedido como em preparo.
   * @returns {void}
   */
  markPreparing() { this.status = 'preparing'; }
  /**
   * Marca o pedido como pronto.
   * @returns {void}
   */
  markReady() { this.status = 'ready'; }
  /**
   * Marca o pedido como coletado/pickup.
   * @returns {void}
   */
  markPicked() { this.status = 'picked'; }

  /**
   * Serializa o pedido para persistência/transmissão.
   * @returns {{id:number,customerName:string,items:Array<string>,status:string,createdAt:number,readyAt:number|null,pickedAt:number|null,history:Array}}
   */
  serialize() {
    return {
      id: this.id,
      customerName: this.customerName,
      items: this.items,
      status: this.status,
      createdAt: this.createdAt,
      readyAt: this.readyAt || null,
      pickedAt: this.pickedAt || null,
      history: this.history.slice()
    };
  }
}

/** @typedef {import('./types').OrderShape} OrderShape */

module.exports = Order;
