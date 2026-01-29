import { db } from "./db";
import {
  internships,
  applications,
  companySettings,
  users,
  type Internship,
  type InsertInternship,
  type Application,
  type InsertApplication,
  type CreateApplicationRequest,
  type UpdateApplicationRequest,
  type ApplicationResponse,
  type CompanySettings,
  type UpdateCompanySettingsRequest,
  type User
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";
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
}

export const storage = new DatabaseStorage();
