function extractValue(code, patterns) {
  for (const p of patterns) {
    const m = code.match(p);
    if (m) return m[1].trim();
  }
  return null;
}

function extractInstructions(code) {
  const triple = code.match(/INSTRUCTIONS\s*=\s*"""([\s\S]*?)"""/);
  if (triple) return triple[1].trim();
  const single = code.match(/INSTRUCTIONS\s*=\s*["']([^"']+)["']/);
  if (single) return single[1].trim();
  const lower = code.match(/instructions\s*=\s*["']([^"']+)["']/);
  if (lower) return lower[1].trim();
  return null;
}

function translateToLyzrPayload(pythonCode) {
  const agentName = extractValue(pythonCode, [
    /AGENT_NAME\s*=\s*["']([^"']+)["']/,
    /studio\.create_agent\(\s*[\s\S]*?name\s*=\s*["']([^"']+)["']/,
    /REQUIREMENTS\s*=\s*\{[^}]*"agent_name"\s*:\s*["']([^"']+)["']/,
    /name\s*=\s*["']([^"']+)["']/,
  ]) || "Custom Agent";

  const role = extractValue(pythonCode, [
    /ROLE\s*=\s*["']([^"']+)["']/,
    /role\s*=\s*["']([^"']+)["']/,
    /studio\.create_agent\(\s*[\s\S]*?role\s*=\s*([A-Za-z0-9_\s]+)/,
  ]) || "Specialized assistant";

  const goal = extractValue(pythonCode, [
    /GOAL\s*=\s*["']([^"']+)["']/,
    /goal\s*=\s*["']([^"']+)["']/,
  ]) || "Resolve user requests";

  const instructions = extractInstructions(pythonCode) || "";

  const provider = extractValue(pythonCode, [
    /MODEL\s*=\s*\{[^}]*"provider"\s*:\s*["']([^"']+)["']/,
    /provider\s*=\s*["']([^"']+)["']/,
    /studio\.create_agent\(\s*[\s\S]*?provider\s*=\s*["']([^"']+)["']/,
  ]) || "openai";

  const model = extractValue(pythonCode, [
    /MODEL\s*=\s*\{[^}]*"name"\s*:\s*["']([^"']+)["']/,
    /model\s*=\s*["']([^"']+)["']/,
    /studio\.create_agent\(\s*[\s\S]*?model\s*=\s*["']([^"']+)["']/,
  ]) || provider;

  const tempMatch = pythonCode.match(/["']?temperature["']?\s*:\s*([\d.]+)/);
  const temperature = tempMatch ? parseFloat(tempMatch[1]) : 0.2;

  return {
    name: agentName,
    agent_role: role,
    agent_goal: goal,
    agent_instructions: instructions,
    provider_id: provider,
    model,
    temperature,
    top_p: 1.0,
  };
}

module.exports = { translateToLyzrPayload };
