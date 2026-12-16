import redis from '../lib/redis';
import { prisma } from '../lib/prisma';
import crypto from 'crypto';

const SESSION_TTL = 86400; // 24 hours in seconds

interface SessionData {
  userId: number;
  email: string;
  role: string;
  organizationId: number | null;
  permissions: string[];
}

export async function createSession(userId: number): Promise<string> {
  // Generate a unique session token
  const sessionToken = crypto.randomBytes(32).toString('hex');

  // Fetch user data from database
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      organization: true,
      role: {
        include: { permissions: true },
      },
    },
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Build session data
  const sessionData: SessionData = {
    userId: user.id,
    email: user.email,
    role: user.role.name,
    organizationId: user.organizationId,
    permissions: user.role.permissions.map((p: { name: string }) => p.name),
  };

  // Store in Redis with TTL
  await redis.setex(
    `session:${sessionToken}`,
    SESSION_TTL,
    JSON.stringify(sessionData)
  );

  return sessionToken;
}

export async function getSession(sessionToken: string): Promise<SessionData | null> {
  const data = await redis.get(`session:${sessionToken}`);
  if (!data) {
    return null;
  }

  // Extend session TTL on each access (sliding expiration)
  await redis.expire(`session:${sessionToken}`, SESSION_TTL);

  return JSON.parse(data);
}

export async function destroySession(sessionToken: string): Promise<void> {
  await redis.del(`session:${sessionToken}`);
}

export async function destroyAllUserSessions(userId: number): Promise<void> {
  const keys = await redis.keys('session:*');
  for (const key of keys) {
    const data = await redis.get(key);
    if (data) {
      const session = JSON.parse(data);
      if (session.userId === userId) {
        await redis.del(key);
      }
    }
  }
}
