// update.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  // Update a single recipe
  const updated = await prisma.recipe.update({
    where: { id: 1 },
    data: {
      description: 'The most important staple food in Kenya. Every Kenyan home knows how to make this.',
      servings: 6,
    },
  });

  console.log('Updated recipe:', updated.title);
  console.log('New description:', updated.description);
  console.log('New servings:', updated.servings);
  console.log('Updated at:', updated.updatedAt);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });