const orderService = require("../services/orderService");

function simulatePayment() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve("Payment processed successfully.");
    }, 1500);
  });
}

async function createOrder(req, res) {
  try {
    const { customerName, product, quantity, totalPrice } = req.body;

    if (
      !customerName ||
      !product ||
      quantity === undefined ||
      quantity === null ||
      totalPrice === undefined ||
      totalPrice === null
    ) {
      return res.status(400).json({
        error: "customerName, product, quantity, and totalPrice are required."
      });
    }

    if (quantity <= 0 || totalPrice <= 0) {
      return res.status(400).json({
        error: "quantity and totalPrice must be greater than 0."
      });
    }

    const paymentMessage = await simulatePayment();
    const createdAt = new Date().toISOString();

    const newOrder = await orderService.createOrder({
      customerName,
      product,
      quantity,
      totalPrice,
      createdAt
    });

    res.status(201).json({
      message: "Order created successfully.",
      payment: paymentMessage,
      order: newOrder
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getAllOrders(req, res) {
  try {
    const orders = await orderService.getAllOrders();
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getOrderById(req, res) {
  try {
    const order = await orderService.getOrderById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;
    const allowedStatuses = ["Pending", "Shipped", "Delivered", "Cancelled"];

    if (!status) {
      return res.status(400).json({ error: "status is required." });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Allowed values: ${allowedStatuses.join(", ")}`
      });
    }

    const existingOrder = await orderService.getOrderById(req.params.id);

    if (!existingOrder) {
      return res.status(404).json({ error: "Order not found." });
    }

    const updatedOrder = await orderService.updateOrderStatus(req.params.id, status);

    res.status(200).json({
      message: "Order status updated successfully.",
      order: updatedOrder
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function deleteOrder(req, res) {
  try {
    const existingOrder = await orderService.getOrderById(req.params.id);

    if (!existingOrder) {
      return res.status(404).json({ error: "Order not found." });
    }

    await orderService.deleteOrder(req.params.id);

    res.status(200).json({ message: "Order deleted successfully." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder
};