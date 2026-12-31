'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import {
  UtensilsCrossed,
  MapPin,
  Ticket,
  Trophy,
  Store,
  Search,
  Heart,
  Clock,
  Leaf,
  Droplets,
  Car,
  CheckCircle2,
  X,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  Navigation,
  ScanLine,
  Award,
  Flame,
  Coffee,
  Salad,
  Pizza,
  Apple,
  ArrowRight,
  Share2,
} from 'lucide-react';

type PageKey = 'discover' | 'hubs' | 'passes' | 'organizer' | 'impact';

type FoodDrop = {
  id: string;
  title: string;
  venue: string;
  zone: string;
  walk_mins: number;
  host: string;
  category: 'Meals' | 'Wraps' | 'Cafe' | 'Pizza' | 'Fruit';
  description: string;
  dietary_tags: string[];
  remaining_qty: number;
  initial_qty: number;
  co2e_per_meal: number;
  water_liters_per_meal: number;
  expires_at: string;
  image_url: string;
  allergens: string;
};

type ClaimPass = {
  claim_id: string;
  drop_title: string;
  venue: string;
  qty: number;
  pickup_code: string;
  co2e_saved_kg: number;
  water_saved_liters: number;
  karma_earned: number;
  image_url: string;
  status: 'active' | 'picked_up';
  created_label: string;
};

type Leader = {
  id: string;
  name: string;
  dept: string;
  meals: number;
  co2e: number;
  karma: number;
  initials: string;
  title: string;
};

const PHOTO_PRESETS = [
  { label: 'Biryani / Rice', url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Wraps & Rolls', url: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Cold Brew & Bakery', url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Artisan Pizza', url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=80' },
  { label: 'Fresh Fruit Bowls', url: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=1000&q=80' },
];

const INITIAL_DROPS: FoodDrop[] = [
  {
    id: 'drop-1',
    title: 'Paneer Tikka Biryani Boxes',
    venue: 'IMED Auditorium — More Vidyalay Campus',
    zone: 'More Vidyalay Campus, Erandwane',
    walk_mins: 3,
    host: 'Expressions Cultural Fest Committee',
    category: 'Meals',
    description: 'Fragrant saffron basmati rice layered with smoky grilled paneer, packed hot with chilled mint raita.',
    dietary_tags: ['Veg', 'Gluten-Free'],
    remaining_qty: 18,
    initial_qty: 25,
    co2e_per_meal: 2.8,
    water_liters_per_meal: 480,
    expires_at: '2026-12-31T15:30:00+05:30',
    image_url: PHOTO_PRESETS[0].url,
    allergens: 'Dairy',
  },
  {
    id: 'drop-2',
    title: 'Mediterranean Falafel Wraps',
    venue: 'IMED Seminar Hall — Paud Road Block',
    zone: 'Paud Road, Pune 411038',
    walk_mins: 2,
    host: 'ED Cell & IIC — IMED Pune',
    category: 'Wraps',
    description: 'Crispy herb falafel wrapped in warm flatbread with roasted garlic hummus, pickled turnips & crisp greens.',
    dietary_tags: ['Vegan', 'Ending Soon'],
    remaining_qty: 9,
    initial_qty: 20,
    co2e_per_meal: 1.9,
    water_liters_per_meal: 340,
    expires_at: '2026-12-31T12:45:00+05:30',
    image_url: PHOTO_PRESETS[1].url,
    allergens: 'Gluten, Sesame',
  },
  {
    id: 'drop-3',
    title: 'Iced Cold Brew & Oat Muffins',
    venue: 'ED Cell & IIC Hub — IMED Pune',
    zone: 'IRC & Hostel Wing',
    walk_mins: 5,
    host: 'Marketing & HR Clubs — IMED',
    category: 'Cafe',
    description: 'Small-batch chilled cold brew paired with moist blueberry oat muffins from the morning workshop.',
    dietary_tags: ['Vegan', 'Ending Soon'],
    remaining_qty: 6,
    initial_qty: 15,
    co2e_per_meal: 1.1,
    water_liters_per_meal: 260,
    expires_at: '2026-12-31T12:30:00+05:30',
    image_url: PHOTO_PRESETS[2].url,
    allergens: 'Oats, Gluten',
  },
  {
    id: 'drop-4',
    title: 'Wood-Fired Margherita Slices',
    venue: 'Exhibition Open Space — IMED Courtyard',
    zone: 'Paud Road, Pune 411038',
    walk_mins: 4,
    host: 'Finance & IT Clubs — IMED',
    category: 'Pizza',
    description: 'Crisp sourdough pizza with San Marzano tomato sauce, fresh basil, and melted mozzarella.',
    dietary_tags: ['Veg'],
    remaining_qty: 14,
    initial_qty: 24,
    co2e_per_meal: 2.1,
    water_liters_per_meal: 390,
    expires_at: '2026-12-31T14:50:00+05:30',
    image_url: PHOTO_PRESETS[3].url,
    allergens: 'Dairy, Gluten',
  },
  {
    id: 'drop-5',
    title: 'Tropical Fruit & Chia Cups',
    venue: 'Information Resource Center (IRC) Lawn',
    zone: 'More Vidyalay Campus, Erandwane',
    walk_mins: 2,
    host: 'BVDU IMED Student Council',
    category: 'Fruit',
    description: 'Chilled mango, kiwi, berry, and chia cups prepared fresh for afternoon sprint energy.',
    dietary_tags: ['Vegan', 'Gluten-Free'],
    remaining_qty: 11,
    initial_qty: 18,
    co2e_per_meal: 0.85,
    water_liters_per_meal: 190,
    expires_at: '2026-12-31T14:15:00+05:30',
    image_url: PHOTO_PRESETS[4].url,
    allergens: 'None',
  },
];

const HUBS = [
  { name: 'IMED Auditorium — More Vidyalay Campus', zone: 'More Vidyalay Campus, Erandwane', hours: 'Open till 6:00 PM', walk: '3 min walk', note: 'Show QR code at the right-side volunteer counter.' },
  { name: 'IMED Seminar Hall — Paud Road Block', zone: 'Paud Road, Pune 411038', hours: 'Open till 9:00 PM', walk: '2 min walk', note: 'Dedicated insulated table near mentor lounge.' },
  { name: 'ED Cell & IIC Hub — IMED Pune', zone: 'IRC & Hostel Wing', hours: 'Vending Machine 24x7 · Counter till 6:00 PM', walk: '5 min walk', note: 'Right beside the IMED Vending Machine & Vibe Zone hangout.' },
  { name: 'Exhibition Open Space — IMED Courtyard', zone: 'Paud Road, Pune 411038', hours: 'Open till 7:00 PM', walk: '4 min walk', note: 'Shaded pergola counter beside entrance.' },
];

const LEADERS: Leader[] = [
  { id: '1', name: 'Aarav Kulkarni', dept: 'MBA (General)', meals: 17, co2e: 38.4, karma: 850, initials: 'AK', title: 'Eco Captain' },
  { id: '2', name: 'Meera Deshmukh', dept: 'MCA', meals: 14, co2e: 31.2, karma: 700, initials: 'MD', title: 'Zero-Waste Hero' },
  { id: '3', name: 'Rohan Joshi', dept: 'BBA', meals: 11, co2e: 24.6, karma: 550, initials: 'RJ', title: 'Night Rescuer' },
  { id: '4', name: 'Ananya Nair', dept: 'MBA (IT & Analytics)', meals: 9, co2e: 19.8, karma: 450, initials: 'AN', title: 'Quick Claimer' },
  { id: '5', name: 'Kabir Sharma', dept: 'BCA', meals: 7, co2e: 15.1, karma: 350, initials: 'KS', title: 'Fresh Starter' },
];

const CATEGORIES = [
  { key: 'All', label: 'All Drops', icon: Sparkles },
  { key: 'Meals', label: 'Hot Meals', icon: UtensilsCrossed },
  { key: 'Wraps', label: 'Wraps', icon: Salad },
  { key: 'Cafe', label: 'Café', icon: Coffee },
  { key: 'Pizza', label: 'Pizza', icon: Pizza },
  { key: 'Fruit', label: 'Fruit Bowls', icon: Apple },
];

function formatCountdown(iso: string, now: number) {
  if (!now) return '--:--';
  const diff = Math.max(0, new Date(iso).getTime() - now);
  const mins = Math.floor(diff / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  const hrs = Math.floor(mins / 60);
  if (hrs > 0) return `${hrs}h ${mins % 60}m`;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

export default function ResQPlateApp() {
  const [page, setPage] = useState<PageKey>('discover');
  const [drops, setDrops] = useState<FoodDrop[]>(INITIAL_DROPS);
  const [favorites, setFavorites] = useState<string[]>(['drop-1']);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [dietFilter, setDietFilter] = useState('All');
  const [slide, setSlide] = useState(0);
  const [now, setNow] = useState(0);
  const [karma, setKarma] = useState(200);
  const [passes, setPasses] = useState<ClaimPass[]>([]);
  const [passesSubTab, setPassesSubTab] = useState<'active' | 'saved'>('active');

  // Modals
  const [selectedDrop, setSelectedDrop] = useState<FoodDrop | null>(null);
  const [claimQty, setClaimQty] = useState(1);
  const [activeReceipt, setActiveReceipt] = useState<ClaimPass | null>(null);

  // Organizer form & verifier
  const [orgTitle, setOrgTitle] = useState('');
  const [orgVenue, setOrgVenue] = useState('IMED Auditorium — More Vidyalay Campus');
  const [orgHost, setOrgHost] = useState('Expressions Cultural Fest Committee');
  const [orgQty, setOrgQty] = useState('12');
  const [orgCat, setOrgCat] = useState<FoodDrop['category']>('Meals');
  const [orgPhoto, setOrgPhoto] = useState(PHOTO_PRESETS[0].url);
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyMsg, setVerifyMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const s = setInterval(() => setSlide((p) => (p + 1) % 3), 5000);
    return () => clearInterval(s);
  }, []);

  const toggleFav = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const filteredDrops = useMemo(() => {
    return drops.filter((d) => {
      const matchCat = category === 'All' || d.category === category;
      const matchDiet =
        dietFilter === 'All' ||
        (dietFilter === 'Ending Soon' ? d.dietary_tags.includes('Ending Soon') : d.dietary_tags.includes(dietFilter));
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.venue.toLowerCase().includes(q) ||
        d.host.toLowerCase().includes(q);
      return matchCat && matchDiet && matchSearch;
    });
  }, [drops, category, dietFilter, search]);

  const totalMeals = LEADERS.reduce((s, l) => s + l.meals, 0) + passes.reduce((s, p) => s + p.qty, 0);
  const totalCo2 = LEADERS.reduce((s, l) => s + l.co2e, 0) + passes.reduce((s, p) => s + p.co2e_saved_kg, 0);
  const totalWater = totalMeals * 340;
  const kmSaved = Math.round(totalCo2 * 4.1);

  const handleClaim = (drop: FoodDrop, qty: number) => {
    if (drop.remaining_qty < qty) return;
    const code = 'RQ-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const pass: ClaimPass = {
      claim_id: crypto.randomUUID(),
      drop_title: drop.title,
      venue: drop.venue,
      qty,
      pickup_code: code,
      co2e_saved_kg: Number((drop.co2e_per_meal * qty).toFixed(2)),
      water_saved_liters: drop.water_liters_per_meal * qty,
      karma_earned: qty * 50,
      image_url: drop.image_url,
      status: 'active',
      created_label: 'Just now',
    };

    setDrops((prev) =>
      prev.map((d) => (d.id === drop.id ? { ...d, remaining_qty: Math.max(0, d.remaining_qty - qty) } : d))
    );
    setKarma((k) => k + qty * 50);
    setPasses((prev) => [pass, ...prev]);
    setSelectedDrop(null);
    setClaimQty(1);
    setActiveReceipt(pass);

    confetti({
      particleCount: 100,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#005CA9', '#174A9C', '#F4A261', '#FFD100'],
    });
  };

  const handleCreateDrop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgTitle.trim()) return;
    const qtyNum = Math.max(1, Number(orgQty) || 10);
    const created: FoodDrop = {
      id: 'drop-' + Date.now(),
      title: orgTitle.trim(),
      venue: orgVenue,
      zone: 'More Vidyalay Campus, Erandwane',
      walk_mins: 3,
      host: orgHost.trim() || 'Campus Organizer',
      category: orgCat,
      description: 'Freshly posted surplus batch—ready for pickup right away. Please bring your QR code.',
      dietary_tags: ['Veg', 'Ending Soon'],
      remaining_qty: qtyNum,
      initial_qty: qtyNum,
      co2e_per_meal: 2.2,
      water_liters_per_meal: 370,
      expires_at: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
      image_url: orgPhoto,
      allergens: 'Check at counter',
    };
    setDrops((prev) => [created, ...prev]);
    setOrgTitle('');
    setPage('discover');
  };

  const handleVerifyPickup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = verifyCode.trim().toUpperCase();
    const match = passes.find((p) => p.pickup_code === cleaned);
    if (!match) {
      setVerifyMsg({ ok: false, text: `Code "${cleaned}" not found. Claim a drop first to test!` });
      return;
    }
    setPasses((prev) => prev.map((p) => (p.pickup_code === cleaned ? { ...p, status: 'picked_up' } : p)));
    setVerifyMsg({ ok: true, text: `Verified! Hand over ${match.qty} × ${match.drop_title}.` });
    setVerifyCode('');
  };

  const navItems: { key: PageKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'discover', label: 'Discover', icon: UtensilsCrossed },
    { key: 'hubs', label: 'Hubs', icon: MapPin },
    { key: 'passes', label: 'Passes', icon: Ticket },
    { key: 'organizer', label: 'Organizer', icon: Store },
    { key: 'impact', label: 'Impact', icon: Trophy },
  ];

  const featured = drops.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#F3F6FB] text-[#0E1B33] pb-24 md:pb-12">
      {/* Top Announcement Ribbon */}
      <div className="bg-[#174A9C] text-[#F3F6FB] py-1.5 overflow-hidden text-xs font-medium">
        <div className="animate-marquee gap-12">
          {[
            '58 fresh surplus meals rescued at IMED Pune today',
            'Save food, earn Karma points & verified eco-badges',
            'Drop by the IMED Vibe Zone & Smart Vending Machine between lectures',
            'Organizers: post leftover event trays in under 20 seconds',
            '58 fresh surplus meals rescued at IMED Pune today',
            'Save food, earn Karma points & verified eco-badges',
          ].map((txt, i) => (
            <span key={i} className="whitespace-nowrap inline-flex items-center gap-2">
              <Leaf className="w-3.5 h-3.5 text-[#FFD100]" /> {txt}
            </span>
          ))}
        </div>
      </div>

      {/* Editorial Header */}
      <header className="sticky top-0 z-30 bg-[#F3F6FB]/92 backdrop-blur-xl border-b border-[#D5DFEF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button onClick={() => setPage('discover')} className="flex items-center gap-2.5">
            <div className="flex items-center gap-2"><img src="/bvdu-logo.jpeg" alt="BVDU Pune" className="h-9 w-9 object-contain rounded-lg bg-white p-0.5 border border-[#D5DFEF]" /><img src="/imed-logo.jpeg" alt="IMED Pune" className="h-9 w-auto object-contain rounded-md border border-[#D5DFEF]" /><img src="/aacsb-logo.png" alt="AACSB Member" className="hidden sm:block h-7 w-auto object-contain bg-white rounded-md px-1.5 py-0.5 border border-[#D5DFEF]" /></div>
            <div className="text-left">
              <span className="font-serif text-xl font-bold tracking-tight text-[#0E1B33] leading-none block">
                ResQPlate
              </span>
              <span className="text-[10px] tracking-widest uppercase text-[#5B6D8E] font-semibold">
                BVDU IMED · Pune
              </span>
            </div>
          </button>

          {/* Desktop Multi-Page Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-[#E4EBF7] p-1 rounded-full border border-[#D5DFEF]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = page === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setPage(item.key)}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition ${
                    active ? 'bg-white text-[#0E1B33] shadow-sm' : 'text-[#47597A] hover:text-[#0E1B33]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                  {item.key === 'passes' && passes.length > 0 && (
                    <span className="ml-0.5 w-4 h-4 rounded-full bg-[#005CA9] text-white text-[9px] flex items-center justify-center">
                      {passes.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E8EFFB] border border-[#C4D4F0] px-3 py-1.5 text-xs font-bold text-[#005CA9]">
              <Flame className="w-3.5 h-3.5" /> {karma} pts
            </span>
            <button
              onClick={() => setPage('organizer')}
              className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#0E1B33] hover:bg-[#3A312B] text-[#F3F6FB] px-4 py-1.5 text-xs font-bold transition"
            >
              <Plus className="w-3.5 h-3.5" /> Post Surplus
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-8">
        {/* ================= PAGE 1: DISCOVER ================= */}
        {page === 'discover' && (
          <>
            {/* Editorial Split Hero Carousel */}
            <section className="grid lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between bg-[#E8EEF8] rounded-[28px] p-6 sm:p-8 border border-[#D5DFEF]">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#174A9C] border border-[#CBD8EE]">
                    <Leaf className="w-3.5 h-3.5" /> Social Transformation Through Dynamic Education
                  </span>
                  <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-[1.08] tracking-tight text-[#0E1B33]">
                    Fresh surplus meals, rescued daily.
                  </h1>
                  <p className="text-sm text-[#394B6B] leading-relaxed">
                    Claim warm boxes left over from campus events, workshops, and cafés—free with a QR pickup pass and verified CO₂e savings.
                  </p>
                </div>

                {/* Search Input */}
                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-2 bg-white rounded-2xl border border-[#C8D5EB] px-3.5 py-2.5 shadow-sm focus-within:border-[#005CA9]">
                    <Search className="w-4 h-4 text-[#8B7F74]" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search biryani, wraps, halls..."
                      className="w-full text-sm bg-transparent outline-none placeholder:text-[#7081A0]"
                    />
                    {search && (
                      <button onClick={() => setSearch('')} className="text-[#8B7F74] hover:text-[#0E1B33]">
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setPage('hubs')}
                      className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#005CA9] text-white px-4 py-2 rounded-full hover:bg-[#004682] transition"
                    >
                      Explore Hubs <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setPage('impact')}
                      className="inline-flex items-center gap-1.5 text-xs font-bold bg-white text-[#0E1B33] border border-[#C8D5EB] px-4 py-2 rounded-full hover:bg-[#F3F6FB] transition"
                    >
                      View Impact Report
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Featured Photo Carousel */}
              <div className="lg:col-span-7 relative h-72 lg:h-auto min-h-[300px] rounded-[28px] overflow-hidden border border-[#D5DFEF] shadow-lg">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={featured[slide]?.id}
                    initial={{ opacity: 0.3, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.3 }}
                    transition={{ duration: 0.5 }}
                    className="absolute inset-0"
                  >
                    <img
                      src={featured[slide]?.image_url}
                      alt={featured[slide]?.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E1B33]/95 via-[#0E1B33]/40 to-transparent" />
                  </motion.div>
                </AnimatePresence>

                <button
                  onClick={() => setSlide((s) => (s - 1 + featured.length) % featured.length)}
                  className="absolute top-4 right-14 sm:right-auto sm:left-3 sm:top-1/2 sm:-translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#0E1B33] flex items-center justify-center shadow transition z-10"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSlide((s) => (s + 1) % featured.length)}
                  className="absolute top-4 right-4 sm:right-3 sm:top-1/2 sm:-translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#0E1B33] flex items-center justify-center shadow transition z-10"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                {featured[slide] && (
                  <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 z-10 text-white">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD100] text-[#0E1B33] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider mb-2">
                        Featured · {featured[slide].remaining_qty} left
                      </span>
                      <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-tight">
                        {featured[slide].title}
                      </h2>
                      <p className="text-xs text-white/85 mt-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" /> {featured[slide].venue} ·{' '}
                        <Clock className="w-3.5 h-3.5 ml-1" /> {formatCountdown(featured[slide].expires_at, now)}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedDrop(featured[slide]);
                        setClaimQty(1);
                      }}
                      className="shrink-0 rounded-full bg-white text-[#0E1B33] hover:bg-[#F3F6FB] px-5 py-2.5 text-xs font-extrabold shadow transition"
                    >
                      Claim Free Box
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Quick Stats Strip */}
            <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Meals Rescued', value: totalMeals, icon: UtensilsCrossed, color: 'text-[#005CA9]' },
                { label: 'CO₂e Prevented', value: `${totalCo2.toFixed(1)} kg`, icon: Leaf, color: 'text-[#174A9C]' },
                { label: 'Water Saved', value: `${totalWater.toLocaleString()} L`, icon: Droplets, color: 'text-[#3A7CA5]' },
                { label: 'Drive Equiv.', value: `${kmSaved} km`, icon: Car, color: 'text-[#9C6644]' },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="rounded-2xl bg-white border border-[#D5DFEF] p-4 flex items-center gap-3 shadow-xs">
                    <div className="w-10 h-10 rounded-xl bg-[#F3F6FB] flex items-center justify-center">
                      <Icon className={`w-5 h-5 ${stat.color}`} />
                    </div>
                    <div>
                      <div className="text-lg font-extrabold text-[#0E1B33] leading-none">{stat.value}</div>
                      <div className="text-[11px] text-[#5B6D8E] mt-1">{stat.label}</div>
                    </div>
                  </div>
                );
              })}
            </section>

            {/* Category Bar + Diet Filters */}
            <section className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const active = category === cat.key;
                    return (
                      <button
                        key={cat.key}
                        onClick={() => setCategory(cat.key)}
                        className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition ${
                          active
                            ? 'bg-[#0E1B33] text-white border-[#0E1B33]'
                            : 'bg-white text-[#394B6B] border-[#D5DFEF] hover:border-[#C5B8A5]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" /> {cat.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-1.5">
                  {['All', 'Veg', 'Vegan', 'Ending Soon'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setDietFilter(f)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                        dietFilter === f
                          ? 'bg-[#174A9C] text-white'
                          : 'bg-[#E4EBF7] text-[#394B6B] hover:bg-[#D5DFEF]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Drops Cards Grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredDrops.map((drop) => {
                  const isFav = favorites.includes(drop.id);
                  const pct = Math.round((drop.remaining_qty / drop.initial_qty) * 100);
                  return (
                    <motion.article
                      key={drop.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="group bg-white rounded-[24px] overflow-hidden border border-[#D5DFEF] hover:shadow-xl hover:border-[#B5C6E3] transition flex flex-col"
                    >
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={drop.image_url}
                          alt={drop.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <button
                          onClick={() => toggleFav(drop.id)}
                          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow hover:scale-105 transition"
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-[#005CA9] text-[#005CA9]' : 'text-[#394B6B]'}`} />
                        </button>
                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                          {drop.dietary_tags.map((tag) => (
                            <span
                              key={tag}
                              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs ${
                                tag === 'Ending Soon'
                                  ? 'bg-[#005CA9] text-white'
                                  : 'bg-white/95 text-[#174A9C]'
                              }`}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="absolute bottom-3 left-3 bg-[#0E1B33]/80 text-white text-[11px] font-mono font-bold px-2.5 py-1 rounded-full flex items-center gap-1 backdrop-blur-xs">
                          <Clock className="w-3 h-3 text-[#FFD100]" /> {formatCountdown(drop.expires_at, now)}
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[#7081A0]">
                            {drop.host} · {drop.walk_mins} min walk
                          </div>
                          <h3 className="font-serif text-lg font-bold text-[#0E1B33] mt-1 leading-snug">
                            {drop.title}
                          </h3>
                          <p className="text-xs text-[#47597A] flex items-center gap-1 mt-1">
                            <MapPin className="w-3.5 h-3.5 text-[#005CA9]" /> {drop.venue}
                          </p>
                          <p className="text-xs text-[#5B6D8E] mt-2 line-clamp-2">{drop.description}</p>
                        </div>

                        <div className="space-y-3">
                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] font-semibold">
                              <span className="text-[#0E1B33]">{drop.remaining_qty} left</span>
                              <span className="text-[#174A9C]">{drop.co2e_per_meal} kg CO₂e saved</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-[#E4EBF7] overflow-hidden">
                              <div className="h-full rounded-full bg-[#174A9C]" style={{ width: `${pct}%` }} />
                            </div>
                          </div>

                          <div className="grid grid-cols-5 gap-2">
                            <button
                              disabled={drop.remaining_qty === 0}
                              onClick={() => {
                                setSelectedDrop(drop);
                                setClaimQty(1);
                              }}
                              className="col-span-4 py-2.5 rounded-full bg-[#005CA9] hover:bg-[#004682] disabled:bg-[#D5DFEF] text-white disabled:text-[#7081A0] text-xs font-extrabold transition"
                            >
                              {drop.remaining_qty === 0 ? 'All Claimed' : 'Reserve Free Box'}
                            </button>
                            <button
                              onClick={() => {
                                navigator.clipboard?.writeText(`ResQPlate drop: ${drop.title} at ${drop.venue}`);
                              }}
                              title="Share drop"
                              className="col-span-1 rounded-full border border-[#D5DFEF] hover:bg-[#F3F6FB] flex items-center justify-center text-[#394B6B]"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </section>

            {/* How It Works Editorial Strip */}
            <section className="rounded-[28px] bg-[#E8EEF8] border border-[#D5DFEF] p-6 sm:p-8 space-y-5">
              <div className="text-center max-w-lg mx-auto">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#005CA9]">How it works</span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-1">Three taps from surplus to plate</h2>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  { step: '01', title: 'Spot a Live Drop', desc: 'Browse warm surplus meals from campus halls and cafés with live expiry timers.' },
                  { step: '02', title: 'Lock Your QR Pass', desc: 'Atomic PostgreSQL locking guarantees your box—zero double claims or wasted walks.' },
                  { step: '03', title: 'Pick Up & Earn Impact', desc: 'Show your QR code at the hub, save real CO₂e & water, and climb the leaderboard.' },
                ].map((item) => (
                  <div key={item.step} className="bg-white rounded-2xl p-5 border border-[#D5DFEF] space-y-2">
                    <span className="font-serif text-2xl font-bold text-[#005CA9]">{item.step}</span>
                    <h3 className="text-sm font-extrabold text-[#0E1B33]">{item.title}</h3>
                    <p className="text-xs text-[#47597A] leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* ================= PAGE 2: CAMPUS HUBS ================= */}
        {page === 'hubs' && (
          <section className="space-y-6">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold">Pickup Hubs Directory</h1>
              <p className="text-sm text-[#47597A] mt-1">Find active rescue counters near your building and check live meal counts.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {HUBS.map((hub) => {
                const hubDrops = drops.filter((d) => d.venue === hub.name);
                return (
                  <div key={hub.name} className="bg-white rounded-3xl border border-[#D5DFEF] p-6 space-y-3 shadow-xs">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#174A9C]">{hub.zone}</span>
                        <h3 className="font-serif text-xl font-bold text-[#0E1B33] mt-0.5">{hub.name}</h3>
                      </div>
                      <span className="rounded-full bg-[#E8EFFB] text-[#005CA9] px-3 py-1 text-xs font-bold">
                        {hubDrops.length} active
                      </span>
                    </div>
                    <p className="text-xs text-[#47597A]">{hub.note}</p>
                    <div className="flex items-center gap-4 text-xs font-semibold text-[#394B6B] pt-1">
                      <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#005CA9]" /> {hub.hours}</span>
                      <span className="inline-flex items-center gap-1"><Navigation className="w-3.5 h-3.5 text-[#174A9C]" /> {hub.walk}</span>
                    </div>
                    <button
                      onClick={() => {
                        setSearch(hub.name.split(' — ')[0]);
                        setPage('discover');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#005CA9] hover:underline pt-1"
                    >
                      View drops at this hub <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================= PAGE 3: PASSES & SAVED ================= */}
        {page === 'passes' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold">My Passes & Saved</h1>
                <p className="text-sm text-[#47597A]">Access your active QR codes and bookmarked drops.</p>
              </div>
              <div className="flex bg-[#E4EBF7] p-1 rounded-full border border-[#D5DFEF]">
                <button
                  onClick={() => setPassesSubTab('active')}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold ${passesSubTab === 'active' ? 'bg-white text-[#0E1B33] shadow-xs' : 'text-[#47597A]'}`}
                >
                  QR Passes ({passes.length})
                </button>
                <button
                  onClick={() => setPassesSubTab('saved')}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold ${passesSubTab === 'saved' ? 'bg-white text-[#0E1B33] shadow-xs' : 'text-[#47597A]'}`}
                >
                  Saved ({favorites.length})
                </button>
              </div>
            </div>

            {passesSubTab === 'active' ? (
              passes.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#D5DFEF] p-12 text-center space-y-3">
                  <Ticket className="w-10 h-10 text-[#005CA9]/50 mx-auto" />
                  <h3 className="font-serif text-xl font-bold">No passes yet</h3>
                  <p className="text-xs text-[#5B6D8E]">Reserve a fresh surplus box from Discover to generate your QR pass.</p>
                  <button onClick={() => setPage('discover')} className="rounded-full bg-[#005CA9] text-white px-5 py-2 text-xs font-bold">
                    Browse Live Drops
                  </button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {passes.map((p) => (
                    <div key={p.claim_id} className="bg-white rounded-3xl border border-[#D5DFEF] p-4 flex items-center gap-4">
                      <img src={p.image_url} alt={p.drop_title} className="w-20 h-20 rounded-2xl object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.status === 'picked_up' ? 'bg-[#E4ECFA] text-[#174A9C]' : 'bg-[#E8EFFB] text-[#005CA9]'}`}>
                          {p.status === 'picked_up' ? 'Picked Up' : 'Ready for Pickup'}
                        </span>
                        <h3 className="font-bold text-sm mt-1 truncate">{p.drop_title}</h3>
                        <div className="text-xs font-mono font-extrabold text-[#0E1B33]">{p.pickup_code}</div>
                        <button onClick={() => setActiveReceipt(p)} className="text-[11px] font-bold text-[#005CA9] hover:underline mt-1">
                          Open QR Code →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {drops.filter((d) => favorites.includes(d.id)).map((d) => (
                  <div key={d.id} className="bg-white rounded-3xl border border-[#D5DFEF] overflow-hidden">
                    <img src={d.image_url} alt={d.title} className="w-full h-36 object-cover" />
                    <div className="p-4 space-y-2">
                      <h3 className="font-serif font-bold">{d.title}</h3>
                      <p className="text-xs text-[#47597A]">{d.venue}</p>
                      <button
                        onClick={() => {
                          setSelectedDrop(d);
                          setClaimQty(1);
                        }}
                        className="w-full py-2 rounded-full bg-[#005CA9] text-white text-xs font-bold"
                      >
                        Reserve Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ================= PAGE 4: ORGANIZER STUDIO ================= */}
        {page === 'organizer' && (
          <section className="grid lg:grid-cols-12 gap-6">
            <form onSubmit={handleCreateDrop} className="lg:col-span-7 bg-white rounded-[28px] border border-[#D5DFEF] p-6 sm:p-8 space-y-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#005CA9]">Organizer Studio</span>
                <h1 className="font-serif text-3xl font-bold mt-1">Post a Surplus Food Drop</h1>
                <p className="text-xs text-[#47597A] mt-1">Publish leftover trays live to students in under 20 seconds.</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold block mb-1">Dish / Box Title</label>
                  <input
                    value={orgTitle}
                    onChange={(e) => setOrgTitle(e.target.value)}
                    placeholder="e.g., Fresh Veg Pulao & Raita Boxes"
                    className="w-full rounded-xl bg-[#F3F6FB] border border-[#C8D5EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#005CA9]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Pickup Hub</label>
                  <select
                    value={orgVenue}
                    onChange={(e) => setOrgVenue(e.target.value)}
                    className="w-full rounded-xl bg-[#F3F6FB] border border-[#C8D5EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#005CA9]"
                  >
                    {HUBS.map((h) => (
                      <option key={h.name} value={h.name}>{h.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Category</label>
                  <select
                    value={orgCat}
                    onChange={(e) => setOrgCat(e.target.value as FoodDrop['category'])}
                    className="w-full rounded-xl bg-[#F3F6FB] border border-[#C8D5EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#005CA9]"
                  >
                    {['Meals', 'Wraps', 'Cafe', 'Pizza', 'Fruit'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Host / Event Name</label>
                  <input
                    value={orgHost}
                    onChange={(e) => setOrgHost(e.target.value)}
                    className="w-full rounded-xl bg-[#F3F6FB] border border-[#C8D5EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#005CA9]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Available Boxes</label>
                  <input
                    type="number"
                    min="1"
                    max="200"
                    value={orgQty}
                    onChange={(e) => setOrgQty(e.target.value)}
                    className="w-full rounded-xl bg-[#F3F6FB] border border-[#C8D5EB] px-3.5 py-2.5 text-sm outline-none focus:border-[#005CA9]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold block mb-2">Choose Cover Photo</label>
                <div className="grid grid-cols-5 gap-2">
                  {PHOTO_PRESETS.map((p) => (
                    <button
                      type="button"
                      key={p.label}
                      onClick={() => setOrgPhoto(p.url)}
                      className={`rounded-xl overflow-hidden border-2 h-14 transition ${orgPhoto === p.url ? 'border-[#005CA9] scale-105' : 'border-transparent opacity-75 hover:opacity-100'}`}
                    >
                      <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="w-full py-3 rounded-full bg-[#005CA9] hover:bg-[#004682] text-white text-sm font-extrabold transition">
                Publish Live Drop Now →
              </button>
            </form>

            {/* Pickup Code Verifier */}
            <div className="lg:col-span-5 space-y-5">
              <form onSubmit={handleVerifyPickup} className="bg-[#174A9C] text-white rounded-[28px] p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <ScanLine className="w-5 h-5 text-[#FFD100]" />
                  <h2 className="font-serif text-xl font-bold">Verify Pickup Code</h2>
                </div>
                <p className="text-xs text-white/80">Enter a student’s `RQ-XXXXXX` code to mark their meal pass redeemed at the counter.</p>
                <input
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  placeholder="RQ-7K9P2A"
                  className="w-full rounded-xl bg-white/15 border border-white/25 px-3.5 py-2.5 text-sm font-mono uppercase placeholder:text-white/50 outline-none focus:bg-white/20"
                />
                <button type="submit" className="w-full py-2.5 rounded-full bg-[#FFD100] text-[#0E1B33] text-xs font-extrabold">
                  Verify & Hand Over
                </button>
                {verifyMsg && (
                  <div className={`text-xs rounded-xl p-3 font-semibold ${verifyMsg.ok ? 'bg-white/20 text-white' : 'bg-[#005CA9] text-white'}`}>
                    {verifyMsg.text}
                  </div>
                )}
              </form>

              <div className="bg-white rounded-3xl border border-[#D5DFEF] p-5 space-y-2">
                <div className="text-xs font-extrabold">Organizer Tip</div>
                <p className="text-xs text-[#47597A] leading-relaxed">
                  Posting drops 30–60 minutes before hall closing gives students enough time to walk over and raises rescue rates to over 90%.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ================= PAGE 5: IMPACT & LEADERBOARD ================= */}
        {page === 'impact' && (
          <section className="space-y-6">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold">IMED Pune Impact & Leaderboard</h1>
              <p className="text-sm text-[#47597A] mt-1">Real-time sustainability metrics earned by every rescued plate.</p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {LEADERS.slice(0, 3).map((l, i) => (
                <div key={l.id} className={`rounded-3xl border p-5 text-center space-y-2 ${i === 0 ? 'bg-[#FFF8E1] border-[#FFD100]' : 'bg-white border-[#D5DFEF]'}`}>
                  <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center font-extrabold text-sm ${i === 0 ? 'bg-[#FFD100] text-[#0E1B33]' : 'bg-[#E4EBF7] text-[#0E1B33]'}`}>
                    {l.initials}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#005CA9]">#{i + 1} · {l.title}</div>
                  <h3 className="font-serif text-lg font-bold">{l.name}</h3>
                  <p className="text-xs text-[#47597A]">{l.dept}</p>
                  <div className="text-xs font-bold text-[#174A9C]">{l.meals} meals · {l.co2e} kg CO₂e</div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-3xl border border-[#D5DFEF] overflow-hidden">
              <div className="p-5 border-b border-[#D5DFEF] flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold">Full Rescuer Standings</h2>
                <Award className="w-5 h-5 text-[#005CA9]" />
              </div>
              <div className="divide-y divide-[#E4EBF7]">
                {LEADERS.map((l, idx) => (
                  <div key={l.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-[#7081A0] w-5">{idx + 1}</span>
                      <div>
                        <div className="font-bold text-[#0E1B33]">{l.name}</div>
                        <div className="text-[11px] text-[#5B6D8E]">{l.dept}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-[#174A9C] text-xs">{l.co2e} kg CO₂e</div>
                      <div className="text-[11px] text-[#005CA9] font-semibold">{l.karma} pts</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
<footer className="max-w-6xl mx-auto px-4 sm:px-6 mt-12 mb-8">
  <div className="rounded-3xl bg-white border border-[#D5DFEF] shadow-sm overflow-hidden">
    <div className="h-1.5 w-full bg-[#005CA9]" />
    <div className="px-4 py-6 sm:px-8 sm:py-8 text-center space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-5 md:gap-4">
        <div className="flex justify-center md:justify-start">
          <img src="/bvdu-logo.jpeg" alt="Bharati Vidyapeeth Crest" className="h-20 w-20 sm:h-24 sm:w-24 object-contain" />
        </div>
        <div className="leading-tight space-y-1 text-center min-w-0">
          <div style={{ fontFamily: "Algerian, Georgia, serif" }} className="text-2xl sm:text-3xl font-bold text-[#C40000] tracking-wide sm:whitespace-nowrap">
            BHARATI VIDYAPEETH
          </div>
          <div className="font-serif text-sm sm:text-lg font-bold text-[#8B0000]">
            (Deemed to be University), Pune, India.
          </div>
          <div className="text-xs sm:text-sm font-extrabold text-[#1F1A17] pt-0.5">
            Founder Chancellor: Dr. Patangrao Kadam
          </div>
          <div className="text-[10px] sm:text-[11px] font-semibold text-[#394B6B] leading-snug lg:whitespace-nowrap">
            Accredited with &apos;A++&apos; Grade (2024) by NAAC | Category-I University Status by UGC | AACSB Member
          </div>
        </div>
        <div className="flex items-center justify-center md:justify-end gap-3">
          <img src="/imed-logo.jpeg" alt="IMED Pune" className="h-11 sm:h-12 w-auto object-contain rounded-sm" />
          <img src="/aacsb-logo.png" alt="AACSB Member" className="h-9 sm:h-10 w-auto object-contain" />
        </div>
      </div>

      <div className="pt-1 space-y-1">
        <div className="text-xs sm:text-base md:text-lg font-extrabold tracking-wide text-[#0B2C6B] uppercase">
          INSTITUTE OF MANAGEMENT AND ENTREPRENEURSHIP DEVELOPMENT
        </div>
        <div className="font-serif text-xs sm:text-sm text-[#1F1A17]">
          Erandawane, Paud Road, Pune - 411038, Maharashtra, India
        </div>
        <div className="font-serif italic font-bold text-xs sm:text-sm text-[#0E1B33]">
          &ldquo;Social Transformation Through Dynamic Education&rdquo;
        </div>
      </div>

      <div className="border-t border-[#E4EBF7] pt-4 text-[11px] sm:text-xs font-serif text-[#1F1A17] space-y-1">
        <div>
          Phone: <a href="tel:02025425517" className="hover:underline">020 25425517</a>, <a href="tel:02025448005" className="hover:underline">25448005</a>
          <span className="mx-2 text-[#7081A0]">|</span>
          Fax: 020 25459231
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
          <span>E-mail: <a href="mailto:imed@bharatividyapeeth.edu" className="text-[#005CA9] hover:underline">imed@bharatividyapeeth.edu</a></span>
          <span className="hidden sm:inline text-[#7081A0]">|</span>
          <span>Website: <a href="https://imed.bharatividyapeeth.edu" target="_blank" rel="noreferrer" className="text-[#005CA9] hover:underline">www.imed.bharatividyapeeth.edu</a></span>
        </div>
      </div>
    </div>
  </div>
</footer>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#F3F6FB]/95 backdrop-blur-xl border-t border-[#D5DFEF] px-2 py-2">
        <div className="grid grid-cols-5 text-[10px] font-bold">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = page === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setPage(item.key)}
                className={`flex flex-col items-center gap-1 py-1 rounded-xl ${active ? 'text-[#005CA9]' : 'text-[#5B6D8E]'}`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Drop Detail + Quantity Picker Modal */}
      <AnimatePresence>
        {selectedDrop && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0E1B33]/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 16 }}
              className="w-full max-w-md bg-white rounded-[28px] overflow-hidden shadow-2xl border border-[#D5DFEF]"
            >
              <div className="relative h-52">
                <img src={selectedDrop.image_url} alt={selectedDrop.title} className="w-full h-full object-cover" />
                <button
                  onClick={() => setSelectedDrop(null)}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white text-[#0E1B33] flex items-center justify-center shadow"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#174A9C]">{selectedDrop.host}</div>
                  <h3 className="font-serif text-2xl font-bold mt-0.5">{selectedDrop.title}</h3>
                  <p className="text-xs text-[#47597A] flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#005CA9]" /> {selectedDrop.venue}
                  </p>
                </div>
                <p className="text-xs text-[#394B6B] leading-relaxed">{selectedDrop.description}</p>
                <div className="text-[11px] bg-[#F3F6FB] rounded-xl p-3 border border-[#D5DFEF]">
                  <strong>Allergens:</strong> {selectedDrop.allergens} · <strong>Impact:</strong> {(selectedDrop.co2e_per_meal * claimQty).toFixed(1)} kg CO₂e saved
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Select boxes (max 3):</span>
                  <div className="flex items-center gap-3 bg-[#E4EBF7] rounded-full px-2 py-1">
                    <button onClick={() => setClaimQty((q) => Math.max(1, q - 1))} className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-xs">
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-sm font-extrabold w-4 text-center">{claimQty}</span>
                    <button onClick={() => setClaimQty((q) => Math.min(3, Math.min(selectedDrop.remaining_qty, q + 1)))} className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-xs">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => handleClaim(selectedDrop, claimQty)}
                  className="w-full py-3 rounded-full bg-[#005CA9] hover:bg-[#004682] text-white text-sm font-extrabold transition"
                >
                  Confirm {claimQty} Free {claimQty === 1 ? 'Box' : 'Boxes'} →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QR Confirmation Receipt Modal */}
      <AnimatePresence>
        {activeReceipt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0E1B33]/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 18 }}
              className="w-full max-w-sm bg-[#F3F6FB] rounded-[28px] overflow-hidden shadow-2xl border border-[#D5DFEF] text-center"
            >
              <div className="bg-[#174A9C] text-white p-5 relative">
                <button onClick={() => setActiveReceipt(null)} className="absolute top-4 right-4 text-white/80 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
                <CheckCircle2 className="w-9 h-9 text-[#FFD100] mx-auto mb-1" />
                <h3 className="font-serif text-2xl font-bold">Pass Confirmed!</h3>
                <p className="text-xs text-white/85">{activeReceipt.qty} × {activeReceipt.drop_title}</p>
              </div>
              <div className="p-6 space-y-4">
                <div className="bg-white p-4 rounded-2xl inline-block border border-[#D5DFEF] shadow-xs">
                  <QRCodeSVG value={`RESQPLATE:${activeReceipt.pickup_code}`} size={150} />
                </div>
                <div className="font-mono text-2xl font-black tracking-widest text-[#0E1B33]">
                  {activeReceipt.pickup_code}
                </div>
                <div className="grid grid-cols-3 gap-2 text-center bg-white rounded-2xl p-3 border border-[#D5DFEF]">
                  <div>
                    <Leaf className="w-4 h-4 text-[#174A9C] mx-auto mb-0.5" />
                    <div className="text-xs font-extrabold">{activeReceipt.co2e_saved_kg} kg</div>
                    <div className="text-[9px] text-[#5B6D8E]">CO₂e Saved</div>
                  </div>
                  <div>
                    <Droplets className="w-4 h-4 text-[#3A7CA5] mx-auto mb-0.5" />
                    <div className="text-xs font-extrabold">{activeReceipt.water_saved_liters} L</div>
                    <div className="text-[9px] text-[#5B6D8E]">Water Saved</div>
                  </div>
                  <div>
                    <ShieldCheck className="w-4 h-4 text-[#005CA9] mx-auto mb-0.5" />
                    <div className="text-xs font-extrabold">+{activeReceipt.karma_earned}</div>
                    <div className="text-[9px] text-[#5B6D8E]">Karma</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setActiveReceipt(null);
                    setPage('passes');
                  }}
                  className="w-full py-2.5 rounded-full bg-[#0E1B33] text-white text-xs font-bold"
                >
                  View in My Passes
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}














