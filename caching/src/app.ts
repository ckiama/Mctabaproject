import express from 'express';
import dotenv from 'dotenv';
import productRoutes from './routes/product.routes';
import { authMiddleware } from './middleware/auth.middleware';
import redis from './lib/redis';

dotenv.config();

const app = express();
app.use(express.json());

// Health check that includes Redis status
app.get('/health', async (req, res) => {
  try {
    await redis.ping();
    res.json({
      success: true,
      data: {
        status: 'healthy',
        redis: 'connected',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      data: {
        status: 'degraded',
        redis: 'disconnected',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

// Public routes (cached)
app.use('/api/v1/products', productRoutes);

// Protected routes
app.use('/api/v1/admin', authMiddleware);
// ... admin routes here

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
