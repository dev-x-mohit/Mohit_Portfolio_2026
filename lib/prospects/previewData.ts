export interface NichePreviewConfig {
  badge: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  buttonBg: string;
  buttonHover: string;
  heroBg: string;
  heroTitle: (name: string, location: string) => string;
  heroSubtitle: (location: string) => string;
  primaryCta: string;
  secondaryCta: string;
  categories: {
    name: string;
    items: { title: string; detail: string; tag: string }[];
  }[];
  highlights: { title: string; desc: string }[];
  formTitle: string;
  formFields: { label: string; placeholder: string; key: string }[];
  fontFamily?: 'serif_editorial' | 'modern_grotesk' | 'warm_humanist' | 'bold_studio';
  quickSlots?: string[];
  faqs?: { q: string; a: string }[];
}

export function getNichePreviewConfig(niche: string): NichePreviewConfig {
  const n = niche.toLowerCase();

  if (n.includes('clinic') || n.includes('hospital') || n.includes('dental') || n.includes('health') || n.includes('doctor') || n.includes('physio')) {
    return {
      badge: 'Healthcare & Patient Care',
      accentBg: 'bg-teal-50',
      accentText: 'text-teal-800',
      accentBorder: 'border-teal-200',
      buttonBg: 'bg-teal-700',
      buttonHover: 'hover:bg-teal-800',
      heroBg: 'from-teal-950 via-slate-900 to-teal-900',
      heroTitle: (name) => `Trusted Specialist Care at ${name}`,
      heroSubtitle: (loc) =>
        `Fast, mobile-friendly appointment booking, clear specialist timings, and instant WhatsApp support for patients in ${loc}.`,
      primaryCta: 'Book Appointment on WhatsApp',
      secondaryCta: 'View Treatments',
      categories: [
        {
          name: 'Core Treatments',
          items: [
            { title: 'Specialist Consultation', detail: 'In-clinic evaluation, diagnosis, and clear treatment plan.', tag: 'Same-Day Slot' },
            { title: 'Preventive & Follow-Up Care', detail: 'Scheduled check-ups, diagnostic review, and recovery guidance.', tag: 'Guided Care' },
            { title: 'Procedure & Day Care', detail: 'Modern clinical setup with transparent pre-visit instructions.', tag: 'Verified Care' },
          ],
        },
        {
          name: 'Patient Services',
          items: [
            { title: 'Instant WhatsApp Desk', detail: 'Confirm timings, doctor availability, and directions in one tap.', tag: 'Fast Reply' },
            { title: 'Digital Reports & Timings', detail: 'Clear OPD hours, parking info, and pre-appointment checklist.', tag: 'Patient First' },
          ],
        },
      ],
      highlights: [
        { title: '1-Tap Mobile Booking', desc: 'Patients can request a slot in under 20 seconds without pinching or zooming.' },
        { title: 'Clear OPD Timings', desc: 'Visible morning/evening consultation hours and direct helpline.' },
        { title: 'Direct Clinic Map', desc: 'Instant directions and landmark guidance for first-time visitors.' },
      ],
      formTitle: 'Request an Appointment Slot',
      formFields: [
        { label: 'Patient Name', placeholder: 'Enter full name', key: 'name' },
        { label: 'Phone / WhatsApp', placeholder: '+91 98XXX XXXXX', key: 'phone' },
        { label: 'Preferred Date & Concern', placeholder: 'e.g., Tomorrow 11 AM — Consultation', key: 'detail' },
      ],
    };
  }

  if (n.includes('cafe') || n.includes('coffee') || n.includes('restaurant') || n.includes('bistro') || n.includes('bakery') || n.includes('kitchen') || n.includes('food')) {
    return {
      badge: 'Cafe & Bistro Experience',
      accentBg: 'bg-amber-50',
      accentText: 'text-amber-900',
      accentBorder: 'border-amber-200',
      buttonBg: 'bg-amber-700',
      buttonHover: 'hover:bg-amber-800',
      heroBg: 'from-stone-950 via-amber-950 to-stone-900',
      heroTitle: (name) => `Fresh Brews, Warm Vibes — ${name}`,
      heroSubtitle: (loc) =>
        `Explore our mobile menu, reserve a table in seconds, or order direct takeaway in ${loc} with zero aggregator fees.`,
      primaryCta: 'Reserve Table on WhatsApp',
      secondaryCta: 'Explore Menu',
      categories: [
        {
          name: 'Beverages & Brews',
          items: [
            { title: 'Signature Artisanal Coffee', detail: 'Freshly pulled espresso, iced pour-overs, and house blends.', tag: 'Bestseller' },
            { title: 'House Chai & Coolers', detail: 'Spiced kadak blends, matcha coolers, and seasonal infusions.', tag: 'Freshly Brewed' },
          ],
        },
        {
          name: 'All-Day Bites',
          items: [
            { title: 'Artisan Toasts & Bowls', detail: 'Prepared fresh to order with crisp local ingredients.', tag: 'Chef Pick' },
            { title: 'Bakery & Desserts', detail: 'Warm croissants, brownies, and weekend specials.', tag: 'Daily Bake' },
          ],
        },
      ],
      highlights: [
        { title: 'Zero-Commission Direct Orders', desc: 'Customers browse your menu and message directly for takeaway.' },
        { title: 'QR-Ready Mobile Menu', desc: 'Loads in under 1 second on phones—no heavy PDF downloads.' },
        { title: 'Instant Table Booking', desc: 'Group & weekend reservations routed straight to your WhatsApp.' },
      ],
      formTitle: 'Reserve a Table / Direct Takeaway',
      formFields: [
        { label: 'Your Name', placeholder: 'Enter your name', key: 'name' },
        { label: 'Phone / WhatsApp', placeholder: '+91 98XXX XXXXX', key: 'phone' },
        { label: 'Guests & Time', placeholder: 'e.g., Table for 4 at 7:30 PM', key: 'detail' },
      ],
    };
  }

  if (n.includes('garage') || n.includes('auto')) {
    return {
      badge: 'Auto Care & Workshop',
      accentBg: 'bg-sky-50',
      accentText: 'text-sky-900',
      accentBorder: 'border-sky-200',
      buttonBg: 'bg-sky-700',
      buttonHover: 'hover:bg-sky-800',
      heroBg: 'from-slate-950 via-slate-900 to-sky-950',
      heroTitle: (name) => `Honest Car Service & Repair — ${name}`,
      heroSubtitle: (loc) =>
        `Transparent estimates, periodic maintenance, AC & detailing, and 1-tap WhatsApp pickup booking in ${loc}.`,
      primaryCta: 'Get WhatsApp Estimate',
      secondaryCta: 'View Services',
      categories: [
        {
          name: 'Mechanical & Periodic',
          items: [
            { title: 'Periodic Car Service', detail: 'Engine oil, filters, brake inspection, and 40-point check.', tag: 'Transparent Quote' },
            { title: 'Car AC & Electricals', detail: 'Cooling coil service, gas top-up, battery & diagnostics.', tag: 'Same-Day' },
          ],
        },
        {
          name: 'Body & Detailing',
          items: [
            { title: 'Denting, Painting & Alignment', detail: 'Color-matched booth finish and computerized wheel alignment.', tag: 'Precision Work' },
            { title: 'Deep Spa & Polish', detail: 'Interior sanitization, foam wash, and exterior gloss protection.', tag: 'Popular' },
          ],
        },
      ],
      highlights: [
        { title: 'Upfront Cost Estimates', desc: 'Car owners message their car model & issue for a quick WhatsApp quote.' },
        { title: 'Google-Search Ready', desc: 'Captures local "car service near me" searches directly without middlemen.' },
        { title: '1-Tap Directions & Call', desc: 'Built for drivers on mobile who need fast workshop help.' },
      ],
      formTitle: 'Request a Quick Service Estimate',
      formFields: [
        { label: 'Owner Name', placeholder: 'Enter your name', key: 'name' },
        { label: 'Phone / WhatsApp', placeholder: '+91 98XXX XXXXX', key: 'phone' },
        { label: 'Car Model & Service Needed', placeholder: 'e.g., Hyundai Creta — AC & Periodic Service', key: 'detail' },
      ],
    };
  }

  if (n.includes('architecture') || n.includes('interior')) {
    return {
      badge: 'Architecture & Interior Studio',
      accentBg: 'bg-stone-100',
      accentText: 'text-stone-900',
      accentBorder: 'border-stone-300',
      buttonBg: 'bg-stone-900',
      buttonHover: 'hover:bg-stone-800',
      heroBg: 'from-stone-950 via-neutral-900 to-stone-800',
      heroTitle: (name) => `Thoughtful Spaces Designed by ${name}`,
      heroSubtitle: (loc) =>
        `Residential, commercial, and turnkey interior projects in ${loc}—presented in a fast, editorial mobile showcase.`,
      primaryCta: 'Book Design Consultation',
      secondaryCta: 'View Capabilities',
      categories: [
        {
          name: 'Design & Turnkey',
          items: [
            { title: 'Residential Architecture', detail: 'Custom villas, spatial planning, 3D visualization, and site supervision.', tag: 'End-to-End' },
            { title: 'Turnkey Interior Execution', detail: 'Material curation, custom joinery, lighting, and timely handover.', tag: 'Turnkey' },
          ],
        },
        {
          name: 'Commercial Spaces',
          items: [
            { title: 'Hospitality & Retail', detail: 'Boutique hotels, cafes, and showrooms designed for brand impact.', tag: 'Commercial' },
            { title: 'Workspace Planning', detail: 'Ergonomic, acoustic, and modern office environments.', tag: 'Bespoke' },
          ],
        },
      ],
      highlights: [
        { title: 'Portfolio-First Layout', desc: 'Crisp imagery and fast loading so high-ticket clients stay engaged.' },
        { title: 'Qualified Project Leads', desc: 'Captures plot size, budget range, and timeline before the first call.' },
        { title: 'Direct Studio Contact', desc: 'Seamless WhatsApp & consultation form on mobile and desktop.' },
      ],
      formTitle: 'Schedule a Project Consultation',
      formFields: [
        { label: 'Your Name', placeholder: 'Enter your name', key: 'name' },
        { label: 'Phone / WhatsApp', placeholder: '+91 98XXX XXXXX', key: 'phone' },
        { label: 'Project Type & Location', placeholder: 'e.g., 3BHK Turnkey Interior in Vaishali Nagar', key: 'detail' },
      ],
    };
  }

  if (n.includes('coaching')) {
    return {
      badge: 'Coaching & Test Prep',
      accentBg: 'bg-indigo-50',
      accentText: 'text-indigo-900',
      accentBorder: 'border-indigo-200',
      buttonBg: 'bg-indigo-700',
      buttonHover: 'hover:bg-indigo-800',
      heroBg: 'from-indigo-950 via-slate-900 to-indigo-900',
      heroTitle: (name) => `Focused Exam Prep & Mentorship — ${name}`,
      heroSubtitle: (loc) =>
        `Clear batch schedules, demo class registration, and instant WhatsApp counselling for students in ${loc}.`,
      primaryCta: 'Book Free Demo Class',
      secondaryCta: 'Explore Batches',
      categories: [
        {
          name: 'Programs & Batches',
          items: [
            { title: 'Classroom & Hybrid Batches', detail: 'Structured syllabus coverage, small batch attention, and weekly tests.', tag: 'New Batch' },
            { title: '1-on-1 Doubt & Mock Clinics', detail: 'Targeted score-improvement sessions and personalized feedback.', tag: 'Mentorship' },
          ],
        },
        {
          name: 'Student Support',
          items: [
            { title: 'Instant Demo Registration', detail: 'Students book a trial class in 15 seconds right from their phone.', tag: 'High Conversion' },
            { title: 'Fee & Schedule Clarity', detail: 'Clear morning/evening batch timings and WhatsApp counsellor chat.', tag: 'Transparent' },
          ],
        },
      ],
      highlights: [
        { title: 'Under-2s Mobile Speed', desc: 'Stops student traffic from bouncing on slow 4G connections.' },
        { title: 'Demo Class Funnel', desc: 'Built specifically to turn visitors into booked demo enquiries.' },
        { title: 'Direct WhatsApp Counselling', desc: 'Parents and students can message your admissions desk in one tap.' },
      ],
      formTitle: 'Book a Free Demo Class',
      formFields: [
        { label: 'Student Name', placeholder: 'Enter full name', key: 'name' },
        { label: 'Phone / WhatsApp', placeholder: '+91 98XXX XXXXX', key: 'phone' },
        { label: 'Target Exam & Preferred Timing', placeholder: 'e.g., Morning Batch Enquiry', key: 'detail' },
      ],
    };
  }

  if (n.includes('salon') || n.includes('parlour') || n.includes('parlor') || n.includes('beauty') || n.includes('spa')) {
    return {
      badge: 'Beauty Salon & Bridal Studio',
      accentBg: 'bg-fuchsia-50',
      accentText: 'text-fuchsia-900',
      accentBorder: 'border-fuchsia-200',
      buttonBg: 'bg-fuchsia-800',
      buttonHover: 'hover:bg-fuchsia-900',
      heroBg: 'from-fuchsia-950 via-stone-900 to-rose-950',
      heroTitle: (name) => `Signature Hair, Skin & Bridal Care at ${name}`,
      heroSubtitle: (loc) =>
        `Clear service menu, bridal trial slots, and 1-tap WhatsApp appointment booking for clients in ${loc}.`,
      primaryCta: 'Book Appointment on WhatsApp',
      secondaryCta: 'View Service Menu',
      categories: [
        {
          name: 'Hair & Skin Services',
          items: [
            { title: 'Haircut, Styling & Color', detail: 'Consultative cuts, keratin, balayage, and scalp care.', tag: 'Popular' },
            { title: 'Facials & Skin Rituals', detail: 'Targeted glow facials, cleanups, and pre-event skin prep.', tag: 'By Appointment' },
          ],
        },
        {
          name: 'Bridal & Occasion',
          items: [
            { title: 'Bridal & Party Makeup', detail: 'HD & airbrush packages with trial consultation and draping.', tag: 'Bridal Desk' },
            { title: 'Nails & Grooming Packages', detail: 'Manicure, pedicure, and seasonal self-care combos.', tag: 'Combo Offer' },
          ],
        },
      ],
      highlights: [
        { title: 'Mobile Service Menu', desc: 'Clients browse treatments and starting ranges without calling to ask.' },
        { title: '1-Tap Slot Request', desc: 'Weekend and bridal enquiries go straight to your WhatsApp desk.' },
        { title: 'Location & Timings', desc: 'Clear salon hours and Google Maps directions for walk-ins.' },
      ],
      formTitle: 'Request a Salon Appointment',
      formFields: [
        { label: 'Client Name', placeholder: 'Enter your name', key: 'name' },
        { label: 'Phone / WhatsApp', placeholder: '+91 98XXX XXXXX', key: 'phone' },
        { label: 'Service & Preferred Date', placeholder: 'e.g., Hair Spa & Cleanup — Saturday 4 PM', key: 'detail' },
      ],
    };
  }

  if (n.includes('tattoo') || n.includes('pierc') || n.includes('ink')) {
    return {
      badge: 'Custom Tattoo & Piercing Studio',
      accentBg: 'bg-zinc-100',
      accentText: 'text-zinc-900',
      accentBorder: 'border-zinc-300',
      buttonBg: 'bg-zinc-900',
      buttonHover: 'hover:bg-zinc-800',
      heroBg: 'from-zinc-950 via-neutral-900 to-stone-950',
      heroTitle: (name) => `Custom Art & Hygiene-First Studio — ${name}`,
      heroSubtitle: (loc) =>
        `Showcase healed work, studio hygiene standards, and direct custom-concept WhatsApp bookings in ${loc}.`,
      primaryCta: 'Discuss Your Tattoo Idea',
      secondaryCta: 'Explore Styles',
      categories: [
        {
          name: 'Tattoo Styles',
          items: [
            { title: 'Minimal & Fine-Line', detail: 'Clean lettering, micro-symbols, and delicate linework.', tag: 'Custom Design' },
            { title: 'Realism, Mandala & Sleeves', detail: 'Multi-session custom artwork designed around placement.', tag: 'Consultation' },
          ],
        },
        {
          name: 'Studio Standards',
          items: [
            { title: 'Single-Use Sterile Setup', detail: 'Sealed needles, medical-grade prep, and clear aftercare guide.', tag: 'Hygiene First' },
            { title: 'Cover-Ups & Piercing', detail: 'Thoughtful cover-up planning and sterile studio piercing.', tag: 'Studio Desk' },
          ],
        },
      ],
      highlights: [
        { title: 'Reference Upload via WhatsApp', desc: 'Clients send placement, size, and reference images in one tap.' },
        { title: 'Portfolio-Grade Layout', desc: 'Dark-friendly visual hierarchy that makes artwork stand out.' },
        { title: 'Aftercare & FAQ Ready', desc: 'Answers pricing, healing, and hygiene questions before they message.' },
      ],
      formTitle: 'Book a Tattoo Consultation',
      formFields: [
        { label: 'Your Name', placeholder: 'Enter your name', key: 'name' },
        { label: 'Phone / WhatsApp', placeholder: '+91 98XXX XXXXX', key: 'phone' },
        { label: 'Idea, Placement & Approx Size', placeholder: 'e.g., Forearm minimal script, ~4 inches', key: 'detail' },
      ],
    };
  }

  if (n.includes('jewel') || n.includes('gem') || n.includes('retail') || n.includes('handicraft')) {
    return {
      badge: 'Fine Jewellery & Retail Showroom',
      accentBg: 'bg-rose-50',
      accentText: 'text-rose-900',
      accentBorder: 'border-rose-200',
      buttonBg: 'bg-rose-800',
      buttonHover: 'hover:bg-rose-900',
      heroBg: 'from-rose-950 via-stone-900 to-amber-950',
      heroTitle: (name) => `Timeless Craftsmanship & Collections — ${name}`,
      heroSubtitle: (loc) =>
        `Mobile-ready jewellery showcase, hallmark assurance, and private showroom / WhatsApp enquiry for shoppers in ${loc}.`,
      primaryCta: 'Enquire on WhatsApp',
      secondaryCta: 'Browse Collections',
      categories: [
        {
          name: 'Signature Collections',
          items: [
            { title: 'Bridal & Festive Sets', detail: 'Polki, kundan, gold, and statement pieces crafted for occasions.', tag: 'Showroom Highlight' },
            { title: 'Everyday & Lightweight Wear', detail: 'Modern rings, pendants, bracelets, and gifting collections.', tag: 'Daily Wear' },
          ],
        },
        {
          name: 'Buyer Assurance',
          items: [
            { title: 'Custom Orders & Sizing', detail: 'Request design variations, stone options, or ring sizing via WhatsApp.', tag: 'Bespoke' },
            { title: 'Private Showroom Visit', detail: 'Book a dedicated viewing slot with transparent hallmark details.', tag: 'Verified Craft' },
          ],
        },
      ],
      highlights: [
        { title: 'Clean Mobile Catalogue', desc: 'Shoppers browse collections smoothly on mobile before visiting.' },
        { title: '1-Tap WhatsApp Enquiry', desc: 'Customers ask about availability, weight, or custom orders directly.' },
        { title: 'Trust & Showroom Details', desc: 'Clear timings, landmark directions, and hallmark assurance.' },
      ],
      formTitle: 'Request Collection Details / Showroom Visit',
      formFields: [
        { label: 'Your Name', placeholder: 'Enter your name', key: 'name' },
        { label: 'Phone / WhatsApp', placeholder: '+91 98XXX XXXXX', key: 'phone' },
        { label: 'Collection or Occasion', placeholder: 'e.g., Bridal necklace viewing this weekend', key: 'detail' },
      ],
    };
  }

  if (n.includes('hotel') || n.includes('homestay') || n.includes('resort') || n.includes('stay') || n.includes('hospitality')) {
    return {
      badge: 'Boutique Hospitality & Direct Stays',
      accentBg: 'bg-amber-50',
      accentText: 'text-amber-900',
      accentBorder: 'border-amber-200',
      buttonBg: 'bg-amber-700',
      buttonHover: 'hover:bg-amber-800',
      heroBg: 'from-stone-950 via-amber-950 to-stone-900',
      heroTitle: (name) => `Warm Rajasthani Hospitality at ${name}`,
      heroSubtitle: (loc) =>
        `A fast, mobile-first direct booking experience in ${loc} designed to convert guests before they bounce to OTAs.`,
      primaryCta: 'Check Availability on WhatsApp',
      secondaryCta: 'Explore Rooms & Stays',
      categories: [
        {
          name: 'Rooms & Suites',
          items: [
            { title: 'Heritage Deluxe Room', detail: 'Quiet courtyard-facing comfort with Wi-Fi, AC, and breakfast.', tag: 'Best Direct Rate' },
            { title: 'Signature Boutique Suite', detail: 'Spacious family & couple stay with traditional Jaipur accents.', tag: 'Direct Perk' },
          ],
        },
        {
          name: 'Guest Experience',
          items: [
            { title: 'Rooftop & Dining', detail: 'Fresh local cuisine, morning tea, and evening ambiance.', tag: 'On-Site' },
            { title: 'Airport Pickup & City Tours', detail: 'Curated Jaipur sightseeing and hassle-free transfers.', tag: 'Concierge' },
          ],
        },
      ],
      highlights: [
        { title: 'Save 15-25% OTA Fees', desc: 'Direct WhatsApp & form enquiries turn visitors into commission-free bookings.' },
        { title: 'Sub-2s Mobile Load', desc: 'Travellers browsing on mobile data see your rooms immediately.' },
        { title: 'Zero Broken Photos', desc: 'Crisp, fast-loading gallery showcasing your property at its best.' },
      ],
      formTitle: 'Check Direct Room Availability',
      formFields: [
        { label: 'Guest Name', placeholder: 'Enter your name', key: 'name' },
        { label: 'Phone / WhatsApp', placeholder: '+91 98XXX XXXXX', key: 'phone' },
        { label: 'Check-in / Check-out & Guests', placeholder: 'e.g., 12-14 Dec · 2 Adults', key: 'detail' },
      ],
    };
  }

  // Default: Local Service Businesses
  return {
    badge: 'Local Service Business',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-900',
    accentBorder: 'border-emerald-200',
    buttonBg: 'bg-emerald-700',
    buttonHover: 'hover:bg-emerald-800',
    heroBg: 'from-slate-950 via-emerald-950 to-slate-900',
    heroTitle: (name) => `Reliable Local Service by ${name}`,
    heroSubtitle: (loc) =>
      `Clear service list, transparent enquiry flow, and fast WhatsApp scheduling for customers in ${loc}.`,
    primaryCta: 'Request Quote on WhatsApp',
    secondaryCta: 'View Services',
    categories: [
      {
        name: 'Core Services',
        items: [
          { title: 'Standard Consultation & Visit', detail: 'Quick assessment, clear scope explanation, and upfront estimate.', tag: 'Fast Response' },
          { title: 'Scheduled Maintenance & Support', detail: 'Dependable on-time service with direct local follow-up.', tag: 'Local Support' },
        ],
      },
      {
        name: 'Customer Desk',
        items: [
          { title: 'Instant WhatsApp Quote', detail: 'Customers share their requirement and area in under 30 seconds.', tag: '1-Tap Enquiry' },
          { title: 'Service Area & Timings', detail: 'Clear coverage areas, working hours, and direct phone contact.', tag: 'Verified Info' },
        ],
      },
    ],
    highlights: [
      { title: 'Built for Mobile Visitors', desc: 'Loads fast on 4G and puts your primary contact button front and center.' },
      { title: 'Clear Service Discovery', desc: 'Visitors immediately see what you offer and how to book.' },
      { title: 'Direct Enquiries', desc: 'Routes leads straight to your WhatsApp or phone without middlemen.' },
    ],
    formTitle: 'Request a Service Quote',
    formFields: [
      { label: 'Your Name', placeholder: 'Enter your name', key: 'name' },
      { label: 'Phone / WhatsApp', placeholder: '+91 98XXX XXXXX', key: 'phone' },
      { label: 'Service Needed & Area', placeholder: 'e.g., Home visit / quote in Malviya Nagar', key: 'detail' },
    ],
  };
}
