import { Request, Response, NextFunction } from 'express';
import { getSession } from '../services/session.service';

declare global {
  namespace Express {
    interface Request {
      session?: {
        userId: number;
        email: string;
        role: string;
        organizationId: number | null;
        permissions: string[];
      };
    }
  }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required',
    });
  }

  const token = authHeader.split(' ')[1];
  const session = await getSession(token);

  if (!session) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired session',
    });
  }

  // Attach session to request -- no database query needed
  req.session = session;
  next();
}
