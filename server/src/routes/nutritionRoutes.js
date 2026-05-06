const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// ============================================
// CURATED FOOD DATABASE WITH REAL IMAGES
// ============================================
const foodDatabase = [
  // 🍚 NIGERIAN FOODS
  { 
    name: 'Jollof Rice', 
    category: 'Nigerian', mealType: 'lunch',
    image: 'https://eatwellabi.com/wp-content/uploads/2022/11/Jollof-rice-16.jpg',
    calories: 185, protein: 3.5, carbs: 35, fat: 4.8, fiber: 2.1,
    recipe: '1. Blend tomatoes, peppers, onions. 2. Fry in vegetable oil with tomato paste. 3. Add washed rice, stock, and seasonings. 4. Cook covered until rice is tender. 5. Serve with fried plantains and chicken.',
    ingredients: 'Rice, Tomatoes, Red bell peppers, Onions, Tomato paste, Vegetable oil, Chicken stock, Thyme, Curry powder, Salt, Bay leaves'
  },
  { 
    name: 'Egusi Soup', 
    category: 'Nigerian', mealType: 'lunch',
    image: 'https://beemfarms.ng/wp-content/uploads/2026/03/Recipe-for-Egusi-Soup.webp',
    calories: 230, protein: 12.5, carbs: 8, fat: 18, fiber: 3.5,
    recipe: '1. Blend egusi seeds with onions. 2. Heat palm oil, fry blended pepper mix. 3. Add egusi paste in lumps. 4. Add meat, fish, stock. 5. Add spinach/bitter leaf. 6. Simmer 15 mins. Serve with pounded yam.',
    ingredients: 'Egusi (melon seeds), Palm oil, Spinach/Bitter leaf, Assorted meat, Stockfish, Crayfish, Scotch bonnet peppers, Onions, Maggi, Salt'
  },
  { 
    name: 'Suya', 
    category: 'Street Food', mealType: 'snack',
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400',
    calories: 270, protein: 26, carbs: 3.5, fat: 18, fiber: 0.8,
    recipe: '1. Slice beef thinly. 2. Coat with suya spice (ground peanut, ginger, paprika, cayenne). 3. Thread on skewers. 4. Grill over open flame or oven. 5. Serve with sliced onions, tomatoes, and extra suya spice.',
    ingredients: 'Beef, Ground peanuts (kuli-kuli), Ginger powder, Paprika, Cayenne pepper, Onion powder, Garlic powder, Salt, Onions, Tomatoes'
  },
  { 
    name: 'Moi Moi', 
    category: 'Nigerian', mealType: 'breakfast',
    image: 'https://images.squarespace-cdn.com/content/v1/5f61fdbf6089cf5861823eb9/1611349931599-3T2LJVRJ0VGDTV6SH1SV/DSC_0797.jpg',
    calories: 155, protein: 7.8, carbs: 16, fat: 6.5, fiber: 3.8,
    recipe: '1. Soak and peel beans. 2. Blend with peppers, onions, crayfish. 3. Add vegetable oil, seasonings, boiled egg. 4. Wrap in banana leaves or foil. 5. Steam for 45-60 minutes.',
    ingredients: 'Black-eyed peas/Beans, Red bell peppers, Scotch bonnet, Onions, Crayfish, Vegetable oil, Eggs, Maggi, Salt, Nutmeg'
  },
  { 
    name: 'Pounded Yam & Egusi', 
    category: 'Nigerian', mealType: 'lunch',
    image: 'https://cherdior.com/wp-content/uploads/2023/08/egusi.jpg',
    calories: 340, protein: 10, carbs: 52, fat: 12, fiber: 4,
    recipe: '1. Pound boiled yam until smooth (or use yam flour). 2. Prepare egusi soup. 3. Mould pounded yam into balls. 4. Serve with hot egusi soup and assorted meat.',
    ingredients: 'Yam/Yam flour, See egusi soup ingredients above'
  },
  { 
    name: 'Akara (Bean Cakes)', 
    category: 'Street Food', mealType: 'breakfast',
    image: 'https://kscuisine.com/wp-content/uploads/2020/02/Akara-pic.jpeg',
    calories: 220, protein: 8.4, carbs: 18, fat: 12, fiber: 4.2,
    recipe: '1. Soak beans, remove skins. 2. Blend with onions, peppers, salt. 3. Whip until fluffy. 4. Deep fry spoonfuls in hot oil until golden. Serve with pap or bread.',
    ingredients: 'Black-eyed peas, Onions, Scotch bonnet, Salt, Vegetable oil (for frying)'
  },
  { 
    name: 'Pepper Soup', 
    category: 'Nigerian', mealType: 'dinner',
    image: 'https://joyfulcook.com/wp-content/uploads/2025/03/33072100-B0B3-4290-A996-004C08F842A1.jpeg',
    calories: 80, protein: 9, carbs: 4.5, fat: 3.5, fiber: 1,
    recipe: '1. Boil meat/fish with pepper soup spice blend. 2. Add scotch bonnet, scent leaf, onions. 3. Simmer until meat is tender. 4. Season with salt. Serve hot.',
    ingredients: 'Goat meat/Catfish, Pepper soup spice mix, Scotch bonnet, Scent leaf, Onions, Garlic, Ginger, Salt'
  },
  { 
    name: 'Efo Riro', 
    category: 'Nigerian', mealType: 'lunch',
    image: 'https://www.mydiasporakitchen.com/wp-content/uploads/2022/02/B04F4133-B5D1-4000-A943-C1BA652C377D-768x1024.jpeg',
    calories: 140, protein: 8.5, carbs: 9, fat: 10, fiber: 5,
    recipe: '1. Blend peppers, onions, tomatoes. 2. Fry in palm oil. 3. Add assorted meat, stockfish, crayfish. 4. Add washed spinach/ugwu leaves. 5. Simmer 10 mins. Serve with rice or swallow.',
    ingredients: 'Spinach/Ugwu leaves, Palm oil, Assorted meat, Stockfish, Crayfish, Scotch bonnet, Tomatoes, Onions, Maggi, Salt'
  },

  // 🍝 INTERNATIONAL FOODS
  { 
    name: 'Margherita Pizza', 
    category: 'Italian', mealType: 'lunch',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
    calories: 270, protein: 12, carbs: 33, fat: 10, fiber: 2,
    recipe: '1. Make pizza dough (flour, yeast, water, salt). 2. Stretch into circle. 3. Top with tomato sauce, fresh mozzarella, basil. 4. Drizzle olive oil. 5. Bake at 250°C for 10-12 mins.',
    ingredients: 'Pizza dough, San Marzano tomatoes, Fresh mozzarella, Fresh basil, Olive oil, Salt'
  },
  { 
    name: 'Chicken Burger', 
    category: 'Fast Food', mealType: 'lunch',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
    calories: 450, protein: 30, carbs: 38, fat: 20, fiber: 2,
    recipe: '1. Season chicken breast with spices. 2. Grill or fry until cooked. 3. Toast burger buns. 4. Layer lettuce, tomato, chicken, cheese, and sauce. Serve with fries.',
    ingredients: 'Chicken breast, Burger buns, Lettuce, Tomato, Cheese slice, Mayonnaise, Ketchup, Salt, Pepper, Paprika'
  },
  { 
    name: 'Spaghetti Bolognese', 
    category: 'Italian', mealType: 'dinner',
    image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400',
    calories: 350, protein: 18, carbs: 45, fat: 12, fiber: 3,
    recipe: '1. Cook spaghetti al dente. 2. Brown ground beef with onions, garlic. 3. Add tomato sauce, herbs, simmer 20 mins. 4. Serve sauce over spaghetti. Top with parmesan.',
    ingredients: 'Spaghetti, Ground beef, Canned tomatoes, Onions, Garlic, Carrots, Celery, Olive oil, Italian herbs, Parmesan cheese'
  },
  { 
    name: 'Caesar Salad', 
    category: 'Healthy', mealType: 'lunch',
    image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400',
    calories: 180, protein: 12, carbs: 10, fat: 11, fiber: 3,
    recipe: '1. Wash and chop romaine lettuce. 2. Add croutons, parmesan shavings. 3. Whisk dressing ingredients. 4. Toss salad with dressing. 5. Top with grilled chicken (optional).',
    ingredients: 'Romaine lettuce, Croutons, Parmesan cheese, Anchovy paste, Dijon mustard, Lemon juice, Olive oil, Garlic, Egg yolk'
  },
  { 
    name: 'Chicken Shawarma', 
    category: 'Middle Eastern', mealType: 'lunch',
    image: 'https://images.unsplash.com/photo-1561651823-34feb02250e4?w=400',
    calories: 380, protein: 25, carbs: 35, fat: 16, fiber: 3,
    recipe: '1. Marinate chicken in shawarma spices overnight. 2. Grill or pan-fry until charred. 3. Warm pita bread. 4. Fill with chicken, garlic sauce, pickles, fries. 5. Wrap tightly and serve.',
    ingredients: 'Chicken thighs, Pita bread, Yogurt, Garlic, Cumin, Paprika, Turmeric, Cardamom, Pickles, French fries, Garlic sauce'
  },
  { 
    name: 'Smoothie Bowl', 
    category: 'Healthy', mealType: 'breakfast',
    image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400',
    calories: 220, protein: 6, carbs: 45, fat: 5, fiber: 8,
    recipe: '1. Blend frozen bananas, berries, and splash of milk until thick. 2. Pour into bowl. 3. Top with granola, sliced fruits, chia seeds, coconut flakes, and honey drizzle.',
    ingredients: 'Frozen banana, Mixed berries, Milk/Almond milk, Granola, Chia seeds, Coconut flakes, Honey, Fresh fruits'
  },
  { 
    name: 'Avocado Toast', 
    category: 'Healthy', mealType: 'breakfast',
    image: 'https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=400',
    calories: 190, protein: 6, carbs: 18, fat: 12, fiber: 7,
    recipe: '1. Toast sourdough bread. 2. Mash ripe avocado with lemon juice, salt, pepper. 3. Spread on toast. 4. Top with poached egg, chili flakes, and microgreens.',
    ingredients: 'Sourdough bread, Ripe avocado, Lemon juice, Eggs, Red chili flakes, Salt, Black pepper, Olive oil'
  },
  { 
    name: 'Fried Rice (Nigerian Style)', 
    category: 'Nigerian', mealType: 'lunch',
    image: 'https://nkechiajaeroh.com/wp-content/uploads/2020/12/Nigerian-fried-rice-recipe-main-photo-3.jpg',
    calories: 210, protein: 8, carbs: 32, fat: 7, fiber: 2,
    recipe: '1. Parboil rice. 2. Stir-fry mixed vegetables in oil. 3. Add rice, chicken stock, turmeric, curry. 4. Cook until rice is done. Garnish with green peppers.',
    ingredients: 'Rice, Mixed vegetables (carrots, peas, green beans), Chicken stock, Turmeric, Curry powder, Onions, Vegetable oil, Green peppers'
  },
  { 
    name: 'Chicken & Chips', 
    category: 'Fast Food', mealType: 'lunch',
    image: 'https://images.ctfassets.net/0dkgxhks0leg/MWIbU4tW3obDq7tqqFtG0/8d85d0b4387891f206783dae659ca757/TF_south_20African_20fried_20chicken_20with_20slap_20chips_253.jpg',
    calories: 520, protein: 28, carbs: 42, fat: 25, fiber: 3,
    recipe: '1. Season chicken with spices. 2. Coat in flour/egg/breadcrumbs. 3. Deep fry until golden. 4. Cut potatoes into fries, fry until crispy. Serve with ketchup.',
    ingredients: 'Chicken, Flour, Eggs, Breadcrumbs, Potatoes, Vegetable oil, Paprika, Garlic powder, Salt, Pepper, Ketchup'
  },
  { 
    name: 'Indomie Noodles', 
    category: 'Fast Food', mealType: 'breakfast',
    image: 'https://d2rluq6rcpndy0.cloudfront.net/img/gochujang-noodles.jpeg',
    calories: 370, protein: 8, carbs: 48, fat: 16, fiber: 2,
    recipe: '1. Boil water, add noodles for 3 mins. 2. Drain most water. 3. Add seasoning packets. 4. Optional: add fried egg, sardines, and chopped vegetables.',
    ingredients: 'Indomie noodles, Seasoning packets, Egg (optional), Sardines (optional), Fresh peppers, Onions'
  },
  { 
    name: 'Meat Pie', 
    category: 'Bakery', mealType: 'snack',
    image: 'https://www.seriouseats.com/thmb/2E-RocNOTLxwZRjDMFQkmd5yflk=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/20220809-NigerianMeatpies-MaureenCelestine-hedenote-939cb7af957a40a9b8af6f6dfe323ff1.JPG',
    calories: 350, protein: 14, carbs: 30, fat: 20, fiber: 2,
    recipe: '1. Make pastry dough (flour, butter, water). 2. Cook minced meat with potatoes, carrots, seasonings. 3. Fill dough circles with meat mixture. 4. Seal edges, brush with egg. 5. Bake at 180°C for 25 mins.',
    ingredients: 'Flour, Butter, Minced meat, Irish potatoes, Carrots, Onions, Egg, Salt, Pepper, Thyme'
  },
  { 
    name: 'Pancakes', 
    category: 'Breakfast', mealType: 'breakfast',
    image: 'https://www.bhg.com/thmb/B1Mbx1q9AgIEJ8PbQpPq0QPs820=/4000x0/filters:no_upscale():strip_icc()/bhg-recipe-pancakes-waffles-pancakes-Hero-01-372c4cad318d4373b6288e993a60ca62.jpg',
    calories: 230, protein: 6, carbs: 30, fat: 10, fiber: 1,
    recipe: '1. Mix flour, sugar, baking powder, salt. 2. Add milk, egg, melted butter. 3. Whisk until smooth. 4. Pour batter on hot griddle. 5. Flip when bubbles form. Serve with syrup and fruits.',
    ingredients: 'Flour, Sugar, Baking powder, Milk, Egg, Butter, Vanilla extract, Maple syrup, Fresh berries'
  },
];

// Search foods
router.get('/search', protect, async (req, res) => {
  try {
    const { q = '' } = req.query;
    const query = q.toLowerCase().trim();

    let results;
    if (!query) {
      // Return popular foods
      results = foodDatabase.slice(0, 12);
    } else {
      // Filter by name, category, or ingredients
      results = foodDatabase.filter(
        (food) =>
          food.name.toLowerCase().includes(query) ||
          food.category.toLowerCase().includes(query) ||
          food.ingredients?.toLowerCase().includes(query) ||
          food.mealType?.toLowerCase().includes(query)
      );
    }

    res.json({ success: true, data: results, total: results.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Search failed' });
  }
});

// Get single food
router.get('/food/:name', protect, async (req, res) => {
  try {
    const food = foodDatabase.find(
      (f) => f.name.toLowerCase() === decodeURIComponent(req.params.name).toLowerCase()
    );
    if (!food) return res.status(404).json({ success: false, message: 'Food not found' });
    res.json({ success: true, data: food });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch food' });
  }
});

// Log food entry
router.post('/log', protect, async (req, res) => {
  try {
    const { foodName, calories, protein, carbs, fat, fiber, portion, mealType, image } = req.body;

    const foodEntry = {
      foodName,
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
      fiber: Number(fiber) || 0,
      portion: Number(portion) || 1,
      mealType: mealType || 'snack',
      image: image || '',
      loggedAt: new Date(),
    };

    const user = await User.findById(req.userId);
    if (!user.healthStats) user.healthStats = {};
    if (!user.healthStats.foodEntries) user.healthStats.foodEntries = [];
    if (!user.healthStats.dailyProtein) user.healthStats.dailyProtein = 0;
    if (!user.healthStats.dailyCarbs) user.healthStats.dailyCarbs = 0;
    if (!user.healthStats.dailyFat) user.healthStats.dailyFat = 0;

    user.healthStats.foodEntries.push(foodEntry);
    const p = portion || 1;
    user.healthStats.calories = (user.healthStats.calories || 0) + (calories * p);
    user.healthStats.dailyProtein = (user.healthStats.dailyProtein || 0) + (protein * p);
    user.healthStats.dailyCarbs = (user.healthStats.dailyCarbs || 0) + (carbs * p);
    user.healthStats.dailyFat = (user.healthStats.dailyFat || 0) + (fat * p);

    await user.save();

    const saved = user.healthStats.foodEntries[user.healthStats.foodEntries.length - 1];

    res.status(201).json({
      success: true,
      data: saved,
      dailyTotals: {
        calories: user.healthStats.calories,
        protein: user.healthStats.dailyProtein,
        carbs: user.healthStats.dailyCarbs,
        fat: user.healthStats.dailyFat,
      },
    });
  } catch (error) {
    console.error('Log error:', error);
    res.status(500).json({ success: false, message: 'Failed to log food' });
  }
});

// Get today's entries
router.get('/today', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const today = new Date().toDateString();
    const all = user.healthStats?.foodEntries || [];
    const todayEntries = all.filter((e) => new Date(e.loggedAt).toDateString() === today).reverse();

    const totals = todayEntries.reduce(
      (acc, e) => ({
        calories: acc.calories + (e.calories || 0) * (e.portion || 1),
        protein: acc.protein + (e.protein || 0) * (e.portion || 1),
        carbs: acc.carbs + (e.carbs || 0) * (e.portion || 1),
        fat: acc.fat + (e.fat || 0) * (e.portion || 1),
        fiber: acc.fiber + (e.fiber || 0) * (e.portion || 1),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );

    res.json({ success: true, data: { entries: todayEntries, totals } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch' });
  }
});

// Delete entry
router.delete('/entry/:entryId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const idx = (user.healthStats?.foodEntries || []).findIndex((e) => e._id.toString() === req.params.entryId);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Not found' });

    const entry = user.healthStats.foodEntries[idx];
    const p = entry.portion || 1;
    user.healthStats.calories = Math.max(0, (user.healthStats.calories || 0) - entry.calories * p);
    user.healthStats.dailyProtein = Math.max(0, (user.healthStats.dailyProtein || 0) - entry.protein * p);
    user.healthStats.dailyCarbs = Math.max(0, (user.healthStats.dailyCarbs || 0) - entry.carbs * p);
    user.healthStats.dailyFat = Math.max(0, (user.healthStats.dailyFat || 0) - entry.fat * p);
    user.healthStats.foodEntries.splice(idx, 1);
    await user.save();

    res.json({ success: true, message: 'Deleted!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete' });
  }
});

module.exports = router;