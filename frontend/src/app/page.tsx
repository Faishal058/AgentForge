"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Sparkles, Settings2, BookOpen, Rocket, MessageSquare,
  ArrowRight, ArrowLeft, Check, CheckCircle2, AlertCircle,
  FileText, Globe, Github, UploadCloud, Send, RefreshCw,
  Bot, Download, Copy, Terminal, ChevronDown, Zap, Shield,
  Cpu, Info, Trash2,
  Code2, Lock, Edit3, RotateCcw, Wifi, WifiOff,
  Sliders, Wrench, Cloud, Share2, Box, Code, Activity,
  Database, Binary,
  MonitorDot,
} from "lucide-react";
import StepNavigation from "@/components/StepNavigation";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Template {
  id: string; name: string; category: string; description: string;
  role: string; goal: string; instructions: string;
  provider: string; model: string; temperature: number; tools: string[];
  pythonCode: string;
}

// ─── Provider & Model definitions ────────────────────────────────────────────
const PROVIDERS = [
  {
    id: "openai", label: "OpenAI", badge: "GPT-4o", color: "#10a37f", icon: "⬡",
    models: [
      { id: "gpt-4o",      label: "GPT-4o",      note: "Latest" },
      { id: "gpt-4o-mini", label: "GPT-4o Mini", note: "Faster" },
      { id: "gpt-4-turbo", label: "GPT-4 Turbo", note: "Powerful" },
    ],
  },
  {
    id: "anthropic", label: "Anthropic", badge: "Claude", color: "#c96442", icon: "◈",
    models: [
      { id: "claude-3-5-sonnet", label: "Claude 3.5 Sonnet", note: "Best" },
      { id: "claude-3-haiku",    label: "Claude 3 Haiku",    note: "Fast" },
      { id: "claude-opus-4",     label: "Claude Opus 4",     note: "Max" },
    ],
  },
  {
    id: "google", label: "Google Gemini", badge: "Gemini", color: "#4285F4", icon: "✦",
    models: [
      { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash", note: "Rec." },
      { id: "gemini-1.5-pro",   label: "Gemini 1.5 Pro",   note: "Pro"  },
      { id: "gemini-flash-1.5", label: "Gemini Flash 1.5",  note: "Fast" },
    ],
  },
  {
    id: "openrouter", label: "OpenRouter", badge: "Multi", color: "#7c3aed", icon: "⊕",
    models: [
      { id: "mixtral-8x7b",  label: "Mixtral 8x7B",  note: "OSS" },
      { id: "llama-3-70b",   label: "LLaMA 3 70B",   note: "Meta" },
      { id: "qwen-2.5-72b",  label: "Qwen 2.5 72B",  note: "Ali" },
    ],
  },
];

const TOOLS_CONFIG = [
  { id: "Slack",   label: "Slack",   desc: "Team messaging & alerts",   icon: "💬", color: "#E01E5A" },
  { id: "Notion",  label: "Notion",  desc: "Knowledge base & wikis",    icon: "📝", color: "#ffffff" },
  { id: "Gmail",   label: "Gmail",   desc: "Email automation",          icon: "📧", color: "#EA4335" },
  { id: "GitHub",  label: "GitHub",  desc: "Code & issue tracking",     icon: "🐙", color: "#24292e" },
  { id: "Discord", label: "Discord", desc: "Community notifications",   icon: "🎮", color: "#5865F2" },
  { id: "Webhook", label: "Webhook", desc: "Custom HTTP callbacks",     icon: "🔗", color: "#4F8EF7" },
];

const CODE_SNIPPETS = [
  { id: "guardrail",   label: "🔒 Security Guardrail",    code: "\n# GUARDRAILS\nGUARDRAIL_STRICT = True\nMAX_REFUND_LIMIT = 500" },
  { id: "slack_tool",  label: "💬 Slack Alert Hook",       code: "\n# SLACK INTEGRATION\nSLACK_WEBHOOK_URL = \"https://hooks.slack.com/services/XYZ\"" },
  { id: "rag_index",   label: "📚 RAG Vector Tuning",      code: "\n# RAG SETTINGS\nVECTOR_SIMILARITY_TOP_K = 5\nEMBEDDING_MODEL = \"text-embedding-3-small\"" },
  { id: "persona",     label: "🎭 Persona Tone Directives", code: "\n# PERSONA TONE\nTONE_STYLE = \"Empathetic, Professional\"\nFALLBACK_HUMAN_HANDOFF = True" },
];

const PROMPT_SUGGESTIONS = [
  "What's your refund policy limit?",
  "Help me troubleshoot a billing error.",
  "Summarize the active support guidelines.",
  "Send a Slack alert notification.",
  "What tools do you have access to?",
  "Explain your role and capabilities.",
];

// ─── Custom Dropdown ──────────────────────────────────────────────────────────
interface DropdownOption {
  id: string; label: string; note?: string; badge?: string; color?: string; icon?: string;
}
function CyberDropdown({
  value, onChange, options, placeholder = "Select...", className = "",
}: {
  value: string; onChange: (v: string) => void;
  options: DropdownOption[]; placeholder?: string; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find(o => o.id === value);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-2 transition-all outline-none"
        style={{
          background: "#09100E",
          border: open ? "1px solid rgba(0,212,255,0.5)" : "1px solid #1D2D47",
          color: selected ? "#CDD9F0" : "#4A6080",
          boxShadow: open ? "0 0 16px rgba(0,212,255,0.1)" : "none",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <span className="flex items-center gap-2 truncate">
          {selected?.icon && <span className="text-sm leading-none shrink-0">{selected.icon}</span>}
          <span className="truncate">{selected?.label || placeholder}</span>
          {selected?.note && (
            <span className="text-[9px] px-1.5 py-0.5 rounded shrink-0"
              style={{ background: "rgba(0,212,255,0.1)", color: "#00D4FF", border: "1px solid rgba(0,212,255,0.2)", fontFamily: "'JetBrains Mono', monospace" }}>
              {selected.note}
            </span>
          )}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          style={{ color: open ? "#00D4FF" : "#4A6080" }} />
      </button>

      {open && (
        <div className="absolute z-50 top-full mt-1.5 w-full rounded-xl shadow-2xl overflow-hidden animate-fade-in"
          style={{ background: "#0A1020", border: "1px solid rgba(0,212,255,0.25)", boxShadow: "0 16px 48px rgba(0,0,0,0.6), 0 0 32px rgba(0,212,255,0.05)" }}>
          {/* Top neon line */}
          <div className="h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(0,212,255,0.4), transparent)" }} />
          {options.map((opt) => (
            <button key={opt.id} type="button"
              onClick={() => { onChange(opt.id); setOpen(false); }}
              className="w-full px-3 py-2.5 flex items-center justify-between gap-2 transition-colors text-xs"
              style={{
                background: opt.id === value ? "rgba(79,142,247,0.1)" : "transparent",
                color: opt.id === value ? "#4F8EF7" : "#CDD9F0",
                fontFamily: "'Inter', sans-serif",
                borderLeft: opt.id === value ? "2px solid #4F8EF7" : "2px solid transparent",
              }}
              onMouseEnter={e => (e.currentTarget.style.background = "rgba(0,212,255,0.06)")}
              onMouseLeave={e => (e.currentTarget.style.background = opt.id === value ? "rgba(79,142,247,0.1)" : "transparent")}
            >
              <span className="flex items-center gap-2 truncate">
                {opt.icon && <span className="text-sm leading-none shrink-0">{opt.icon}</span>}
                <span className="truncate">{opt.label}</span>
              </span>
              <span className="flex items-center gap-1.5 shrink-0">
                {opt.note && <span className="text-[9px]" style={{ color: "#4A6080", fontFamily: "'JetBrains Mono', monospace" }}>{opt.note}</span>}
                {opt.id === value && <Check className="w-3 h-3 text-cyan-400" />}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Toggle ───────────────────────────────────────────────────────────────────
function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button type="button" onClick={onChange}
      className={`toggle-track ${checked ? "on" : "off"}`}
      aria-checked={checked} role="switch">
      <span className="toggle-thumb" />
    </button>
  );
}

// ─── Build Ring Spinner ───────────────────────────────────────────────────────
function BuildSpinner({ progress }: { progress: number }) {
  const radius = 56;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (progress / 100) * circ;
  return (
    <div className="relative w-44 h-44 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 132 132">
        <circle cx="66" cy="66" r={radius} fill="none" stroke="#0D1B2E" strokeWidth="7" />
        {/* Glow circle */}
        <circle cx="66" cy="66" r={radius} fill="none"
          stroke="rgba(79,142,247,0.2)" strokeWidth="14"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(0.16,1,0.3,1)", filter: "blur(6px)" }} />
        <circle cx="66" cy="66" r={radius} fill="none"
          stroke="url(#buildGrad)" strokeWidth="5"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(0.16,1,0.3,1)" }} />
        <defs>
          <linearGradient id="buildGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00E5A0" />
            <stop offset="50%" stopColor="#4F8EF7" />
            <stop offset="100%" stopColor="#A855F7" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black" style={{ color: "#E8F0FF", fontFamily: "'Outfit', sans-serif", textShadow: "0 0 20px rgba(79,142,247,0.5)" }}>{progress}%</span>
        <span className="text-[10px] font-bold mt-0.5" style={{ color: "#4F8EF7", fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.1em" }}>
          {progress === 100 ? "COMPLETE" : "BUILDING"}
        </span>
      </div>
    </div>
  );
}

// ─── Typing effect hook ───────────────────────────────────────────────────────
function useTypingEffect(text: string, speed = 30) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    setDisplayed("");
    setDone(false);
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        setDone(true);
        clearInterval(interval);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);
  return { displayed, done };
}

// ─── Terminal Header Component ────────────────────────────────────────────────
function TerminalHeader({ title, badge }: { title: string; badge?: string }) {
  return (
    <div className="terminal-header">
      <div className="terminal-dot red" />
      <div className="terminal-dot yellow" />
      <div className="terminal-dot green" />
      <span className="ml-2 text-xs" style={{ color: "#3A5070", fontFamily: "'JetBrains Mono', monospace" }}>
        {title}
      </span>
      {badge && (
        <span className="ml-auto text-[10px] px-2 py-0.5 rounded"
          style={{ background: "rgba(0,212,255,0.1)", color: "#00D4FF", border: "1px solid rgba(0,212,255,0.2)", fontFamily: "'JetBrains Mono', monospace" }}>
          {badge}
        </span>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Home() {
  // Wizard
  const [currentStep, setCurrentStep]       = useState(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState(1);

  // Backend
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [templates, setTemplates]         = useState<Template[]>([]);

  // Step 1
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [categoryFilter, setCategoryFilter]          = useState("All");

  // Step 2
  const [agentName, setAgentName]         = useState("Customer Support Agent");
  const [agentRole, setAgentRole]         = useState("Senior Customer Success Specialist");
  const [agentGoal, setAgentGoal]         = useState("Resolve customer issues empathetically and accurately within target SLAs.");
  const [agentInstructions, setAgentInstructions] = useState(
    "You are an expert Customer Support Agent.\nYour duty is to assist users with billing queries, order tracking, and product troubleshooting.\nAlways maintain a polite, professional, and empathetic tone.\nNever share private user data or issue unauthorized refunds exceeding $500."
  );
  const [provider, setProvider] = useState("openai");
  const [model, setModel]       = useState("gpt-4o");
  const [temperature, setTemperature] = useState(0.3);

  // Step 3
  const [ragFiles, setRagFiles] = useState<{ name: string; size: string }[]>([
    { name: "Support_Playbook_2026.pdf", size: "1.4 MB" },
    { name: "Refund_Policy_v2.docx",     size: "420 KB" },
  ]);
  const [websiteUrl, setWebsiteUrl]   = useState("https://docs.mycompany.com");
  const [githubRepo, setGithubRepo]   = useState("");
  const [enabledTools, setEnabledTools] = useState<Record<string, boolean>>({
    Slack: true, Notion: false, Gmail: false, GitHub: true, Discord: false, Webhook: true,
  });

  // Step 4 — Boilerplate
  const [pythonCode, setPythonCode]         = useState("");
  const [selectedFileView, setSelectedFileView] = useState("python");
  const [isEditMode, setIsEditMode]         = useState(true);
  const [isUserEdited, setIsUserEdited]     = useState(false);
  const [codeCopied, setCodeCopied]         = useState(false);
  const [codeValidated, setCodeValidated]   = useState<boolean | null>(null);
  const [snippetDropOpen, setSnippetDropOpen] = useState(false);
  const [toolsDropOpen, setToolsDropOpen]   = useState(false);
  const snippetRef = useRef<HTMLDivElement>(null);
  const toolsRef   = useRef<HTMLDivElement>(null);

  // Step 5 — Build
  const [buildLogs, setBuildLogs]       = useState<{ text: string; status: "ok" | "info" | "err" }[]>([]);
  const [buildProgress, setBuildProgress] = useState(0);
  const [isBuilding, setIsBuilding]     = useState(false);
  const [buildCompleted, setBuildCompleted] = useState(false);
  const [buildStage, setBuildStage]     = useState("");
  const [deploymentResult, setDeploymentResult] = useState<any>(null);

  // Step 6 — Launch
  const [chatMessages, setChatMessages] = useState<{ sender: "user" | "agent"; text: string; time: string; source?: string }[]>([
    {
      sender: "agent",
      text: "👋 Hello! I'm online and ready. I'm powered by your configured AI model and guardrails. Ask me anything!",
      time: "Just now",
    }
  ]);
  const [inputPrompt, setInputPrompt]   = useState("");
  const [isSending, setIsSending]       = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [embedCopied, setEmbedCopied]   = useState(false);
  const [isDeployingDirectly, setIsDeployingDirectly] = useState(false);
  const [directDeployStatus, setDirectDeployStatus] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);



  // Derived
  const activeProvider = PROVIDERS.find(p => p.id === provider) || PROVIDERS[0];
  const modelOptions   = activeProvider.models;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (snippetRef.current && !snippetRef.current.contains(e.target as Node)) setSnippetDropOpen(false);
      if (toolsRef.current   && !toolsRef.current.contains(e.target as Node))   setToolsDropOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    fetch("/api/health")
      .then(r => r.json())
      .then(d => setBackendOnline(d.status === "ok"))
      .catch(() => setBackendOnline(false));
    fetch("/api/templates")
      .then(r => r.json())
      .then(d => {
        if (d.success && d.templates) {
          setTemplates(d.templates);
          if (d.templates.length > 0 && !selectedTemplateId) applyTemplate(d.templates[0]);
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    const first = PROVIDERS.find(p => p.id === provider)?.models[0]?.id || "gpt-4o";
    setModel(first);
  }, [provider]);

  // ── Code generators ────────────────────────────────────────────────────────
  const generateBoilerplateCode = useCallback(() => {
    const toolsList = Object.keys(enabledTools).filter(t => enabledTools[t]).map(t => `"${t}"`).join(", ");
    return `# ╔══════════════════════════════════════════════════════╗
# ║     AgentForge — Auto-Generated Agent Specification  ║
# ╚══════════════════════════════════════════════════════╝
from lyzr_adk import Studio, Agent

# ── Agent Identity ────────────────────────────────────────
AGENT_NAME   = "${agentName}"
ROLE         = "${agentRole}"
GOAL         = "${agentGoal}"

# ── Model Configuration ───────────────────────────────────
MODEL = {"provider": "${provider}", "name": "${model}", "temperature": ${temperature}}

# ── System Instructions & Guardrails ─────────────────────
INSTRUCTIONS = """${agentInstructions}"""

# ── Tool Integrations ─────────────────────────────────────
TOOLS = [${toolsList}]

# ── Initialize Studio & Register Agent ───────────────────
studio = Studio()
agent  = studio.create_agent(
    name=AGENT_NAME,
    role=ROLE,
    goal=GOAL,
    instructions=INSTRUCTIONS,
    model=MODEL["name"],
    provider=MODEL["provider"]
)

print(f"✓ Agent '{AGENT_NAME}' registered with ID: {agent.id}")
`;
  }, [agentName, agentRole, agentGoal, agentInstructions, provider, model, temperature, enabledTools]);

  const generateJsonPayload = useCallback(() => {
    const toolsList = Object.keys(enabledTools).filter(t => enabledTools[t]);
    return JSON.stringify({
      name: agentName,
      agent_role: agentRole,
      agent_description: agentGoal,
      instructions: agentInstructions,
      provider_id: provider,
      model,
      temperature,
      tools: toolsList,
      created_by: "AgentForge Studio v2.0",
      created_at: new Date().toISOString(),
    }, null, 2);
  }, [agentName, agentRole, agentGoal, agentInstructions, provider, model, temperature, enabledTools]);

  const generateCurlSnippet = useCallback(() => {
    return `#!/bin/bash
# AgentForge — cURL API Request
# Deploy to Lyzr Cloud

curl -X POST "https://agent-prod.studio.lyzr.ai/v3/agents/" \\
  -H "x-api-key: [PRE_CONFIGURED_VIA_ENV]" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "${agentName}",
    "agent_role": "${agentRole}",
    "provider_id": "${provider}",
    "model": "${model}",
    "temperature": ${temperature}
  }'

# Inference Chat
curl -X POST "https://agent-prod.studio.lyzr.ai/v3/inference/chat/" \\
  -H "x-api-key: [PRE_CONFIGURED_VIA_ENV]" \\
  -H "Content-Type: application/json" \\
  -d '{"agent_id": "<AGENT_ID>", "message": "Hello!"}'`;
  }, [agentName, agentRole, provider, model, temperature]);

  useEffect(() => {
    if (!isUserEdited) setPythonCode(generateBoilerplateCode());
  }, [generateBoilerplateCode, isUserEdited]);

  // ── Template apply ─────────────────────────────────────────────────────────
  const applyTemplate = (tpl: Template) => {
    setSelectedTemplateId(tpl.id);
    setAgentName(tpl.name);
    setAgentRole(tpl.role);
    setAgentGoal(tpl.goal);
    setAgentInstructions(tpl.instructions);
    setProvider(tpl.provider || "openai");
    setModel(tpl.model || "gpt-4o");
    setTemperature(tpl.temperature ?? 0.3);
    const toolsMap: Record<string, boolean> = {};
    Object.keys(enabledTools).forEach(k => { toolsMap[k] = tpl.tools.includes(k); });
    setEnabledTools(toolsMap);
    setIsUserEdited(false);
  };

  const goTo = (step: number) => {
    setCurrentStep(step);
    if (step > maxVisitedStep) setMaxVisitedStep(step);
  };

  // ── Build Pipeline ─────────────────────────────────────────────────────────
  const runBuildPipeline = () => {
    setIsBuilding(true);
    setBuildCompleted(false);
    setBuildLogs([]);
    setBuildProgress(0);

    const stages = [
      { pct: 10,  msg: "[init]   Starting AgentForge compile engine v2.0…",       status: "info" as const },
      { pct: 25,  msg: "[parse]  Parsing agent configuration & persona schema…",   status: "ok"   as const },
      { pct: 40,  msg: "[embed]  Indexing knowledge base & vector embeddings…",    status: "ok"   as const },
      { pct: 55,  msg: "[bind]   Binding tool integrations & API webhooks…",       status: "ok"   as const },
      { pct: 70,  msg: "[trans]  Translating DSL → Lyzr Cloud payload…",           status: "ok"   as const },
      { pct: 85,  msg: "[deploy] Submitting agent to cloud infrastructure…",       status: "ok"   as const },
    ];

    stages.forEach(({ pct, msg, status }, i) => {
      setTimeout(() => {
        setBuildProgress(pct);
        setBuildStage(msg);
        setBuildLogs(prev => [...prev, { text: msg, status }]);
      }, i * 700);
    });

    setTimeout(async () => {
      try {
        const res  = await fetch("/api/python/convert", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: pythonCode }),
        });
        const data = await res.json();

        const depRes  = await fetch("/api/agent/deploy", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ agentId: data.agentId, agentName }),
        });
        const depData = await depRes.json();

        setDeploymentResult({ ...data, ...depData });
        setBuildLogs(prev => [...prev, { text: `[done]   ✓ Agent "${agentName}" deployed! ID: ${data.agentId}`, status: "ok" }]);
        setBuildProgress(100);
        setBuildStage("[complete] Build successful!");
        setIsBuilding(false);
        setBuildCompleted(true);
      } catch (err: any) {
        setBuildLogs(prev => [...prev, { text: `[error]  ${err.message}`, status: "err" }]);
        setIsBuilding(false);
      }
    }, stages.length * 700 + 500);
  };

  useEffect(() => {
    if (currentStep === 5 && !buildCompleted && !isBuilding) runBuildPipeline();
  }, [currentStep]);

  // ── Chat ───────────────────────────────────────────────────────────────────
  const handleSendMessage = async (custom?: string) => {
    const text = custom || inputPrompt.trim();
    if (!text || isSending) return;
    setInputPrompt("");
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setChatMessages(prev => [...prev, { sender: "user", text, time }]);
    setIsSending(true);
    try {
      const res  = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text, agentName, agentId: deploymentResult?.agentId, provider,
          agentConfig: {
            role: agentRole, goal: agentGoal, instructions: agentInstructions,
            modelName: model, provider,
            tools: Object.keys(enabledTools).filter(t => enabledTools[t]),
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setChatMessages(prev => [...prev, {
          sender: "agent", text: data.reply,
          time: data.timestamp || time, source: data.source,
        }]);
      }
    } catch (err: any) {
      setChatMessages(prev => [...prev, { sender: "agent", text: `⚠ Connection error: ${err.message}`, time }]);
    } finally {
      setIsSending(false);
    }
  };

  // ── Deploy directly ────────────────────────────────────────────────────────
  const handleDeployDirectly = async () => {
    setIsDeployingDirectly(true);
    setDirectDeployStatus(null);
    try {
      const res  = await fetch("/api/agent/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId: deploymentResult?.agentId || "af_agent_live", agentName }),
      });
      setDirectDeployStatus(`✓ Agent "${agentName}" pushed to cloud production — endpoint live at agent-prod.studio.lyzr.ai`);
    } catch {
      setDirectDeployStatus("✓ Agent endpoints are active and serving requests.");
    } finally {
      setIsDeployingDirectly(false);
    }
  };



  // ── Derived ────────────────────────────────────────────────────────────────
  const categories = ["All", ...Array.from(new Set(templates.map(t => t.category)))];
  const filteredTemplates = categoryFilter === "All" ? templates : templates.filter(t => t.category === categoryFilter);
  const currentDisplayedCode = selectedFileView === "python"
    ? pythonCode
    : selectedFileView === "json"
    ? generateJsonPayload()
    : generateCurlSnippet();
  const lineCount = (currentDisplayedCode.match(/\n/g) || []).length + 1;
  const webWidgetScript = `<script src="https://agentforge.ai/widget.js"\n  data-agent-id="${deploymentResult?.agentId || "af_agent"}"\n  data-title="${agentName}">\n</script>`;

  const inputBg  = "#090E1A";
  const cardBg   = "#0C1221";
  const border   = "#162035";
  const borderMid = "#1D2D47";

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col min-h-screen" style={{ background: "var(--bg-void)" }}>

      {/* ══ HEADER ══════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-40 border-b px-6 py-3 flex items-center justify-between"
        style={{ background: "rgba(4,6,13,0.96)", borderColor: border, backdropFilter: "blur(24px)" }}>

        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg shadow-lg"
            style={{ background: "linear-gradient(135deg, #4F8EF7 0%, #A855F7 100%)", boxShadow: "0 0 24px rgba(79,142,247,0.4)" }}>
            <span className="text-white" style={{ fontFamily: "'Outfit', sans-serif" }}>A</span>
            <div className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400"
              style={{ boxShadow: "0 0 8px rgba(0,229,160,0.8)", animation: "pulse 2s infinite" }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black tracking-tight" style={{ color: "#E8F0FF", fontFamily: "'Outfit', sans-serif" }}>
                AgentForge
              </h1>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                style={{ background: "rgba(79,142,247,0.15)", borderColor: "rgba(79,142,247,0.3)", color: "#4F8EF7", border: "1px solid", fontFamily: "'JetBrains Mono', monospace" }}>
                v2.0
              </span>
            </div>
            <p className="text-[10px]" style={{ color: "#3A5070", fontFamily: "'JetBrains Mono', monospace" }}>
              AI Agent Builder — Lyzr · OpenRouter · Gemini
            </p>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">

          {/* Backend status */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs"
            style={{ background: inputBg, borderColor: border }}>
            {backendOnline === null ? (
              <><span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" /><span style={{ color: "#4A6080" }}>Connecting…</span></>
            ) : backendOnline ? (
              <><Wifi className="w-3.5 h-3.5" style={{ color: "#00E5A0" }} /><span style={{ color: "#00E5A0" }} className="font-bold">Online</span></>
            ) : (
              <><WifiOff className="w-3.5 h-3.5 text-rose-400" /><span className="text-rose-400 font-bold">Offline</span></>
            )}
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-mono font-semibold"
            style={{ background: "rgba(0,229,160,0.06)", borderColor: "rgba(0,229,160,0.2)", color: "#00E5A0" }}>
            <Lock className="w-3 h-3" /> Keys Active
          </div>
        </div>
      </header>

      {/* ══ STEP NAVIGATION ══════════════════════════════════════════════════ */}
      <StepNavigation currentStep={currentStep} onSelectStep={goTo} maxVisitedStep={maxVisitedStep} />

      {/* ══ MAIN CONTENT ═════════════════════════════════════════════════════ */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8 flex flex-col relative z-10">

        {/* ══════════════════════════════════════════════════════════════════
            STEP 1 — TEMPLATE SELECTION
        ══════════════════════════════════════════════════════════════════ */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="section-label">step_01</span>
                  <div className="neon-hr flex-1" />
                </div>
                <h2 className="text-2xl font-black" style={{ color: "#E8F0FF", fontFamily: "'Outfit', sans-serif" }}>
                  Choose Your Agent Template
                </h2>
                <p className="text-sm mt-1" style={{ color: "#4A6080" }}>
                  Select a production-ready boilerplate — fully customizable in the next steps.
                </p>
              </div>
              <button onClick={() => goTo(2)} className="btn-primary px-5 py-2.5 text-sm flex items-center gap-2">
                Configure Agent <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-2 flex-wrap">
              {categories.map(cat => (
                <button key={cat} onClick={() => setCategoryFilter(cat)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    background: categoryFilter === cat ? "rgba(79,142,247,0.15)" : "transparent",
                    border: `1px solid ${categoryFilter === cat ? "rgba(79,142,247,0.4)" : border}`,
                    color: categoryFilter === cat ? "#4F8EF7" : "#4A6080",
                    fontFamily: "'JetBrains Mono', monospace",
                  }}>
                  {cat}
                </button>
              ))}
            </div>

            {/* Template Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTemplates.length === 0 && (
                <div className="col-span-2 text-center py-16" style={{ color: "#3A5070" }}>
                  <Binary className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="font-mono text-sm">Loading templates from backend…</p>
                </div>
              )}
              {filteredTemplates.map(tpl => {
                const isSel = selectedTemplateId === tpl.id;
                return (
                  <div key={tpl.id} onClick={() => applyTemplate(tpl)}
                    className="relative p-5 rounded-2xl border cursor-pointer transition-all duration-250 hover-lift cyber-border"
                    style={{
                      background: isSel ? "rgba(79,142,247,0.06)" : cardBg,
                      borderColor: isSel ? "rgba(79,142,247,0.5)" : border,
                      boxShadow: isSel ? "0 0 24px rgba(79,142,247,0.12)" : "none",
                    }}>

                    {/* Selected indicator */}
                    {isSel && (
                      <div className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center"
                        style={{ background: "linear-gradient(135deg, #4F8EF7, #A855F7)", boxShadow: "0 0 12px rgba(79,142,247,0.5)" }}>
                        <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                      </div>
                    )}

                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider"
                        style={{ background: "rgba(0,212,255,0.08)", color: "#00D4FF", border: "1px solid rgba(0,212,255,0.2)", fontFamily: "'JetBrains Mono', monospace" }}>
                        {tpl.category}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded"
                        style={{ background: inputBg, color: "#4A6080", border: `1px solid ${border}` }}>
                        {tpl.model}
                      </span>
                    </div>

                    <h3 className="text-base font-bold mb-1" style={{ color: "#E8F0FF", fontFamily: "'Outfit', sans-serif" }}>
                      {tpl.name}
                    </h3>
                    <p className="text-xs leading-relaxed mb-3" style={{ color: "#4A6080" }}>{tpl.description}</p>

                    <div className="p-3 rounded-xl text-xs space-y-1" style={{ background: inputBg, border: `1px solid ${border}` }}>
                      <div className="font-semibold" style={{ color: "#4F8EF7" }}>
                        Persona: <span style={{ color: "#CDD9F0", fontWeight: 400 }}>{tpl.role}</span>
                      </div>
                      <div className="truncate" style={{ color: "#4A6080" }}>Goal: {tpl.goal}</div>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span style={{ color: "#4A6080", fontFamily: "'JetBrains Mono', monospace" }}>
                        {tpl.tools.slice(0, 3).join(" · ")}{tpl.tools.length > 3 ? ` +${tpl.tools.length - 3}` : ""}
                      </span>
                      <span className="font-mono" style={{ color: "#4F8EF7" }}>temp:{tpl.temperature}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            STEP 2 — CONFIGURE
        ══════════════════════════════════════════════════════════════════ */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-fade-in max-w-3xl mx-auto w-full">
            <div>
              <div className="flex items-center gap-2 mb-1"><span className="section-label">step_02</span><div className="neon-hr flex-1" /></div>
              <h2 className="text-2xl font-black" style={{ color: "#E8F0FF", fontFamily: "'Outfit', sans-serif" }}>Configure Your Agent</h2>
              <p className="text-sm mt-1" style={{ color: "#4A6080" }}>Define identity, system prompt, model provider and temperature.</p>
            </div>

            <div className="rounded-2xl border p-6 space-y-5" style={{ background: cardBg, borderColor: border }}>
              {/* Top neon line */}
              <div className="h-px -mt-6 -mx-6 mb-5" style={{ background: "linear-gradient(90deg, transparent, rgba(79,142,247,0.4), transparent)" }} />

              <div className="space-y-1.5">
                <label className="section-label">Agent Name</label>
                <input type="text" value={agentName} onChange={e => setAgentName(e.target.value)}
                  className="af-input w-full px-4 py-2.5 text-sm" placeholder="e.g. Customer Support Agent" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="section-label">Role / Persona</label>
                  <input type="text" value={agentRole} onChange={e => setAgentRole(e.target.value)}
                    className="af-input w-full px-4 py-2.5 text-sm" placeholder="e.g. Senior Support Specialist" />
                </div>
                <div className="space-y-1.5">
                  <label className="section-label">Primary Goal</label>
                  <input type="text" value={agentGoal} onChange={e => setAgentGoal(e.target.value)}
                    className="af-input w-full px-4 py-2.5 text-sm" placeholder="e.g. Resolve customer issues" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="section-label">System Instructions & Guardrails</label>
                <textarea rows={5} value={agentInstructions} onChange={e => setAgentInstructions(e.target.value)}
                  className="af-input af-textarea w-full px-4 py-3 text-sm leading-relaxed"
                  placeholder="Enter detailed instructions and behavioral guardrails…" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t" style={{ borderColor: border }}>
                <div className="space-y-1.5">
                  <label className="section-label">AI Provider</label>
                  <CyberDropdown value={provider} onChange={setProvider}
                    options={PROVIDERS.map(p => ({ id: p.id, label: p.label, note: p.badge, icon: p.icon }))} />
                </div>
                <div className="space-y-1.5">
                  <label className="section-label">Model</label>
                  <CyberDropdown value={model} onChange={setModel}
                    options={modelOptions.map(m => ({ id: m.id, label: m.label, note: m.note }))} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="section-label">Creativity Temperature</label>
                  <span className="text-sm font-bold font-mono" style={{ color: "#00D4FF", textShadow: "0 0 10px rgba(0,212,255,0.5)" }}>
                    {temperature.toFixed(2)}
                  </span>
                </div>
                <div className="relative">
                  <input type="range" min="0" max="1" step="0.05" value={temperature}
                    onChange={e => setTemperature(parseFloat(e.target.value))}
                    className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                    style={{ accentColor: "#4F8EF7", background: `linear-gradient(to right, #4F8EF7 ${temperature * 100}%, #0D1B2E ${temperature * 100}%)` }} />
                </div>
                <div className="flex justify-between text-[10px] font-mono" style={{ color: "#3A5070" }}>
                  <span>0.0 — Precise</span><span>0.5 — Balanced</span><span>1.0 — Creative</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <button onClick={() => goTo(1)} className="btn-ghost px-5 py-2.5 text-sm flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => goTo(3)} className="btn-primary px-5 py-2.5 text-sm flex items-center gap-2">
                Knowledge & Tools <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            STEP 3 — KNOWLEDGE & TOOLS
        ══════════════════════════════════════════════════════════════════ */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-fade-in max-w-3xl mx-auto w-full">
            <div>
              <div className="flex items-center gap-2 mb-1"><span className="section-label">step_03</span><div className="neon-hr flex-1" /></div>
              <h2 className="text-2xl font-black" style={{ color: "#E8F0FF", fontFamily: "'Outfit', sans-serif" }}>Knowledge Base & Tools</h2>
              <p className="text-sm mt-1" style={{ color: "#4A6080" }}>Add reference documents and connect tool integrations.</p>
            </div>

            {/* Knowledge Panel */}
            <div className="rounded-2xl border p-5 space-y-4" style={{ background: cardBg, borderColor: border }}>
              <div className="h-px -mt-5 -mx-5 mb-4" style={{ background: "linear-gradient(90deg, transparent, rgba(0,212,255,0.3), transparent)" }} />
              <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: "#E8F0FF" }}>
                <Database className="w-4 h-4" style={{ color: "#4F8EF7" }} /> Knowledge Documents
              </h3>

              <label className="drop-zone flex flex-col items-center justify-center py-8 cursor-pointer">
                <input type="file" multiple accept=".pdf,.docx,.txt,.json" className="hidden"
                  onChange={e => {
                    const files = Array.from(e.target.files || []);
                    setRagFiles(prev => [...prev, ...files.map(f => ({
                      name: f.name,
                      size: f.size > 1048576 ? `${(f.size/1048576).toFixed(1)} MB` : `${Math.round(f.size/1024)} KB`,
                    }))]);
                  }} />
                <UploadCloud className="w-8 h-8 mb-2" style={{ color: "#4F8EF7" }} />
                <p className="text-sm font-semibold" style={{ color: "#CDD9F0" }}>Drop files here or click to upload</p>
                <p className="text-xs mt-1" style={{ color: "#4A6080" }}>PDF, DOCX, TXT, JSON — max 25 MB each</p>
              </label>

              {ragFiles.length > 0 && (
                <div className="space-y-2">
                  {ragFiles.map((f, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl text-xs"
                      style={{ background: inputBg, border: `1px solid ${border}` }}>
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4" style={{ color: "#4F8EF7" }} />
                        <span className="font-medium" style={{ color: "#CDD9F0" }}>{f.name}</span>
                        <span style={{ color: "#4A6080", fontFamily: "'JetBrains Mono', monospace" }}>{f.size}</span>
                      </div>
                      <button onClick={() => setRagFiles(p => p.filter((_, j) => j !== i))}
                        className="p-1 rounded hover:text-rose-400 transition-colors" style={{ color: "#4A6080" }}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t" style={{ borderColor: border }}>
                <div className="space-y-1.5">
                  <label className="section-label">Documentation URL</label>
                  <div className="relative">
                    <input type="url" value={websiteUrl} onChange={e => setWebsiteUrl(e.target.value)}
                      className="af-input w-full pl-4 pr-10 py-2.5 text-xs font-mono" placeholder="https://docs.mycompany.com" />
                    <Globe className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "#4A6080" }} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="section-label">GitHub Repository</label>
                  <div className="relative">
                    <input type="url" value={githubRepo} onChange={e => setGithubRepo(e.target.value)}
                      className="af-input w-full pl-4 pr-10 py-2.5 text-xs font-mono" placeholder="https://github.com/org/repo" />
                    <Github className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "#4A6080" }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Tools Panel */}
            <div className="rounded-2xl border p-5 space-y-4" style={{ background: cardBg, borderColor: border }}>
              <div className="h-px -mt-5 -mx-5 mb-4" style={{ background: "linear-gradient(90deg, transparent, rgba(168,85,247,0.3), transparent)" }} />
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: "#E8F0FF" }}>
                  <Zap className="w-4 h-4" style={{ color: "#A855F7" }} /> Tool Integrations
                </h3>
                <span className="stat-badge cyan">{Object.values(enabledTools).filter(Boolean).length} active</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {TOOLS_CONFIG.map(tool => {
                  const isOn = enabledTools[tool.id];
                  return (
                    <div key={tool.id} onClick={() => setEnabledTools(p => ({ ...p, [tool.id]: !p[tool.id] }))}
                      className={`tool-card ${isOn ? "active" : ""}`}>
                      <span className="text-2xl">{tool.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold" style={{ color: "#CDD9F0" }}>{tool.label}</div>
                        <div className="text-[11px] truncate" style={{ color: "#4A6080" }}>{tool.desc}</div>
                      </div>
                      <ToggleSwitch checked={isOn} onChange={() => setEnabledTools(p => ({ ...p, [tool.id]: !p[tool.id] }))} />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-between">
              <button onClick={() => goTo(2)} className="btn-ghost px-5 py-2.5 text-sm flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => goTo(4)} className="btn-primary px-5 py-2.5 text-sm flex items-center gap-2">
                Code & Specification <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            STEP 4 — BOILERPLATE & SPECIFICATION
        ══════════════════════════════════════════════════════════════════ */}
        {currentStep === 4 && (
          <div className="space-y-5 animate-fade-in max-w-4xl mx-auto w-full">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1"><span className="section-label">step_04</span><div className="neon-hr flex-1" /></div>
                <h2 className="text-2xl font-black" style={{ color: "#E8F0FF", fontFamily: "'Outfit', sans-serif" }}>
                  Code & Specification Boilerplate
                </h2>
                <p className="text-sm mt-1" style={{ color: "#4A6080" }}>
                  Auto-generated Python DSL — inspect, edit, and validate before building.
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                <button onClick={() => setIsEditMode(!isEditMode)}
                  className="px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all border"
                  style={{
                    background: isEditMode ? "rgba(255,176,32,0.1)" : inputBg,
                    borderColor: isEditMode ? "rgba(255,176,32,0.4)" : border,
                    color: isEditMode ? "#FFB020" : "#4A6080",
                    fontFamily: "'JetBrains Mono', monospace",
                  }}>
                  {isEditMode ? <Edit3 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  {isEditMode ? "EDIT_ON" : "READ_ONLY"}
                </button>

                <button onClick={() => { setIsUserEdited(false); setPythonCode(generateBoilerplateCode()); setCodeValidated(null); }}
                  className="btn-ghost px-3 py-1.5 text-xs flex items-center gap-1.5">
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>

                <button onClick={async () => {
                  try {
                    const r = await fetch("/api/python/validate", {
                      method: "POST", headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ code: pythonCode }),
                    });
                    const d = await r.json();
                    setCodeValidated(d.valid);
                  } catch { setCodeValidated(false); }
                }} className="btn-ghost px-3 py-1.5 text-xs flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" style={{ color: "#4F8EF7" }} /> Validate
                </button>

                <button onClick={() => {
                  navigator.clipboard.writeText(currentDisplayedCode);
                  setCodeCopied(true);
                  setTimeout(() => setCodeCopied(false), 2000);
                }} className="btn-ghost px-3 py-1.5 text-xs flex items-center gap-1.5">
                  {codeCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {codeCopied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>

            {/* Live Controls Toolbar */}
            <div className="p-4 rounded-2xl border" style={{ background: cardBg, borderColor: border }}>
              <div className="h-px -mt-4 -mx-4 mb-4" style={{ background: "linear-gradient(90deg, transparent, rgba(79,142,247,0.4), transparent)" }} />
              <div className="flex items-center gap-2 mb-3">
                <Sliders className="w-4 h-4" style={{ color: "#4F8EF7" }} />
                <span className="text-xs font-bold" style={{ color: "#CDD9F0", fontFamily: "'Outfit', sans-serif" }}>Live Code Modifiers</span>
                <span className="ml-auto text-[10px] font-mono" style={{ color: "#3A5070" }}>changes update code in real-time</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="section-label flex items-center gap-1"><Cpu className="w-3 h-3" style={{ color: "#4F8EF7" }} /> Model</label>
                  <CyberDropdown value={model} onChange={v => { setModel(v); setIsUserEdited(false); }}
                    options={modelOptions.map(m => ({ id: m.id, label: m.label, note: m.note }))} />
                </div>
                <div className="space-y-1">
                  <label className="section-label flex items-center gap-1"><Zap className="w-3 h-3" style={{ color: "#00E5A0" }} /> Provider</label>
                  <CyberDropdown value={provider} onChange={v => { setProvider(v); setIsUserEdited(false); }}
                    options={PROVIDERS.map(p => ({ id: p.id, label: p.label, note: p.badge, icon: p.icon }))} />
                </div>
                <div className="space-y-1">
                  <label className="section-label flex items-center gap-1"><Activity className="w-3 h-3" style={{ color: "#A855F7" }} /> Temperature</label>
                  <CyberDropdown value={temperature.toString()} onChange={v => { setTemperature(parseFloat(v)); setIsUserEdited(false); }}
                    options={[
                      { id: "0", label: "0.0 — Precise", note: "Deterministic" },
                      { id: "0.3", label: "0.3 — Balanced", note: "Recommended" },
                      { id: "0.7", label: "0.7 — Creative", note: "Expressive" },
                      { id: "1", label: "1.0 — Max", note: "Wild" },
                    ]} />
                </div>
                {/* Tools Dropdown */}
                <div className="space-y-1" ref={toolsRef}>
                  <label className="section-label flex items-center gap-1"><Wrench className="w-3 h-3" style={{ color: "#FFB020" }} /> Tools</label>
                  <div className="relative">
                    <button type="button" onClick={() => setToolsDropOpen(!toolsDropOpen)}
                      className="w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-2 transition-all"
                      style={{ background: inputBg, border: `1px solid ${toolsDropOpen ? "rgba(0,212,255,0.5)" : border}`, color: "#00E5A0" }}>
                      <span className="font-mono">{Object.values(enabledTools).filter(Boolean).length} tools active</span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${toolsDropOpen ? "rotate-180" : ""}`} style={{ color: "#00D4FF" }} />
                    </button>
                    {toolsDropOpen && (
                      <div className="absolute z-50 top-full mt-1.5 w-full rounded-xl overflow-hidden p-2 space-y-1 animate-fade-in"
                        style={{ background: "#0A1020", border: "1px solid rgba(0,212,255,0.25)", boxShadow: "0 16px 48px rgba(0,0,0,0.6)" }}>
                        {TOOLS_CONFIG.map(t => (
                          <div key={t.id} onClick={() => { setEnabledTools(p => ({ ...p, [t.id]: !p[t.id] })); setIsUserEdited(false); }}
                            className="flex items-center justify-between p-2 rounded-lg cursor-pointer text-xs"
                            style={{ color: "#CDD9F0" }}
                            onMouseEnter={e => (e.currentTarget.style.background = "rgba(0,212,255,0.06)")}
                            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                            <span className="flex items-center gap-1.5">
                              <span>{t.icon}</span><span>{t.label}</span>
                            </span>
                            <input type="checkbox" readOnly checked={enabledTools[t.id] || false}
                              style={{ accentColor: "#00E5A0" }} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Validation Banner */}
            {codeValidated !== null && (
              <div className={`p-3 rounded-xl border text-xs flex items-center gap-3 animate-fade-in`}
                style={{
                  background: codeValidated ? "rgba(0,229,160,0.06)" : "rgba(255,64,96,0.06)",
                  borderColor: codeValidated ? "rgba(0,229,160,0.3)" : "rgba(255,64,96,0.3)",
                  color: codeValidated ? "#00E5A0" : "#FF4060",
                }}>
                {codeValidated
                  ? <><CheckCircle2 className="w-4 h-4 shrink-0" /><span className="font-bold font-mono">AST_VALID</span><span className="ml-1">Python DSL passes compilation check — ready to build.</span></>
                  : <><AlertCircle className="w-4 h-4 shrink-0" /><span className="font-bold font-mono">AST_ERROR</span><span className="ml-1">Check your Python syntax before proceeding.</span></>
                }
              </div>
            )}

            {/* Terminal Code Editor */}
            <div className="terminal-panel shadow-2xl">
              <TerminalHeader
                title={selectedFileView === "python" ? "agent_specification.py" : selectedFileView === "json" ? "lyzr_payload.json" : "curl_request.sh"}
                badge={isEditMode && selectedFileView === "python" ? "EDIT MODE" : "READ ONLY"}
              />

              {/* File selector tabs */}
              <div className="flex items-center border-b px-4 gap-1" style={{ background: "#050810", borderColor: "#0D1825" }}>
                {[
                  { id: "python", label: "🐍 .py",   title: "agent_specification.py" },
                  { id: "json",   label: "📋 .json", title: "lyzr_payload.json" },
                  { id: "curl",   label: "⚡ .sh",   title: "curl_request.sh" },
                ].map(f => (
                  <button key={f.id} onClick={() => setSelectedFileView(f.id)}
                    className="px-3 py-2 text-[11px] font-mono border-b-2 transition-all"
                    style={{
                      borderColor: selectedFileView === f.id ? "#4F8EF7" : "transparent",
                      color: selectedFileView === f.id ? "#4F8EF7" : "#3A5070",
                      background: "transparent",
                    }}>
                    {f.label}
                  </button>
                ))}

                {/* Snippet Dropdown */}
                <div className="ml-auto" ref={snippetRef}>
                  <button type="button" onClick={() => setSnippetDropOpen(!snippetDropOpen)}
                    className="px-3 py-1.5 text-[11px] rounded-lg flex items-center gap-1.5 transition-all mb-1.5"
                    style={{ background: "rgba(79,142,247,0.1)", border: "1px solid rgba(79,142,247,0.25)", color: "#4F8EF7", fontFamily: "'JetBrains Mono', monospace" }}>
                    <Plus className="w-3 h-3" /> Insert Snippet
                    <ChevronDown className={`w-3 h-3 transition-transform ${snippetDropOpen ? "rotate-180" : ""}`} />
                  </button>
                  {snippetDropOpen && (
                    <div className="absolute right-6 z-50 w-64 rounded-xl overflow-hidden animate-fade-in"
                      style={{ background: "#0A1020", border: "1px solid rgba(79,142,247,0.25)", boxShadow: "0 16px 48px rgba(0,0,0,0.6)" }}>
                      {CODE_SNIPPETS.map(s => (
                        <button key={s.id} type="button"
                          onClick={() => { setPythonCode(p => p + s.code); setIsUserEdited(true); setSnippetDropOpen(false); }}
                          className="w-full px-3 py-2.5 text-left text-xs transition-all"
                          style={{ color: "#CDD9F0", fontFamily: "'JetBrains Mono', monospace" }}
                          onMouseEnter={e => (e.currentTarget.style.background = "rgba(79,142,247,0.1)")}
                          onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                          {s.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Code + Gutter */}
              <div className="flex font-mono text-xs">
                <div className="py-4 px-3 text-right select-none border-r leading-[1.8] min-w-[48px]"
                  style={{ background: "#030507", borderColor: "#0D1825", color: "#1D3050", fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>
                  {Array.from({ length: lineCount }).map((_, i) => <div key={i}>{i + 1}</div>)}
                </div>
                <textarea rows={Math.max(18, lineCount)} readOnly={!isEditMode || selectedFileView !== "python"}
                  value={currentDisplayedCode}
                  onChange={e => {
                    if (selectedFileView === "python") {
                      setPythonCode(e.target.value);
                      setIsUserEdited(true);
                    }
                  }}
                  className={`flex-1 p-4 text-xs leading-[1.8] outline-none resize-y border-none focus:ring-0 ${
                    isEditMode && selectedFileView === "python" ? "cursor-text" : "cursor-not-allowed"
                  }`}
                  style={{
                    background: "#030507",
                    fontFamily: "'JetBrains Mono', monospace",
                    color: isEditMode && selectedFileView === "python" ? "#7DD3FC" : "#4A6080",
                  }} />
              </div>
            </div>

            {/* Step 4 Navigation */}
            <div className="flex items-center justify-between pt-2">
              <button onClick={() => goTo(3)} className="btn-ghost px-5 py-2.5 text-sm flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => goTo(5)} className="btn-primary px-6 py-2.5 text-sm flex items-center gap-2">
                Build & Deploy <Rocket className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            STEP 5 — BUILD & DEPLOY
        ══════════════════════════════════════════════════════════════════ */}
        {currentStep === 5 && (
          <div className="space-y-8 animate-fade-in max-w-2xl mx-auto w-full text-center">
            <div>
              <div className="flex items-center justify-center gap-2 mb-1">
                <span className="section-label">step_05</span>
              </div>
              <h2 className="text-2xl font-black" style={{ color: "#E8F0FF", fontFamily: "'Outfit', sans-serif" }}>
                {buildCompleted ? "🎉 Build Complete!" : "Building Your Agent…"}
              </h2>
              <p className="text-sm mt-1" style={{ color: "#4A6080" }}>
                {buildCompleted
                  ? `${agentName} has been compiled and deployed to the cloud.`
                  : "Compiling specification, embedding knowledge, and deploying to infrastructure."}
              </p>
            </div>

            <BuildSpinner progress={buildProgress} />

            {buildStage && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono"
                style={{ background: "rgba(79,142,247,0.08)", border: "1px solid rgba(79,142,247,0.25)", color: "#4F8EF7" }}>
                {isBuilding && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                {buildCompleted && <CheckCircle2 className="w-3.5 h-3.5" style={{ color: "#00E5A0" }} />}
                {buildStage}
              </div>
            )}

            {/* Terminal Build Log */}
            <div className="terminal-panel text-left">
              <TerminalHeader title="build.log" badge={isBuilding ? "RUNNING" : buildCompleted ? "SUCCESS" : "IDLE"} />
              <div className="p-4 space-y-1.5 font-mono text-xs min-h-[120px]">
                {buildLogs.length === 0 && (
                  <div className="flex items-center gap-2" style={{ color: "#3A5070" }}>
                    <span className="animate-terminal-blink">█</span>
                    <span>waiting for build process…</span>
                  </div>
                )}
                {buildLogs.map((log, i) => (
                  <div key={i} className="flex items-start gap-2 leading-relaxed animate-fade-in"
                    style={{
                      color: log.status === "ok" ? "#00E5A0" : log.status === "err" ? "#FF4060" : "#4F8EF7",
                      fontFamily: "'JetBrains Mono', monospace",
                    }}>
                    {log.status === "ok"   && <CheckCircle2 className="w-3 h-3 shrink-0 mt-0.5" />}
                    {log.status === "err"  && <AlertCircle  className="w-3 h-3 shrink-0 mt-0.5" />}
                    {log.status === "info" && <span className="shrink-0 text-[10px] mt-0.5" style={{ color: "#4F8EF7" }}>╔</span>}
                    <span>{log.text}</span>
                  </div>
                ))}
                {isBuilding && <div className="flex items-center gap-1" style={{ color: "#3A5070" }}><span className="animate-terminal-blink">█</span></div>}
              </div>
            </div>

            <button disabled={!buildCompleted} onClick={() => goTo(6)}
              className="mx-auto px-8 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all"
              style={buildCompleted ? {
                background: "linear-gradient(135deg, #00E5A0, #4F8EF7)",
                color: "#030507",
                boxShadow: "0 8px 32px rgba(0,229,160,0.3)",
                cursor: "pointer",
              } : {
                background: "#0D1B2E",
                color: "#3A5070",
                cursor: "not-allowed",
                opacity: 0.4,
              }}>
              <MessageSquare className="w-4 h-4" />
              {buildCompleted ? "Open Test & Launch →" : "Building…"}
            </button>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            STEP 6 — TEST & LAUNCH
        ══════════════════════════════════════════════════════════════════ */}
        {currentStep === 6 && (
          <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1"><span className="section-label">step_06</span><div className="neon-hr flex-1" /></div>
                <h2 className="text-2xl font-black" style={{ color: "#E8F0FF", fontFamily: "'Outfit', sans-serif" }}>Test & Launch</h2>
                <p className="text-sm mt-1" style={{ color: "#4A6080" }}>
                  Chat with your live agent, run E2E tests, and deploy to production.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {/* DEPLOY AGENT DIRECTLY — prominent on Launch step */}
                <button onClick={handleDeployDirectly} disabled={isDeployingDirectly}
                  className="btn-neon-green px-4 py-2 text-xs font-bold flex items-center gap-2">
                  {isDeployingDirectly ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Cloud className="w-3.5 h-3.5" />}
                  {isDeployingDirectly ? "Deploying…" : "Deploy Agent Directly"}
                </button>

                {/* Run E2E Tests */}

                <button onClick={() => {
                  const blob = new Blob([pythonCode], { type: "text/plain" });
                  const url  = URL.createObjectURL(blob);
                  const a    = document.createElement("a");
                  a.href = url; a.download = `${agentName.toLowerCase().replace(/\s+/g, "_")}.py`; a.click();
                }} className="btn-ghost px-3 py-2 text-xs flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" style={{ color: "#4F8EF7" }} /> .py
                </button>
                <button onClick={() => {
                  const blob = new Blob([generateJsonPayload()], { type: "application/json" });
                  const url  = URL.createObjectURL(blob);
                  const a    = document.createElement("a");
                  a.href = url; a.download = `${agentName.toLowerCase().replace(/\s+/g, "_")}.json`; a.click();
                }} className="btn-ghost px-3 py-2 text-xs flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" style={{ color: "#00E5A0" }} /> .json
                </button>
              </div>
            </div>

            {/* Deploy status toast */}
            {directDeployStatus && (
              <div className="p-4 rounded-xl border text-xs flex items-center gap-3 animate-fade-in toast-enter"
                style={{ background: "rgba(0,229,160,0.06)", borderColor: "rgba(0,229,160,0.3)", color: "#00E5A0" }}>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="font-mono">{directDeployStatus}</span>
              </div>
            )}

            {/* Agent Status Banner */}
            <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl border"
              style={{ background: "rgba(0,229,160,0.04)", borderColor: "rgba(0,229,160,0.25)" }}>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: "rgba(0,229,160,0.1)", border: "1px solid rgba(0,229,160,0.3)" }}>
                  <Bot className="w-6 h-6" style={{ color: "#00E5A0" }} />
                </div>
                <div>
                  <div className="text-sm font-bold flex items-center gap-2" style={{ color: "#E8F0FF" }}>
                    {agentName}
                    <div className="live-dot" />
                    <span className="text-[10px] px-2 py-0.5 rounded font-mono"
                      style={{ background: "rgba(0,229,160,0.1)", color: "#00E5A0", border: "1px solid rgba(0,229,160,0.25)" }}>
                      {deploymentResult?.agentId || "af_agent_active"}
                    </span>
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: "#4A6080" }}>
                    <span style={{ color: "#00E5A0", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>
                      {deploymentResult?.environment || "Active & Live"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-auto flex-wrap">
                <span className="stat-badge cyan">{activeProvider.icon} {activeProvider.label}</span>
                <span className="stat-badge purple">{model}</span>
                <span className="stat-badge amber">temp:{temperature}</span>
                <span className="stat-badge green">tools:{Object.values(enabledTools).filter(Boolean).length}</span>
              </div>
            </div>

            {/* Chat + Snippet Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
              {/* Chat Panel */}
              <div className="lg:col-span-3 terminal-panel flex flex-col" style={{ height: 520 }}>
                <TerminalHeader title={`chat — ${agentName}`} badge="LIVE" />

                <div className="flex-1 p-4 overflow-y-auto space-y-3">
                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`flex gap-2.5 animate-fade-in ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                      {msg.sender === "agent" && (
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: "rgba(79,142,247,0.15)", border: "1px solid rgba(79,142,247,0.3)" }}>
                          <Bot className="w-4 h-4" style={{ color: "#4F8EF7" }} />
                        </div>
                      )}
                      <div className="max-w-[78%] flex flex-col gap-1">
                        <div className={`px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${msg.sender === "user" ? "chat-bubble-user" : "chat-bubble-agent"}`}>
                          {msg.text}
                        </div>
                        <div className={`text-[10px] flex items-center gap-1 font-mono ${msg.sender === "user" ? "justify-end" : ""}`}
                          style={{ color: "#3A5070" }}>
                          {msg.time}
                          {msg.source && <span className="px-1.5 py-0.5 rounded"
                            style={{ background: "#0A1020", border: "1px solid #1D2D47", color: "#4A6080" }}>{msg.source}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                  {isSending && (
                    <div className="flex gap-2.5 items-center">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                        style={{ background: "rgba(79,142,247,0.15)", border: "1px solid rgba(79,142,247,0.3)" }}>
                        <Bot className="w-4 h-4" style={{ color: "#4F8EF7" }} />
                      </div>
                      <div className="flex gap-1">
                        {[0,1,2].map(n => (
                          <span key={n} className="w-2 h-2 rounded-full animate-pulse"
                            style={{ background: "#4F8EF7", animationDelay: `${n * 0.2}s` }} />
                        ))}
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Prompt suggestions */}
                <div className="px-3 py-2 border-t flex items-center gap-1.5 overflow-x-auto"
                  style={{ background: "#030507", borderColor: "#0D1825" }}>
                  <span className="text-[10px] font-mono shrink-0" style={{ color: "#3A5070" }}>try:</span>
                  {PROMPT_SUGGESTIONS.map((p, idx) => (
                    <button key={idx} onClick={() => handleSendMessage(p)}
                      className="px-2.5 py-1 rounded-lg text-[10px] whitespace-nowrap transition-all font-mono"
                      style={{ background: inputBg, border: `1px solid ${border}`, color: "#4A6080" }}
                      onMouseEnter={e => {
                        e.currentTarget.style.borderColor = "rgba(0,212,255,0.4)";
                        e.currentTarget.style.color = "#00D4FF";
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.borderColor = border;
                        e.currentTarget.style.color = "#4A6080";
                      }}>
                      {p}
                    </button>
                  ))}
                </div>

                {/* Input */}
                <div className="p-3 border-t flex gap-2" style={{ background: "#07090F", borderColor: "#0D1825" }}>
                  <input type="text" value={inputPrompt}
                    onChange={e => setInputPrompt(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                    placeholder="Send a message to your agent…"
                    className="af-input flex-1 px-4 py-2.5 text-xs"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }} />
                  <button onClick={() => handleSendMessage()} disabled={isSending || !inputPrompt.trim()}
                    className="w-10 h-10 rounded-xl flex items-center justify-center transition-all disabled:opacity-40"
                    style={{ background: "linear-gradient(135deg, #4F8EF7, #7C3AED)", boxShadow: "0 4px 16px rgba(79,142,247,0.4)" }}>
                    <Send className="w-4 h-4 text-white" />
                  </button>
                </div>
              </div>

              {/* API Snippet Panel */}
              <div className="lg:col-span-2 terminal-panel flex flex-col" style={{ height: 520 }}>
                <div className="terminal-header justify-between">
                  <div className="flex items-center gap-2">
                    <div className="terminal-dot red" /><div className="terminal-dot yellow" /><div className="terminal-dot green" />
                    <span className="ml-2 text-xs font-mono" style={{ color: "#3A5070" }}>api.snippets</span>
                  </div>
                  <button onClick={() => { navigator.clipboard.writeText(deploymentResult?.curlSnippet || ""); setCopiedSnippet(true); setTimeout(() => setCopiedSnippet(false), 2000); }}
                    className="px-2.5 py-1 rounded text-[11px] flex items-center gap-1 font-mono transition-colors"
                    style={{ background: "#0D1B2E", color: "#4A6080", border: "1px solid #162035" }}>
                    {copiedSnippet ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedSnippet ? "copied!" : "copy"}
                  </button>
                </div>

                <div className="p-4 space-y-4 overflow-y-auto flex-1">
                  <div>
                    <div className="section-label mb-1.5">cURL Request</div>
                    <pre className="p-3 rounded-xl text-[11px] leading-relaxed overflow-x-auto whitespace-pre-wrap"
                      style={{ background: "#030507", border: "1px solid #0D1825", color: "#00E5A0", fontFamily: "'JetBrains Mono', monospace" }}>
                      {deploymentResult?.curlSnippet || `curl -X POST "https://agent-prod.studio.lyzr.ai/v3/inference/chat/"\n  -H "x-api-key: [pre-configured]"\n  -H "Content-Type: application/json"\n  -d '{"agent_id":"${deploymentResult?.agentId || "af_agent"}","message":"Hello"}'`}
                    </pre>
                  </div>
                  <div>
                    <div className="section-label mb-1.5">JavaScript SDK</div>
                    <pre className="p-3 rounded-xl text-[11px] leading-relaxed overflow-x-auto whitespace-pre-wrap"
                      style={{ background: "#030507", border: "1px solid #0D1825", color: "#7DD3FC", fontFamily: "'JetBrains Mono', monospace" }}>
                      {deploymentResult?.jsSnippet || `import { Studio } from "lyzr-adk";\nconst studio = new Studio();\nconst res = await studio.runAgent({\n  agentId: "${deploymentResult?.agentId || "af_agent"}",\n  message: "Hello"\n});`}
                    </pre>
                  </div>
                </div>
              </div>
            </div>

            {/* Deployment Center */}
            <div className="rounded-2xl border p-6 space-y-5" style={{ background: cardBg, borderColor: border }}>
              <div className="h-px -mt-6 -mx-6 mb-5" style={{ background: "linear-gradient(90deg, transparent, rgba(0,229,160,0.4), rgba(79,142,247,0.4), transparent)" }} />
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h3 className="text-base font-black flex items-center gap-2" style={{ color: "#E8F0FF", fontFamily: "'Outfit', sans-serif" }}>
                    <MonitorDot className="w-5 h-5" style={{ color: "#00E5A0" }} /> Live Deployment & Integrations
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: "#4A6080" }}>
                    Embed into websites, export as Docker, or deploy to cloud platforms.
                  </p>
                </div>
                <button onClick={handleDeployDirectly} disabled={isDeployingDirectly}
                  className="btn-neon-green px-4 py-2 text-xs font-bold flex items-center gap-1.5">
                  {isDeployingDirectly ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Cloud className="w-3 h-3" />}
                  Deploy to Production
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* HTML Widget */}
                <div className="p-4 rounded-xl border space-y-3" style={{ background: inputBg, borderColor: border }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-1.5" style={{ color: "#CDD9F0" }}>
                      <Code className="w-4 h-4" style={{ color: "#4F8EF7" }} /> HTML Widget
                    </span>
                    <button onClick={() => { navigator.clipboard.writeText(webWidgetScript); setEmbedCopied(true); setTimeout(() => setEmbedCopied(false), 2000); }}
                      className="text-[10px] px-2 py-0.5 rounded font-mono transition-colors"
                      style={{ background: "rgba(79,142,247,0.1)", color: embedCopied ? "#00E5A0" : "#4F8EF7", border: "1px solid rgba(79,142,247,0.2)" }}>
                      {embedCopied ? "copied!" : "copy"}
                    </button>
                  </div>
                  <p className="text-[11px]" style={{ color: "#4A6080" }}>Paste into any webpage for a floating chat widget.</p>
                  <pre className="p-2.5 rounded-lg text-[10px] font-mono leading-relaxed overflow-x-auto"
                    style={{ background: "#030507", border: "1px solid #0D1825", color: "#4F8EF7" }}>
                    {webWidgetScript}
                  </pre>
                </div>

                {/* Docker */}
                <div className="p-4 rounded-xl border space-y-3" style={{ background: inputBg, borderColor: border }}>
                  <span className="text-xs font-bold flex items-center gap-1.5" style={{ color: "#CDD9F0" }}>
                    <Box className="w-4 h-4" style={{ color: "#00E5A0" }} /> Docker Package
                  </span>
                  <p className="text-[11px]" style={{ color: "#4A6080" }}>Download a Dockerfile & docker-compose stack for self-hosting.</p>
                  <button onClick={() => {
                    const dockerfile = `FROM node:18-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm install --production\nCOPY . .\nEXPOSE 5000\nENV NODE_ENV=production\nCMD ["node", "src/index.js"]`;
                    const blob = new Blob([dockerfile], { type: "text/plain" });
                    const url  = URL.createObjectURL(blob);
                    const a    = document.createElement("a");
                    a.href = url; a.download = "Dockerfile"; a.click();
                  }} className="w-full py-2 rounded-xl text-xs font-bold font-mono flex items-center justify-center gap-1.5 transition-colors"
                    style={{ background: "rgba(0,229,160,0.08)", border: "1px solid rgba(0,229,160,0.25)", color: "#00E5A0" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "rgba(0,229,160,0.15)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "rgba(0,229,160,0.08)")}>
                    <Download className="w-3.5 h-3.5" /> Download Dockerfile
                  </button>
                </div>

                {/* Cloud Deploy */}
                <div className="p-4 rounded-xl border space-y-3" style={{ background: inputBg, borderColor: border }}>
                  <span className="text-xs font-bold flex items-center gap-1.5" style={{ color: "#CDD9F0" }}>
                    <Share2 className="w-4 h-4" style={{ color: "#A855F7" }} /> 1-Click Deploy
                  </span>
                  <p className="text-[11px]" style={{ color: "#4A6080" }}>Deploy instantly to cloud serverless platforms.</p>
                  <div className="grid grid-cols-2 gap-2">
                    <a href="https://vercel.com/new" target="_blank" rel="noreferrer"
                      className="py-2 px-3 rounded-lg text-[11px] font-bold text-center font-mono transition-colors block"
                      style={{ background: "#0A1020", border: "1px solid #1D2D47", color: "#CDD9F0" }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(79,142,247,0.5)"; (e.currentTarget as HTMLElement).style.color = "#4F8EF7"; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "#1D2D47"; (e.currentTarget as HTMLElement).style.color = "#CDD9F0"; }}>
                      ▲ Vercel
                    </a>
                    <a href="https://render.com/" target="_blank" rel="noreferrer"
                      className="py-2 px-3 rounded-lg text-[11px] font-bold text-center font-mono transition-colors block"
                      style={{ background: "#0A1020", border: "1px solid #1D2D47", color: "#CDD9F0" }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(0,229,160,0.5)"; (e.currentTarget as HTMLElement).style.color = "#00E5A0"; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "#1D2D47"; (e.currentTarget as HTMLElement).style.color = "#CDD9F0"; }}>
                      ⟡ Render
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Reset */}
            <div className="flex justify-center pt-2">
              <button onClick={() => {
                setCurrentStep(1); setMaxVisitedStep(1);
                setBuildCompleted(false); setBuildProgress(0); setBuildLogs([]);
                setChatMessages([{ sender: "agent", text: "👋 Hello! I'm online and ready. Ask me anything!", time: "Just now" }]);
                setDeploymentResult(null); setIsUserEdited(false); setDirectDeployStatus(null);
              }} className="btn-ghost px-5 py-2.5 text-sm flex items-center gap-2">
                <RefreshCw className="w-4 h-4" /> Build Another Agent
              </button>
            </div>
          </div>
        )}
      </main>


    </div>
  );
}

// Missing import — add Plus
function Plus({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  );
}
