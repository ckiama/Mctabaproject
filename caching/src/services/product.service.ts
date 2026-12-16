import redis from '../lib/redis';
import { prisma } from '../lib/prisma';

const CACHE_TTL = 300; // 5 minutes

export async function getProductById(id: number) {
  const cacheKey = `product:${id}`;

  // Step 1: Check the cache
  const cached = await redis.get(cacheKey);
  if (cached) {
    // Step 2: Cache hit -- return cached data
    console.log(`Cache HIT for product ${id}`);
    return JSON.parse(cached);
  }

  // Step 3: Cache miss -- fetch from database
  console.log(`Cache MISS for product ${id}`);
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      reviews: {
        take: 5,
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!product) {
    return null;
  }

  // Step 4: Store in cache
  await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(product));

  // Step 5: Return
  return product;
}

export async function getProducts(page: number = 1, limit: number = 20) {
  const cacheKey = `products:page:${page}:limit:${limit}`;

  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const skip = (page - 1) * limit;
  const [products, total] = await Promise.all([
    prisma.product.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { category: true },
    }),
    prisma.product.count(),
  ]);

  const result = {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };

  await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(result));
  return result;
}

export async function updateProduct(id: number, data: { name?: string; price?: number }) {
  // Update in database
  const product = await prisma.product.update({
    where: { id },
    data,
    include: { category: true },
  });

  // Invalidate the specific product cache
  await redis.del(`product:${id}`);

  // Invalidate list caches that might contain this product
  const keys = await redis.keys('products:page:*');
  if (keys.length > 0) {
    await redis.del(...keys);
  }

  return product;
}

export async function deleteProduct(id: number) {
  await prisma.product.delete({ where: { id } });

  // Clear specific cache
  await redis.del(`product:${id}`);

  // Clear list caches
  const keys = await redis.keys('products:page:*');
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
