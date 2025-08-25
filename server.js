/**
 * server.js
 * Entrypoint que inicializa o servidor HTTP Express escutando a variável de ambiente PORT
 * ou 3000 por padrão.
 *
 * Observações:
 * - Importa `app` de `app.js` e chama app.listen
 * - Em ambiente de desenvolvimento, reiniciar o processo é esperado quando alterar
 *   código (nodemon recomendado)
 */

const { app } = require('./app');

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server rodando em http://localhost:${PORT}`));
