import { Router } from 'express';
import { cacheMiddleware } from '../middleware/cache.middleware';
import * as productService from '../services/product.service';

const router = Router();

// Cache product listing for 5 minutes
router.get('/', cacheMiddleware({ ttl: 300 }), async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const result = await productService.getProducts(page, limit);
  res.json({ success: true, data: result });
});

// Cache individual products for 10 minutes
router.get('/:id', cacheMiddleware({ ttl: 600 }), async (req, res) => {
  const product = await productService.getProductById(parseInt(req.params.id));
  if (!product) {
    return res.status(404).json({ success: false, error: 'Product not found' });
  }
  res.json({ success: true, data: product });
});

// No caching for write operations
router.put('/:id', async (req, res) => {
  const product = await productService.updateProduct(parseInt(req.params.id), req.body);
  res.json({ success: true, data: product });
});

export default router;
