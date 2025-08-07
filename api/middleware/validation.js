import { z } from 'zod';

// Basic validation middleware using Zod schemas
export function validationMiddleware(schema) {
  return (req, res, next) => {
    try {
      if (!schema) return next();
      const bodySchema = schema.body ? z.object(schema.body) : null;
      const querySchema = schema.query ? z.object(schema.query) : null;
      const paramsSchema = schema.params ? z.object(schema.params) : null;

      if (bodySchema) bodySchema.parse(req.body || {});
      if (querySchema) querySchema.parse(req.query || {});
      if (paramsSchema) paramsSchema.parse(req.params || {});
      next();
    } catch (err) {
      return res.status(400).json({
        error: 'Validation Error',
        message: err?.errors?.map(e => e.message).join(', ') || 'Invalid request payload'
      });
    }
  };
}

