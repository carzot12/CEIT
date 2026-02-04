import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Export auth models
export * from "./models/auth";
import { users } from "./models/auth";

export const internships = pgTable("internships", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  company: text("company").notNull(),
  location: text("location").notNull(),
  description: text("description").notNull(),
  requirements: text("requirements").notNull(),
  postedAt: timestamp("posted_at").defaultNow(),
});

export const applications = pgTable("applications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(), // References auth user id
  internshipId: integer("internship_id").notNull(),
  status: text("status", { enum: ["applied", "interviewing", "offer", "rejected"] }).notNull().default("applied"),
  appliedAt: timestamp("applied_at").defaultNow(),
});

// Relations
export const internshipsRelations = relations(internships, ({ many }) => ({
  applications: many(applications),
}));

export const applicationsRelations = relations(applications, ({ one }) => ({
  internship: one(internships, {
    fields: [applications.internshipId],
    references: [internships.id],
  }),
}));

// Schemas
export const insertInternshipSchema = createInsertSchema(internships).omit({ id: true, postedAt: true });
export const insertApplicationSchema = createInsertSchema(applications).omit({ id: true, appliedAt: true, userId: true });

// Types
export type Internship = typeof internships.$inferSelect;
export type InsertInternship = z.infer<typeof insertInternshipSchema>;
export type Application = typeof applications.$inferSelect;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;

// API Types
export type CreateInternshipRequest = InsertInternship;
export type CreateApplicationRequest = { internshipId: number; status?: "applied" | "interviewing" | "offer" | "rejected" };
export type UpdateApplicationRequest = { status: "applied" | "interviewing" | "offer" | "rejected" };

export type InternshipResponse = Internship;
export type ApplicationResponse = Application & { internship?: Internship };

// Company Settings
export const companySettings = pgTable("company_settings", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull().default(""),
  logoUrl: text("logo_url"),
  constructionSite: text("construction_site"),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertCompanySettingsSchema = createInsertSchema(companySettings).omit({ id: true, updatedAt: true });

export type CompanySettings = typeof companySettings.$inferSelect;
export type InsertCompanySettings = z.infer<typeof insertCompanySettingsSchema>;
export type UpdateCompanySettingsRequest = Partial<InsertCompanySettings>;

// Time Entries (Daily time tracking)
export const timeEntries = pgTable("time_entries", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  projectId: integer("project_id"),
  date: timestamp("date").notNull(),
  startTime: text("start_time").notNull(), // HH:MM format
  endTime: text("end_time"), // HH:MM format
  breakMinutes: integer("break_minutes").default(0),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTimeEntrySchema = createInsertSchema(timeEntries).omit({ id: true, createdAt: true, updatedAt: true, userId: true });
export type TimeEntry = typeof timeEntries.$inferSelect;
export type InsertTimeEntry = z.infer<typeof insertTimeEntrySchema>;
export type CreateTimeEntryRequest = Omit<InsertTimeEntry, 'userId'>;
export type UpdateTimeEntryRequest = Partial<CreateTimeEntryRequest>;

// Todos
export const todos = pgTable("todos", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  projectId: integer("project_id"),
  title: text("title").notNull(),
  completed: boolean("completed").default(false),
  dueDate: timestamp("due_date"),
  priority: text("priority", { enum: ["low", "medium", "high"] }).default("medium"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTodoSchema = createInsertSchema(todos).omit({ id: true, createdAt: true, updatedAt: true, userId: true });
export type Todo = typeof todos.$inferSelect;
export type InsertTodo = z.infer<typeof insertTodoSchema>;
export type CreateTodoRequest = Omit<InsertTodo, 'userId'>;
export type UpdateTodoRequest = Partial<CreateTodoRequest>;

// Daily Logs (Logbook entries)
export const dailyLogs = pgTable("daily_logs", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  projectId: integer("project_id"),
  date: timestamp("date").notNull(),
  learned: text("learned"), // What was learned today
  challenges: text("challenges"), // Challenges faced
  problems: text("problems"), // Problems encountered
  notes: text("notes"), // General notes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDailyLogSchema = createInsertSchema(dailyLogs).omit({ id: true, createdAt: true, updatedAt: true, userId: true });
export type DailyLog = typeof dailyLogs.$inferSelect;
export type InsertDailyLog = z.infer<typeof insertDailyLogSchema>;
export type CreateDailyLogRequest = Omit<InsertDailyLog, 'userId'>;
export type UpdateDailyLogRequest = Partial<CreateDailyLogRequest>;

// Vocabulary
export const vocabulary = pgTable("vocabulary", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  projectId: integer("project_id"),
  word: text("word").notNull(),
  translation: text("translation"),
  sourceLanguage: text("source_language").notNull().default("de"),
  targetLanguage: text("target_language").notNull().default("en"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertVocabularySchema = createInsertSchema(vocabulary).omit({ id: true, createdAt: true, updatedAt: true, userId: true });
export type Vocabulary = typeof vocabulary.$inferSelect;
export type InsertVocabulary = z.infer<typeof insertVocabularySchema>;
export type CreateVocabularyRequest = Omit<InsertVocabulary, 'userId'>;
export type UpdateVocabularyRequest = Partial<CreateVocabularyRequest>;

// User Projects (Internship tracking)
export const userProjects = pgTable("user_projects", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  company: text("company").notNull(),
  location: text("location"),
  // Company details
  constructionSite: text("construction_site"),
  companyAddress: text("company_address"),
  companyPhone: text("company_phone"),
  companyEmail: text("company_email"),
  // Dates
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  status: text("status", { enum: ["active", "completed", "archived"] }).notNull().default("active"),
  // Completion feedback
  feedback: text("feedback"),
  selfReflection: text("self_reflection"),
  skillsLearned: text("skills_learned"),
  rating: integer("rating"), // 1-5 rating
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserProjectSchema = createInsertSchema(userProjects).omit({ id: true, createdAt: true, updatedAt: true, userId: true, completedAt: true }).extend({
  startDate: z.union([z.date(), z.string().transform((val) => new Date(val))]),
  endDate: z.union([z.date(), z.string().transform((val) => new Date(val))]).optional().nullable(),
});
export const updateUserProjectSchema = insertUserProjectSchema.partial();
export const completeProjectSchema = z.object({
  feedback: z.string().optional(),
  selfReflection: z.string().optional(),
  skillsLearned: z.string().optional(),
  rating: z.number().min(1).max(5).optional(),
});
export type UserProject = typeof userProjects.$inferSelect;
export type InsertUserProject = z.infer<typeof insertUserProjectSchema>;
export type CreateUserProjectRequest = Omit<InsertUserProject, 'userId'>;
export type UpdateUserProjectRequest = z.infer<typeof updateUserProjectSchema>;
export type CompleteProjectRequest = z.infer<typeof completeProjectSchema>;
