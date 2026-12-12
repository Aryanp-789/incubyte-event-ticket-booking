const request = require("supertest");
const app = require("../src/app");
describe("Health endpoint", () => {
  it("returns API status", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
  });
});
