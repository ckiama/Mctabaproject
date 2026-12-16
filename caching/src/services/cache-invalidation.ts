import redis from '../lib/redis';

type CacheInvalidationEvent = {
  entity: string;
  id: number | string;
  action: 'create' | 'update' | 'delete';
};

export async function invalidateCache(event: CacheInvalidationEvent) {
  const { entity, id, action } = event;

  // Always clear the specific entity cache
  await redis.del(`${entity}:${id}`);

  // Clear list caches for this entity type
  const listKeys = await redis.keys(`${entity}s:*`);
  if (listKeys.length > 0) {
    await redis.del(...listKeys);
  }

  console.log(`Cache invalidated: ${entity}:${id} (${action})`);
}
