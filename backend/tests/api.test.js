const request = require("supertest");
const app = require("../src/index");

describe("HiDevs Agent Builder Backend REST API Endpoints", () => {
  test("GET /api/health returns system status", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.server).toBe("HiDevs Agent Builder Express Backend");
  });

  test("GET /api/templates returns preset working agent templates", async () => {
    const res = await request(app).get("/api/templates");
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.templates)).toBe(true);
    expect(res.body.templates.length).toBeGreaterThanOrEqual(4);
    expect(res.body.templates[0]).toHaveProperty("id");
    expect(res.body.templates[0]).toHaveProperty("pythonCode");
  });

  test("POST /api/python/validate verifies valid Python DSL", async () => {
    const pythonCode = `
AGENT_NAME = "Customer Support Agent"
ROLE = "Senior Support Specialist"
GOAL = "Assist users with queries"
`;
    const res = await request(app)
      .post("/api/python/validate")
      .send({ code: pythonCode });
    
    expect(res.statusCode).toBe(200);
    expect(res.body.valid).toBe(true);
    expect(res.body.meta.agentName).toBe("Customer Support Agent");
  });

  test("POST /api/python/validate rejects prohibited eval code", async () => {
    const pythonCode = `
AGENT_NAME = "Hacker Agent"
eval("print('hack')")
`;
    const res = await request(app)
      .post("/api/python/validate")
      .send({ code: pythonCode });
    
    expect(res.statusCode).toBe(422);
    expect(res.body.valid).toBe(false);
    expect(res.body.error).toMatch(/prohibited/i);
  });

  test("POST /api/python/convert translates Python DSL to Lyzr payload", async () => {
    const pythonCode = `
AGENT_NAME = "Code Reviewer"
ROLE = "Principal Auditor"
GOAL = "Audit code quality"
INSTRUCTIONS = """Analyze pull requests for security vulnerabilities."""
MODEL = {"provider": "openai", "name": "gpt-4o"}
`;
    const res = await request(app)
      .post("/api/python/convert")
      .send({ code: pythonCode });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.lyzrPayload).toBeDefined();
    expect(res.body.lyzrPayload.name).toBe("Code Reviewer");
    expect(res.body.lyzrPayload.agent_role).toBe("Principal Auditor");
  });

  test("POST /api/agent/deploy returns deployment configuration snippet", async () => {
    const res = await request(app)
      .post("/api/agent/deploy")
      .send({ agentId: "lyzr_agent_test123", agentName: "Test Agent" });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.endpointUrl).toBeDefined();
    expect(res.body.curlSnippet).toBeDefined();
  });

  test("POST /api/chat responds to prompt", async () => {
    const res = await request(app)
      .post("/api/chat")
      .send({
        message: "Hello, test agent!",
        agentName: "Test Agent",
        agentConfig: { role: "Tester", modelName: "gpt-4o" }
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.reply).toBeDefined();
    expect(res.body.sender).toBe("agent");
  });
});
