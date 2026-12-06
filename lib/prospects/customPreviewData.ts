export interface CustomReview {
  author: string;
  source: string;
  rating: number;
  quote: string;
}

export interface CustomMenuItem {
  title: string;
  tag: string;
  detail: string;
}

export interface CustomMenuCategory {
  name: string;
  items: CustomMenuItem[];
}

export interface CustomPreviewProfile {
  slug: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  rating: string;
  reviewCountLabel: string;
  costForTwo: string;
  timings: string;
  instagramHandle?: string;
  heroGradient: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  buttonBg: string;
  buttonHover: string;
  photos: string[];
  categories: CustomMenuCategory[];
  reviews: CustomReview[];
  ownerHook: string;
}

export const CUSTOM_PREVIEW_PROFILES: Record<string, CustomPreviewProfile> = {
  themessydoorcafe: {
    slug: 'themessydoorcafe',
    tagline: 'Vaishali Nagar’s Aesthetic Coffee & Comfort Food Spot',
    heroTitle: 'Cozy Vibes, Matcha & Handcrafted Italian in Vaishali Nagar',
    heroSubtitle:
      'Skip the aggregator markup. Browse our signature menu, explore the space, and reserve your table directly on WhatsApp in 10 seconds.',
    rating: '4.8',
    reviewCountLabel: '500+ Google & Justdial Reviews',
    costForTwo: '₹800 – ₹900 for two',
    timings: '11:00 AM – 11:00 PM (Sun from 10:00 AM)',
    instagramHandle: '@themessydoorcafe',
    heroGradient: 'from-stone-950 via-amber-950 to-stone-900',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-800',
    accentBorder: 'border-amber-200',
    buttonBg: 'bg-amber-700',
    buttonHover: 'hover:bg-amber-800',
    photos: [
      '/previews/themessydoorcafe/photo-1.png',
      '/previews/themessydoorcafe/photo-2.png',
      '/previews/themessydoorcafe/photo-3.png',
      '/previews/themessydoorcafe/photo-4.png',
    ],
    categories: [
      {
        name: 'Signature Drinks',
        items: [
          {
            title: 'Ceremonial Matcha',
            tag: 'Guest Favorite',
            detail: 'Smooth, balanced matcha praised by first-timers and regular coffee lovers alike.',
          },
          {
            title: 'Berry Bliss Bubble Tea',
            tag: 'Bestseller',
            detail: 'Refreshing house-crafted boba blend—routinely called a must-try in Vaishali Nagar.',
          },
          {
            title: 'Taro Milk Coffee & Chilly Guava',
            tag: 'House Special',
            detail: 'Signature cold brews and vibrant mocktails made fresh for afternoon catch-ups.',
          },
        ],
      },
      {
        name: 'Mains & Italian',
        items: [
          {
            title: 'Creamy Pesto Pasta',
            tag: 'Most Ordered',
            detail: 'Rich basil pesto tossed al dente with fresh herbs and parmesan.',
          },
          {
            title: 'Baked Classic Lasagna',
            tag: 'Chef’s Pick',
            detail: 'Layered comfort pasta baked bubbling hot with signature house sauce.',
          },
          {
            title: 'Signature Fondue & Chilli Garlic Noodles',
            tag: 'Sharing',
            detail: 'Crowd-pleasing platters built for group hangouts and relaxed evenings.',
          },
        ],
      },
    ],
    reviews: [
      {
        author: 'Ayush Maddheshiya',
        source: 'EazyDiner',
        rating: 5,
        quote:
          'Food and ambience is up to detail... I tried matcha for the first time and I was amazed; also ate lasagna, berry bliss bubble tea—if your first bubble tea experience was bad, please try it here, you’ll love it.',
      },
      {
        author: 'Aashi Saxena',
        source: 'District / Zomato',
        rating: 5,
        quote:
          'The ambience was absolutely lovely and so cute! The food was amazing, and the staff was incredibly warm and welcoming. Overall, it was such a wonderful experience!',
      },
      {
        author: 'Nisha Tanwar',
        source: 'District / Zomato',
        rating: 5,
        quote:
          'The food was very delicious, the pesto pasta which we tried was very delicious, and the staff is very professional. The service is very quick. Must-try place specially with your girlies.',
      },
    ],
    ownerHook:
      'Right now, customers searching "The Messy Door Jaipur" only see Linktree, Zomato, and Swiggy. A fast direct site like this turns Google Maps searches into direct WhatsApp table bookings with zero commission.',
  },
  cafelazymojo: {
    slug: 'cafelazymojo',
    tagline: 'Malviya Nagar’s Iconic Spacious Hangout & Rooftop Cafe',
    heroTitle: 'Fairy Lights, Banoffee Waffles & All-Day Comfort in Malviya Nagar',
    heroSubtitle:
      'Opposite Genpact on SL Marg. Explore our multi-cuisine menu, spacious indoor & outdoor seating, and book your group table directly on WhatsApp.',
    rating: '4.3',
    reviewCountLabel: '2,000+ Google & Aggregator Reviews',
    costForTwo: '₹950 – ₹1,000 for two',
    timings: '11:00 AM – 11:30 PM Daily',
    heroGradient: 'from-slate-950 via-rose-950 to-slate-900',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-800',
    accentBorder: 'border-rose-200',
    buttonBg: 'bg-rose-700',
    buttonHover: 'hover:bg-rose-800',
    photos: [
      '/previews/cafelazymojo/photo-1.jpg',
      '/previews/cafelazymojo/photo-2.jpg',
      '/previews/cafelazymojo/photo-3.jpg',
      '/previews/cafelazymojo/photo-4.jpg',
    ],
    categories: [
      {
        name: 'Waffles & Shakes',
        items: [
          {
            title: 'Banoffee Belgian Waffle',
            tag: 'Iconic',
            detail: 'Crisp Belgian waffles topped with caramelized banana, toffee, and fresh cream.',
          },
          {
            title: 'Nutella & Red Velvet Shakes',
            tag: 'Bestseller',
            detail: 'Thick, indulgent shakes alongside classic Cold Coffee and Peach Mojitos.',
          },
          {
            title: 'Chocolate Truffle Pastry & Cappuccino',
            tag: 'Evening Pair',
            detail: 'A Malviya Nagar staple for relaxed coffee dates and late-evening catch-ups.',
          },
        ],
      },
      {
        name: 'Pizzas, Pasta & Bites',
        items: [
          {
            title: 'Thin-Crust Chilli Paneer Pizza',
            tag: 'Crowd Favorite',
            detail: 'Crisp oven-baked crust loaded with spicy paneer and fresh bell peppers.',
          },
          {
            title: 'Penne Arrabiata & Aglio Olio',
            tag: 'Italian',
            detail: 'Generous portions tossed to order with garlic, olive oil, and herbs.',
          },
          {
            title: 'Loaded Cheese Nachos & Mint-Mayo Wedges',
            tag: 'Sharing',
            detail: 'Classic table starters made for big friend groups and family outings.',
          },
        ],
      },
    ],
    reviews: [
      {
        author: 'Sujay S.',
        source: 'EazyDiner',
        rating: 5,
        quote:
          'A nice laid-back cafe in Malviya Nagar of Jaipur. Quite spacious and service was fast as well... Best dishes we tried: Cappuccino & chocolate truffle pastry, Chilli paneer pizza.',
      },
      {
        author: 'Bhupendra',
        source: 'Justdial',
        rating: 5,
        quote:
          'My all-time go-to place for a perfect leisure time spending with family and friends. The menu is perfect for my needs. Spacious and accommodating.',
      },
      {
        author: 'Ozwin Gonsalves',
        source: 'District / Zomato',
        rating: 5,
        quote:
          'Lovely place, the food was amazing, the service was fast and the staff was very easy-going, love the vibe!',
      },
    ],
    ownerHook:
      'Cafe LazyMojo has thousands of reviews in Malviya Nagar, yet Google searchers have no official website to land on. This preview captures direct group bookings and showcase photos without sending guests to aggregator apps.',
  },
  themagnoliacoffeeinb: {
    slug: 'themagnoliacoffeeinb',
    tagline: 'The Forest-Side Cafe at Garden Theatre, Smriti Van',
    heroTitle: 'Wood-Fired Pizzas, Biscoff Cheesecake & Quiet Greenery on JLN Marg',
    heroSubtitle:
      'Tucked beside Smriti Van, The Magnolia pairs peaceful open-air glasshouse seating with handcrafted Continental plates. Reserve your table directly on WhatsApp.',
    rating: '4.2',
    reviewCountLabel: '2,500+ Ratings Across Google & Dining Apps',
    costForTwo: '₹1,200 – ₹1,600 for two',
    timings: 'Open Daily · Brunch, Coffee & Dinner',
    heroGradient: 'from-emerald-950 via-teal-950 to-slate-950',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-800',
    accentBorder: 'border-emerald-200',
    buttonBg: 'bg-emerald-700',
    buttonHover: 'hover:bg-emerald-800',
    photos: [
      '/previews/themagnoliacoffeeinb/photo-1.jpeg',
      '/previews/themagnoliacoffeeinb/photo-2.jpeg',
      '/previews/themagnoliacoffeeinb/photo-3.jpeg',
      '/previews/themagnoliacoffeeinb/photo-4.jpeg',
    ],
    categories: [
      {
        name: 'Wood-Fired & Mains',
        items: [
          {
            title: 'Thin-Crust Margherita & Pesto Pizza',
            tag: 'Guest Favorite',
            detail: 'Light, crisp wood-fired crust with fresh mozzarella, basil, and house sauce.',
          },
          {
            title: 'Alfredo Penne Pasta',
            tag: 'Continental',
            detail: 'Creamy parmesan Alfredo served warm—ideal for slow garden brunches.',
          },
          {
            title: 'Crispy Chicken Burger & Club Sandwiches',
            tag: 'All-Day',
            detail: 'Hearty cafe classics built for post-walk lunches beside Smriti Van.',
          },
        ],
      },
      {
        name: 'Desserts & Coffee',
        items: [
          {
            title: 'Lotus Biscoff Cheesecake',
            tag: 'Must-Try',
            detail: 'Velvety baked cheesecake topped with caramelized Biscoff spread.',
          },
          {
            title: 'Artisanal Coffees & Mocktails',
            tag: 'Brunch & Sunset',
            detail: 'Freshly pulled espresso, iced pours, and refreshing garden coolers.',
          },
        ],
      },
    ],
    reviews: [
      {
        author: 'Siddharth Singh',
        source: 'Google Review',
        rating: 5,
        quote:
          'Great escape from chaos. Clean, quiet and in a forest area. We will walk some paths after lunch.',
      },
      {
        author: 'Vaishali',
        source: 'Google Review',
        rating: 4,
        quote:
          'Nice place to eat. We ordered thin crust Margherita pizza, coffee, Alfredo penne—pizza was awesome.',
      },
      {
        author: 'Jaipur Diner',
        source: 'Community Review',
        rating: 5,
        quote:
          'Visited just yesterday only, again. Do try their Biscoff cheesecake for dessert—leaving things on a happy note.',
      },
    ],
    ownerHook:
      'People searching JLN Marg and Smriti Van cafes love The Magnolia’s atmosphere, but there is no standalone site to showcase the greenery and take direct weekend table bookings.',
  },
  gransaborbistro: {
    slug: 'gransaborbistro',
    tagline: 'Vaishali Nagar’s Cozy Multi-Cuisine Bistro on Gandhi Path',
    heroTitle: 'Fresh Pasta, Wood-Fired Plates & Warm Family Dining in Vaishali Nagar',
    heroSubtitle:
      'Located at Ridhiraj Avenue on Gandhi Path Road. Browse our Italian & North Indian favorites, cool down with a Watermelon Mint Cooler, and book your table on WhatsApp.',
    rating: '4.4',
    reviewCountLabel: 'Active Reviews on Zomato, EazyDiner & Justdial',
    costForTwo: '₹800 – ₹1,000 for two',
    timings: '11:00 AM – 11:00 PM Daily',
    heroGradient: 'from-slate-950 via-amber-950 to-stone-950',
    accentBg: 'bg-orange-50',
    accentText: 'text-orange-800',
    accentBorder: 'border-orange-200',
    buttonBg: 'bg-orange-700',
    buttonHover: 'hover:bg-orange-800',
    photos: [
      '/previews/gransaborbistro/photo-1.jpeg',
      '/previews/gransaborbistro/photo-2.jpeg',
      '/previews/gransaborbistro/photo-3.jpeg',
      '/previews/gransaborbistro/photo-4.jpeg',
    ],
    categories: [
      {
        name: 'Italian & Starters',
        items: [
          {
            title: 'Signature Pasta & Thin-Crust Pizzas',
            tag: 'Guest Favorite',
            detail: 'Freshly tossed Italian pastas and crisp pizzas praised by Vaishali Nagar regulars.',
          },
          {
            title: 'Chef’s Starter Platters',
            tag: 'Sharing',
            detail: 'Generous appetizer platters made for group catch-ups and weekend family dinners.',
          },
          {
            title: 'Watermelon Mint Cooler',
            tag: 'Refreshing',
            detail: 'House-crafted summer cooler paired with continental and bistro plates.',
          },
        ],
      },
      {
        name: 'North Indian & Mains',
        items: [
          {
            title: 'Classic Kulcha Thali',
            tag: 'Bestseller',
            detail: 'Wholesome, flavorful North Indian thali served hot with rich curries and accompaniments.',
          },
          {
            title: 'Bistro Mains & Curries',
            tag: 'Family Favorite',
            detail: 'Balanced multi-cuisine mains crafted for relaxed, unhurried dining.',
          },
        ],
      },
    ],
    reviews: [
      {
        author: 'Vaishali Nagar Regular',
        source: 'District / Zomato',
        rating: 5,
        quote:
          'Cozy ambiance with attentive service—loved the kulcha thali, starter platters, and watermelon mint cooler.',
      },
      {
        author: 'Family Diner',
        source: 'EazyDiner',
        rating: 4,
        quote:
          'Great spot in Vaishali Nagar for casual hangouts and group outings, especially for pasta and pizzas.',
      },
      {
        author: 'Local Guide',
        source: 'Justdial',
        rating: 5,
        quote:
          'Warm, comfortable, and clean surroundings with reasonable pricing for family dining.',
      },
    ],
    ownerHook:
      'Gran Sabor Bistro has strong repeat family diners in Vaishali Nagar, yet no standalone website—guests only find third-party delivery links instead of direct WhatsApp table bookings.',
  },
  kacobacafekacobacoff: {
    slug: 'kacobacafekacobacoff',
    tagline: 'Boutique Specialty Coffee Inside Narain Niwas Palace, C-Scheme',
    heroTitle: 'Heritage Courtyard Vibes & Experimental Specialty Coffee in C-Scheme',
    heroSubtitle:
      'Tucked inside Hotel Narain Niwas Palace. Discover single-origin pours, the signature Kiss of Kacoba, smoothie bowls, and thin-crust pizzas.',
    rating: '4.5',
    reviewCountLabel: '4.5 ★ Rated Specialty Coffee Spot',
    costForTwo: '₹800 – ₹1,100 for two',
    timings: 'Open Daily · Coffee, Bowls & Light Bites',
    heroGradient: 'from-stone-950 via-yellow-950 to-stone-900',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-900',
    accentBorder: 'border-amber-200',
    buttonBg: 'bg-amber-800',
    buttonHover: 'hover:bg-amber-900',
    photos: [
      '/previews/kacobacafekacobacoff/photo-4.jpg',
      '/previews/kacobacafekacobacoff/photo-2.jpg',
      '/previews/kacobacafekacobacoff/photo-3.jpg',
    ],
    categories: [
      {
        name: 'Specialty Coffee',
        items: [
          {
            title: 'Kiss of Kacoba',
            tag: 'Signature Pour',
            detail: 'House specialty coffee blend crafted for true espresso and experimental brew lovers.',
          },
          {
            title: 'Whiskey Barrel-Aged & Cold Brews',
            tag: 'Artisanal',
            detail: 'Slow-steeped specialty coffees and refreshing iced teas for palace courtyard afternoons.',
          },
        ],
      },
      {
        name: 'Bowls & Bites',
        items: [
          {
            title: 'Mango Smoothie Bowl',
            tag: 'Fresh',
            detail: 'Vibrant, wholesome smoothie bowl topped with fresh fruit and crunch.',
          },
          {
            title: 'Thin-Crust Pizzas & Caesar Salad',
            tag: 'Light Bites',
            detail: 'Crisp continental plates designed to pair effortlessly with specialty coffee.',
          },
        ],
      },
    ],
    reviews: [
      {
        author: 'Jaipur Coffee Enthusiast',
        source: 'Wanderlog',
        rating: 5,
        quote:
          'Charming, aesthetic, and peaceful atmosphere inside Narain Niwas Palace—a great spot to unwind after shopping.',
      },
      {
        author: 'Specialty Coffee Traveler',
        source: 'District / Zomato',
        rating: 5,
        quote:
          'A go-to haven for coffee lovers with experimental blends like Kiss of Kacoba, plus crisp thin-crust pizzas and mango smoothie bowls.',
      },
      {
        author: 'C-Scheme Visitor',
        source: 'Swiggy / Local',
        rating: 4,
        quote:
          'Distinct heritage boutique vibe right near Bar Palladio—calm courtyard seating and quality brews.',
      },
    ],
    ownerHook:
      'Tourists and C-Scheme regulars search Google Maps for Narain Niwas coffee spots every day. A dedicated heritage-styled site puts KaCoBa’s story, menu, and location front and center.',
  },
  holyguacamolejaipur: {
    slug: 'holyguacamolejaipur',
    tagline: 'Jaipur’s Vibrant Pure-Veg Mexican Kitchen & Taco Bar',
    heroTitle: 'Loaded Nachos, Crunchy Tacos & Fresh Guac Bowls Across Jaipur',
    heroSubtitle:
      'Serving Vaishali Nagar (Queens Rd), Malviya Nagar & Mansarovar. Explore 60+ fresh vegetarian Mexican favorites and book your table directly on WhatsApp.',
    rating: '4.4',
    reviewCountLabel: '4.2–4.5 ★ Across Google, EazyDiner & Swiggy',
    costForTwo: '₹600 – ₹800 for two',
    timings: '11:30 AM – 11:00 PM Daily',
    instagramHandle: '@holyguacamolejaipur',
    heroGradient: 'from-emerald-950 via-lime-950 to-slate-950',
    accentBg: 'bg-lime-50',
    accentText: 'text-lime-900',
    accentBorder: 'border-lime-200',
    buttonBg: 'bg-emerald-700',
    buttonHover: 'hover:bg-emerald-800',
    photos: [
      '/previews/holyguacamolejaipur/photo-1.jpg',
      '/previews/holyguacamolejaipur/photo-2.jpg',
      '/previews/holyguacamolejaipur/photo-3.jpg',
      '/previews/holyguacamolejaipur/photo-4.jpg',
    ],
    categories: [
      {
        name: 'Tacos & Nachos',
        items: [
          {
            title: 'Loaded Hero Nachos',
            tag: 'Hero Dish',
            detail: 'Crisp tortilla chips layered with house salsa, melted cheese, jalapeños, and fresh guac.',
          },
          {
            title: 'Jackfruit Soft Shell & Crunchy Tacos',
            tag: 'Bestseller',
            detail: 'Signature tacos packed with bold Mexican and fusion fillings.',
          },
          {
            title: 'Cheesy Quesadillas',
            tag: 'Crowd Pick',
            detail: 'Golden grilled tortillas stuffed with spiced veggies and melty cheese.',
          },
        ],
      },
      {
        name: 'Burrito Bowls & Coolers',
        items: [
          {
            title: 'Holy Guac Bomb & Fiery Fiesta Bowls',
            tag: 'Meal Bowl',
            detail: 'Hearty rice, beans, salsa, and fresh guacamole bowls built for lunch or dinner.',
          },
          {
            title: 'Strawberry & Mango Fizzy Coolers',
            tag: 'Drinks',
            detail: 'Bright, refreshing coolers that pair with spicy tacos and nachos.',
          },
        ],
      },
    ],
    reviews: [
      {
        author: 'Vaishali Nagar Guest',
        source: 'EazyDiner',
        rating: 5,
        quote:
          'Loved the presentation and rich flavors—the Loaded Nachos and Jackfruit Soft Shell Tacos are standout dishes, and the music & decor feel super welcoming.',
      },
      {
        author: 'Jaipur Foodie',
        source: 'Swiggy Dineout',
        rating: 4,
        quote:
          'Over 60 pure vegetarian Mexican items! The Holy Guac Bomb Bowl and Strawberry cooler hit the spot every time.',
      },
      {
        author: 'Queens Rd Regular',
        source: 'Google Review',
        rating: 5,
        quote:
          'Vibrant vibe and great portions for ₹600–₹800 for two. Best pure-veg Mexican hangout in Vaishali Nagar.',
      },
    ],
    ownerHook:
      'Holy Guacamole has 3 busy Jaipur outlets (Vaishali Nagar, Malviya Nagar, Mansarovar), yet no unified Jaipur website for direct group bookings and outlet-wise menus.',
  },
};
