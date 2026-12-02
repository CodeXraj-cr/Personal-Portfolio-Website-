import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env.ts';

export function notFoundApiHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: 'API endpoint not found.' });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed.',
      details: err.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'Malformed JSON request body.' });
    return;
  }

  const statusCode =
    typeof err === 'object' && err !== null && 'statusCode' in err && typeof err.statusCode === 'number'
      ? err.statusCode
      : 500;

  const message =
    env.isProduction && statusCode >= 500
      ? 'An unexpected server error occurred.'
      : err instanceof Error
        ? err.message
        : 'An unexpected server error occurred.';

  if (statusCode >= 500) {
    console.error('[server error]', err);
  }

  res.status(statusCode).json({ error: message });
}
