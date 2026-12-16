// delete.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  // Delete a recipe by ID
  const deleted = await prisma.recipe.delete({
    where: { id: 3 },
  });

  console.log('Deleted recipe:', deleted.title);

  // Verify it is gone
  const remaining = await prisma.recipe.findMany({
    select: { id: true, title: true },
  });
  console.log('\nRemaining recipes:');
  remaining.forEach((r) => console.log(`  ${r.id}. ${r.title}`));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });