const express = require("express");
const router = express.Router();
const { validatePythonDSL } = require("../utils/astValidator");
const { translateToLyzrPayload } = require("../utils/lyzrTranslator");
const { AGENT_TEMPLATES } = require("../utils/templates");

// ─── Pre-loaded API keys from .env ───────────────────────────────────────────
const LYZR_KEY     = process.env.LYZR_API_KEY     || "";
const GEMINI_KEY   = process.env.GEMINI_API_KEY   || "";
const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY || "";
const ELEVENLABS_KEY = process.env.ELEVENLABS_API_KEY || "";

// ─── Healthcheck ──────────────────────────────────────────────────────────────
router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    server: "AgentForge Express Backend",
    lyzrConnected: !!LYZR_KEY,
    geminiConnected: !!GEMINI_KEY,
    openrouterConnected: !!OPENROUTER_KEY,
    timestamp: new Date().toISOString(),
  });
});

// ─── Templates ───────────────────────────────────────────────────────────────
router.get("/templates", (req, res) => {
  res.json({ success: true, templates: AGENT_TEMPLATES });
});

// ─── AST Validation ──────────────────────────────────────────────────────────
const handleValidate = (req, res) => {
  const { code } = req.body;
  const result = validatePythonDSL(code || "");
  if (!result.valid) {
    return res.status(422).json({ valid: false, error: result.error });
  }
  return res.json({ valid: true, meta: result.extractedMeta });
};
router.post("/validate-dsl", handleValidate);
router.post("/python/validate", handleValidate);

// ─── Python → Lyzr Payload Converter ─────────────────────────────────────────
const handleConvert = async (req, res) => {
  const { code } = req.body;
  // Always use pre-loaded LYZR key
  const effectiveApiKey = LYZR_KEY;

  const astCheck = validatePythonDSL(code || "");
  if (!astCheck.valid) {
    return res.status(422).json({ success: false, error: astCheck.error });
  }

  const lyzrPayload = translateToLyzrPayload(code);

  if (effectiveApiKey && effectiveApiKey.trim()) {
    try {
      const response = await fetch("https://agent-prod.studio.lyzr.ai/v3/agents/", {
        method: "POST",
        headers: {
          "x-api-key": effectiveApiKey.trim(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(lyzrPayload),
      });
      const data = await response.json();
      console.log("Lyzr Create Agent →", response.status, JSON.stringify(data).substring(0, 400));

      if (response.ok && (data.agent_id || data.id)) {
        return res.json({
          success: true,
          agentId: data.agent_id || data.id,
          agentName: lyzrPayload.name,
          agentRole: lyzrPayload.agent_role,
          status: "Active & Live (Lyzr Cloud)",
          lyzrPayload,
          rawLyzrResponse: data,
          createdAt: new Date().toISOString(),
          message: `Agent '${lyzrPayload.name}' deployed to Lyzr Cloud.`,
        });
      } else {
        console.warn("Lyzr Create Agent failed:", response.status, JSON.stringify(data));
        // Fall through to simulation
      }
    } catch (err) {
      console.warn("Lyzr Create Agent network error:", err.message);
      // Fall through to simulation
    }
  }

  // Simulation fallback
  const agentId = "af_" + Math.random().toString(36).substring(2, 10);
  return res.json({
    success: true,
    agentId,
    agentName: lyzrPayload.name,
    agentRole: lyzrPayload.agent_role,
    status: "Active & Ready (Simulation)",
    lyzrPayload,
    createdAt: new Date().toISOString(),
    message: `Agent '${lyzrPayload.name}' compiled and registered (Simulation Mode).`,
  });
};
router.post("/generate-agent", handleConvert);
router.post("/python/convert", handleConvert);

// ─── Deploy Agent ─────────────────────────────────────────────────────────────
const handleDeploy = async (req, res) => {
  const { agentId, agentName } = req.body;
  const name = agentName || "agent";
  const effectiveId = agentId || "af_agent_active";
  const userApiKey = LYZR_KEY;
  const isRealAgent = effectiveId && !effectiveId.startsWith("af_") && userApiKey;

  if (!isRealAgent) {
    const endpointUrl = "https://agent-prod.studio.lyzr.ai/v3/inference/chat/";
    return res.json({
      success: true,
      agentId: effectiveId,
      agentName: name,
      environment: "Simulation",
      endpointUrl,
      curlSnippet: `$body = '{"user_id":"user_123","agent_id":"${effectiveId}","session_id":"session_abc","message":"Hello Agent"}'\ncurl.exe -X POST "${endpointUrl}" -H "x-api-key: ${userApiKey || 'YOUR_KEY'}" -H "Content-Type: application/json" -d $body`,
      jsSnippet: `import { Studio } from "lyzr-adk";\nconst studio = new Studio({ apiKey: "${userApiKey || 'YOUR_KEY'}" });\nconst res = await studio.runAgent({ agentId: "${effectiveId}", message: "Hello" });`,
      deployedAt: new Date().toISOString(),
      message: "Agent ready for interactive testing (Simulation Mode).",
    });
  }

  try {
    const agentRes = await fetch(`https://agent-prod.studio.lyzr.ai/v3/agents/${effectiveId}`, {
      method: "GET",
      headers: { "x-api-key": userApiKey.trim(), "Content-Type": "application/json" },
    });
    if (agentRes.ok) {
      const agentData = await agentRes.json();
      const endpointUrl = "https://agent-prod.studio.lyzr.ai/v3/inference/chat/";
      return res.json({
        success: true,
        agentId: effectiveId,
        agentName: agentData.name || name,
        environment: "Production (Lyzr Cloud)",
        endpointUrl,
        curlSnippet: `$body = '{"user_id":"user_123","agent_id":"${effectiveId}","session_id":"session_abc","message":"Hello Agent"}'\ncurl.exe -X POST "${endpointUrl}" -H "x-api-key: ${userApiKey}" -H "Content-Type: application/json" -d $body`,
        jsSnippet: `import { Studio } from "lyzr-adk";\nconst studio = new Studio({ apiKey: "${userApiKey}" });\nconst res = await studio.runAgent({ agentId: "${effectiveId}", message: "Hello" });`,
        deployedAt: new Date().toISOString(),
        agentDetails: agentData,
        message: `Agent '${agentData.name || name}' is live on Lyzr Cloud.`,
      });
    }
    return res.status(404).json({ success: false, error: `Agent ${effectiveId} not found on Lyzr.` });
  } catch (err) {
    return res.status(502).json({ success: false, error: `Failed to verify agent: ${err.message}` });
  }
};
router.post("/deploy-agent", handleDeploy);
router.post("/agent/deploy", handleDeploy);

// ─── Interactive Chat ─────────────────────────────────────────────────────────
router.post("/chat", async (req, res) => {
  const { message, agentConfig, agentName, agentId, provider } = req.body;
  const prompt    = message || "Hello";
  const name      = agentName || agentConfig?.agentName || "Agent";
  const role      = agentConfig?.role || "Specialized assistant";
  const instructions = agentConfig?.instructions || "";
  const tools     = agentConfig?.tools || [];
  const modelName = agentConfig?.modelName || "gpt-4o";
  const agentProvider = provider || agentConfig?.provider || "openai";

  // ── 1. Try Lyzr Cloud inference (real deployed agent) ──────────────────────
  if (LYZR_KEY && agentId && !agentId.startsWith("af_")) {
    try {
      const response = await fetch("https://agent-prod.studio.lyzr.ai/v3/inference/chat/", {
        method: "POST",
        headers: { "x-api-key": LYZR_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: "agentforge_user",
          agent_id: agentId,
          session_id: "af_session_" + Date.now(),
          message: prompt,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        return res.json({
          success: true,
          reply: data.response || data.reply || data.message || JSON.stringify(data),
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          source: "lyzr_cloud",
        });
      }
    } catch (err) {
      console.warn("Lyzr Cloud chat failed, trying OpenRouter:", err.message);
    }
  }

  // ── 2. Try OpenRouter (works for openrouter, openai, anthropic, gemini) ────
  if (OPENROUTER_KEY) {
    // Map provider+model to OpenRouter model id
    const orModelMap = {
      openai: { "gpt-4o": "openai/gpt-4o", "gpt-4o-mini": "openai/gpt-4o-mini", "gpt-4-turbo": "openai/gpt-4-turbo" },
      anthropic: { "claude-3-5-sonnet": "anthropic/claude-3.5-sonnet", "claude-3-haiku": "anthropic/claude-3-haiku", "claude-opus-4": "anthropic/claude-opus-4" },
      google: { "gemini-2.0-flash": "google/gemini-2.0-flash-001", "gemini-1.5-pro": "google/gemini-pro-1.5", "gemini-flash-1.5": "google/gemini-flash-1.5" },
      openrouter: { "mixtral-8x7b": "mistralai/mixtral-8x7b-instruct", "llama-3-70b": "meta-llama/llama-3-70b-instruct", "qwen-2.5-72b": "qwen/qwen-2.5-72b-instruct" },
    };
    const orModel = (orModelMap[agentProvider] || {})[modelName] || "openai/gpt-4o";

    try {
      const systemPrompt = `You are ${name}, a ${role}.\n\n${instructions}\n\nActive Tools: ${tools.join(", ") || "None"}`;
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://agentforge.ai",
          "X-Title": "AgentForge",
        },
        body: JSON.stringify({
          model: orModel,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user",   content: prompt },
          ],
          max_tokens: 600,
          temperature: 0.4,
        }),
      });
      const data = await response.json();
      if (response.ok && data.choices?.[0]?.message?.content) {
        return res.json({
          success: true,
          reply: data.choices[0].message.content,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          source: "openrouter",
          model: orModel,
        });
      }
      console.warn("OpenRouter response error:", JSON.stringify(data).substring(0, 300));
    } catch (err) {
      console.warn("OpenRouter chat failed:", err.message);
    }
  }

  // ── 3. Try Gemini directly ───────────────────────────────────────────────────
  if (GEMINI_KEY && agentProvider === "google") {
    try {
      const geminiPrompt = `You are ${name}, a ${role}.\n\n${instructions}\n\nUser: ${prompt}`;
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: geminiPrompt }] }] }),
        }
      );
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return res.json({
          success: true,
          reply: text,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          source: "gemini",
        });
      }
    } catch (err) {
      console.warn("Gemini chat failed:", err.message);
    }
  }

  // ── 4. Intelligent simulation fallback ───────────────────────────────────────
  const simReplies = [
    `As ${name}, I'm here to help! Based on your question about "${prompt.substring(0, 40)}...", here's what I can offer based on my configured role as ${role}.`,
    `Great question! As your ${role}, I've analyzed your request. My instructions guide me to provide accurate, helpful responses while maintaining focus on ${agentConfig?.goal || "assisting you effectively"}.`,
    `I understand you're asking about "${prompt.substring(0, 35)}". Using my ${modelName} reasoning capabilities and the ${tools.length > 0 ? `connected ${tools.join(", ")} tools` : "available context"}, I can provide you with a comprehensive response.`,
  ];
  const simReply = simReplies[Math.floor(Math.random() * simReplies.length)];

  return res.json({
    success: true,
    reply: simReply,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    source: "simulation",
  });
});

module.exports = router;
