import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, jsonb, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Users table with role-based authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull(), // 'admin', 'lawyer', 'user'
  crnNumber: text("crn_number"), // Only for lawyers
  fullName: text("full_name").notNull(),
  phone: text("phone"),
  isActive: boolean("is_active").default(true),
  subscriptionPlan: text("subscription_plan").default('free'), // 'free', 'basic', 'premium', 'enterprise'
  subscriptionExpiry: timestamp("subscription_expiry"),
  trialUsed: boolean("trial_used").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Legal templates managed by admin
export const templates = pgTable("templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(), // 'sale_deed', 'contract', etc.
  content: text("content").notNull(), // Template with placeholders
  placeholders: jsonb("placeholders"), // Array of placeholder definitions
  requiredDocuments: jsonb("required_documents"), // Documents needed for this template
  language: text("language").default('english'),
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// States and districts with circle rates
export const locations = pgTable("locations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  state: text("state").notNull(),
  district: text("district").notNull(),
  circleRate: decimal("circle_rate", { precision: 10, scale: 2 }).notNull(),
  isActive: boolean("is_active").default(true),
  updatedBy: varchar("updated_by").references(() => users.id),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Document automation records
export const documentAutomations = pgTable("document_automations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  templateId: varchar("template_id").notNull().references(() => templates.id),
  locationId: varchar("location_id").references(() => locations.id),
  extractedData: jsonb("extracted_data"), // OCR extracted data
  processedData: jsonb("processed_data"), // Merged template data
  landArea: decimal("land_area", { precision: 10, scale: 4 }),
  malkiyatValue: decimal("malkiyat_value", { precision: 12, scale: 2 }),
  stampDuty: decimal("stamp_duty", { precision: 10, scale: 2 }),
  registrationFee: decimal("registration_fee", { precision: 10, scale: 2 }),
  status: text("status").default('pending'), // 'pending', 'processing', 'completed', 'approved'
  documents: jsonb("documents"), // Uploaded document URLs
  generatedDocument: text("generated_document"), // Final document URL
  digitalSignature: text("digital_signature"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Case data for eCourt integration
export const cases = pgTable("cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  caseNumber: text("case_number").notNull(),
  title: text("title").notNull(),
  stage: text("stage"),
  judgeName: text("judge_name"),
  nextHearing: timestamp("next_hearing"),
  courtName: text("court_name"),
  partyDetails: jsonb("party_details"),
  caseStatus: text("case_status"),
  ecourtData: jsonb("ecourt_data"), // Raw API data
  aiInsights: jsonb("ai_insights"), // AI analysis results
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI-generated drafts
export const drafts = pgTable("drafts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  caseId: varchar("case_id").references(() => cases.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  draftType: text("draft_type"), // 'petition', 'application', 'argument', etc.
  aiGenerated: boolean("ai_generated").default(false),
  complianceCheck: jsonb("compliance_check"), // AI compliance results
  citations: jsonb("citations"), // Legal citations
  isTemplate: boolean("is_template").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Judge analysis data
export const judgeAnalysis = pgTable("judge_analysis", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  judgeName: text("judge_name").notNull(),
  courtName: text("court_name"),
  historicalOrders: jsonb("historical_orders"),
  patterns: jsonb("patterns"), // AI-analyzed patterns
  successRate: decimal("success_rate", { precision: 5, scale: 2 }),
  recommendedArguments: jsonb("recommended_arguments"),
  riskFactors: jsonb("risk_factors"),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// Win predictions
export const winPredictions = pgTable("win_predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  caseId: varchar("case_id").references(() => cases.id),
  caseDetails: jsonb("case_details"),
  judgeAnalysisId: varchar("judge_analysis_id").references(() => judgeAnalysis.id),
  winProbability: decimal("win_probability", { precision: 5, scale: 2 }),
  riskFactors: jsonb("risk_factors"),
  mitigationStrategies: jsonb("mitigation_strategies"),
  confidenceLevel: decimal("confidence_level", { precision: 5, scale: 2 }),
  aiModel: text("ai_model"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Notifications
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // 'sms', 'email', 'whatsapp', 'in_app'
  title: text("title").notNull(),
  message: text("message").notNull(),
  status: text("status").default('pending'), // 'pending', 'sent', 'delivered', 'failed'
  scheduledFor: timestamp("scheduled_for"),
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subscription plans and usage tracking
export const subscriptionUsage = pgTable("subscription_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  month: integer("month").notNull(),
  year: integer("year").notNull(),
  documentsGenerated: integer("documents_generated").default(0),
  aiQueriesUsed: integer("ai_queries_used").default(0),
  ocrScansUsed: integer("ocr_scans_used").default(0),
  limit: jsonb("limits"), // Plan limits
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  templates: many(templates),
  documentAutomations: many(documentAutomations),
  cases: many(cases),
  drafts: many(drafts),
  winPredictions: many(winPredictions),
  notifications: many(notifications),
  subscriptionUsage: many(subscriptionUsage),
}));

export const templatesRelations = relations(templates, ({ one, many }) => ({
  createdBy: one(users, { fields: [templates.createdBy], references: [users.id] }),
  documentAutomations: many(documentAutomations),
}));

export const documentAutomationsRelations = relations(documentAutomations, ({ one }) => ({
  user: one(users, { fields: [documentAutomations.userId], references: [users.id] }),
  template: one(templates, { fields: [documentAutomations.templateId], references: [templates.id] }),
  location: one(locations, { fields: [documentAutomations.locationId], references: [locations.id] }),
}));

export const casesRelations = relations(cases, ({ one, many }) => ({
  user: one(users, { fields: [cases.userId], references: [users.id] }),
  drafts: many(drafts),
  winPredictions: many(winPredictions),
}));

export const draftsRelations = relations(drafts, ({ one }) => ({
  user: one(users, { fields: [drafts.userId], references: [users.id] }),
  case: one(cases, { fields: [drafts.caseId], references: [cases.id] }),
}));

export const winPredictionsRelations = relations(winPredictions, ({ one }) => ({
  user: one(users, { fields: [winPredictions.userId], references: [users.id] }),
  case: one(cases, { fields: [winPredictions.caseId], references: [cases.id] }),
  judgeAnalysis: one(judgeAnalysis, { fields: [winPredictions.judgeAnalysisId], references: [judgeAnalysis.id] }),
}));

// Zod schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
  role: true,
  crnNumber: true,
  fullName: true,
  phone: true,
});

export const insertTemplateSchema = createInsertSchema(templates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentAutomationSchema = createInsertSchema(documentAutomations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCaseSchema = createInsertSchema(cases).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDraftSchema = createInsertSchema(drafts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLocationSchema = createInsertSchema(locations).omit({
  id: true,
  updatedAt: true,
});

export const insertWinPredictionSchema = createInsertSchema(winPredictions).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Template = typeof templates.$inferSelect;
export type InsertTemplate = z.infer<typeof insertTemplateSchema>;
export type DocumentAutomation = typeof documentAutomations.$inferSelect;
export type InsertDocumentAutomation = z.infer<typeof insertDocumentAutomationSchema>;
export type Case = typeof cases.$inferSelect;
export type InsertCase = z.infer<typeof insertCaseSchema>;
export type Draft = typeof drafts.$inferSelect;
export type InsertDraft = z.infer<typeof insertDraftSchema>;
export type Location = typeof locations.$inferSelect;
export type InsertLocation = z.infer<typeof insertLocationSchema>;
export type JudgeAnalysis = typeof judgeAnalysis.$inferSelect;
export type WinPrediction = typeof winPredictions.$inferSelect;
export type InsertWinPrediction = z.infer<typeof insertWinPredictionSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type SubscriptionUsage = typeof subscriptionUsage.$inferSelect;
