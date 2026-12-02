import crypto from 'node:crypto';
import { env } from '../config/env.ts';
import { portfolioRepository } from './portfolioRepository.ts';

const TOKEN_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

function hashPasscode(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString('hex');
}

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export const authService = {
  async getAdminSetupStatus(): Promise<{ configured: boolean; source: 'env' | 'claimed' | 'unclaimed' }> {
    if (env.adminPasscode.length > 0) {
      return { configured: true, source: 'env' };
    }
    const stored = await portfolioRepository.getAdminCredential();
    if (stored) {
      return { configured: true, source: 'claimed' };
    }
    return { configured: false, source: 'unclaimed' };
  },

  async bootstrapAdminPasscode(passcode: string): Promise<{ ok: boolean; error?: string }> {
    if (env.adminPasscode.length > 0) {
      return { ok: false, error: 'Admin passcode is already configured via environment secrets.' };
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasscode(passcode, salt);
    const saved = await portfolioRepository.saveAdminCredentialOnce(salt, hash);
    if (!saved) {
      return { ok: false, error: 'Admin passcode has already been claimed.' };
    }
    return { ok: true };
  },

  async verifyPasscode(passcode: string): Promise<boolean> {
    if (env.adminPasscode.length > 0) {
      const salt = 'env-passcode-verification';
      const expected = hashPasscode(env.adminPasscode, salt);
      const actual = hashPasscode(passcode, salt);
      return constantTimeEquals(expected, actual);
    }

    const stored = await portfolioRepository.getAdminCredential();
    if (!stored) return false;
    const candidateHash = hashPasscode(passcode, stored.salt);
    return constantTimeEquals(stored.hash, candidateHash);
  },

  issueToken(): { token: string; expiresAt: number } {
    const expiresAt = Date.now() + TOKEN_TTL_MS;
    const payload = Buffer.from(JSON.stringify({ role: 'admin', exp: expiresAt })).toString('base64url');
    const signature = crypto
      .createHmac('sha256', env.sessionSecret)
      .update(payload)
      .digest('base64url');
    return {
      token: `${payload}.${signature}`,
      expiresAt,
    };
  },

  verifyToken(token: string): boolean {
    const parts = token.split('.');
    if (parts.length !== 2) return false;
    const [payload, signature] = parts;
    if (!payload || !signature) return false;

    const expectedSig = crypto
      .createHmac('sha256', env.sessionSecret)
      .update(payload)
      .digest('base64url');

    if (!constantTimeEquals(signature, expectedSig)) return false;

    try {
      const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
        role?: string;
        exp?: number;
      };
      if (decoded.role !== 'admin') return false;
      if (typeof decoded.exp !== 'number' || decoded.exp < Date.now()) return false;
      return true;
    } catch {
      return false;
    }
  },
};
