const orderController = require("../controllers/orderController");
const orderService = require("../services/orderService");

jest.mock("../services/orderService");

describe("orderController", () => {
  let req;
  let res;

  beforeEach(() => {
    req = {
      body: {},
      params: {}
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    jest.clearAllMocks();
  });

  describe("createOrder", () => {
    test("should return 400 if required fields are missing", async () => {
      req.body = { customerName: "John" };

      await orderController.createOrder(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: "customerName, product, quantity, and totalPrice are required."
      });
    });

    test("should return 400 if quantity or totalPrice <= 0", async () => {
      req.body = {
        customerName: "John",
        product: "Laptop",
        quantity: 0,
        totalPrice: 100
      };

      await orderController.createOrder(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: "quantity and totalPrice must be greater than 0."
      });
    });

    test("should create an order successfully", async () => {
      req.body = {
        customerName: "John",
        product: "Laptop",
        quantity: 2,
        totalPrice: 1000
      };

      const mockOrder = {
        id: 1,
        customerName: "John",
        product: "Laptop",
        quantity: 2,
        totalPrice: 1000,
        status: "Pending",
        createdAt: "2026-04-19T00:00:00.000Z"
      };

      orderService.createOrder.mockResolvedValue(mockOrder);

      await orderController.createOrder(req, res);

      expect(orderService.createOrder).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Order created successfully.",
          order: mockOrder
        })
      );
    });
  });

  describe("getAllOrders", () => {
    test("should return all orders", async () => {
      const mockOrders = [{ id: 1 }, { id: 2 }];
      orderService.getAllOrders.mockResolvedValue(mockOrders);

      await orderController.getAllOrders(req, res);

      expect(orderService.getAllOrders).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockOrders);
    });
  });

  describe("getOrderById", () => {
    test("should return 404 if order not found", async () => {
      req.params.id = "999";
      orderService.getOrderById.mockResolvedValue(null);

      await orderController.getOrderById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: "Order not found." });
    });

    test("should return an order if found", async () => {
      req.params.id = "1";
      const mockOrder = { id: 1, customerName: "John" };
      orderService.getOrderById.mockResolvedValue(mockOrder);

      await orderController.getOrderById(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockOrder);
    });
  });

  describe("updateOrderStatus", () => {
    test("should return 400 if status is missing", async () => {
      req.params.id = "1";
      req.body = {};

      await orderController.updateOrderStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: "status is required." });
    });

    test("should return 400 if status is invalid", async () => {
      req.params.id = "1";
      req.body = { status: "Unknown" };

      await orderController.updateOrderStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: "Invalid status. Allowed values: Pending, Shipped, Delivered, Cancelled"
      });
    });

    test("should return 404 if order does not exist", async () => {
      req.params.id = "999";
      req.body = { status: "Shipped" };
      orderService.getOrderById.mockResolvedValue(null);

      await orderController.updateOrderStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: "Order not found." });
    });

    test("should update order status successfully", async () => {
      req.params.id = "1";
      req.body = { status: "Delivered" };

      orderService.getOrderById.mockResolvedValue({ id: 1, status: "Pending" });
      orderService.updateOrderStatus.mockResolvedValue({ id: 1, status: "Delivered" });

      await orderController.updateOrderStatus(req, res);

      expect(orderService.updateOrderStatus).toHaveBeenCalledWith("1", "Delivered");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Order status updated successfully.",
        order: { id: 1, status: "Delivered" }
      });
    });
  });

  describe("deleteOrder", () => {
    test("should return 404 if order does not exist", async () => {
      req.params.id = "999";
      orderService.getOrderById.mockResolvedValue(null);

      await orderController.deleteOrder(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: "Order not found." });
    });

    test("should delete order successfully", async () => {
      req.params.id = "1";
      orderService.getOrderById.mockResolvedValue({ id: 1 });
      orderService.deleteOrder.mockResolvedValue();

      await orderController.deleteOrder(req, res);

      expect(orderService.deleteOrder).toHaveBeenCalledWith("1");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Order deleted successfully."
      });
    });
  });
});