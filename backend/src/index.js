const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

// Load .env explicitly from backend root
dotenv.config({ path: path.join(__dirname, "../.env") });

const apiRoutes = require("./routes/api");

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for Next.js frontend & external API clients
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-api-key", "X-API-Key"],
  })
);

// JSON body parser
app.use(express.json({ limit: "10mb" }));

// Mount API routes under /api
app.use("/api", apiRoutes);

// Root Status
app.get("/", (req, res) => {
  res.send({
    name: "AgentForge Express Backend",
    version: "2.0.0",
    status: "online",
    healthCheck: "/api/health",
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 AgentForge Express Backend listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
