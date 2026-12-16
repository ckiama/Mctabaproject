import redis from '../lib/redis';

async function basicOperations() {
  // Store a simple string
  await redis.set('greeting', 'Habari! Welcome to our app');

  // Retrieve it
  const greeting = await redis.get('greeting');
  console.log(greeting); // "Habari! Welcome to our app"

  // Store a number (Redis stores everything as strings)
  await redis.set('visitor_count', '1500');

  // Increment a number
  await redis.incr('visitor_count');
  const count = await redis.get('visitor_count');
  console.log(count); // "1501"

  // Store JSON data
  const product = {
    id: 1,
    name: 'Kenyan AA Coffee',
    price: 1200,
    currency: 'KES',
  };
  await redis.set('product:1', JSON.stringify(product));

  // Retrieve and parse JSON
  const cached = await redis.get('product:1');
  if (cached) {
    const parsedProduct = JSON.parse(cached);
    console.log(parsedProduct.name); // "Kenyan AA Coffee"
  }
}

basicOperations();
