require('dd-trace').init({
  logInjection: true
});

const express = require('express');
const StatsD = require('hot-shots');

const app = express();
const port = 3000;

const dogstatsd = new StatsD({
  host: process.env.DD_AGENT_HOST || 'localhost',
  port: 8125
});

app.get('/health', (req, res) => {
  res.send("OK");
});

app.get('/users', (req, res) => {
  dogstatsd.increment('demo.users.request');
  res.json({ users: ["Alice", "Bob"] });
});

app.get('/orders', (req, res) => {
  dogstatsd.increment('demo.orders.request');
  res.json({ orderId: "order-123" });
});

app.get('/slow', async (req, res) => {
  await new Promise(resolve => setTimeout(resolve, 3000));
  res.send("Slow response");
});

app.get('/error', (req, res) => {
  dogstatsd.increment('demo.errors');
  res.status(500).send("Simulated error");
});

app.listen(port, () => {
  console.log(`App running on port ${port}`);
});
