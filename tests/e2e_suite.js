/**
 * End-to-End System Test Suite for Developer-First AI Agent Builder (AgentForge)
 * Verifies backend REST API endpoints, Python AST validation, Lyzr translation engine,
 * agent deployment snippets, and interactive chat inference.
 */

const http = require("http");

const BASE_URL = "http://localhost:5000";

function makeRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const postData = body ? JSON.stringify(body) : null;

    const reqOptions = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        "Content-Type": "application/json",
        ...(postData ? { "Content-Length": Buffer.byteLength(postData) } : {}),
        ...headers,
      },
    };

    const req = http.request(reqOptions, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, body: json });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on("error", (err) => reject(err));
    if (postData) req.write(postData);
    req.end();
  });
}

async function runE2ESuite() {
  console.log("\n========================================================");
  console.log("🚀 STARTING E2E INTEGRATION TEST SUITE FOR AGENTFORGE");
  console.log("========================================================\n");

  let passed = 0;
  let failed = 0;

  const assert = (condition, testName) => {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failed++;
    }
  };

  try {
    // 1. Healthcheck Endpoint Test
    console.log("--- 1. Backend Server & Health Check ---");
    const health = await makeRequest("GET", "/api/health");
    assert(health.status === 200 && health.body.status === "ok", "GET /api/health returns HTTP 200 & status ok");

    // 2. Preset Templates Endpoint Test
    console.log("\n--- 2. Preset Agent Templates ---");
    const templates = await makeRequest("GET", "/api/templates");
    assert(templates.status === 200 && Array.isArray(templates.body.templates), "GET /api/templates returns array of prebuilt templates");
    assert(templates.body.templates.length >= 4, "At least 4 prebuilt templates available");

    // 3. AST Validation Test
    console.log("\n--- 3. Python AST Validation ---");
    const samplePython = `
AGENT_NAME = "E2E Customer Support Agent"
ROLE = "Senior Customer Success Specialist"
GOAL = "Assist users with queries"
INSTRUCTIONS = """Maintain a polite, professional, and empathetic tone."""
MODEL = {"provider": "openai", "name": "gpt-4o"}
`;
    const validateRes = await makeRequest("POST", "/api/python/validate", { code: samplePython });
    assert(validateRes.status === 200 && validateRes.body.valid === true, "POST /api/python/validate accepts valid DSL spec");
    assert(validateRes.body.meta.agentName === "E2E Customer Support Agent", "Extracted agent name matches spec");

    // Security check
    const hackerPython = `eval("import os; os.system('rm -rf /')")`;
    const hackerRes = await makeRequest("POST", "/api/python/validate", { code: hackerPython });
    assert(hackerRes.status === 422 && hackerRes.body.valid === false, "POST /api/python/validate rejects eval calls");

    // 4. Python-to-Lyzr Translation Test
    console.log("\n--- 4. Python DSL to Lyzr JSON Payload Conversion ---");
    const convertRes = await makeRequest("POST", "/api/python/convert", { code: samplePython });
    assert(convertRes.status === 200 && convertRes.body.success === true, "POST /api/python/convert translates DSL payload");
    assert(convertRes.body.lyzrPayload.name === "E2E Customer Support Agent", "Lyzr payload name correctly mapped");
    assert(convertRes.body.lyzrPayload.provider_id === "openai", "Lyzr payload provider correctly mapped");

    // 5. Agent Deployment Snippet Test
    console.log("\n--- 5. Agent Deployment Snippet Generation ---");
    const deployRes = await makeRequest("POST", "/api/agent/deploy", {
      agentId: convertRes.body.agentId,
      agentName: "E2E Customer Support Agent",
    });
    assert(deployRes.status === 200 && deployRes.body.success === true, "POST /api/agent/deploy succeeds");
    assert(typeof deployRes.body.curlSnippet === "string" && deployRes.body.curlSnippet.includes("curl.exe"), "cURL snippet generated");

    // 6. Interactive Chat Inference Test
    console.log("\n--- 6. Interactive Agent Chat Inference ---");
    const chatRes = await makeRequest("POST", "/api/chat", {
      message: "How do I request a refund for my order?",
      agentName: "E2E Customer Support Agent",
      agentConfig: {
        role: "Senior Support Specialist",
        modelName: "gpt-4o",
      },
    });
    assert(chatRes.status === 200 && chatRes.body.success === true, "POST /api/chat responds successfully");
    assert(typeof chatRes.body.reply === "string" && chatRes.body.reply.length > 10, "Chat agent returns non-empty response");

    console.log("\n========================================================");
    console.log(`📊 E2E TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log("========================================================\n");

    if (failed > 0) process.exit(1);
  } catch (err) {
    console.error("E2E Test Execution Error:", err);
    process.exit(1);
  }
}

runE2ESuite();
