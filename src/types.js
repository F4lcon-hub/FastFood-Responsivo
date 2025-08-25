/**
 * src/types.js
 * Arquivo contendo typedefs JSDoc usados pelo projeto para melhorar a documentação
 * e suporte a IDEs (sem alterar runtime).
 */

/**
 * @typedef {Object} OrderShape
 * @property {number} id
 * @property {string} customerName
 * @property {Array<string>} items
 * @property {string} status
 * @property {number} createdAt
 * @property {number|null} readyAt
 * @property {number|null} pickedAt
 * @property {Array<{status:string,ts:number}>} history
 */

/**
 * Snapshot retornado por `Restaurant#getStatus()`
 * @typedef {Object} StatusSnapshot
 * @property {number} waitingToPlace
 * @property {number|null} currentTaking
 * @property {number|null} currentPreparing
 * @property {Array<number>} waitingOrders
 * @property {number} waitingOrdersCount
 * @property {number|null} currentPickup
 * @property {number} servingLineCount
 * @property {number|null} simulationEndsAt
 * @property {{ordersPlaced:number,ordersPrepared:number,ordersPickedUp:number}} stats
 */

/**
 * Options passadas para `Restaurant#startSimulation`.
 * @typedef {Object} SimulationOptions
 * @property {number} [cookTickMs]
 * @property {number} [customerIntervalMs]
 * @property {number} [orderTakerMs]
 * @property {number} [deliveryDelayMs]
 * @property {number} [simulationDurationMs]
 */
