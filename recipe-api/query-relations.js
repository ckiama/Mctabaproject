// query-relations.js
const { PrismaClient } = require('@prisma/client');

const prisma =

new PrismaClient();

async function main() {
  // Get all users WITHOUT recipes (default)
  const usersOnly = await prisma.user.findMany();
  console.log('Users (no recipes):');
  usersOnly.forEach((u) => {
    console.log(`  ${u.name} - recipes: ${u.recipes}`);
    // u.recipes is undefined because we did not include it
  });

  // Get all users WITH their recipes
  const usersWithRecipes = await prisma.user.findMany({
    include: {
      recipes: true,
    },
  });
  console.log('\nUsers with recipes:');
  usersWithRecipes.forEach((u) => {
    console.log(`  ${u.name} (${u.recipes.length} recipes):`);
    u.recipes.forEach((r) => console.log(`    - ${r.title}`));
  });

  // Get a single recipe WITH its user
  const recipe = await prisma.recipe.findFirst({
    where: { title: 'Pilau' },
    include: {
      user: true,
    },
  });
  console.log(`\n"${recipe.title}" was created by ${recipe.user.name}`);

  // Include with select -- choose which fields to include
  const recipeSummaries = await prisma.recipe.findMany({
    select: {
      title: true,
      cookTime: true,
      user: {
        select: {
          name: true,
        },
      },
    },
  });
  console.log('\nRecipe summaries:');
  recipeSummaries.forEach((r) => {
    console.log(`  ${r.title} (${r.cookTime} min) by ${r.user.name}`);
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });