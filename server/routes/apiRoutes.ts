import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { isMongoConnected } from '../config/database.ts';
import { emailService } from '../services/emailService.ts';
import { portfolioController } from '../controllers/portfolioController.ts';
import { contactController } from '../controllers/contactController.ts';
import { adminController } from '../controllers/adminController.ts';
import { requireAdmin } from '../middleware/authMiddleware.ts';

const contactRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many contact submissions from this IP. Please wait 15 minutes.' },
});

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again shortly.' },
});

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({
    ok: true,
    database: isMongoConnected() ? 'mongodb' : 'memory_fallback',
    emailTransport: emailService.isSmtpConfigured() ? 'smtp' : 'preview_transport',
    timestamp: new Date().toISOString(),
  });
});

// Public portfolio read endpoints
apiRouter.get('/portfolio', portfolioController.getPortfolioBundle);
apiRouter.get('/profile', portfolioController.getProfile);
apiRouter.get('/projects', portfolioController.getProjects);
apiRouter.get('/skills', portfolioController.getSkills);

// Public contact form endpoint (validated + persisted + email notification)
apiRouter.post('/contact', contactRateLimiter, contactController.submitContact);

// Admin authentication endpoints
apiRouter.get('/admin/status', adminController.getStatus);
apiRouter.post('/admin/bootstrap', authRateLimiter, adminController.bootstrap);
apiRouter.post('/admin/login', authRateLimiter, adminController.login);

// Protected admin CMS & Inbox endpoints
apiRouter.put('/profile', requireAdmin, portfolioController.updateProfile);
apiRouter.post('/projects', requireAdmin, portfolioController.createProject);
apiRouter.put('/projects/:id', requireAdmin, portfolioController.updateProject);
apiRouter.delete('/projects/:id', requireAdmin, portfolioController.deleteProject);
apiRouter.post('/skills', requireAdmin, portfolioController.createSkill);
apiRouter.delete('/skills/:id', requireAdmin, portfolioController.deleteSkill);

apiRouter.get('/contact', requireAdmin, contactController.listMessages);
apiRouter.patch('/contact/:id', requireAdmin, contactController.updateMessageStatus);
apiRouter.delete('/contact/:id', requireAdmin, contactController.deleteMessage);
