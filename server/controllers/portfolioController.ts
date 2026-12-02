import type { NextFunction, Request, Response } from 'express';
import { portfolioRepository } from '../services/portfolioRepository.ts';
import {
  profileUpdateSchema,
  projectCreateSchema,
  projectUpdateSchema,
  skillCreateSchema,
} from '../validators/schemas.ts';

export const portfolioController = {
  async getPortfolioBundle(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const [profile, projects, skills, experience] = await Promise.all([
        portfolioRepository.getProfile(),
        portfolioRepository.getProjects(),
        portfolioRepository.getSkills(),
        portfolioRepository.getExperience(),
      ]);
      res.json({ profile, projects, skills, experience });
    } catch (err) {
      next(err);
    }
  },

  async getProfile(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await portfolioRepository.getProfile();
      res.json({ profile });
    } catch (err) {
      next(err);
    }
  },

  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = profileUpdateSchema.parse(req.body);
      const profile = await portfolioRepository.updateProfile(validated);
      res.json({ profile });
    } catch (err) {
      next(err);
    }
  },

  async getProjects(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const projects = await portfolioRepository.getProjects(category);
      res.json({ projects });
    } catch (err) {
      next(err);
    }
  },

  async createProject(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = projectCreateSchema.parse(req.body);
      const project = await portfolioRepository.createProject(validated);
      res.status(201).json({ project });
    } catch (err) {
      next(err);
    }
  },

  async updateProject(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = String(req.params.id || '');
      const validated = projectUpdateSchema.parse(req.body);
      const updated = await portfolioRepository.updateProject(id, validated);
      if (!updated) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      res.json({ project: updated });
    } catch (err) {
      next(err);
    }
  },

  async deleteProject(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = String(req.params.id || '');
      const deleted = await portfolioRepository.deleteProject(id);
      if (!deleted) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (err) {
      next(err);
    }
  },

  async getSkills(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const skills = await portfolioRepository.getSkills();
      res.json({ skills });
    } catch (err) {
      next(err);
    }
  },

  async createSkill(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = skillCreateSchema.parse(req.body);
      const skill = await portfolioRepository.createSkill(validated);
      res.status(201).json({ skill });
    } catch (err) {
      next(err);
    }
  },

  async deleteSkill(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = String(req.params.id || '');
      const deleted = await portfolioRepository.deleteSkill(id);
      if (!deleted) {
        res.status(404).json({ error: 'Skill not found.' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (err) {
      next(err);
    }
  },
};
