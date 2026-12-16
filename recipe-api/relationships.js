// relationships.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  // Create a user with recipes in one operation
  const wanjiku = await prisma.user.create({
    data: {
      name: 'Wanjiku Kamau',
      email: 'wanjiku@mctaba.com',
      bio: 'Home cook from Nairobi. I love traditional Kenyan dishes.',
      recipes: {
        create: [
          {
            title: 'Ugali',
            description: 'The staple food of Kenya.',
            ingredients: ['2 cups maize flour', '3 cups water', 'Salt'],
            instructions: 'Boil water, add flour gradually while stirring.',
            cookTime: 20,
            category: 'Main Dish',
          },
          {
            title: 'Sukuma Wiki',
            description: 'Sauteed collard greens.',
            ingredients: ['1 bunch sukuma', '2 tomatoes', '1 onion', 'Oil', 'Salt'],
            instructions: 'Saute onions and tomatoes, add greens, cook 5-7 minutes.',
            cookTime: 15,
            category: 'Side Dish',
          },
        ],
      },
    },
    include: {
      recipes: true,
    },
  });

  console.log('Created user:', wanjiku.name);
  console.log('With recipes:', wanjiku.recipes.map((r) => r.title));

  // Create another user
  const ochieng = await prisma.user.create({
    data: {
      name: 'Ochieng Otieno',
      email: 'ochieng@mctaba.com',
      bio: 'Chef from Kisumu. Specializing in Nyanza cuisine.',
      recipes: {
        create: [
          {
            title: 'Nyama Choma',
            description: 'Kenyan grilled meat.',
            ingredients: ['1 kg goat meat', 'Lemons', 'Salt', 'Pepper'],
            instructions: 'Season, marinate, grill over charcoal.',
            cookTime: 60,
            servings: 6,
            category: 'Main Dish',
          },
          {
            title: 'Tilapia Fry',
            description: 'Fresh tilapia from Lake Victoria, deep fried.',
            ingredients: ['2 whole tilapia', 'Lemon', 'Salt', 'Oil for frying', 'Dhania'],
            instructions: 'Clean fish, score sides, season with salt and lemon. Deep fry until golden and crispy.',
            cookTime: 30,
            servings: 4,
            category: 'Main Dish',
          },
          {
            title: 'Pilau',
            description: 'Kenyan spiced rice.',
            ingredients: ['2 cups rice', '500g beef', '2 onions', 'Pilau masala', 'Stock'],
            instructions: 'Fry onions until brown, brown meat, add stock and rice, cook 20 minutes.',
            cookTime: 60,
            servings: 6,
            category: 'Main Dish',
          },
        ],
      },
    },
    include: {
      recipes: true,
    },
  });

  console.log('\nCreated user:', ochieng.name);
  console.log('With recipes:', ochieng.recipes.map((r) => r.title));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });