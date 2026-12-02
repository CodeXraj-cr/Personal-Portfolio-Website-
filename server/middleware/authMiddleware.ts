import type { NextFunction, Request, Response } from 'express';
import { authService } from '../services/authService.ts';

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!authService.verifyToken(token)) {
    res.status(401).json({ error: 'Invalid or expired session token.' });
    return;
  }

  next();
}
