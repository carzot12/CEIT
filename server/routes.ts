import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertVocabularySchema, insertUserProjectSchema, updateUserProjectSchema, completeProjectSchema } from "@shared/schema";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import multer from "multer";
import path from "path";
import fs from "fs";

// Setup multer for logo uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const logoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `logo-${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage: logoStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|svg|webp/;
    const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mime = allowedTypes.test(file.mimetype);
    if (ext && mime) {
      cb(null, true);
    } else {
      cb(new Error("Only images are allowed"));
    }
  }
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Internships (Public or Protected? Let's make public to browse, but tracking needs auth)
  app.get(api.internships.list.path, async (req, res) => {
    const internships = await storage.getInternships();
    res.json(internships);
  });

  app.get(api.internships.get.path, async (req, res) => {
    const internship = await storage.getInternship(Number(req.params.id));
    if (!internship) {
      return res.status(404).json({ message: "Internship not found" });
    }
    res.json(internship);
  });

  // Applications (Protected)
  app.get(api.applications.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const apps = await storage.getApplications(userId);
    res.json(apps);
  });

  app.post(api.applications.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.applications.create.input.parse(req.body);
      const appCreated = await storage.createApplication(userId, input);
      res.status(201).json(appCreated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.applications.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.applications.update.input.parse(req.body);
      const appUpdated = await storage.updateApplication(Number(req.params.id), userId, input);
      if (!appUpdated) {
        return res.status(404).json({ message: "Application not found" });
      }
      res.json(appUpdated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Company Settings (Public GET for branding, Protected PUT for updates)
  app.get(api.companySettings.get.path, async (req, res) => {
    const settings = await storage.getCompanySettings();
    res.json(settings);
  });

  app.put(api.companySettings.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.companySettings.update.input.parse(req.body);
      const updated = await storage.updateCompanySettings(input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.post(api.companySettings.uploadLogo.path, isAuthenticated, upload.single("logo"), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      const logoUrl = `/uploads/${req.file.filename}`;
      await storage.updateCompanySettings({ logoUrl });
      res.json({ logoUrl });
    } catch (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Upload failed" });
    }
  });

  // User Profile Update (for onboarding)
  app.put("/api/user/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { firstName, lastName, university, studyProgram, internshipStart, internshipEnd, supervisor } = req.body;
      
      const updated = await storage.updateUserProfile(userId, {
        firstName,
        lastName,
        university,
        studyProgram,
        internshipStart: internshipStart ? new Date(internshipStart) : null,
        internshipEnd: internshipEnd ? new Date(internshipEnd) : null,
        supervisor,
        profileCompleted: new Date(),
      });
      
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Update failed" });
    }
  });

  // Delete Account - removes all user data and logs out
  app.delete("/api/user/account", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.deleteAllUserData(userId);
      // Destroy session
      req.logout((err: any) => {
        if (err) {
          return res.status(500).json({ message: "Logout failed" });
        }
        req.session.destroy((sessionErr: any) => {
          if (sessionErr) {
            return res.status(500).json({ message: "Session destruction failed" });
          }
          res.json({ success: true, message: "Account deleted successfully" });
        });
      });
    } catch (err) {
      res.status(500).json({ message: err instanceof Error ? err.message : "Account deletion failed" });
    }
  });

  // Active Project
  app.get("/api/projects/active", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const activeProject = await storage.getActiveProject(userId);
    res.json(activeProject || null);
  });

  // Time Entries - filter by active project (empty if no active project)
  app.get("/api/time-entries", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const activeProject = await storage.getActiveProject(userId);
    if (!activeProject) {
      return res.json([]);
    }
    const entries = await storage.getTimeEntries(userId, activeProject.id);
    res.json(entries);
  });

  app.post("/api/time-entries", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date, startTime, endTime, breakMinutes, notes, projectId } = req.body;
      // Auto-assign to active project if not specified
      let assignedProjectId = projectId;
      if (!assignedProjectId) {
        const activeProject = await storage.getActiveProject(userId);
        assignedProjectId = activeProject?.id || null;
      }
      const entry = await storage.createTimeEntry(userId, {
        date: new Date(date),
        startTime,
        endTime,
        breakMinutes: breakMinutes || 0,
        notes,
        projectId: assignedProjectId,
      });
      res.status(201).json(entry);
    } catch (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Creation failed" });
    }
  });

  app.put("/api/time-entries/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date, startTime, endTime, breakMinutes, notes, projectId } = req.body;
      const updated = await storage.updateTimeEntry(Number(req.params.id), userId, {
        date: date ? new Date(date) : undefined,
        startTime,
        endTime,
        breakMinutes,
        notes,
        projectId: projectId !== undefined ? projectId : undefined,
      });
      if (!updated) {
        return res.status(404).json({ message: "Time entry not found" });
      }
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Update failed" });
    }
  });

  app.delete("/api/time-entries/:id", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    await storage.deleteTimeEntry(Number(req.params.id), userId);
    res.status(204).send();
  });

  // Todos - filter by active project (empty if no active project)
  app.get("/api/todos", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const activeProject = await storage.getActiveProject(userId);
    if (!activeProject) {
      return res.json([]);
    }
    const todos = await storage.getTodos(userId, activeProject.id);
    res.json(todos);
  });

  app.post("/api/todos", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { title, priority, dueDate, projectId } = req.body;
      // Auto-assign to active project if not specified
      let assignedProjectId = projectId;
      if (!assignedProjectId) {
        const activeProject = await storage.getActiveProject(userId);
        assignedProjectId = activeProject?.id || null;
      }
      const todo = await storage.createTodo(userId, {
        title,
        priority: priority || "medium",
        dueDate: dueDate ? new Date(dueDate) : null,
        projectId: assignedProjectId,
      });
      res.status(201).json(todo);
    } catch (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Creation failed" });
    }
  });

  app.put("/api/todos/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { title, completed, priority, dueDate, projectId } = req.body;
      const updated = await storage.updateTodo(Number(req.params.id), userId, {
        title,
        completed,
        priority,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        projectId: projectId !== undefined ? projectId : undefined,
      });
      if (!updated) {
        return res.status(404).json({ message: "Todo not found" });
      }
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Update failed" });
    }
  });

  app.delete("/api/todos/:id", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    await storage.deleteTodo(Number(req.params.id), userId);
    res.status(204).send();
  });

  // Daily Logs - filter by active project (empty if no active project)
  app.get("/api/daily-logs", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const activeProject = await storage.getActiveProject(userId);
    if (!activeProject) {
      return res.json([]);
    }
    const logs = await storage.getDailyLogs(userId, activeProject.id);
    res.json(logs);
  });

  app.post("/api/daily-logs", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date, learned, challenges, problems, notes, projectId } = req.body;
      // Auto-assign to active project if not specified
      let assignedProjectId = projectId;
      if (!assignedProjectId) {
        const activeProject = await storage.getActiveProject(userId);
        assignedProjectId = activeProject?.id || null;
      }
      const log = await storage.createDailyLog(userId, {
        date: new Date(date),
        learned,
        challenges,
        problems,
        notes,
        projectId: assignedProjectId,
      });
      res.status(201).json(log);
    } catch (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Creation failed" });
    }
  });

  app.put("/api/daily-logs/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date, learned, challenges, problems, notes, projectId } = req.body;
      const updated = await storage.updateDailyLog(Number(req.params.id), userId, {
        date: date ? new Date(date) : undefined,
        learned,
        challenges,
        problems,
        notes,
        projectId: projectId !== undefined ? projectId : undefined,
      });
      if (!updated) {
        return res.status(404).json({ message: "Daily log not found" });
      }
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Update failed" });
    }
  });

  app.delete("/api/daily-logs/:id", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    await storage.deleteDailyLog(Number(req.params.id), userId);
    res.status(204).send();
  });

  // Vocabulary - filter by active project (empty if no active project)
  app.get("/api/vocabulary", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const activeProject = await storage.getActiveProject(userId);
    if (!activeProject) {
      return res.json([]);
    }
    const vocab = await storage.getVocabulary(userId, activeProject.id);
    res.json(vocab);
  });

  app.post("/api/vocabulary", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = insertVocabularySchema.parse(req.body);
      // Auto-assign to active project if not specified
      let assignedProjectId = parsed.projectId;
      if (!assignedProjectId) {
        const activeProject = await storage.getActiveProject(userId);
        assignedProjectId = activeProject?.id || null;
      }
      const vocab = await storage.createVocabulary(userId, {
        word: parsed.word,
        translation: parsed.translation,
        sourceLanguage: parsed.sourceLanguage || "de",
        targetLanguage: parsed.targetLanguage || "en",
        description: parsed.description,
        projectId: assignedProjectId,
      });
      res.status(201).json(vocab);
    } catch (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Creation failed" });
    }
  });

  app.put("/api/vocabulary/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { word, translation, sourceLanguage, targetLanguage, description, projectId } = req.body;
      const updated = await storage.updateVocabulary(Number(req.params.id), userId, {
        word,
        translation,
        sourceLanguage,
        targetLanguage,
        description,
        projectId: projectId !== undefined ? projectId : undefined,
      });
      if (!updated) {
        return res.status(404).json({ message: "Vocabulary not found" });
      }
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Update failed" });
    }
  });

  app.delete("/api/vocabulary/:id", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    await storage.deleteVocabulary(Number(req.params.id), userId);
    res.status(204).send();
  });

  // User Projects
  app.get("/api/projects", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const projects = await storage.getUserProjects(userId);
    res.json(projects);
  });

  app.get("/api/projects/active", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const project = await storage.getActiveProject(userId);
    res.json(project || null);
  });

  app.get("/api/projects/:id", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const project = await storage.getUserProject(Number(req.params.id), userId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    res.json(project);
  });

  app.get("/api/projects/:id/summary", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const projectId = Number(req.params.id);
    const project = await storage.getUserProject(projectId, userId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    const summary = await storage.getProjectSummary(projectId, userId);
    res.json({ project, summary });
  });

  app.post("/api/projects", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = insertUserProjectSchema.parse(req.body);
      const project = await storage.createUserProject(userId, parsed);
      res.status(201).json(project);
    } catch (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Creation failed" });
    }
  });

  app.put("/api/projects/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = updateUserProjectSchema.parse(req.body);
      const updated = await storage.updateUserProject(Number(req.params.id), userId, parsed);
      if (!updated) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Update failed" });
    }
  });

  app.post("/api/projects/:id/complete", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = completeProjectSchema.parse(req.body);
      const updated = await storage.completeUserProject(Number(req.params.id), userId, parsed);
      if (!updated) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err instanceof Error ? err.message : "Completion failed" });
    }
  });

  app.delete("/api/projects/:id", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    await storage.deleteUserProject(Number(req.params.id), userId);
    res.status(204).send();
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existing = await storage.getInternships();
  if (existing.length === 0) {
    const seeds = [
      {
        title: "Junior Structural Engineer Intern",
        company: "BuildRight Construction",
        location: "New York, NY",
        description: "Assist with structural analysis and design of high-rise buildings.",
        requirements: "Studying Civil Engineering, knowledge of AutoCAD and Revit."
      },
      {
        title: "Transportation Engineering Intern",
        company: "Metro Transit Authority",
        location: "Chicago, IL",
        description: "Work on traffic flow optimization and public transit planning projects.",
        requirements: "Civil Engineering major, interest in urban planning."
      },
      {
        title: "Geotechnical Engineering Intern",
        company: "GeoTech Solutions",
        location: "San Francisco, CA",
        description: "Field work involving soil sampling and lab testing for foundation design.",
        requirements: "Strong background in soil mechanics."
      },
      {
        title: "Construction Management Intern",
        company: "Skyline Builders",
        location: "Austin, TX",
        description: "Assist project managers with scheduling, budgeting, and site supervision.",
        requirements: "Civil Engineering or Construction Management major."
      },
      {
        title: "Water Resources Intern",
        company: "AquaPure Engineering",
        location: "Seattle, WA",
        description: "Design of stormwater management systems and hydraulic modeling.",
        requirements: "Knowledge of HEC-RAS and hydrology."
      }
    ];

    for (const seed of seeds) {
      await storage.createInternship(seed);
    }
  }
}
