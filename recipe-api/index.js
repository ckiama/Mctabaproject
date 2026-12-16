// index.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  // Create a single recipe
  const ugali = await prisma.recipe.create({
    data: {
      title: 'Ugali',
      description: 'The staple food of Kenya. Simple but requires technique.',
      ingredients: ['2 cups maize flour', '3 cups water', 'Pinch of salt'],
      instructions: 'Bring water to a boil. Gradually add maize flour while stirring with a mwiko. Keep stirring until thick. Shape into a dome.',
      cookTime: 20,
      servings: 4,
      category: 'Main Dish',
    },
  });

  console.log('Created recipe:', ugali);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });