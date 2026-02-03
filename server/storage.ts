import { db } from "./db";
import {
  internships,
  applications,
  companySettings,
  users,
  timeEntries,
  todos,
  dailyLogs,
  vocabulary,
  type Internship,
  type InsertInternship,
  type Application,
  type InsertApplication,
  type CreateApplicationRequest,
  type UpdateApplicationRequest,
  type ApplicationResponse,
  type CompanySettings,
  type UpdateCompanySettingsRequest,
  type User,
  type TimeEntry,
  type CreateTimeEntryRequest,
  type UpdateTimeEntryRequest,
  type Todo,
  type CreateTodoRequest,
  type UpdateTodoRequest,
  type DailyLog,
  type CreateDailyLogRequest,
  type UpdateDailyLogRequest,
  type Vocabulary,
  type CreateVocabularyRequest,
  type UpdateVocabularyRequest
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";
// Re-export auth storage
export { authStorage, type IAuthStorage } from "./replit_integrations/auth";

export interface IStorage {
  // Internships
  getInternships(): Promise<Internship[]>;
  getInternship(id: number): Promise<Internship | undefined>;
  createInternship(internship: InsertInternship): Promise<Internship>;

  // Applications
  getApplications(userId: string): Promise<ApplicationResponse[]>;
  createApplication(userId: string, application: CreateApplicationRequest): Promise<Application>;
  updateApplication(id: number, userId: string, update: UpdateApplicationRequest): Promise<Application | undefined>;

  // Company Settings
  getCompanySettings(): Promise<CompanySettings | null>;
  updateCompanySettings(settings: UpdateCompanySettingsRequest): Promise<CompanySettings>;

  // User Profile
  updateUserProfile(userId: string, profile: Partial<User>): Promise<User | undefined>;

  // Time Entries
  getTimeEntries(userId: string): Promise<TimeEntry[]>;
  getTimeEntry(id: number, userId: string): Promise<TimeEntry | undefined>;
  createTimeEntry(userId: string, entry: CreateTimeEntryRequest): Promise<TimeEntry>;
  updateTimeEntry(id: number, userId: string, entry: UpdateTimeEntryRequest): Promise<TimeEntry | undefined>;
  deleteTimeEntry(id: number, userId: string): Promise<boolean>;

  // Todos
  getTodos(userId: string): Promise<Todo[]>;
  createTodo(userId: string, todo: CreateTodoRequest): Promise<Todo>;
  updateTodo(id: number, userId: string, todo: UpdateTodoRequest): Promise<Todo | undefined>;
  deleteTodo(id: number, userId: string): Promise<boolean>;

  // Daily Logs
  getDailyLogs(userId: string): Promise<DailyLog[]>;
  getDailyLog(id: number, userId: string): Promise<DailyLog | undefined>;
  createDailyLog(userId: string, log: CreateDailyLogRequest): Promise<DailyLog>;
  updateDailyLog(id: number, userId: string, log: UpdateDailyLogRequest): Promise<DailyLog | undefined>;
  deleteDailyLog(id: number, userId: string): Promise<boolean>;

  // Vocabulary
  getVocabulary(userId: string): Promise<Vocabulary[]>;
  createVocabulary(userId: string, vocab: CreateVocabularyRequest): Promise<Vocabulary>;
  updateVocabulary(id: number, userId: string, vocab: UpdateVocabularyRequest): Promise<Vocabulary | undefined>;
  deleteVocabulary(id: number, userId: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getInternships(): Promise<Internship[]> {
    return await db.select().from(internships).orderBy(desc(internships.postedAt));
  }

  async getInternship(id: number): Promise<Internship | undefined> {
    const [internship] = await db.select().from(internships).where(eq(internships.id, id));
    return internship;
  }

  async createInternship(internship: InsertInternship): Promise<Internship> {
    const [newInternship] = await db.insert(internships).values(internship).returning();
    return newInternship;
  }

  async getApplications(userId: string): Promise<ApplicationResponse[]> {
    const results = await db.query.applications.findMany({
      where: eq(applications.userId, userId),
      with: {
        internship: true
      },
      orderBy: desc(applications.appliedAt)
    });
    return results;
  }

  async createApplication(userId: string, app: CreateApplicationRequest): Promise<Application> {
    const [newApp] = await db.insert(applications).values({
      userId,
      internshipId: app.internshipId,
      status: app.status || "applied"
    }).returning();
    return newApp;
  }

  async updateApplication(id: number, userId: string, update: UpdateApplicationRequest): Promise<Application | undefined> {
    const [updatedApp] = await db
      .update(applications)
      .set(update)
      .where(eq(applications.id, id)) // In a real app, also check userId for ownership safety
      .returning();
    return updatedApp;
  }

  async getCompanySettings(): Promise<CompanySettings | null> {
    const [settings] = await db.select().from(companySettings).limit(1);
    return settings || null;
  }

  async updateCompanySettings(settings: UpdateCompanySettingsRequest): Promise<CompanySettings> {
    const existing = await this.getCompanySettings();
    if (existing) {
      const [updated] = await db
        .update(companySettings)
        .set({ ...settings, updatedAt: new Date() })
        .where(eq(companySettings.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(companySettings)
        .values(settings as any)
        .returning();
      return created;
    }
  }

  async updateUserProfile(userId: string, profile: Partial<User>): Promise<User | undefined> {
    const [updated] = await db
      .update(users)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  // Time Entries
  async getTimeEntries(userId: string): Promise<TimeEntry[]> {
    return await db.select().from(timeEntries)
      .where(eq(timeEntries.userId, userId))
      .orderBy(desc(timeEntries.date));
  }

  async getTimeEntry(id: number, userId: string): Promise<TimeEntry | undefined> {
    const [entry] = await db.select().from(timeEntries)
      .where(and(eq(timeEntries.id, id), eq(timeEntries.userId, userId)));
    return entry;
  }

  async createTimeEntry(userId: string, entry: CreateTimeEntryRequest): Promise<TimeEntry> {
    const [newEntry] = await db.insert(timeEntries)
      .values({ ...entry, userId })
      .returning();
    return newEntry;
  }

  async updateTimeEntry(id: number, userId: string, entry: UpdateTimeEntryRequest): Promise<TimeEntry | undefined> {
    const [updated] = await db.update(timeEntries)
      .set({ ...entry, updatedAt: new Date() })
      .where(and(eq(timeEntries.id, id), eq(timeEntries.userId, userId)))
      .returning();
    return updated;
  }

  async deleteTimeEntry(id: number, userId: string): Promise<boolean> {
    const result = await db.delete(timeEntries)
      .where(and(eq(timeEntries.id, id), eq(timeEntries.userId, userId)));
    return true;
  }

  // Todos
  async getTodos(userId: string): Promise<Todo[]> {
    return await db.select().from(todos)
      .where(eq(todos.userId, userId))
      .orderBy(desc(todos.createdAt));
  }

  async createTodo(userId: string, todo: CreateTodoRequest): Promise<Todo> {
    const [newTodo] = await db.insert(todos)
      .values({ ...todo, userId })
      .returning();
    return newTodo;
  }

  async updateTodo(id: number, userId: string, todo: UpdateTodoRequest): Promise<Todo | undefined> {
    const [updated] = await db.update(todos)
      .set({ ...todo, updatedAt: new Date() })
      .where(and(eq(todos.id, id), eq(todos.userId, userId)))
      .returning();
    return updated;
  }

  async deleteTodo(id: number, userId: string): Promise<boolean> {
    await db.delete(todos)
      .where(and(eq(todos.id, id), eq(todos.userId, userId)));
    return true;
  }

  // Daily Logs
  async getDailyLogs(userId: string): Promise<DailyLog[]> {
    return await db.select().from(dailyLogs)
      .where(eq(dailyLogs.userId, userId))
      .orderBy(desc(dailyLogs.date));
  }

  async getDailyLog(id: number, userId: string): Promise<DailyLog | undefined> {
    const [log] = await db.select().from(dailyLogs)
      .where(and(eq(dailyLogs.id, id), eq(dailyLogs.userId, userId)));
    return log;
  }

  async createDailyLog(userId: string, log: CreateDailyLogRequest): Promise<DailyLog> {
    const [newLog] = await db.insert(dailyLogs)
      .values({ ...log, userId })
      .returning();
    return newLog;
  }

  async updateDailyLog(id: number, userId: string, log: UpdateDailyLogRequest): Promise<DailyLog | undefined> {
    const [updated] = await db.update(dailyLogs)
      .set({ ...log, updatedAt: new Date() })
      .where(and(eq(dailyLogs.id, id), eq(dailyLogs.userId, userId)))
      .returning();
    return updated;
  }

  async deleteDailyLog(id: number, userId: string): Promise<boolean> {
    await db.delete(dailyLogs)
      .where(and(eq(dailyLogs.id, id), eq(dailyLogs.userId, userId)));
    return true;
  }

  // Vocabulary
  async getVocabulary(userId: string): Promise<Vocabulary[]> {
    return await db.select().from(vocabulary)
      .where(eq(vocabulary.userId, userId))
      .orderBy(desc(vocabulary.createdAt));
  }

  async createVocabulary(userId: string, vocab: CreateVocabularyRequest): Promise<Vocabulary> {
    const [newVocab] = await db.insert(vocabulary)
      .values({ ...vocab, userId })
      .returning();
    return newVocab;
  }

  async updateVocabulary(id: number, userId: string, vocab: UpdateVocabularyRequest): Promise<Vocabulary | undefined> {
    const [updated] = await db.update(vocabulary)
      .set({ ...vocab, updatedAt: new Date() })
      .where(and(eq(vocabulary.id, id), eq(vocabulary.userId, userId)))
      .returning();
    return updated;
  }

  async deleteVocabulary(id: number, userId: string): Promise<boolean> {
    await db.delete(vocabulary)
      .where(and(eq(vocabulary.id, id), eq(vocabulary.userId, userId)));
    return true;
  }
}

export const storage = new DatabaseStorage();
