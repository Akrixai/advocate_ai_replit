import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { authenticate, requireRole } from "./middleware/auth";
import { openaiService } from "./services/openai";
import { ocrService } from "./services/ocr";
import { notificationService } from "./services/notifications";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { insertUserSchema, insertTemplateSchema, insertLocationSchema } from "@shared/schema";
import "./types";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/admin-login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }

      // Find admin user
      const user = await storage.getUserByUsername(username);
      if (!user || user.role !== 'admin') {
        return res.status(401).json({ message: "Invalid admin credentials" });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid admin credentials" });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(401).json({ message: "Admin account is deactivated" });
      }

      // Generate JWT
      const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

      res.json({
        user: { ...user, password: undefined },
        token
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });
      
      // Generate JWT
      const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET);
      
      res.json({ 
        user: { ...user, password: undefined }, 
        token 
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ message: "Invalid registration data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET);
      
      res.json({ 
        user: { ...user, password: undefined }, 
        token 
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // User profile
  app.get("/api/auth/profile", authenticate, async (req, res) => {
    try {
      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Failed to get profile" });
    }
  });

  // Template management (Admin only)
  app.get("/api/templates", authenticate, async (req, res) => {
    try {
      const templates = await storage.getTemplates();
      res.json(templates);
    } catch (error) {
      res.status(500).json({ message: "Failed to get templates" });
    }
  });

  app.post("/api/templates", authenticate, requireRole("admin"), async (req, res) => {
    try {
      const templateData = insertTemplateSchema.parse({
        ...req.body,
        createdBy: req.user.userId,
      });
      
      const template = await storage.createTemplate(templateData);
      res.json(template);
    } catch (error) {
      console.error("Template creation error:", error);
      res.status(400).json({ message: "Invalid template data" });
    }
  });

  app.put("/api/templates/:id", authenticate, requireRole("admin"), async (req, res) => {
    try {
      const template = await storage.updateTemplate(req.params.id, req.body);
      res.json(template);
    } catch (error) {
      res.status(500).json({ message: "Failed to update template" });
    }
  });

  app.delete("/api/templates/:id", authenticate, requireRole("admin"), async (req, res) => {
    try {
      await storage.deleteTemplate(req.params.id);
      res.json({ message: "Template deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete template" });
    }
  });

  // Location management (Admin only)
  app.get("/api/locations", authenticate, async (req, res) => {
    try {
      const { state } = req.query;
      const locations = state 
        ? await storage.getLocationsByState(state as string)
        : await storage.getLocations();
      res.json(locations);
    } catch (error) {
      res.status(500).json({ message: "Failed to get locations" });
    }
  });

  app.post("/api/locations", authenticate, requireRole("admin"), async (req, res) => {
    try {
      const locationData = insertLocationSchema.parse({
        ...req.body,
        updatedBy: req.user.userId,
      });
      
      const location = await storage.createLocation(locationData);
      res.json(location);
    } catch (error) {
      res.status(400).json({ message: "Invalid location data" });
    }
  });

  // Document automation
  app.get("/api/document-automations", authenticate, async (req, res) => {
    try {
      const automations = await storage.getDocumentAutomations(req.user.userId);
      res.json(automations);
    } catch (error) {
      res.status(500).json({ message: "Failed to get document automations" });
    }
  });

  app.post("/api/document-automations", authenticate, async (req, res) => {
    try {
      const automation = await storage.createDocumentAutomation({
        ...req.body,
        userId: req.user.userId,
      });
      res.json(automation);
    } catch (error) {
      res.status(500).json({ message: "Failed to create document automation" });
    }
  });

  // OCR processing
  app.post("/api/ocr/process", authenticate, async (req, res) => {
    try {
      const { imageData, documentType } = req.body;
      const extractedData = await ocrService.processDocument(imageData, documentType);
      res.json({ extractedData });
    } catch (error) {
      console.error("OCR processing error:", error);
      res.status(500).json({ message: "Failed to process document" });
    }
  });

  // Case management
  app.get("/api/cases", authenticate, async (req, res) => {
    try {
      const cases = await storage.getCases(req.user.userId);
      res.json(cases);
    } catch (error) {
      res.status(500).json({ message: "Failed to get cases" });
    }
  });

  app.post("/api/cases", authenticate, async (req, res) => {
    try {
      const caseData = await storage.createCase({
        ...req.body,
        userId: req.user.userId,
      });
      res.json(caseData);
    } catch (error) {
      res.status(500).json({ message: "Failed to create case" });
    }
  });

  // AI-powered drafting
  app.post("/api/ai/generate-draft", authenticate, async (req, res) => {
    try {
      const { prompt, draftType, context } = req.body;
      const draft = await openaiService.generateLegalDraft(prompt, draftType, context);
      
      const savedDraft = await storage.createDraft({
        userId: req.user.userId,
        title: `AI Generated ${draftType}`,
        content: draft,
        draftType,
        aiGenerated: true,
      });
      
      res.json(savedDraft);
    } catch (error) {
      console.error("Draft generation error:", error);
      res.status(500).json({ message: "Failed to generate draft" });
    }
  });

  // Compliance checking
  app.post("/api/ai/check-compliance", authenticate, async (req, res) => {
    try {
      const { content, draftType } = req.body;
      const complianceResult = await openaiService.checkCompliance(content, draftType);
      res.json(complianceResult);
    } catch (error) {
      res.status(500).json({ message: "Failed to check compliance" });
    }
  });

  // Judge analysis
  app.get("/api/judge-analysis/:judgeName", authenticate, async (req, res) => {
    try {
      const analysis = await storage.getJudgeAnalysis(req.params.judgeName);
      res.json(analysis);
    } catch (error) {
      res.status(500).json({ message: "Failed to get judge analysis" });
    }
  });

  app.post("/api/judge-analysis", authenticate, async (req, res) => {
    try {
      const { judgeName, caseData } = req.body;
      const analysis = await openaiService.analyzeJudge(judgeName, caseData);
      
      const savedAnalysis = await storage.createOrUpdateJudgeAnalysis({
        judgeName,
        ...analysis,
      });
      
      res.json(savedAnalysis);
    } catch (error) {
      res.status(500).json({ message: "Failed to analyze judge" });
    }
  });

  // Win prediction
  app.post("/api/ai/predict-win", authenticate, async (req, res) => {
    try {
      const { caseDetails, judgeData } = req.body;
      const prediction = await openaiService.predictWinProbability(caseDetails, judgeData);
      
      const savedPrediction = await storage.createWinPrediction({
        userId: req.user.userId,
        caseDetails,
        ...prediction,
      });
      
      res.json(savedPrediction);
    } catch (error) {
      res.status(500).json({ message: "Failed to predict win probability" });
    }
  });

  // Notifications
  app.get("/api/notifications", authenticate, async (req, res) => {
    try {
      const notifications = await storage.getNotifications(req.user.userId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Failed to get notifications" });
    }
  });

  app.post("/api/notifications/send", authenticate, async (req, res) => {
    try {
      const { type, title, message, recipientId } = req.body;
      
      const notification = await storage.createNotification({
        userId: recipientId || req.user.userId,
        type,
        title,
        message,
      });
      
      // Send notification based on type
      if (type === 'sms') {
        await notificationService.sendSMS(recipientId, message);
      } else if (type === 'email') {
        await notificationService.sendEmail(recipientId, title, message);
      } else if (type === 'whatsapp') {
        await notificationService.sendWhatsApp(recipientId, message);
      }
      
      res.json(notification);
    } catch (error) {
      res.status(500).json({ message: "Failed to send notification" });
    }
  });

  // Analytics
  app.get("/api/analytics/user-stats", authenticate, async (req, res) => {
    try {
      const stats = await storage.getUserStats(req.user.userId);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user stats" });
    }
  });

  app.get("/api/analytics/admin", authenticate, requireRole("admin"), async (req, res) => {
    try {
      const analytics = await storage.getAdminAnalytics();
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: "Failed to get admin analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
