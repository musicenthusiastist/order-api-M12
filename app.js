const express = require("express");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Order Management API is running." });
});

app.use("/", orderRoutes);

module.exports = app;