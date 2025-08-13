import { 
  users, templates, locations, documentAutomations, cases, drafts, 
  judgeAnalysis, winPredictions, notifications, subscriptionUsage,
  type User, type InsertUser, type Template, type InsertTemplate,
  type Location, type InsertLocation, type DocumentAutomation, 
  type InsertDocumentAutomation, type Case, type InsertCase,
  type Draft, type InsertDraft, type JudgeAnalysis, type WinPrediction, 
  type InsertWinPrediction, type Notification, type InsertNotification
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  
  // Template management
  getTemplates(): Promise<Template[]>;
  getTemplate(id: string): Promise<Template | undefined>;
  createTemplate(template: InsertTemplate): Promise<Template>;
  updateTemplate(id: string, updates: Partial<Template>): Promise<Template>;
  deleteTemplate(id: string): Promise<void>;
  
  // Location management
  getLocations(): Promise<Location[]>;
  getLocationsByState(state: string): Promise<Location[]>;
  createLocation(location: InsertLocation): Promise<Location>;
  updateLocation(id: string, updates: Partial<Location>): Promise<Location>;
  
  // Document automation
  getDocumentAutomations(userId: string): Promise<DocumentAutomation[]>;
  getDocumentAutomation(id: string): Promise<DocumentAutomation | undefined>;
  createDocumentAutomation(automation: InsertDocumentAutomation): Promise<DocumentAutomation>;
  updateDocumentAutomation(id: string, updates: Partial<DocumentAutomation>): Promise<DocumentAutomation>;
  
  // Case management
  getCases(userId: string): Promise<Case[]>;
  getCase(id: string): Promise<Case | undefined>;
  createCase(caseData: InsertCase): Promise<Case>;
  updateCase(id: string, updates: Partial<Case>): Promise<Case>;
  
  // Draft management
  getDrafts(userId: string): Promise<Draft[]>;
  getDraft(id: string): Promise<Draft | undefined>;
  createDraft(draft: InsertDraft): Promise<Draft>;
  updateDraft(id: string, updates: Partial<Draft>): Promise<Draft>;
  
  // Judge analysis
  getJudgeAnalysis(judgeName: string): Promise<JudgeAnalysis | undefined>;
  createOrUpdateJudgeAnalysis(analysis: Partial<JudgeAnalysis>): Promise<JudgeAnalysis>;
  
  // Win predictions
  getWinPredictions(userId: string): Promise<WinPrediction[]>;
  createWinPrediction(prediction: InsertWinPrediction): Promise<WinPrediction>;
  
  // Notifications
  getNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  updateNotificationStatus(id: string, status: string): Promise<void>;
  
  // Analytics
  getUserStats(userId: string): Promise<any>;
  getAdminAnalytics(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getTemplates(): Promise<Template[]> {
    return await db.select().from(templates).where(eq(templates.isActive, true)).orderBy(desc(templates.createdAt));
  }

  async getTemplate(id: string): Promise<Template | undefined> {
    const [template] = await db.select().from(templates).where(eq(templates.id, id));
    return template || undefined;
  }

  async createTemplate(template: InsertTemplate): Promise<Template> {
    const [newTemplate] = await db.insert(templates).values(template).returning();
    return newTemplate;
  }

  async updateTemplate(id: string, updates: Partial<Template>): Promise<Template> {
    const [template] = await db
      .update(templates)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(templates.id, id))
      .returning();
    return template;
  }

  async deleteTemplate(id: string): Promise<void> {
    await db.update(templates).set({ isActive: false }).where(eq(templates.id, id));
  }

  async getLocations(): Promise<Location[]> {
    return await db.select().from(locations).where(eq(locations.isActive, true));
  }

  async getLocationsByState(state: string): Promise<Location[]> {
    return await db.select().from(locations)
      .where(and(eq(locations.state, state), eq(locations.isActive, true)));
  }

  async createLocation(location: InsertLocation): Promise<Location> {
    const [newLocation] = await db.insert(locations).values(location).returning();
    return newLocation;
  }

  async updateLocation(id: string, updates: Partial<Location>): Promise<Location> {
    const [location] = await db
      .update(locations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(locations.id, id))
      .returning();
    return location;
  }

  async getDocumentAutomations(userId: string): Promise<DocumentAutomation[]> {
    return await db.select().from(documentAutomations)
      .where(eq(documentAutomations.userId, userId))
      .orderBy(desc(documentAutomations.createdAt));
  }

  async getDocumentAutomation(id: string): Promise<DocumentAutomation | undefined> {
    const [automation] = await db.select().from(documentAutomations)
      .where(eq(documentAutomations.id, id));
    return automation || undefined;
  }

  async createDocumentAutomation(automation: InsertDocumentAutomation): Promise<DocumentAutomation> {
    const [newAutomation] = await db.insert(documentAutomations).values(automation).returning();
    return newAutomation;
  }

  async updateDocumentAutomation(id: string, updates: Partial<DocumentAutomation>): Promise<DocumentAutomation> {
    const [automation] = await db
      .update(documentAutomations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(documentAutomations.id, id))
      .returning();
    return automation;
  }

  async getCases(userId: string): Promise<Case[]> {
    return await db.select().from(cases)
      .where(eq(cases.userId, userId))
      .orderBy(desc(cases.createdAt));
  }

  async getCase(id: string): Promise<Case | undefined> {
    const [caseRecord] = await db.select().from(cases).where(eq(cases.id, id));
    return caseRecord || undefined;
  }

  async createCase(caseData: InsertCase): Promise<Case> {
    const [newCase] = await db.insert(cases).values(caseData).returning();
    return newCase;
  }

  async updateCase(id: string, updates: Partial<Case>): Promise<Case> {
    const [caseRecord] = await db
      .update(cases)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(cases.id, id))
      .returning();
    return caseRecord;
  }

  async getDrafts(userId: string): Promise<Draft[]> {
    return await db.select().from(drafts)
      .where(eq(drafts.userId, userId))
      .orderBy(desc(drafts.createdAt));
  }

  async getDraft(id: string): Promise<Draft | undefined> {
    const [draft] = await db.select().from(drafts).where(eq(drafts.id, id));
    return draft || undefined;
  }

  async createDraft(draft: InsertDraft): Promise<Draft> {
    const [newDraft] = await db.insert(drafts).values(draft).returning();
    return newDraft;
  }

  async updateDraft(id: string, updates: Partial<Draft>): Promise<Draft> {
    const [draft] = await db
      .update(drafts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(drafts.id, id))
      .returning();
    return draft;
  }

  async getJudgeAnalysis(judgeName: string): Promise<JudgeAnalysis | undefined> {
    const [analysis] = await db.select().from(judgeAnalysis)
      .where(eq(judgeAnalysis.judgeName, judgeName));
    return analysis || undefined;
  }

  async createOrUpdateJudgeAnalysis(analysis: Partial<JudgeAnalysis>): Promise<JudgeAnalysis> {
    if (analysis.judgeName) {
      const existing = await this.getJudgeAnalysis(analysis.judgeName);
      if (existing) {
        const [updated] = await db
          .update(judgeAnalysis)
          .set({ ...analysis, lastUpdated: new Date() })
          .where(eq(judgeAnalysis.judgeName, analysis.judgeName))
          .returning();
        return updated;
      }
    }
    
    const [newAnalysis] = await db.insert(judgeAnalysis).values(analysis as any).returning();
    return newAnalysis;
  }

  async getWinPredictions(userId: string): Promise<WinPrediction[]> {
    return await db.select().from(winPredictions)
      .where(eq(winPredictions.userId, userId))
      .orderBy(desc(winPredictions.createdAt));
  }

  async createWinPrediction(prediction: InsertWinPrediction): Promise<WinPrediction> {
    const [newPrediction] = await db.insert(winPredictions).values(prediction).returning();
    return newPrediction;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return await db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async updateNotificationStatus(id: string, status: string): Promise<void> {
    await db.update(notifications)
      .set({ status, sentAt: status === 'sent' ? new Date() : undefined })
      .where(eq(notifications.id, id));
  }

  async getUserStats(userId: string): Promise<any> {
    const user = await this.getUser(userId);
    if (!user) return null;

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const [usage] = await db.select().from(subscriptionUsage)
      .where(and(
        eq(subscriptionUsage.userId, userId),
        eq(subscriptionUsage.month, currentMonth),
        eq(subscriptionUsage.year, currentYear)
      ));

    const totalCases = await db.select({ count: sql<number>`count(*)` }).from(cases)
      .where(eq(cases.userId, userId));

    const totalDocuments = await db.select({ count: sql<number>`count(*)` }).from(documentAutomations)
      .where(eq(documentAutomations.userId, userId));

    return {
      user,
      usage: usage || { documentsGenerated: 0, aiQueriesUsed: 0, ocrScansUsed: 0 },
      totalCases: totalCases[0]?.count || 0,
      totalDocuments: totalDocuments[0]?.count || 0,
    };
  }

  async getAdminAnalytics(): Promise<any> {
    const totalUsers = await db.select({ count: sql<number>`count(*)` }).from(users);
    const totalTemplates = await db.select({ count: sql<number>`count(*)` }).from(templates)
      .where(eq(templates.isActive, true));
    const totalDocuments = await db.select({ count: sql<number>`count(*)` }).from(documentAutomations);
    
    const usersByRole = await db.select({
      role: users.role,
      count: sql<number>`count(*)`
    }).from(users).groupBy(users.role);

    return {
      totalUsers: totalUsers[0]?.count || 0,
      totalTemplates: totalTemplates[0]?.count || 0,
      totalDocuments: totalDocuments[0]?.count || 0,
      usersByRole,
    };
  }
}

export const storage = new DatabaseStorage();
