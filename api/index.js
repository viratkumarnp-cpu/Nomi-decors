const app = require('../server.js');

module.exports = async (req, res) => {
  await app.ready;
  return app(req, res);
};