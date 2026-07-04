import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { dbService } from "./src/server/dbService.js";
import { runMultiAgentPipeline } from "./src/server/agents.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set up size limit for uploading high-res crop base64 images
  app.use(express.json({ limit: "20mb" }));
  app.use(express.urlencoded({ limit: "20mb", extended: true }));

  // Middleware to extract custom user session header
  const getUserId = (req: Request): string | null => {
    return (req.headers["x-user-id"] as string) || null;
  };

  // --- API ROUTES ---

  // Health check
  app.get("/api/health", (req: Request, res: Response) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Passwordless authentication (Login / Signup)
  app.post("/api/auth/login", (req: Request, res: Response) => {
    const { emailOrPhone, name } = req.body;

    if (!emailOrPhone) {
      res.status(400).json({ error: "Email or phone number is required" });
      return;
    }

    try {
      // Find or create user
      let user = dbService.getUserByEmailOrPhone(emailOrPhone);
      if (!user) {
        user = dbService.createUser(emailOrPhone, name || "Farmer");
      }
      res.json({ user });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Authentication failed" });
    }
  });

  // Get current user details
  app.get("/api/auth/me", (req: Request, res: Response) => {
    const userId = getUserId(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const user = dbService.getUserById(userId);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.json({ user });
  });

  // Get farm profiles
  app.get("/api/farms", (req: Request, res: Response) => {
    const userId = getUserId(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    try {
      const farms = dbService.getFarms(userId);
      res.json({ farms });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to fetch farms" });
    }
  });

  // Create farm profile
  app.post("/api/farms", (req: Request, res: Response) => {
    const userId = getUserId(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { name, cropType, locationName, latitude, longitude, plantingDate } = req.body;

    if (!name || !cropType || !locationName || latitude === undefined || longitude === undefined || !plantingDate) {
      res.status(400).json({ error: "Missing required farm parameters" });
      return;
    }

    try {
      const newFarm = dbService.createFarm(userId, {
        name,
        cropType,
        locationName,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        plantingDate,
      });
      res.json({ farm: newFarm });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to create farm" });
    }
  });

  // Update farm profile
  app.put("/api/farms/:id", (req: Request, res: Response) => {
    const userId = getUserId(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { id } = req.params;
    const { name, cropType, locationName, latitude, longitude, plantingDate } = req.body;

    try {
      const updatedFarm = dbService.updateFarm(userId, id, {
        ...(name && { name }),
        ...(cropType && { cropType }),
        ...(locationName && { locationName }),
        ...(latitude !== undefined && { latitude: parseFloat(latitude) }),
        ...(longitude !== undefined && { longitude: parseFloat(longitude) }),
        ...(plantingDate && { plantingDate }),
      });

      if (!updatedFarm) {
        res.status(404).json({ error: "Farm profile not found" });
        return;
      }

      res.json({ farm: updatedFarm });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to update farm profile" });
    }
  });

  // Get scan histories
  app.get("/api/scans", (req: Request, res: Response) => {
    const userId = getUserId(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { farmId } = req.query;

    try {
      const scans = dbService.getScans(userId, farmId as string);
      res.json({ scans });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to fetch scan history" });
    }
  });

  // Submit scan to Multi-Agent Diagnosis Pipeline
  app.post("/api/scans", async (req: Request, res: Response) => {
    const userId = getUserId(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const { imageUrl, farmId } = req.body;

    if (!imageUrl) {
      res.status(400).json({ error: "Crop leaf image is required" });
      return;
    }

    if (!farmId) {
      res.status(400).json({ error: "Farm profile association is required" });
      return;
    }

    try {
      // 1. Get farm details for location and crop specifications
      const farm = dbService.getFarmById(farmId);
      if (!farm || farm.userId !== userId) {
        res.status(404).json({ error: "Farm profile not found" });
        return;
      }

      // 2. Run the Gemini Multi-Agent orchestration pipeline
      const pipelineResult = await runMultiAgentPipeline(
        imageUrl,
        farm.cropType,
        farm.latitude,
        farm.longitude,
        farm.locationName
      );

      // 3. Save the resulting diagnosis to persistent Firestore equivalent storage
      const newScan = dbService.createScan(userId, {
        farmId,
        imageUrl,
        cropType: farm.cropType,
        analysis: pipelineResult.analysis,
        thinkingSteps: pipelineResult.thinkingSteps,
        weatherForecast: pipelineResult.weatherForecast,
        reminderScheduled: false,
      });

      res.json({ scan: newScan });
    } catch (err: any) {
      console.error("Diagnosis error:", err);
      res.status(500).json({ error: err.message || "AI Multi-Agent pipeline error" });
    }
  });

  // Schedule follow-up check reminders
  app.post("/api/scans/:id/reminder", (req: Request, res: Response) => {
    const userId = getUserId(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const scanId = req.params.id;
    const { daysCount } = req.body;

    if (!daysCount || typeof daysCount !== "number") {
      res.status(400).json({ error: "Follow-up offset 'daysCount' is required" });
      return;
    }

    try {
      const scans = dbService.getScans(userId);
      const scan = scans.find(s => s.id === scanId);
      if (!scan) {
        res.status(404).json({ error: "Scan record not found" });
        return;
      }

      const farm = dbService.getFarmById(scan.farmId);
      const farmName = farm ? farm.name : "My Farm";

      // Calculate scheduled date
      const scheduledDate = new Date();
      scheduledDate.setDate(scheduledDate.getDate() + daysCount);

      // Update scan record
      dbService.updateScanReminder(userId, scanId, daysCount, scheduledDate.toISOString());

      // Create reminder task
      const reminder = dbService.createReminder(userId, {
        farmId: scan.farmId,
        farmName,
        scanId,
        cropType: scan.cropType,
        diseaseName: scan.analysis.diseaseName,
        scheduledDate: scheduledDate.toISOString(),
        daysCount,
      });

      res.json({ reminder });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to schedule follow-up" });
    }
  });

  // Get reminders list
  app.get("/api/reminders", (req: Request, res: Response) => {
    const userId = getUserId(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    try {
      const reminders = dbService.getReminders(userId);
      res.json({ reminders });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to fetch reminders" });
    }
  });

  // Complete/resolve reminder
  app.post("/api/reminders/:id/complete", (req: Request, res: Response) => {
    const userId = getUserId(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const reminderId = req.params.id;

    try {
      const success = dbService.updateReminderStatus(userId, reminderId, "completed");
      if (success) {
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "Reminder not found" });
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to complete reminder" });
    }
  });

  // --- VITE MIDDLEWARE SETUP ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
