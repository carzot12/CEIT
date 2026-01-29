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
