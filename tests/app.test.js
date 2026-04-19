const request = require("supertest");
const app = require("../app");

describe("App routes", () => {
  test("GET / should return API running message", async () => {
    const res = await request(app).get("/");

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({
      message: "Order Management API is running."
    });
  });
});