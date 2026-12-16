const express = require('express');
const router = express.Router();
const upload = require('../config/upload');
const { PrismaClient } = require('@prisma/client');
const authenticateToken = require('../middleware/auth');

const prisma = new PrismaClient();

// Upload profile picture (requires authentication)
router.post('/avatar', authenticateToken, upload.single('avatar'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const avatarUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

  try {
    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: { avatarUrl },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
      }
    });

    res.json({
      message: 'Profile picture updated',
      user: updatedUser,
    });
  } catch (err) {
    console.error('Failed to update avatar:', err);
    res.status(500).json({ error: 'Failed to update profile picture' });
  }
});

// Get current user's profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (err) {
    console.error('Failed to fetch user:', err);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

module.exports = router;

