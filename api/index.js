const app = require('../server.js');

module.exports = async (req, res) => {
  try {
    await app.ready;
    return app(req, res);
  } catch (e) {
    console.error('Ready error:', e);
    res.status(500).send('Startup error: ' + (e && e.message));
  }
};