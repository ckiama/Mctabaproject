import redis from '../lib/redis';

async function deleteExample() {
  await redis.set('product:1', JSON.stringify({ name: 'Coffee', price: 1200 }));

  // Delete a single key
  await redis.del('product:1');

  // Delete multiple keys
  await redis.del('product:1', 'product:2', 'product:3');

  // Check if a key exists before deleting
  const exists = await redis.exists('product:1');
  console.log(exists); // 0 (does not exist)
}

deleteExample();
