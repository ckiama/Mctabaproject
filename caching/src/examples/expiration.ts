import redis from '../lib/redis';

async function expirationExample() {
  // Set a value that expires in 60 seconds
  await redis.set('exchange_rate:usd_kes', '152.50', 'EX', 60);

  // Check remaining time to live (in seconds)
  const ttl = await redis.ttl('exchange_rate:usd_kes');
  console.log(`Expires in ${ttl} seconds`);

  // Set expiration on an existing key
  await redis.set('session:user123', 'active');
  await redis.expire('session:user123', 3600); // Expires in 1 hour

  // SETEX is a shorthand for SET + EXPIRE
  await redis.setex('otp:0712345678', 300, '483921'); // OTP expires in 5 minutes
}

expirationExample();
