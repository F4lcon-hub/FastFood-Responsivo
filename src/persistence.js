/**
 * src/persistence.js
 * Helpers simples para persistência baseada em arquivo (JSON).
 *
 * Implementa operações mínimas usadas pela simulação:
 * - readAll(): retorna array de pedidos persistidos
 * - writeAll(list): sobrescreve o arquivo com a lista passada
 * - saveOrUpdate(orderObj): atualiza ou adiciona um registro
 *
 * Observações:
 * - Projetado para simplicidade: leitura/escrita síncrona em um único arquivo
 * - Não é adequado para produção concorrente multi-processo
 */

const fs = require('fs');
const path = require('path');
const DATA_FILE = path.join(__dirname, '..', 'data', 'orders.json');

/**
 * Lê todos os registros persistidos (arquivo JSON) e retorna array.
 * @returns {Array<Object>} lista de pedidos serializados
 */
function readAll() {
  try {
    const raw = require('fs').readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (e) { return []; }
}

/**
 * Escreve toda a lista no arquivo (sobrescreve).
 * @param {Array<Object>} list - lista serializada de pedidos
 */
function writeAll(list) {
  try {
    require('fs').writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch (e) { /* swallow */ }
}

/**
 * Atualiza ou adiciona um registro serializado (por id) no arquivo.
 * @param {Object} orderObj - objeto serializado do pedido
 */
function saveOrUpdate(orderObj) {
  const list = readAll();
  const idx = list.findIndex(x => x.id === orderObj.id);
  if (idx >= 0) list[idx] = orderObj; else list.push(orderObj);
  writeAll(list);
}

/**
 * Limpa o arquivo de persistência (útil para testes)
 */
function clear() { writeAll([]); }

module.exports = { readAll, writeAll, saveOrUpdate, clear };
