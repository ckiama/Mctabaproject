import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app, { resetProducts } from '../app.js';

describe('Products API', () => {
  beforeEach(() => {
    resetProducts();
  });

  describe('GET /api/products', () => {
    it('returns a list of products', async () => {
      const response = await request(app).get('/api/products');

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('each product has id, name, and price', async () => {
      const response = await request(app).get('/api/products');
      const product = response.body[0];

      expect(product).toHaveProperty('id');
      expect(product).toHaveProperty('name');
      expect(product).toHaveProperty('price');
    });
  });

  describe('GET /api/products/:id', () => {
    it('returns a single product by ID', async () => {
      const response = await request(app).get('/api/products/1');

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(1);
      expect(response.body.name).toBe('Ketepa Tea');
    });

    it('returns 404 for non-existent product', async () => {
      const response = await request(app).get('/api/products/999');

      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Product not found');
    });
  });

  describe('POST /api/products', () => {
    it('creates a new product', async () => {
      const newProduct = {
        name: 'Brookside Milk',
        price: 150,
        category: 'Dairy',
      };

      const response = await request(app)
        .post('/api/products')
        .send(newProduct);

      expect(response.status).toBe(201);
      expect(response.body.name).toBe('Brookside Milk');
      expect(response.body.price).toBe(150);
      expect(response.body.category).toBe('Dairy');
      expect(response.body).toHaveProperty('id');
    });

    it('returns 400 when name is missing', async () => {
      const response = await request(app)
        .post('/api/products')
        .send({ price: 100 });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Name and price are required');
    });

    it('returns 400 when price is missing', async () => {
      const response = await request(app)
        .post('/api/products')
        .send({ name: 'Test Product' });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Name and price are required');
    });
  });

  describe('DELETE /api/products/:id', () => {
    it('deletes an existing product', async () => {
      const response = await request(app).delete('/api/products/1');
      expect(response.status).toBe(204);
    });

    it('returns 404 for non-existent product', async () => {
      const response = await request(app).delete('/api/products/999');
      expect(response.status).toBe(404);
    });
  });
});

