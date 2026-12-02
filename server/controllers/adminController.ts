import type { NextFunction, Request, Response } from 'express';
import { authService } from '../services/authService.ts';
import { adminPasscodeSchema } from '../validators/schemas.ts';

export const adminController = {
  async getStatus(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const status = await authService.getAdminSetupStatus();
      res.json(status);
    } catch (err) {
      next(err);
    }
  },

  async bootstrap(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { passcode } = adminPasscodeSchema.parse(req.body);
      const result = await authService.bootstrapAdminPasscode(passcode);
      if (!result.ok) {
        res.status(409).json({ error: result.error });
        return;
      }
      const session = authService.issueToken();
      res.status(201).json({ token: session.token, expiresAt: session.expiresAt });
    } catch (err) {
      next(err);
    }
  },

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const status = await authService.getAdminSetupStatus();
      if (!status.configured) {
        res.status(400).json({ error: 'Admin passcode has not been claimed yet.' });
        return;
      }

      const { passcode } = adminPasscodeSchema.parse(req.body);
      const valid = await authService.verifyPasscode(passcode);
      if (!valid) {
        res.status(401).json({ error: 'Incorrect passcode.' });
        return;
      }

      const session = authService.issueToken();
      res.json({ token: session.token, expiresAt: session.expiresAt });
    } catch (err) {
      next(err);
    }
  },
};
