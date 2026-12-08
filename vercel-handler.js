'use strict';
const { handle } = require('./server');
module.exports = async function vercelHandler(req, res) {
  try {
    await handle(req, res);
  } catch (error) {
    if (!res.headersSent) {
      const status = error.status || 500;
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ error: status === 500 ? 'The request could not be completed.' : error.message }));
    } else res.destroy();
  }
};
