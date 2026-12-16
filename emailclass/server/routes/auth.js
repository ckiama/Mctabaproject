// server/routes/auth.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { generateResetToken, hashToken } = require('../utils/token');
const { sendEmail } = require('../services/emailService');
const { buildWelcomeEmail } = require('../emails/welcomeEmail');
const { buildPasswordResetEmail } = require('../emails/passwordReset');

// Replace or import your Prisma client instance here:
// const prisma = require('../prisma');

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Registration Route
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Hash password and create user in database
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword },
    });

    // Send welcome email (do not block the response)
    sendEmail({
      to: email,
      subject: 'Welcome to PayLink',
      ...buildWelcomeEmail({ name }),
    }).catch((err) => {
      console.error('Failed to send welcome email:', err);
      // Do not fail registration because email failed
    });

    res.status(201).json({
      message: 'Account created successfully',
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Step 1: Request password reset
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });

    // Always return success -- do not reveal whether the email exists
    if (!user) {
      return res.json({ message: 'If that email exists, a reset link has been sent.' });
    }

    // Generate reset token
    const { token, hashedToken, expiresAt } = generateResetToken();

    // Save hashed token to database
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: hashedToken,
        resetTokenExpires: expiresAt,
      },
    });

    // Send reset email with the raw (unhashed) token in the URL
    const resetUrl = `${CLIENT_URL}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;

    const { html, text } = buildPasswordResetEmail({
      name: user.name,
      resetUrl,
    });

    await sendEmail({
      to: email,
      subject: 'Reset Your Password - PayLink',
      html,
      text,
    });

    res.json({ message: 'If that email exists, a reset link has been sent.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

// Step 2: Reset the password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, email, newPassword } = req.body;

    // Hash the provided token and find the user
    const hashedToken = hashToken(token);

    const user = await prisma.user.findFirst({
      where: {
        email,
        resetToken: hashedToken,
        resetTokenExpires: { gt: new Date() }, // Token must not be expired
      },
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    // Hash new password and update
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,        // Clear the reset token
        resetTokenExpires: null,  // Clear the expiry
      },
    });

    res.json({ message: 'Password has been reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

module.exports = router;
