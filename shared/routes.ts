import { z } from 'zod';
import { insertInternshipSchema, insertApplicationSchema, internships, applications, companySettings, insertCompanySettingsSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  internships: {
    list: {
      method: 'GET' as const,
      path: '/api/internships',
      responses: {
        200: z.array(z.custom<typeof internships.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/internships/:id',
      responses: {
        200: z.custom<typeof internships.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  applications: {
    list: {
      method: 'GET' as const,
      path: '/api/applications',
      responses: {
        200: z.array(z.custom<typeof applications.$inferSelect & { internship: typeof internships.$inferSelect }>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/applications',
      input: z.object({ internshipId: z.number(), status: z.enum(["applied", "interviewing", "offer", "rejected"]).optional() }),
      responses: {
        201: z.custom<typeof applications.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/applications/:id',
      input: z.object({ status: z.enum(["applied", "interviewing", "offer", "rejected"]) }),
      responses: {
        200: z.custom<typeof applications.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  companySettings: {
    get: {
      method: 'GET' as const,
      path: '/api/company-settings',
      responses: {
        200: z.custom<typeof companySettings.$inferSelect>().nullable(),
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/company-settings',
      input: insertCompanySettingsSchema.partial(),
      responses: {
        200: z.custom<typeof companySettings.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    uploadLogo: {
      method: 'POST' as const,
      path: '/api/company-settings/logo',
      responses: {
        200: z.object({ logoUrl: z.string() }),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
