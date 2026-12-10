'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Building2,
  Check,
  Flame,
  Gift,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Phone,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Truck,
  X,
} from 'lucide-react';

type Category = 'all' | 'hing' | 'sweets' | 'hampers';
type StoreMode = 'retail' | 'wholesale';
type RetailPack = '200g' | '400g' | 'Pack of 2 (400g×2)';
type WholesalePack = '12-Pc Ladi' | 'Master Bag (10kg)';
type HingLevel = 1 | 2 | 3;

interface Product {
  id: string;
  name: string;
  hindiTag: string;
  category: Exclude<Category, 'all'>;
  badge: string;
  hingLevel: HingLevel;
  flavorNote: string;
  description: string;
  retail200: number;
  wholesaleLadi: number;
  accentFrom: string;
  accentTo: string;
}

interface CartItem {
  key: string;
  productId: string;
  name: string;
  pack: string;
  unitPrice: number;
  qty: number;
}

const PRODUCTS: Product[] = [
  {
    id: 'jiwan-hing-namkeen',
    name: 'Jiwan Hing Namkeen',
    hindiTag: 'बाड़मेर की सुप्रसिद्ध हींग नमकीन',
    category: 'hing',
    badge: 'Since 1920 Flagship',
    hingLevel: 3,
    flavorNote: 'Bold Hathras Hing & Roasted Moth',
    description:
      'Barmer’s iconic asafoetida-infused namkeen—crisp, aromatic, and crafted in small batches since 1920.',
    retail200: 100,
    wholesaleLadi: 960,
    accentFrom: '#D97706',
    accentTo: '#92400E',
  },
  {
    id: 'jivan-sev-bhujiya',
    name: 'Jivan Sev Bhujiya',
    hindiTag: 'कुरकुरी मारवाड़ी सेव भुजिया',
    category: 'hing',
    badge: 'Daily Favorite',
    hingLevel: 2,
    flavorNote: 'Balanced Marwari Spice & Crunch',
    description:
      'Golden moth-besan sev seasoned with traditional Marwari spices—perfect for chai, chaat, and travel.',
    retail200: 95,
    wholesaleLadi: 910,
    accentFrom: '#EA580C',
    accentTo: '#9A3412',
  },
  {
    id: 'jiwan-dal-namkeen',
    name: 'Jiwan Dal Namkeen',
    hindiTag: 'मसाला दाल नमकीन (400g)',
    category: 'hing',
    badge: 'Protein Crunch',
    hingLevel: 2,
    flavorNote: 'Crispy Lentils & Black Salt',
    description:
      'Lightly fried split lentils tossed with roasted cumin, black pepper, and a hint of Barmeri hing.',
    retail200: 95,
    wholesaleLadi: 900,
    accentFrom: '#B45309',
    accentTo: '#78350F',
  },
  {
    id: 'jiwan-tasty-namkeen',
    name: 'Jiwan Tasty Namkeen',
    hindiTag: 'चटपटी हींग टेस्टी मूंगफली',
    category: 'hing',
    badge: 'Snack Bestseller',
    hingLevel: 3,
    flavorNote: 'Extra Chatpata Spiced Peanuts',
    description:
      'Crunchy peanuts wrapped in a spiced besan shell with signature hing aroma—a Barmer tea-time staple.',
    retail200: 90,
    wholesaleLadi: 860,
    accentFrom: '#CA8A04',
    accentTo: '#854D0E',
  },
  {
    id: 'jiwan-mishthan-sweets',
    name: 'Mysore Pak, Kalakand & Motichur Box',
    hindiTag: 'जीवन मिष्ठान भंडार · शुद्ध मिठाइयाँ',
    category: 'sweets',
    badge: 'Station Road Classic',
    hingLevel: 1,
    flavorNote: 'Pure Milk & Desi Ghee',
    description:
      'Assorted Barmer-famous sweets—soft Kalakand, porous Mysore Pak, Balushahi, and Motichur Ladoo.',
    retail200: 180,
    wholesaleLadi: 1650,
    accentFrom: '#D97706',
    accentTo: '#B45309',
  },
  {
    id: 'marwar-festive-hamper',
    name: 'Marwar Heritage Hamper (Hing + Sweets)',
    hindiTag: 'मारवाड़ शाही उपहार बॉक्स',
    category: 'hampers',
    badge: 'Wedding & Corporate',
    hingLevel: 2,
    flavorNote: 'Sweet & Savory Barmer Combo',
    description:
      'Curated gift box pairing Jiwan Hing Namkeen (400g), Sev Bhujiya (400g), and Motichur/Kalakand box.',
    retail200: 450,
    wholesaleLadi: 4100,
    accentFrom: '#7C2D12',
    accentTo: '#451A03',
  },
];

const MARQUEE_ITEMS = [
  'EST. 1920 • JIWAN MISHTHAN BHANDAR, BARMER',
  'STATION ROAD, NEAR KOTWALI, BARMER (344001)',
  '4.4★ RATED ACROSS JUSTDIAL & SWIGGY',
  'SIGNATURE HING NAMKEEN • SEV BHUJIA • DAL • TASTY',
  'DIRECT D2C + B2B LADI WHOLESALE',
];

const BARMER_PHONE = '919414057267';

function getUnitPrice(product: Product, mode: StoreMode, pack: string): number {
  if (mode === 'retail') {
    if (pack === '400g') return Math.round(product.retail200 * 1.85);
    if (pack === 'Pack of 2 (400g×2)') return Math.round(product.retail200 * 3.4);
    return product.retail200;
  }
  if (pack === 'Master Bag (10kg)') return Math.round(product.wholesaleLadi * 2.2);
  return product.wholesaleLadi;
}

export default function JiwanNamkeenDemo() {
  const [storeMode, setStoreMode] = useState<StoreMode>('retail');
  const [category, setCategory] = useState<Category>('all');
  const [hingFilter, setHingFilter] = useState<HingLevel | 0>(0);
  const [selectedPacks, setSelectedPacks] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<CartItem[]>([
    {
      key: 'jiwan-hing-namkeen-400g',
      productId: 'jiwan-hing-namkeen',
      name: 'Jiwan Hing Namkeen',
      pack: '400g',
      unitPrice: getUnitPrice(PRODUCTS[0], 'retail', '400g'),
      qty: 1,
    },
  ]);
  const [cartOpen, setCartOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // Custom Hamper Builder
  const [hamperIds, setHamperIds] = useState<string[]>([
    'jiwan-hing-namkeen',
    'jivan-sev-bhujiya',
    'jiwan-tasty-namkeen',
  ]);
  const [hamperNote, setHamperNote] = useState('Barmer ki taraf se pyaar bhara tohfa!');

  // Interactive Direct vs Amazon Savings Estimator
  const [monthlyOrders, setMonthlyOrders] = useState(150);
  const avgOrderValue = 320;
  const amazonCommissionPct = 0.2;
  const monthlySaved = Math.round(monthlyOrders * avgOrderValue * amazonCommissionPct);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (hingFilter !== 0 && p.hingLevel !== hingFilter) return false;
      return true;
    });
  }, [category, hingFilter]);

  const cartCount = cart.reduce((acc, item) => acc + item.qty, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
  const freeShippingThreshold = storeMode === 'retail' ? 599 : 2500;
  const freeShippingProgress = Math.min(100, Math.round((cartTotal / freeShippingThreshold) * 100));

  const hamperProducts = PRODUCTS.filter((p) => p.category !== 'hampers');
  const hamperSubtotal = hamperIds.reduce((sum, id) => {
    const prod = PRODUCTS.find((p) => p.id === id);
    return sum + (prod ? getUnitPrice(prod, 'retail', '400g') : 0);
  }, 0);
  const hamperDiscountedTotal = Math.round(hamperSubtotal * 0.9);

  function getActivePack(productId: string): string {
    if (selectedPacks[productId]) return selectedPacks[productId];
    return storeMode === 'retail' ? '400g' : '12-Pc Ladi';
  }

  function handleAddToCart(product: Product) {
    const pack = getActivePack(product.id);
    const unitPrice = getUnitPrice(product, storeMode, pack);
    const key = `${product.id}-${pack}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) => (item.key === key ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { key, productId: product.id, name: product.name, pack, unitPrice, qty: 1 }];
    });

    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId((curr) => (curr === product.id ? null : curr)), 1200);
  }

  function updateQty(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  }

  function toggleHamperPick(id: string) {
    setHamperIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  function buildWhatsAppUrl(lines: string[]) {
    return `https://wa.me/${BARMER_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  const cartWhatsAppUrl = buildWhatsAppUrl([
    'Namaste Jiwan Food / Jiwan Mishthan Bhandar (Barmer)! 🙏',
    `Order Mode: ${storeMode === 'retail' ? 'Direct D2C Retail' : 'B2B Wholesale'}`,
    ...cart.map((c) => `• ${c.name} (${c.pack}) × ${c.qty} = ₹${c.unitPrice * c.qty}`),
    `Total: ₹${cartTotal}`,
    'Please share UPI / dispatch details.',
  ]);

  const hamperWhatsAppUrl = buildWhatsAppUrl([
    'Namaste Jiwan Food (Barmer)! 🎁',
    'Custom Barmer Gift Hamper (400g packs · 10% Direct Bundle Off):',
    ...hamperIds.map((id) => {
      const p = PRODUCTS.find((x) => x.id === id);
      return `• ${p?.name ?? id} (400g)`;
    }),
    `Total: ₹${hamperDiscountedTotal}`,
    `Gift Note: "${hamperNote || 'None'}"`,
  ]);

  const retailPacks: RetailPack[] = ['200g', '400g', 'Pack of 2 (400g×2)'];
  const wholesalePacks: WholesalePack[] = ['12-Pc Ladi', 'Master Bag (10kg)'];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FDF8F0] text-[#2A120B] selection:bg-amber-300/60">
      {/* Top Concept Bar */}
      <div className="border-b border-amber-900/10 bg-[#3B1811] px-4 py-2 text-center text-xs text-amber-100/90">
        <span className="font-semibold text-amber-300">Interactive D2C &amp; B2B Concept Preview</span> — Crafted for{' '}
        <span className="font-bold text-white">Jiwan Mishthan Bhandar / Jiwan Food Products (Barmer, Est. 1920)</span>{' '}
        by{' '}
        <a
          href="https://mohitlakhara.vercel.app/"
          className="underline decoration-amber-400/60 underline-offset-2 hover:text-amber-300"
        >
          Mohit Lakhara
        </a>
      </div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-amber-900/10 bg-[#FDF8F0]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-600 to-[#5C2416] text-lg font-black text-amber-50 shadow-sm">
              ज
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight text-[#3B1811] sm:text-lg">
                  JIWAN NAMKEEN
                </span>
                <span className="hidden rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900 sm:inline-block">
                  Since 1920
                </span>
              </div>
              <p className="text-[11px] text-[#7A4B3A]">
                Station Road, Near Kotwali · Barmer (344001)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Retail vs B2B Switch */}
            <div className="hidden items-center rounded-full border border-amber-900/15 bg-white p-0.5 sm:flex">
              <button
                type="button"
                onClick={() => {
                  setStoreMode('retail');
                  setSelectedPacks({});
                }}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
                  storeMode === 'retail' ? 'bg-[#3B1811] text-amber-50' : 'text-[#5C3A2E]'
                }`}
              >
                <Store className="h-3 w-3" />
                Retail
              </button>
              <button
                type="button"
                onClick={() => {
                  setStoreMode('wholesale');
                  setSelectedPacks({});
                }}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
                  storeMode === 'wholesale' ? 'bg-[#3B1811] text-amber-50' : 'text-[#5C3A2E]'
                }`}
              >
                <Building2 className="h-3 w-3" />
                Wholesale
              </button>
            </div>

            <a
              href={`tel:+${BARMER_PHONE}`}
              className="hidden items-center gap-1.5 rounded-full border border-amber-900/20 px-3 py-1.5 text-xs font-semibold text-[#3B1811] transition hover:bg-amber-900/5 md:inline-flex"
            >
              <Phone className="h-3.5 w-3.5 text-amber-700" />
              +91 94140 57267
            </a>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-full bg-[#3B1811] px-4 py-2 text-xs font-semibold text-amber-50 shadow-sm transition hover:bg-[#5C2416] active:scale-95"
            >
              <ShoppingBag className="h-4 w-4 text-amber-300" />
              <span>Box</span>
              {cartCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1.5 text-[11px] font-bold text-[#2A120B]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 pb-14 pt-8 sm:px-6 sm:pb-20 sm:pt-14">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-amber-400/20 blur-3xl"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <div className="mb-4 inline-flex flex-wrap items-center gap-2 rounded-full border border-amber-700/20 bg-amber-100/75 px-3.5 py-1.5 text-xs font-semibold text-amber-950">
              <Sparkles className="h-3.5 w-3.5 text-amber-700" />
              <span>Est. 1920 · Barmer, Marwar · 4.4★ Rated</span>
            </div>

            <h1 className="text-4xl font-black leading-[1.08] tracking-tight text-[#2A120B] sm:text-5xl lg:text-6xl">
              Barmer&apos;s Famous{' '}
              <span className="bg-gradient-to-r from-amber-700 via-orange-600 to-[#5C2416] bg-clip-text text-transparent">
                Hing Namkeen
              </span>{' '}
              &amp; Mishthan, Direct From Kotwali Road.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5C3A2E] sm:text-lg">
              From <strong>Jiwan Mishthan Bhandar</strong> &amp; <strong>Jiwan Food Products</strong>{' '}
              in Barmer. Order retail 200g/400g pouches, Pack-of-2 combos, or 12-piece wholesale Ladi
              packs directly—without Amazon commissions.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#menu"
                className="inline-flex items-center gap-2 rounded-full bg-[#3B1811] px-6 py-3 text-sm font-bold text-amber-50 shadow-md transition hover:bg-[#5C2416] active:scale-95"
              >
                Shop Hing Menu
              </a>
              <a
                href="#hamper-builder"
                className="inline-flex items-center gap-2 rounded-full border border-amber-900/25 bg-white/85 px-6 py-3 text-sm font-bold text-[#3B1811] transition hover:bg-amber-100/70"
              >
                <Gift className="h-4 w-4 text-amber-700" />
                Build Custom Gift Box
              </a>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-amber-900/10 pt-6 sm:max-w-lg">
              <div>
                <p className="text-2xl font-black text-[#3B1811]">1920</p>
                <p className="text-xs text-[#7A4B3A]">Founded in Barmer</p>
              </div>
              <div>
                <p className="text-2xl font-black text-[#3B1811]">4.4★</p>
                <p className="text-xs text-[#7A4B3A]">Justdial &amp; Swiggy</p>
              </div>
              <div>
                <p className="text-2xl font-black text-[#3B1811]">D2C + B2B</p>
                <p className="text-xs text-[#7A4B3A]">200g to 12-Pc Ladi</p>
              </div>
            </div>
          </motion.div>

          {/* Animated Hero Flagship Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-3xl border border-amber-900/15 bg-gradient-to-br from-[#3B1811] via-[#4F2016] to-[#240D08] p-6 text-amber-50 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Flagship Since 1920
                </span>
                <div className="flex items-center gap-1 text-amber-300">
                  <Star className="h-4 w-4 fill-amber-300" />
                  <span className="text-xs font-bold">Marwar Legend</span>
                </div>
              </div>

              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="my-6 flex flex-col items-center justify-center rounded-2xl border border-amber-300/20 bg-gradient-to-b from-amber-500/20 to-orange-900/30 px-6 py-8 text-center"
              >
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400 text-2xl font-black text-[#2A120B] shadow-lg">
                  हींग
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                  जीवन मिष्ठान भंडार · बाड़मेर
                </p>
                <h2 className="mt-1 text-2xl font-black text-white">Jiwan Hing Namkeen</h2>
                <p className="mt-1 text-xs text-amber-100/75">
                  Pure Asafoetida Aroma · Fresh Barmer Batch
                </p>
              </motion.div>

              <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                <div>
                  <p className="text-[11px] text-amber-200/80">Direct Store (400g Pouch)</p>
                  <p className="text-xl font-black text-white">
                    ₹{getUnitPrice(PRODUCTS[0], 'retail', '400g')}{' '}
                    <span className="text-xs font-normal text-amber-200/80">
                      (vs ₹150+/pack on marketplaces)
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddToCart(PRODUCTS[0])}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-extrabold text-[#2A120B] transition hover:bg-amber-300 active:scale-95"
                >
                  <Plus className="h-4 w-4" />
                  Add
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Marquee Strip */}
      <div className="overflow-hidden border-y border-amber-900/15 bg-[#3B1811] py-3 text-amber-200">
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
          className="flex w-max items-center gap-8 whitespace-nowrap text-xs font-bold uppercase tracking-[0.18em]"
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span key={idx} className="flex items-center gap-8">
              <span>{text}</span>
              <span className="text-amber-500">✦</span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* Product Menu + Hing-O-Meter + Retail/Wholesale Toggle */}
      <section id="menu" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-800">
              {storeMode === 'retail' ? 'Direct D2C Retail Packs' : 'B2B IndiaMART / Distributor Packs'}
            </p>
            <h2 className="mt-1 text-3xl font-black tracking-tight text-[#2A120B] sm:text-4xl">
              Jiwan Signature Lineup
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mobile Retail/Wholesale toggle */}
            <div className="flex items-center rounded-xl border border-amber-900/15 bg-white p-1 sm:hidden">
              <button
                type="button"
                onClick={() => {
                  setStoreMode('retail');
                  setSelectedPacks({});
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  storeMode === 'retail' ? 'bg-[#3B1811] text-amber-50' : 'text-[#5C3A2E]'
                }`}
              >
                Retail
              </button>
              <button
                type="button"
                onClick={() => {
                  setStoreMode('wholesale');
                  setSelectedPacks({});
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  storeMode === 'wholesale' ? 'bg-[#3B1811] text-amber-50' : 'text-[#5C3A2E]'
                }`}
              >
                Wholesale
              </button>
            </div>

            {/* Category Tabs */}
            <div className="flex flex-wrap gap-1 rounded-2xl border border-amber-900/10 bg-white/80 p-1.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'hing', label: 'Namkeen' },
                  { id: 'sweets', label: 'Mishthan' },
                  { id: 'hampers', label: 'Hampers' },
                ] as const
              ).map((tab) => {
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategory(tab.id)}
                    className={`relative rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      active ? 'text-amber-50' : 'text-[#5C3A2E] hover:text-[#2A120B]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="jiwan-cat-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-[#3B1811]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive Hing-O-Meter Filter */}
        <div className="mt-6 flex flex-wrap items-center gap-2 rounded-2xl border border-amber-900/10 bg-[#F7ECDA] px-4 py-3">
          <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#3B1811]">
            <Flame className="h-4 w-4 text-orange-600" />
            Hing-O-Meter:
          </span>
          {(
            [
              { val: 0, label: 'All Flavors' },
              { val: 1, label: 'Sweet / Mild' },
              { val: 2, label: 'Classic Spice' },
              { val: 3, label: 'Bold Barmeri Hing' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => setHingFilter(opt.val)}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                hingFilter === opt.val
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-white/80 text-[#5C3A2E] hover:bg-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <motion.div layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => {
              const packOptions = storeMode === 'retail' ? retailPacks : wholesalePacks;
              const activePack = getActivePack(product.id);
              const price = getUnitPrice(product, storeMode, activePack);
              const added = justAddedId === product.id;

              return (
                <motion.article
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col justify-between rounded-3xl border border-amber-900/10 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div>
                    <div
                      className="relative mb-4 flex h-36 flex-col justify-between overflow-hidden rounded-2xl p-4 text-white"
                      style={{
                        background: `linear-gradient(135deg, ${product.accentFrom}, ${product.accentTo})`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-black/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                          {product.badge}
                        </span>
                        <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-semibold">
                          {'🔥'.repeat(product.hingLevel)}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-amber-100">{product.hindiTag}</p>
                    </div>

                    <h3 className="text-lg font-extrabold text-[#2A120B]">{product.name}</h3>
                    <p className="mt-0.5 text-xs font-semibold text-amber-800">{product.flavorNote}</p>
                    <p className="mt-2 text-sm leading-relaxed text-[#6B4A3E]">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-amber-900/10 pt-4">
                    <div className="mb-3 flex flex-wrap gap-1">
                      {packOptions.map((pack) => (
                        <button
                          key={pack}
                          type="button"
                          onClick={() =>
                            setSelectedPacks((prev) => ({ ...prev, [product.id]: pack }))
                          }
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                            activePack === pack
                              ? 'bg-[#3B1811] text-amber-50'
                              : 'bg-amber-900/5 text-[#5C3A2E] hover:bg-amber-900/10'
                          }`}
                        >
                          {pack}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-2xl font-black text-[#2A120B]">₹{price}</span>
                        <span className="ml-1 text-xs text-[#7A4B3A]">/ {activePack}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition active:scale-95 ${
                          added
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-500 text-[#2A120B] hover:bg-amber-400'
                        }`}
                      >
                        {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        {added ? 'Added' : 'Add to Box'}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Interactive Custom Hamper Builder */}
      <section id="hamper-builder" className="border-y border-amber-900/10 bg-[#F7ECDA] px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#3B1811] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
              <Gift className="h-3.5 w-3.5" />
              Wedding &amp; Festive Bhaji Box Builder
            </div>
            <h2 className="mt-3 text-3xl font-black text-[#2A120B] sm:text-4xl">
              Curate Your Barmer Gift Box
            </h2>
            <p className="mt-2 text-sm text-[#5C3A2E] sm:text-base">
              Pick up to 4 packs (400g each) for weddings, Diwali, or outstation family parcels and
              save <strong>10% automatically</strong> with 1-tap WhatsApp ordering.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {hamperProducts.map((p) => {
                const picked = hamperIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleHamperPick(p.id)}
                    className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
                      picked
                        ? 'border-[#3B1811] bg-[#3B1811] text-amber-50 shadow-md'
                        : 'border-amber-900/15 bg-white text-[#2A120B] hover:border-amber-700/40'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold">{p.name}</p>
                      <p className={`text-xs ${picked ? 'text-amber-200/80' : 'text-[#7A4B3A]'}`}>
                        400g · ₹{getUnitPrice(p, 'retail', '400g')}
                      </p>
                    </div>
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full ${
                        picked ? 'bg-amber-400 text-[#2A120B]' : 'bg-amber-900/10 text-[#3B1811]'
                      }`}
                    >
                      {picked ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-amber-900/15 bg-white p-6 shadow-md">
              <div className="flex items-center justify-between border-b border-amber-900/10 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                    Your Custom Box
                  </p>
                  <p className="text-lg font-black text-[#2A120B]">
                    {hamperIds.length} Packs Selected (400g each)
                  </p>
                </div>
                <Package className="h-6 w-6 text-amber-700" />
              </div>

              <ul className="my-4 space-y-2">
                {hamperIds.map((id) => {
                  const p = PRODUCTS.find((x) => x.id === id);
                  if (!p) return null;
                  return (
                    <li key={id} className="flex items-center justify-between text-sm">
                      <span className="font-medium text-[#3B1811]">{p.name}</span>
                      <span className="font-bold text-[#7A4B3A]">
                        ₹{getUnitPrice(p, 'retail', '400g')}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="mb-4">
                <label className="mb-1 block text-xs font-bold text-[#5C3A2E]">
                  Custom Gift Card Note
                </label>
                <input
                  type="text"
                  value={hamperNote}
                  onChange={(e) => setHamperNote(e.target.value)}
                  className="w-full rounded-xl border border-amber-900/20 bg-[#FDF8F0] px-3 py-2 text-sm text-[#2A120B] outline-none focus:border-amber-700"
                />
              </div>

              <div className="flex items-baseline justify-between border-t border-amber-900/10 pt-4">
                <div>
                  <p className="text-xs text-[#7A4B3A]">
                    Bundle Total <span className="line-through">₹{hamperSubtotal}</span>
                  </p>
                  <p className="text-3xl font-black text-[#2A120B]">₹{hamperDiscountedTotal}</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  Save 10%
                </span>
              </div>

              <a
                href={hamperWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Order Hamper on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Direct D2C vs Marketplace Savings Estimator */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-amber-900/15 bg-gradient-to-br from-[#3B1811] to-[#240D08] p-6 text-amber-50 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                For Jiwan Food Management
              </span>
              <h2 className="mt-3 text-2xl font-black text-white sm:text-3xl">
                Why Own Your Direct D2C Storefront Instead of Only Linking Amazon?
              </h2>
              <p className="mt-2 text-sm text-amber-100/80">
                Every Instagram reel click sent to Amazon costs ~18–22% in marketplace commissions
                and hides your customer&apos;s phone number. Adjust monthly direct orders below:
              </p>

              <div className="mt-6">
                <div className="mb-2 flex justify-between text-xs font-bold text-amber-200">
                  <span>Monthly Direct Orders: {monthlyOrders}</span>
                  <span>Avg. Order: ₹{avgOrderValue}</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={1000}
                  step={50}
                  value={monthlyOrders}
                  onChange={(e) => setMonthlyOrders(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-amber-300/20 bg-white/10 p-6 backdrop-blur-sm lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Estimated Monthly Margin Saved
              </p>
              <p className="mt-1 text-4xl font-black text-white">
                ₹{monthlySaved.toLocaleString('en-IN')}
                <span className="text-base font-normal text-amber-200"> / mo</span>
              </p>
              <p className="mt-2 text-xs text-amber-100/80">
                Plus direct WhatsApp customer list for Diwali, Holi, &amp; repeat Barmer/Marwar
                orders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Real Barmer Origin & Trust Cards */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-amber-900/10 bg-white p-6">
            <Award className="h-7 w-7 text-amber-700" />
            <h3 className="mt-3 text-lg font-extrabold">Heritage Since 1920</h3>
            <p className="mt-1.5 text-sm text-[#6B4A3E]">
              106 years of Jiwan Mishthan Bhandar &amp; Jiwan Food Products in Barmer, preserving
              authentic Marwari hing-spice ratios.
            </p>
          </div>
          <div className="rounded-3xl border border-amber-900/10 bg-white p-6">
            <Truck className="h-7 w-7 text-amber-700" />
            <h3 className="mt-3 text-lg font-extrabold">Retail &amp; Ladi Wholesale</h3>
            <p className="mt-1.5 text-sm text-[#6B4A3E]">
              Serving families (200g / 400g / Pack of 2) as well as B2B distributors (12-pc Ladi
              &amp; Master Bags) across Rajasthan &amp; India.
            </p>
          </div>
          <div className="rounded-3xl border border-amber-900/10 bg-white p-6">
            <MapPin className="h-7 w-7 text-amber-700" />
            <h3 className="mt-3 text-lg font-extrabold">Station Road, Barmer</h3>
            <p className="mt-1.5 text-sm text-[#6B4A3E]">
              Near Kotwali, Central Barmer, Rajasthan 344001 · GST: 08AEDPA1063L1ZS · Ph: +91
              94140 57267
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-amber-900/10 bg-[#3B1811] px-4 py-8 text-center text-xs text-amber-100/80">
        <p className="font-semibold text-amber-200">
          Jiwan Mishthan Bhandar / Jiwan Food Products · Station Road, Near Kotwali, Barmer (Since
          1920)
        </p>
        <p className="mt-1.5 text-amber-100/60">
          Concept D2C + B2B preview built by{' '}
          <a href="https://mohitlakhara.vercel.app/" className="underline hover:text-white">
            Mohit Lakhara (Barmer / Jaipur)
          </a>{' '}
          · +91 7850056228
        </p>
      </footer>

      {/* Slide-out Cart Drawer */}
      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-[#FDF8F0] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-amber-900/10 px-5 py-4">
                <h3 className="text-lg font-black text-[#2A120B]">Your Direct Order Box</h3>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="rounded-full p-1.5 text-[#5C3A2E] hover:bg-amber-900/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="border-b border-amber-900/10 bg-amber-100/60 px-5 py-3">
                <p className="text-xs font-semibold text-[#3B1811]">
                  {cartTotal >= freeShippingThreshold
                    ? 'Unlocked Free Pan-India Shipping!'
                    : `Add ₹${freeShippingThreshold - cartTotal} more for Free Shipping`}
                </p>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-amber-900/15">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {cart.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[#7A4B3A]">
                    Your box is empty. Add Jiwan Hing Namkeen or a hamper to start!
                  </p>
                ) : (
                  cart.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between rounded-2xl border border-amber-900/10 bg-white p-3.5"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#2A120B]">{item.name}</p>
                        <p className="text-xs text-[#7A4B3A]">
                          {item.pack} · ₹{item.unitPrice}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-900/10 text-[#3B1811]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center text-sm font-bold">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-900/10 text-[#3B1811]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="border-t border-amber-900/10 bg-white p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#5C3A2E]">Subtotal</span>
                    <span className="text-2xl font-black text-[#2A120B]">₹{cartTotal}</span>
                  </div>
                  <a
                    href={cartWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Place Direct Order via WhatsApp
                  </a>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
