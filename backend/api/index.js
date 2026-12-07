// Vercel serverless entry: the same Express app as `npm start`, without app.listen().
// The MongoDB connection is opened once per warm instance and reused.
const { createApp } = require("../dist/app");
const { connectDb } = require("../dist/config/db");

const app = createApp();
let ready = null;

module.exports = async (req, res) => {
  try {
    ready = ready ?? connectDb();
    await ready;
  } catch (err) {
    ready = null; // try again on the next request
    res.statusCode = 503;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "ServiceUnavailable", message: "Database is not reachable. Try again shortly." }));
    return;
  }
  return app(req, res);
};
