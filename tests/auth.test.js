import request from "supertest";
import app from "../src/server.js";

describe("Auth API", () => {
  const testEmail = `user_${Date.now()}@example.com`;
  const password = "123456";

  it("should register a user", async () => {
    const res = await request(app).post("/api/auth/register").send({
      email: testEmail,
      password,
      name: "Test User"
    });

    expect(res.statusCode).toBe(201);
  });

  it("should login a user", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: testEmail,
      password
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");
  });
});
