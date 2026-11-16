const app = require('../server.js');

module.exports = async (req, res) => {
  try {
    await app.ready;
    app(req, res);
  } catch (e) {
    console.error('Handler error:', e && e.stack);
    if (!res.headersSent) res.status(500).send('Error: ' + (e && e.message));
  }
};