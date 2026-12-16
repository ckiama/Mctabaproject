// create-many.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const recipes = await prisma.recipe.createMany({
    data: [
      {
        title: 'Nyama Choma',
        description: 'Kenyan grilled meat, usually goat or beef.',
        ingredients: ['1 kg goat meat', '2 lemons', 'Salt', 'Black pepper'],
        instructions: 'Season meat with salt, pepper, and lemon juice. Marinate for 30 minutes. Grill over hot charcoal until cooked through.',
        cookTime: 60,
        servings: 6,
        category: 'Main Dish',
      },
      {
        title: 'Chapati',
        description: 'Kenyan-style flatbread. Flaky and layered.',
        ingredients: ['3 cups flour', '1 cup warm water', '3 tbsp oil', '1 tsp salt'],
        instructions: 'Knead dough until smooth. Rest 30 minutes. Roll flat, brush with oil, fold, roll again. Cook on hot pan until golden.',
        cookTime: 45,
        servings: 8,
        category: 'Bread',
      },
      {
        title: 'Sukuma Wiki',
        description: 'Sauteed collard greens. An affordable everyday dish.',
        ingredients: ['1 bunch collard greens', '2 tomatoes', '1 onion', '2 tbsp oil', 'Salt'],
        instructions: 'Chop greens. Saute onions and tomatoes. Add greens, cover, cook 5-7 minutes. Season with salt.',
        cookTime: 15,
        servings: 4,
        category: 'Side Dish',
      },
      {
        title: 'Pilau',
        description: 'Kenyan spiced rice with cumin, cardamom, and cinnamon.',
        ingredients: ['2 cups basmati rice', '500g beef', '2 onions', '2 tbsp pilau masala', '4 cups stock'],
        instructions: 'Fry cumin seeds and onions until brown. Brown meat. Add tomatoes and masala. Add stock and rice. Cover and cook 20 minutes.',
        cookTime: 60,
        servings: 6,
        category: 'Main Dish',
      },
    ],
  });

  console.log('Created', recipes.count, 'recipes');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });