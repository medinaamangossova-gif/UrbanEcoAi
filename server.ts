import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import {
  handleAnalyzeTerritory,
  handleGenerateConcept,
  handleGenerateImage,
  handleHealth,
  handleVisualRedesign,
} from "./api/_lib/geminiHandlers.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "6mb" }));

  app.get("/api/health", (req, res) => {
    void handleHealth(req, res);
  });

  app.post("/api/analyze-territory", (req, res) => {
    void handleAnalyzeTerritory(req, res);
  });

  app.post("/api/visual-redesign", (req, res) => {
    void handleVisualRedesign(req, res);
  });

  app.post("/api/concept", (req, res) => {
    void handleGenerateConcept(req, res);
  });

  app.post("/api/generate-image", (req, res) => {
    void handleGenerateImage(req, res);
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`UrbanEcoAI server listening on http://localhost:${PORT}`);
  });
}

startServer();
