import request from "supertest";
import app from "../src/server.js";

let token;

beforeAll(async () => {
  // 1️⃣ Register test user
  await request(app).post("/api/auth/register").send({
    email: "filetest@example.com",
    password: "123456",
    name: "File Test User"
  });

  // 2️⃣ Login to get token
  const loginRes = await request(app).post("/api/auth/login").send({
    email: "filetest@example.com",
    password: "123456"
  });

  token = loginRes.body.token;
});

describe("Files API", () => {
  it("should list files", async () => {
    const res = await request(app)
      .get("/api/files")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
  });
});

