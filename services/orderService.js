const { runQuery, getQuery, allQuery } = require("../db");

async function createOrder(orderData) {
  const { customerName, product, quantity, totalPrice, createdAt } = orderData;

  const result = await runQuery(
    `INSERT INTO orders (customerName, product, quantity, totalPrice, status, createdAt)
     VALUES (?, ?, ?, ?, 'Pending', ?)`,
    [customerName, product, quantity, totalPrice, createdAt]
  );

  return await getQuery(`SELECT * FROM orders WHERE id = ?`, [result.lastID]);
}

async function getAllOrders() {
  return await allQuery(`SELECT * FROM orders`);
}

async function getOrderById(id) {
  return await getQuery(`SELECT * FROM orders WHERE id = ?`, [id]);
}

async function updateOrderStatus(id, status) {
  await runQuery(`UPDATE orders SET status = ? WHERE id = ?`, [status, id]);
  return await getQuery(`SELECT * FROM orders WHERE id = ?`, [id]);
}

async function deleteOrder(id) {
  return await runQuery(`DELETE FROM orders WHERE id = ?`, [id]);
}

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder
};