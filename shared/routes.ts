import { z } from 'zod';
import { generatePdfSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  pdf: {
    generate: {
      method: 'POST' as const,
      path: '/api/generate-pdf' as const,
      input: generatePdfSchema,
      responses: {
        // We will return a Blob (application/pdf), so we use z.any() for typing
        200: z.any(),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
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
