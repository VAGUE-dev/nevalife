import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dietRoutes from "./server/routes/dietRoutes";
import mentalRoutes from "./server/routes/mentalRoutes";
import moodRoutes from "./server/routes/moodRoutes";
import insightsRoutes from "./server/routes/insightsRoutes";
import myHealthRoutes from "./server/routes/myHealthRoutes";
import appointmentsRoutes from "./server/routes/appointmentsRoutes";
import languageRoutes from "./server/routes/languageRoutes";
import searchRoutes from "./server/routes/searchRoutes";
import { gemmaService } from "./server/services/gemmaService";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON middleware
  app.use(express.json());

  // Healthcheck endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "NovaLife Healthcare Backend", ai: "Local Gemma AI" });
  });

  // Gemma status endpoint
  app.get("/api/gemma/status", async (req, res) => {
    try {
      const status = await gemmaService.checkStatus();
      res.json(status);
    } catch (err: any) {
      res.status(500).json({ connected: false, error: err.message });
    }
  });

  // Mount API routes
  app.use("/api/diet", dietRoutes);
  app.use("/api/mental", mentalRoutes);
  app.use("/api/mood", moodRoutes);
  app.use("/api/insights", insightsRoutes);
  app.use("/api/myhealth", myHealthRoutes);
  app.use("/api/appointments", appointmentsRoutes);
  app.use("/api/language", languageRoutes);
  app.use("/api/search", searchRoutes);

  // Vite development middleware or production static server
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[NovaLife Server] Diet Backend running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
