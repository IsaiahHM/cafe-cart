// Game configuration: Menu items, ingredients, upgrades, weather, and balance parameters

export const TOTAL_DAYS = 14;
export const STARTING_CASH = 15.0;
export const STARTING_REPUTATION = 25; // 0 - 100

export const WEATHER_TYPES = [
  {
    id: 'snow',
    name: 'Snowy & Freezing',
    icon: '❄️',
    tempRange: [-2, 4],
    skyTop: '#6b8eb5',
    skyBottom: '#dce9f5',
    trafficMult: 0.9,
    itemDemand: { coffee: 2.2, toasties: 2.1, sandwiches: 0.15, milkshakes: 0.08 },
    brief: 'Snow is falling! Pedestrians are freezing and craving hot Coffee and warm, melty Toasties.'
  },
  {
    id: 'cold',
    name: 'Cold',
    icon: '🥶',
    tempRange: [5, 12],
    skyTop: '#6a96c7',
    skyBottom: '#c5ddf5',
    trafficMult: 0.95,
    itemDemand: { coffee: 1.9, toasties: 1.85, sandwiches: 0.3, milkshakes: 0.15 },
    brief: 'Crisp cold day! People are looking to warm up with hot Coffee and Toasties.'
  },
  {
    id: 'mild',
    name: 'Mild',
    icon: '🌤️',
    tempRange: [15, 22],
    skyTop: '#5ca9e6',
    skyBottom: '#bfe3ff',
    trafficMult: 1.1,
    itemDemand: { coffee: 1.05, toasties: 1.05, sandwiches: 1.1, milkshakes: 1.0 },
    brief: 'Pleasant mild weather! Steady foot traffic and balanced demand across your whole menu.'
  },
  {
    id: 'warm',
    name: 'Warm & Sunny',
    icon: '☀️',
    tempRange: [25, 31],
    skyTop: '#3c99e6',
    skyBottom: '#9fd8ff',
    trafficMult: 1.2,
    itemDemand: { coffee: 0.28, toasties: 0.25, sandwiches: 1.85, milkshakes: 1.95 },
    brief: 'Warm and sunny! Great foot traffic — fresh Sandwiches and cold Milkshakes are top picks today.'
  },
  {
    id: 'hot',
    name: 'Scorching Hot',
    icon: '🔥',
    tempRange: [33, 41],
    skyTop: '#e8823c',
    skyBottom: '#ffe0a3',
    trafficMult: 1.15,
    itemDemand: { coffee: 0.15, toasties: 0.12, sandwiches: 2.0, milkshakes: 2.3 },
    brief: 'Scorching heat! Hot Coffee & Toasties slow down, while fresh Sandwiches and Milkshakes are in massive demand!'
  }
];

export const INGREDIENTS = {
  // Coffee supplies
  cups: {
    id: 'cups',
    name: 'Coffee Cups',
    icon: '🥤',
    unit: 'cups',
    item: 'coffee',
    perishable: false,
    packs: [
      { qty: 10, price: 1.20 },
      { qty: 25, price: 2.50 },
      { qty: 50, price: 4.00 }
    ]
  },
  coffee: {
    id: 'coffee',
    name: 'Coffee Beans',
    icon: '🫘',
    unit: 'g',
    item: 'coffee',
    perishable: false,
    packs: [
      { qty: 100, price: 2.20 },
      { qty: 250, price: 4.40 },
      { qty: 500, price: 6.60 }
    ]
  },
  milk: {
    id: 'milk',
    name: 'Fresh Milk',
    icon: '🥛',
    unit: 'L',
    item: 'coffee',
    perishable: true,
    packs: [
      { qty: 0.5, price: 1.50 },
      { qty: 1, price: 2.70 },
      { qty: 2, price: 4.80 }
    ]
  },
  sugar: {
    id: 'sugar',
    name: 'Sugar',
    icon: '🧂',
    unit: 'g',
    item: 'coffee',
    perishable: false,
    packs: [
      { qty: 150, price: 1.05 },
      { qty: 350, price: 2.10 },
      { qty: 750, price: 3.75 }
    ]
  },

  // Toastie supplies
  toastieBags: {
    id: 'toastieBags',
    name: 'Toastie Wraps',
    icon: '🛍️',
    unit: 'wraps',
    item: 'toasties',
    perishable: false,
    packs: [
      { qty: 10, price: 1.00 },
      { qty: 25, price: 2.00 },
      { qty: 50, price: 3.00 }
    ]
  },
  cheese: {
    id: 'cheese',
    name: 'Cheddar Cheese',
    icon: '🧀',
    unit: 'g',
    item: 'toasties',
    perishable: true,
    packs: [
      { qty: 400, price: 2.40 },
      { qty: 1000, price: 5.20 },
      { qty: 2000, price: 8.80 }
    ]
  },
  toastFilling: {
    id: 'toastFilling',
    name: 'Ham & Tomato',
    icon: '🍅',
    unit: 'g',
    item: 'toasties',
    perishable: true,
    packs: [
      { qty: 350, price: 2.45 },
      { qty: 800, price: 4.80 },
      { qty: 1600, price: 8.00 }
    ]
  },
  toastButter: {
    id: 'toastButter',
    name: 'Garlic Butter',
    icon: '🧈',
    unit: 'g',
    item: 'toasties',
    perishable: false,
    packs: [
      { qty: 200, price: 1.30 },
      { qty: 500, price: 2.75 },
      { qty: 1000, price: 4.50 }
    ]
  },

  // Sandwich supplies
  wrappers: {
    id: 'wrappers',
    name: 'Deli Wrappers',
    icon: '📄',
    unit: 'wraps',
    item: 'sandwiches',
    perishable: false,
    packs: [
      { qty: 10, price: 1.10 },
      { qty: 25, price: 2.25 },
      { qty: 50, price: 3.50 }
    ]
  },
  bread: {
    id: 'bread',
    name: 'Artisan Rolls',
    icon: '🥖',
    unit: 'rolls',
    item: 'sandwiches',
    perishable: true,
    packs: [
      { qty: 10, price: 2.80 },
      { qty: 25, price: 6.25 },
      { qty: 50, price: 11.00 }
    ]
  },
  meat: {
    id: 'meat',
    name: 'Deli Meat',
    icon: '🥓',
    unit: 'g',
    item: 'sandwiches',
    perishable: true,
    packs: [
      { qty: 600, price: 4.20 },
      { qty: 1400, price: 8.40 },
      { qty: 3000, price: 15.00 }
    ]
  },
  salad: {
    id: 'salad',
    name: 'Fresh Salad',
    icon: '🥬',
    unit: 'g',
    item: 'sandwiches',
    perishable: true,
    packs: [
      { qty: 400, price: 2.00 },
      { qty: 900, price: 4.05 },
      { qty: 2000, price: 8.00 }
    ]
  },
  sauce: {
    id: 'sauce',
    name: 'House Sauce',
    icon: '🥫',
    unit: 'L',
    item: 'sandwiches',
    perishable: false,
    packs: [
      { qty: 0.25, price: 1.50 },
      { qty: 0.6, price: 3.15 },
      { qty: 1.2, price: 5.40 }
    ]
  },

  // Milkshake supplies
  shakeCups: {
    id: 'shakeCups',
    name: 'Tall Shake Cups',
    icon: '🧋',
    unit: 'cups',
    item: 'milkshakes',
    perishable: false,
    packs: [
      { qty: 10, price: 1.40 },
      { qty: 25, price: 3.00 },
      { qty: 50, price: 5.00 }
    ]
  },
  iceCream: {
    id: 'iceCream',
    name: 'Ice Cream Base',
    icon: '🍨',
    unit: 'L',
    item: 'milkshakes',
    perishable: true,
    packs: [
      { qty: 1, price: 3.80 },
      { qty: 2.2, price: 7.48 },
      { qty: 5, price: 15.00 }
    ]
  },
  syrup: {
    id: 'syrup',
    name: 'Flavor Syrups',
    icon: '🍓',
    unit: 'L',
    item: 'milkshakes',
    perishable: false,
    packs: [
      { qty: 0.25, price: 2.50 },
      { qty: 0.6, price: 5.10 },
      { qty: 1.2, price: 8.40 }
    ]
  },
  whip: {
    id: 'whip',
    name: 'Whipped Topping',
    icon: '🍦',
    unit: 'g',
    item: 'milkshakes',
    perishable: true,
    packs: [
      { qty: 200, price: 1.60 },
      { qty: 500, price: 3.50 },
      { qty: 1000, price: 6.00 }
    ]
  }
};

export const MENU_ITEMS = {
  coffee: {
    id: 'coffee',
    name: 'Coffee',
    icon: '☕',
    color: '#7c4a27',
    unlockCost: 0,
    unlockedByDefault: true,
    description: 'Classic hot brewed coffee. Best seller on cold & snowy days.',
    packaging: 'cups',
    basePrice: 2.25,
    minPrice: 0.50,
    maxPrice: 10.00,
    fairBasePrice: 2.10, // Low willingness to pay at 0% rep — lower prices sell much better early!
    maxRepPriceBonus: 7.90, // Grows up to $10.00 as reputation nears 100%
    sliders: [
      {
        key: 'strength',
        label: 'Strength (Coffee)',
        ingredient: 'coffee',
        min: 5,
        max: 25,
        step: 5,
        defaultVal: 15,
        ideal: 16,
        tolerance: 5,
        lowMsg: 'Too watery!',
        highMsg: 'Way too bitter!'
      },
      {
        key: 'milk',
        label: 'Creaminess (Milk)',
        ingredient: 'milk',
        min: 0,
        max: 0.16,
        step: 0.02,
        defaultVal: 0.06,
        ideal: 0.07,
        tolerance: 0.035,
        lowMsg: 'Needs more milk!',
        highMsg: 'Too milky!'
      },
      {
        key: 'sweetness',
        label: 'Sweetness (Sugar)',
        ingredient: 'sugar',
        min: 0,
        max: 25,
        step: 5,
        defaultVal: 15,
        ideal: 15,
        tolerance: 6,
        lowMsg: 'Not sweet enough!',
        highMsg: 'Too sugary!'
      }
    ]
  },

  toasties: {
    id: 'toasties',
    name: 'Toasties',
    icon: '🧀',
    color: '#d97706',
    unlockCost: 50,
    unlockedByDefault: false,
    unlockTitle: 'Panini Press & Warmer',
    unlockPitch: 'Unlock hot, melty Toasties! Big hit alongside Coffee on cold & snowy days.',
    description: 'Crispy, melty grilled toasties. Best seller on cold & snowy days.',
    packaging: 'toastieBags',
    basePrice: 3.75,
    minPrice: 1.00,
    maxPrice: 10.00,
    fairBasePrice: 3.40,
    maxRepPriceBonus: 6.60,
    sliders: [
      {
        key: 'cheese',
        label: 'Cheese Amount',
        ingredient: 'cheese',
        min: 20,
        max: 100,
        step: 10,
        defaultVal: 60,
        ideal: 68,
        tolerance: 20,
        lowMsg: 'Needs more cheese!',
        highMsg: 'Way too cheesy!'
      },
      {
        key: 'filling',
        label: 'Filling (Ham & Tomato)',
        ingredient: 'toastFilling',
        min: 0,
        max: 100,
        step: 10,
        defaultVal: 50,
        ideal: 58,
        tolerance: 22,
        lowMsg: 'Barely any filling!',
        highMsg: 'Overstuffed toastie!'
      },
      {
        key: 'butter',
        label: 'Butter & Crispiness',
        ingredient: 'toastButter',
        min: 0,
        max: 40,
        step: 5,
        defaultVal: 20,
        ideal: 22,
        tolerance: 10,
        lowMsg: 'Too dry & plain!',
        highMsg: 'Too greasy!'
      }
    ]
  },

  sandwiches: {
    id: 'sandwiches',
    name: 'Sandwiches',
    icon: '🥪',
    color: '#4e8c4a',
    unlockCost: 50,
    unlockedByDefault: false,
    unlockTitle: 'Deli Prep Counter',
    unlockPitch: 'Unlock fresh artisan Sandwiches! High ticket price and big demand on warm days.',
    description: 'Fresh deli sandwiches. Popular on warm & sunny days, though meat & salad spoil overnight.',
    packaging: 'wrappers',
    fixedIngredients: [{ ingredient: 'bread', qty: 1 }],
    basePrice: 5.00,
    minPrice: 2.00,
    maxPrice: 10.00,
    fairBasePrice: 4.60,
    maxRepPriceBonus: 5.40,
    sliders: [
      {
        key: 'meat',
        label: 'Meat Amount',
        ingredient: 'meat',
        min: 0,
        max: 150,
        step: 15,
        defaultVal: 75,
        ideal: 90,
        tolerance: 30,
        lowMsg: 'Barely any meat!',
        highMsg: 'Too heavy on meat!'
      },
      {
        key: 'salad',
        label: 'Fresh Salad Amount',
        ingredient: 'salad',
        min: 0,
        max: 100,
        step: 10,
        defaultVal: 40,
        ideal: 50,
        tolerance: 20,
        lowMsg: 'Needs more veggies!',
        highMsg: 'It is all lettuce!'
      },
      {
        key: 'sauce',
        label: 'House Sauce',
        ingredient: 'sauce',
        min: 0,
        max: 0.04,
        step: 0.005,
        defaultVal: 0.015,
        ideal: 0.02,
        tolerance: 0.01,
        lowMsg: 'Sandwich is too dry!',
        highMsg: 'Too soggy with sauce!'
      }
    ]
  },

  milkshakes: {
    id: 'milkshakes',
    name: 'Milkshakes',
    icon: '🥤',
    color: '#d95b87',
    unlockCost: 30,
    unlockedByDefault: false,
    unlockTitle: 'Commercial Blender & Freezer',
    unlockPitch: 'Unlock creamy Milkshakes! Massive demand on warm & heatwave days when coffee slows down.',
    description: 'Thick, flavorful shakes. Your secret weapon for sunny days and heatwaves.',
    packaging: 'shakeCups',
    basePrice: 4.25,
    minPrice: 1.50,
    maxPrice: 10.00,
    fairBasePrice: 3.90,
    maxRepPriceBonus: 6.10,
    sliders: [
      {
        key: 'flavor',
        label: 'Flavor Amount (Syrup)',
        ingredient: 'syrup',
        min: 0.01,
        max: 0.06,
        step: 0.005,
        defaultVal: 0.03,
        ideal: 0.035,
        tolerance: 0.012,
        lowMsg: 'Tastes too plain!',
        highMsg: 'Syrup overload!'
      },
      {
        key: 'thickness',
        label: 'Thickness (Ice Cream)',
        ingredient: 'iceCream',
        min: 0.05,
        max: 0.25,
        step: 0.025,
        defaultVal: 0.15,
        ideal: 0.165,
        tolerance: 0.045,
        lowMsg: 'Too thin & runny!',
        highMsg: 'Too thick to sip!'
      },
      {
        key: 'toppings',
        label: 'Whipped Cream Toppings',
        ingredient: 'whip',
        min: 0,
        max: 40,
        step: 5,
        defaultVal: 15,
        ideal: 20,
        tolerance: 10,
        lowMsg: 'Needs whipped cream!',
        highMsg: 'Way too much whip!'
      }
    ]
  }
};

export const UPGRADES = [
  {
    id: 'fridge',
    name: 'Commercial Fridge',
    icon: '❄️',
    cost: 30,
    description: 'Cuts overnight perishable spoilage from 50% down to just 20% (keeps 80% fresh for tomorrow!).',
    effect: 'spoilageReduction'
  }
];

export const STOCK_DISASTERS = [
  {
    id: 'rats',
    icon: '🐀',
    title: 'Rat Infestation Overnight!',
    desc: 'Oh no! Cheeky rats snuck into your pantry last night and chewed through 80% of your stored stock!',
    lossRate: 0.8
  },
  {
    id: 'powerOutage',
    icon: '⚡',
    title: 'Overnight Power Outage!',
    desc: 'A neighborhood blackout hit overnight and ruined 80% of your stored café supplies before you arrived!',
    lossRate: 0.8
  },
  {
    id: 'burstPipe',
    icon: '💧',
    title: 'Burst Pantry Pipe!',
    desc: 'A water pipe burst in your storeroom early this morning — 80% of your stored stock got soaked!',
    lossRate: 0.8
  },
  {
    id: 'ants',
    icon: '🐜',
    title: 'Giant Ant Invasion!',
    desc: 'An army of ants marched into your storage overnight and raided 80% of your leftover supplies!',
    lossRate: 0.8
  }
];

export const MORNING_EVENTS = [
  {
    id: 'festival',
    icon: '🎪',
    title: 'Local Street Festival!',
    desc: 'A neighborhood fair nearby brings +45% more pedestrians past your café today.',
    trafficMult: 1.45
  },
  {
    id: 'blogger',
    icon: '📸',
    title: 'Food Blogger in Town!',
    desc: 'A popular local foodie is reviewing cafés — Reputation gains & losses are 2× stronger today!',
    repMult: 2.0
  },
  {
    id: 'flashSale',
    icon: '🏷️',
    title: 'Wholesale Flash Sale!',
    desc: 'Your supplier is clearing stock — all supply packs are 25% OFF this morning!',
    supplyDiscount: 0.25
  },
  {
    id: 'lunchRush',
    icon: '💼',
    title: 'Office Lunch Rush!',
    desc: 'Nearby offices are out for lunch — +35% foot traffic and +12% willingness to pay!',
    trafficMult: 1.35,
    priceBonus: 0.12
  },
  {
    id: 'payday',
    icon: '💵',
    title: 'Neighborhood Payday!',
    desc: 'Locals feel generous today — customers are willing to pay +15% more!',
    priceBonus: 0.15
  }
];

export const COMBO_PAIRS = [
  {
    id: 'cozyCombo',
    items: ['coffee', 'toasties'],
    weatherIds: ['snow', 'cold', 'mild']
  },
  {
    id: 'freshCombo',
    items: ['sandwiches', 'milkshakes'],
    weatherIds: ['mild', 'warm', 'hot']
  }
];

export const MENU_ORDER = ['coffee', 'milkshakes', 'toasties', 'sandwiches'];

export function getCheapestUnitCost(ingId) {
  const ing = INGREDIENTS[ingId];
  const lastPack = ing.packs[ing.packs.length - 1];
  return lastPack.price / lastPack.qty;
}

export function getMidUnitCost(ingId) {
  const ing = INGREDIENTS[ingId];
  const midPack = ing.packs[1];
  return midPack.price / midPack.qty;
}
