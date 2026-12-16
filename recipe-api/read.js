// read.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  // Find all recipes
  const allRecipes = await prisma.recipe.findMany();
  console.log('All recipes:', allRecipes.length);

  // Find recipes by category
  const mainDishes = await prisma.recipe.findMany({
    where: { category: 'Main Dish' },
  });
  console.log('\nMain dishes:');
  mainDishes.forEach((r) => console.log(`  - ${r.title} (${r.cookTime} min)`));

  // Find a single recipe by ID
  const recipe = await prisma.recipe.findUnique({
    where: { id: 1 },
  });
  console.log('\nRecipe #1:', recipe.title);

  // Find recipes with cook time under 30 minutes
  const quickRecipes = await prisma.recipe.findMany({
    where: {
      cookTime: { lt: 30 },
    },
  });
  console.log('\nQuick recipes (under 30 min):');
  quickRecipes.forEach((r) => console.log(`  - ${r.title} (${r.cookTime} min)`));

  // Find recipes matching a search term
  const searchResults = await prisma.recipe.findMany({
    where: {
      title: {
        contains: 'choma',
        mode: 'insensitive',
      },
    },
  });
  console.log('\nSearch for "choma":', searchResults.map((r) => r.title));

  // Select only specific fields
  const titles = await prisma.recipe.findMany({
    select: {
      title: true,
      category: true,
      cookTime: true,
    },
    orderBy: { cookTime: 'asc' },
  });
  console.log('\nRecipes by cook time:');
  titles.forEach((r) => console.log(`  ${r.title} - ${r.category} - ${r.cookTime} min`));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });