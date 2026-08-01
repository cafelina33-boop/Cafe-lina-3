import { FoodItem, Review, GalleryItem, Order, Reservation } from './types';

export const FOOD_CATEGORIES = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Fast Food',
  'Traditional Food',
  'Healthy Food',
  'Desserts',
  'Drinks'
] as const;

export const INITIAL_FOOD_ITEMS: FoodItem[] = [
  // Breakfast
  {
    id: 'b1',
    name: 'Smashed Avocado Toast',
    description: 'Freshly smashed Haas avocado on organic sourdough toast, topped with cherry tomatoes, feta cheese, pumpkin seeds, and a poached free-range egg.',
    price: 14.50,
    category: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&q=80&w=600',
    calories: 450,
    prepTime: '10 mins',
    available: true,
    rating: 4.8,
    featured: true
  },
  {
    id: 'b2',
    name: 'Classic Eggs Benedict',
    description: 'Two poached eggs, smoked English ham on toasted English muffins, draped with rich, house-made lemon hollandaise sauce.',
    price: 16.00,
    category: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&q=80&w=600',
    calories: 620,
    prepTime: '12 mins',
    available: true,
    rating: 4.9,
    isSpecial: true
  },
  {
    id: 'b3',
    name: 'Wild Blueberry Pancakes',
    description: 'Fluffy buttermilk pancakes studded with fresh Maine blueberries, served with warm pure maple syrup and whipped organic butter.',
    price: 13.00,
    category: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&q=80&w=600',
    calories: 580,
    prepTime: '15 mins',
    available: true,
    rating: 4.7,
    discount: 10
  },

  // Lunch
  {
    id: 'l1',
    name: 'Grilled Chicken Caesar Salad',
    description: 'Crisp romaine lettuce, herb-marinated grilled chicken breast, shaved Parmigiano-Reggiano, house sourdough croutons, tossed in Caesar dressing.',
    price: 15.50,
    category: 'Lunch',
    image: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&q=80&w=600',
    calories: 380,
    prepTime: '8 mins',
    available: true,
    rating: 4.6
  },
  {
    id: 'l2',
    name: 'Cafe Lina Signature Burger',
    description: 'Prime Angus beef patty, melted cheddar cheese, caramelized onions, heirloom tomato, baby arugula, and house-secret burger sauce on a toasted brioche bun.',
    price: 18.50,
    category: 'Lunch',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600',
    calories: 850,
    prepTime: '15 mins',
    available: true,
    rating: 4.9,
    featured: true
  },
  {
    id: 'l3',
    name: 'Quinoa Buddha Bowl',
    description: 'Organic red quinoa, roasted sweet potatoes, edamame, shredded carrots, avocado, and organic baby spinach, with a zesty tahini-ginger dressing.',
    price: 14.00,
    category: 'Lunch',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=600',
    calories: 410,
    prepTime: '10 mins',
    available: true,
    rating: 4.5,
    discount: 15
  },

  // Dinner
  {
    id: 'd1',
    name: 'Premium Ribeye Steak',
    description: '12oz USDA Prime dry-aged ribeye, pan-seared with garlic-herb butter, served with truffle mashed potatoes and grilled asparagus.',
    price: 38.00,
    category: 'Dinner',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=600',
    calories: 920,
    prepTime: '20 mins',
    available: true,
    rating: 5.0,
    featured: true,
    isSpecial: true
  },
  {
    id: 'd2',
    name: 'Pan-Seared Atlantic Salmon',
    description: 'Crispy skin salmon filet over wild rice pilaf, charred broccolini, topped with a delicate lemon dill butter sauce.',
    price: 29.00,
    category: 'Dinner',
    image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&q=80&w=600',
    calories: 540,
    prepTime: '18 mins',
    available: true,
    rating: 4.8
  },
  {
    id: 'd3',
    name: 'Truffle Mushroom Fettuccine',
    description: 'Fresh artisanal fettuccine, sautéed wild porcini and cremini mushrooms, bathed in a decadent white truffle cream sauce.',
    price: 24.00,
    category: 'Dinner',
    image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&q=80&w=600',
    calories: 710,
    prepTime: '15 mins',
    available: true,
    rating: 4.7
  },

  // Fast Food
  {
    id: 'ff1',
    name: 'Artisan Pepperoni Pizza',
    description: 'Double fermented hand-stretched dough, rich San Marzano tomato sauce, fresh mozzarella, spicy pepperoni slices, and a drizzle of hot honey.',
    price: 17.00,
    category: 'Fast Food',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600',
    calories: 820,
    prepTime: '12 mins',
    available: true,
    rating: 4.8,
    featured: true
  },
  {
    id: 'ff2',
    name: 'Glazed Buffalo Wings',
    description: 'Crispy free-range chicken wings tossed in our signature buffalo-hot-sauce glaze, served with celery sticks and blue cheese dressing.',
    price: 12.50,
    category: 'Fast Food',
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&q=80&w=600',
    calories: 680,
    prepTime: '10 mins',
    available: true,
    rating: 4.6
  },

  // Traditional Food
  {
    id: 'tf1',
    name: 'Slow-Cooked Rosemary Lamb Shank',
    description: 'Succulent lamb shank slow-braised for 6 hours in a rich red wine and rosemary reduction, resting on creamed garlic polenta.',
    price: 32.00,
    category: 'Traditional Food',
    image: 'https://images.unsplash.com/photo-1514516345957-556ca7d90a29?auto=format&fit=crop&q=80&w=600',
    calories: 890,
    prepTime: '22 mins',
    available: true,
    rating: 4.9,
    isSpecial: true
  },
  {
    id: 'tf2',
    name: 'Royal Saffron Biryani',
    description: 'Basmati rice cooked in copper pots with aromatic spices, premium Iranian saffron, tender pieces of marinated chicken, served with cool cucumber raita.',
    price: 22.00,
    category: 'Traditional Food',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&q=80&w=600',
    calories: 780,
    prepTime: '15 mins',
    available: true,
    rating: 4.8,
    featured: true
  },

  // Healthy Food
  {
    id: 'hf1',
    name: 'Amazonian Acai Berry Bowl',
    description: 'Pure organic acai purée blended with banana, topped with raw gluten-free granola, organic chia seeds, local berries, and organic honey drizzle.',
    price: 12.00,
    category: 'Healthy Food',
    image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&q=80&w=600',
    calories: 320,
    prepTime: '7 mins',
    available: true,
    rating: 4.7
  },
  {
    id: 'hf2',
    name: 'Grilled Sesame Tofu Bowl',
    description: 'Seared organic tofu cubes, steamed brown rice, shelled edamame, sautéed kale, ginger-pickled cucumber, and raw sesame-citrus glaze.',
    price: 13.50,
    category: 'Healthy Food',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600',
    calories: 390,
    prepTime: '10 mins',
    available: true,
    rating: 4.5,
    discount: 5
  },

  // Desserts
  {
    id: 'de1',
    name: 'Belgian Chocolate Lava Cake',
    description: 'Warm, single-origin Belgian chocolate cake with a molten liquid center, accompanied by a scoop of Madagascar vanilla bean gelato.',
    price: 10.50,
    category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=600',
    calories: 480,
    prepTime: '12 mins',
    available: true,
    rating: 4.9,
    featured: true
  },
  {
    id: 'de2',
    name: 'New York Style Cheesecake',
    description: 'Classic velvety cream cheese cake on a golden graham cracker crust, topped with a fresh, tangy house-made strawberry coulis.',
    price: 9.50,
    category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&q=80&w=600',
    calories: 520,
    prepTime: '8 mins',
    available: true,
    rating: 4.8
  },

  // Drinks
  {
    id: 'dr1',
    name: 'Ceremonial Matcha Iced Latte',
    description: 'Organic Japanese ceremonial matcha whisked and poured over chilled oat milk, sweetened with organic agave syrup.',
    price: 6.50,
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&q=80&w=600',
    calories: 140,
    prepTime: '5 mins',
    available: true,
    rating: 4.7
  },
  {
    id: 'dr2',
    name: 'Cafe Lina Strawberry Mojito',
    description: 'Muddled organic fresh strawberries, fresh garden mint leaves, fresh lime juice, cane sugar, and club soda, served over crushed ice.',
    price: 7.50,
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=600',
    calories: 120,
    prepTime: '4 mins',
    available: true,
    rating: 4.8,
    isSpecial: true
  },
  {
    id: 'dr3',
    name: 'Organic Cold Brew Coffee',
    description: 'Single-origin Colombian coffee beans steeped in cold mountain water for 18 hours, resulting in an incredibly smooth, low-acid coffee.',
    price: 5.50,
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=600',
    calories: 5,
    prepTime: '2 mins',
    available: true,
    rating: 4.6
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'r1',
    name: 'Sarah Jenkins',
    role: 'Food Blogger & Critic',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    rating: 5,
    comment: 'Cafe Lina represents the absolute pinnacle of artisan coffee and fine dining. The specialty espresso is divine, the pastry crusts are delicate, and the ambiance is unmatched. An absolute 10/10 experience!'
  },
  {
    id: 'r2',
    name: 'Dr. Aaron Chen',
    role: 'Local Patron',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    rating: 5,
    comment: 'The interior glassmorphism design is gorgeous, but the food is the real hero. Their Ceremonial Matcha Latte is perfectly whisked, and the avocado toast is easily the best in town. Highly recommended!'
  },
  {
    id: 'r3',
    name: 'Elena Rostova',
    role: 'Lifestyle Influencer',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150',
    rating: 4,
    comment: 'Stunning ambiance paired with incredibly delicious, presentation-perfect dishes. The Saffron Biryani is an aromatic masterpiece. Perfect for celebration dinners!'
  }
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'g1',
    title: 'Main Dining Lounge',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800',
    category: 'Interiors'
  },
  {
    id: 'g2',
    title: 'Seared Premium Ribeye',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800',
    category: 'Dishes'
  },
  {
    id: 'g3',
    title: 'VIP Private Tasting Room',
    image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&q=80&w=800',
    category: 'Interiors'
  },
  {
    id: 'g4',
    title: 'Chef Preparing Saffron Biryani',
    image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=800',
    category: 'Chef'
  },
  {
    id: 'g5',
    title: 'Annual Wine Tasting Soiree',
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&q=80&w=800',
    category: 'Events'
  },
  {
    id: 'g6',
    title: 'Belgian Lava Cake Presentation',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=800',
    category: 'Dishes'
  }
];

// Seeded reservations for dashboards
export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'res-101',
    name: 'Alice Cooper',
    email: 'alice@example.com',
    phone: '+1 (555) 234-5678',
    date: '2026-07-12',
    time: '19:30',
    guests: 4,
    specialRequests: 'Window seat if available, celebration of an anniversary.',
    status: 'Confirmed'
  },
  {
    id: 'res-102',
    name: 'Robert Downey',
    email: 'robert@example.com',
    phone: '+1 (555) 987-6543',
    date: '2026-07-13',
    time: '20:00',
    guests: 2,
    specialRequests: 'Gluten-free menu card required.',
    status: 'Pending'
  },
  {
    id: 'res-103',
    name: 'Emma Watson',
    email: 'emma@example.com',
    phone: '+1 (555) 456-7890',
    date: '2026-07-11',
    time: '18:00',
    guests: 6,
    status: 'Confirmed'
  }
];

// Seeded orders for dashboards
export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-901',
    customerName: 'Marcus Aurelius',
    customerEmail: 'marcus@example.com',
    items: [
      {
        food: INITIAL_FOOD_ITEMS[0], // Avocado toast
        quantity: 2
      },
      {
        food: INITIAL_FOOD_ITEMS[16], // Matcha Latte
        quantity: 2
      }
    ],
    totalAmount: 42.00,
    paymentMethod: 'Credit Card',
    status: 'Delivered',
    date: '2026-07-10 14:22',
    address: '12 Imperial Villa, Rome Road, London',
    phone: '+1 (555) 111-2222'
  },
  {
    id: 'ord-902',
    customerName: 'Meymuna Mohammed',
    customerEmail: 'meymunamohammed853@gmail.com',
    items: [
      {
        food: INITIAL_FOOD_ITEMS[6], // Ribeye Steak
        quantity: 1
      },
      {
        food: INITIAL_FOOD_ITEMS[17], // Strawberry Mojito
        quantity: 2
      }
    ],
    totalAmount: 53.00,
    paymentMethod: 'PayPal',
    status: 'Preparing',
    date: '2026-07-11 07:15',
    address: 'Suite 404, Tech Park Highrise, London',
    phone: '+1 (555) 333-4444'
  },
  {
    id: 'ord-903',
    customerName: 'Steve Rogers',
    customerEmail: 'steve@example.com',
    items: [
      {
        food: INITIAL_FOOD_ITEMS[4], // Burger
        quantity: 2
      },
      {
        food: INITIAL_FOOD_ITEMS[18], // Cold Brew
        quantity: 3
      }
    ],
    totalAmount: 53.50,
    paymentMethod: 'Cash on Delivery',
    status: 'Pending',
    date: '2026-07-11 06:45',
    address: 'Brooklyn Heights, Apartment 3B, New York',
    phone: '+1 (555) 777-8888'
  }
];
