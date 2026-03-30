import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/canvases", async (_req, res) => {
    const canvases = await storage.listCanvases();
    res.json(canvases);
  });

  app.get("/api/canvases/:id", async (req, res) => {
    const canvas = await storage.getCanvas(req.params.id);
    if (!canvas) return res.status(404).json({ error: "Canvas not found" });
    res.json(canvas);
  });

  app.post("/api/canvases", async (req, res) => {
    const { name, nodes, edges } = req.body;
    if (!name || !nodes || !edges) {
      return res.status(400).json({ error: "name, nodes, and edges are required" });
    }
    const canvas = await storage.createCanvas({ name, nodes, edges });
    res.status(201).json(canvas);
  });

  app.patch("/api/canvases/:id", async (req, res) => {
    const updated = await storage.updateCanvas(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "Canvas not found" });
    res.json(updated);
  });

  app.delete("/api/canvases/:id", async (req, res) => {
    const deleted = await storage.deleteCanvas(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Canvas not found" });
    res.json({ ok: true });
  });

  app.get("/api/config", async (_req, res) => {
    const config = await storage.getGlobalConfig();
    res.json(config || { settings: null });
  });

  app.put("/api/config", async (req, res) => {
    const { settings } = req.body;
    if (!settings) return res.status(400).json({ error: "settings is required" });
    const config = await storage.saveGlobalConfig(settings);
    res.json(config);
  });

  const httpServer = createServer(app);
  return httpServer;
}
