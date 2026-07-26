# AgentForge 🚀

> **AI Agent Builder Platform** — Build, configure, deploy and test production-ready AI agents in 6 guided steps using Lyzr, OpenRouter, and Gemini.

![AgentForge](https://img.shields.io/badge/AgentForge-v2.0-4F8EF7?style=for-the-badge&logo=robot&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Tests](https://img.shields.io/badge/E2E%20Tests-13%2F13%20Passing-00E5A0?style=for-the-badge)

---

## ✨ Features

- **6-Step Wizard** — Template → Configure → Knowledge & Tools → Code & Boilerplate → Build → Test & Launch
- **Multi-Provider Support** — OpenAI, Anthropic Claude, Google Gemini, OpenRouter (Mixtral, LLaMA, Qwen)
- **Live Python DSL Editor** — Auto-generated boilerplate with real-time code updates, AST validation, and edit mode
- **RAG Knowledge Base** — Upload PDFs, DOCX, TXT and index web docs / GitHub repos
- **Tool Integrations** — Slack, Notion, Gmail, GitHub, Discord, Webhook toggles
- **Build Pipeline** — Real-time animated build log with Lyzr Cloud deployment
- **Chat Playground** — Live agent chat with prompt suggestions and source tracking
- **Deployment Center** — HTML embed widget, Dockerfile export, 1-click Vercel/Render deploy
- **Cyberpunk UI** — Dark tech theme with neon accents, terminal panels, animated grid background

---

## 🗂️ Project Structure

```
AgentForge/
├── frontend/               # Next.js 14 frontend (React + TypeScript + Tailwind)
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx        # Main 6-step wizard
│   │   │   ├── layout.tsx
│   │   │   └── globals.css     # Cyberpunk theme
│   │   └── components/
│   │       └── StepNavigation.tsx
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/                # Express.js REST API
│   ├── src/
│   │   ├── index.js            # Server entry point
│   │   └── routes/
│   │       └── api.js          # All API endpoints
│   │   └── utils/
│   │       ├── astValidator.js     # Python DSL security validator
│   │       ├── lyzrTranslator.js   # DSL → Lyzr JSON converter
│   │       └── templates.js        # Pre-built agent templates
│   └── package.json
│
├── tests/
│   └── e2e_suite.js        # End-to-end integration test suite (13 tests)
│
└── diagrams/               # System design & architecture diagrams
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm

### 1. Clone the repo
```bash
git clone https://github.com/Faishal058/AgentForge.git
cd AgentForge
```

### 2. Backend Setup
```bash
cd backend
npm install

# Create .env with your API keys
cat > .env << EOF
LYZR_API_KEY=your_lyzr_key
GEMINI_API_KEY=your_gemini_key
ELEVENLABS_API_KEY=your_elevenlabs_key
OPENROUTER_API_KEY=your_openrouter_key
EOF

node src/index.js
# Backend runs on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:3000
```

### 4. Run E2E Tests
```bash
# From project root (backend must be running)
node tests/e2e_suite.js
```

---

## 🧪 E2E Test Results

```
📊 E2E TEST RESULTS: 13 PASSED, 0 FAILED

✅ PASS: GET /api/health returns HTTP 200 & status ok
✅ PASS: GET /api/templates returns array of prebuilt templates
✅ PASS: At least 4 prebuilt templates available
✅ PASS: POST /api/python/validate accepts valid DSL spec
✅ PASS: Extracted agent name matches spec
✅ PASS: POST /api/python/validate rejects eval calls
✅ PASS: POST /api/python/convert translates DSL payload
✅ PASS: Lyzr payload name correctly mapped
✅ PASS: Lyzr payload provider correctly mapped
✅ PASS: POST /api/agent/deploy succeeds
✅ PASS: cURL snippet generated
✅ PASS: POST /api/chat responds successfully
✅ PASS: Chat agent returns non-empty response
```

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health & key status |
| GET | `/api/templates` | Fetch prebuilt agent templates |
| POST | `/api/python/validate` | AST-validate Python DSL spec |
| POST | `/api/python/convert` | Convert DSL → Lyzr JSON payload |
| POST | `/api/agent/deploy` | Deploy agent & generate snippets |
| POST | `/api/chat` | Live agent chat inference |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| AI APIs | Lyzr Cloud, OpenRouter, Google Gemini, ElevenLabs |
| Fonts | Outfit, Inter, JetBrains Mono |
| Icons | Lucide React |

---

## 📄 License

MIT © 2026 AgentForge
