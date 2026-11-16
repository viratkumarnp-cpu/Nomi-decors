const app = require('../server.js');

console.log('api/index.js loaded, ready is', typeof app.ready);

module.exports = async (req, res) => {
  try {
    await app.ready;
    app(req, res);
  } catch (e) {
    console.error('Handler error:', e && e.stack);
    if (!res.headersSent) res.status(500).send('Error: ' + (e && e.message));
  }
};