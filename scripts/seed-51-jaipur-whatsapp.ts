import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { makeBrandSlug } from '../lib/prospects/helpers';

const prisma = new PrismaClient();

interface LocalLead {
  businessName: string;
  niche: string;
  area: string;
  phone: string; // E.164 digits without + e.g. 919352057026
  website: string;
  verifiedProblem: string;
  messageBody: (trackUrl: string) => string;
}

const BANNED_BUZZWORDS = [
  'delve',
  'elevate',
  'leverage',
  'synergy',
  'tapestry',
  'robust',
  'seamless',
  'cutting-edge',
  'tailored solutions',
  'digital presence',
  'unlock',
  'streamline',
  'comprehensive',
  'testament',
  'landscape',
  'game-changer',
  'i hope this finds you well',
];

const LOCAL_LEADS: LocalLead[] = [
  {
    businessName: 'La Saveur French Bakers',
    niche: 'Bakery & Cafe',
    area: 'Malviya Nagar',
    phone: '919352057026',
    website: 'https://lasaveur.in',
    verifiedProblem: 'Most cake & pastry orders still go through Swiggy/Zomato commissions instead of a fast WhatsApp pre-order flow on mobile.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. I checked La Saveur French Bakers in Malviya Nagar. Most people still order via Zomato/Swiggy instead of direct WhatsApp custom cake orders. I build fast mobile sites for local bakeries (${url}). Want me to put together a quick 1-page demo for you?`,
  },
  {
    businessName: 'Kaefin Coffee Roasters',
    niche: 'Cafe & Roastery',
    area: 'Malviya Nagar',
    phone: '919889999884',
    website: 'https://www.eazydiner.com',
    verifiedProblem: '24/7 specialty coffee spot in Malviya Nagar relying on EazyDiner/Swiggy listings with no standalone menu & table booking page.',
    messageBody: (url) =>
      `Hey Kaefin team, I'm Mohit, a web developer here in Jaipur. Noticed you're open 24/7 in Malviya Nagar, but people only find your menu on EazyDiner/Swiggy. A clean mobile menu with direct WhatsApp table booking works well for cafes (${url}). Open to seeing a quick sample?`,
  },
  {
    businessName: 'Alora Cafe & Patisserie',
    niche: 'Cafe & Patisserie',
    area: 'Malviya Nagar',
    phone: '919982874391',
    website: 'https://www.swiggy.com',
    verifiedProblem: 'Pet-friendly garden cafe listed on Swiggy Dineout/District without a standalone site for weekend table & event bookings.',
    messageBody: (url) =>
      `Hi, Mohit here from Jaipur. Saw Alora Cafe's garden setup in Malviya Nagar on Dineout, but couldn't find your own site for direct table or pet-friendly event bookings. Here's my work: ${url}. Would you like a quick free mockup for Alora?`,
  },
  {
    businessName: 'Jaipur Bakers',
    niche: 'Bakery',
    area: 'Malviya Nagar',
    phone: '919088535455',
    website: 'https://www.swiggy.com',
    verifiedProblem: 'Local bakery in Sector 9 Malviya Nagar relying on Swiggy/Magicpin with no direct custom-cake WhatsApp catalog.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Looked up Jaipur Bakers in Malviya Nagar and saw you're mostly on Swiggy/Magicpin. A simple mobile catalog lets locals book custom cakes directly on WhatsApp without aggregator fees (${url}). Worth a quick 5-minute chat this week?`,
  },
  {
    businessName: 'AI Aesthetics Skin Clinic',
    niche: 'Skin & Aesthetics Clinic',
    area: 'C-Scheme',
    phone: '918169308873',
    website: 'https://ai-aesthetics.in',
    verifiedProblem: 'C-Scheme skin clinic where high-intent HydraFacial/laser leads have to hunt for consultation booking on mobile.',
    messageBody: (url) =>
      `Hi, I'm Mohit, a developer based in Jaipur. I checked AI Aesthetics in C-Scheme. Great treatments, though booking a skin consult on phone takes a few extra taps. I build fast clinic booking pages (${url}). Can I share a quick improvement idea?`,
  },
  {
    businessName: 'Tapri Central',
    niche: 'Cafe & Rooftop',
    area: 'C-Scheme',
    phone: '919950966667',
    website: 'https://www.eazydiner.com',
    verifiedProblem: 'Iconic C-Scheme rooftop cafe with massive tourist & local traffic, but reservations/menu live mostly on third-party apps.',
    messageBody: (url) =>
      `Hi Tapri team, Mohit here from Jaipur. Tapri Central is a C-Scheme staple, yet most visitors still land on EazyDiner or Zomato instead of an official menu and waitlist page. Here's my portfolio: ${url}. Would you be open to a quick concept?`,
  },
  {
    businessName: 'Cafe Auberge',
    niche: 'Cafe & Kitchen',
    area: 'Civil Lines',
    phone: '919654459062',
    website: 'https://cafeauberge.in',
    verifiedProblem: 'Bungalow cafe in Civil Lines where mobile visitors could convert faster with one-tap WhatsApp table reservations.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Checked out Cafe Auberge in Civil Lines. Love the bungalow vibe, though mobile visitors don't get an instant one-tap WhatsApp table booking flow. My work: ${url}. Happy to send over a quick mobile layout idea if you'd like.`,
  },
  {
    businessName: 'Cafe White Sage',
    niche: 'Vegan & Veg Cafe',
    area: 'Civil Lines',
    phone: '919116135108',
    website: 'https://magicpin.in',
    verifiedProblem: 'Popular farm-to-table cafe in Civil Lines found mainly via Magicpin/EazyDiner rather than a fast standalone menu site.',
    messageBody: (url) =>
      `Hey Cafe White Sage team, Mohit here from Jaipur. Noticed you're big on Instagram and Magicpin in Civil Lines, but don't have a clean standalone menu + WhatsApp booking page. Here's what I build: ${url}. Want to see a quick demo for White Sage?`,
  },
  {
    businessName: 'Curious Life Coffee Roasters',
    niche: 'Specialty Coffee',
    area: 'C-Scheme',
    phone: '917988784356',
    website: 'https://www.instagram.com',
    verifiedProblem: 'Well-known C-Scheme roastery where bean orders and cafe info rely heavily on Instagram and dining guides.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Big fan of Curious Life in C-Scheme. Noticed most people discover your beans and menu through Instagram or third-party blogs rather than a fast direct order page (${url}). Open to a quick chat about a lightweight site?`,
  },
  {
    businessName: 'Jaipur Skin & Cosmetic Centre',
    niche: 'Dermatology Clinic',
    area: 'Malviya Nagar',
    phone: '919314504047',
    website: 'https://jaipurmedicaldirectory.com',
    verifiedProblem: 'Established Malviya Nagar skin clinic listed mainly on medical directories without a dedicated patient appointment site.',
    messageBody: (url) =>
      `Hello Doctor, I'm Mohit from Jaipur. Found Jaipur Skin & Cosmetic Centre in Siddharth Nagar on medical directories, but couldn't see a standalone site for patients to book slots directly. Here's my work: ${url}. Would a simple appointment page help?`,
  },
  {
    businessName: 'Beauty Zone Jaipur',
    niche: 'Salon & Makeup Studio',
    area: 'Vaishali Nagar',
    phone: '919950019014',
    website: 'https://beautyzonejaipur.com',
    verifiedProblem: 'Vaishali Nagar salon & bridal studio where bridal package inquiries can convert better with a cleaner mobile gallery + WhatsApp booking.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Saw Beauty Zone's bridal and salon services in Vaishali Nagar. A faster mobile lookbook with direct WhatsApp bridal slot booking usually lifts inquiries (${url}). Want me to share a quick sample layout?`,
  },
  {
    businessName: 'The Headman Salon',
    niche: 'Unisex Salon',
    area: 'Vaishali Nagar',
    phone: '918824817443',
    website: 'https://theheadmansalon.com',
    verifiedProblem: 'Gandhi Path salon in Vaishali Nagar that could streamline repeat haircut/grooming bookings via a faster mobile WhatsApp flow.',
    messageBody: (url) =>
      `Hey Headman Salon team, Mohit here from Jaipur. Checked your Gandhi Path listing in Vaishali Nagar. If you ever want a faster mobile service menu with 1-tap WhatsApp slot booking, here's my portfolio: ${url}. Worth a quick look?`,
  },
  {
    businessName: 'Jaipur Interiors',
    niche: 'Interior Design',
    area: 'Vaishali Nagar',
    phone: '919001361199',
    website: 'https://jaipurinteriors.com',
    verifiedProblem: 'Vaishali Nagar interior & modular kitchen firm where showcasing before/after projects in a modern mobile portfolio wins higher-ticket leads.',
    messageBody: (url) =>
      `Hi, I'm Mohit, a web developer in Jaipur. Looked at Jaipur Interiors in Vaishali Nagar. Your turnkey and modular work is solid, and a sharper mobile project gallery could bring more direct homeowner inquiries (${url}). Open to a quick 10-minute call?`,
  },
  {
    businessName: 'Chandra Design Studio',
    niche: 'Interior & Architecture',
    area: 'C-Scheme',
    phone: '918561973743',
    website: 'https://chandradesignstudio.in',
    verifiedProblem: 'C-Scheme turnkey interior & 3D studio whose visual portfolio can load faster and feel more premium on mobile screens.',
    messageBody: (url) =>
      `Hi Chandra Design Studio team, I'm Mohit from Jaipur. Checked your turnkey interior & 3D work. A faster, gallery-first mobile site makes high-budget clients reach out much quicker (${url}). Would you like to see a quick redesign concept?`,
  },
  {
    businessName: 'RK Space Interior Designers',
    niche: 'Interior Design',
    area: 'Mansarovar',
    phone: '918503070867',
    website: 'https://idbf.in',
    verifiedProblem: 'Mansarovar interior firm listed mainly on local directories without a dedicated portfolio site to show completed rooms.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Saw RK Space Interior Designers in Mansarovar on local directories, but couldn't find your own portfolio site to browse completed rooms. Here's my work: ${url}. Want me to build a quick 1-page sample?`,
  },
  {
    businessName: 'Seven Core Fitness',
    niche: 'Gym & Fitness',
    area: 'Malviya Nagar',
    phone: '917035857777',
    website: 'https://www.justdial.com',
    verifiedProblem: 'Malviya Nagar gym relying on directory listings without a standalone trial-pass & membership inquiry page.',
    messageBody: (url) =>
      `Hey Seven Core Fitness team, Mohit here from Jaipur. Noticed your gym in Malviya Nagar mostly shows up on directories without a direct free-trial booking page. I build fast local business sites (${url}). Interested in a quick demo?`,
  },
  {
    businessName: 'Innovana Fitness Labs',
    niche: 'Gym & Fitness Studio',
    area: 'Raja Park',
    phone: '918645322997',
    website: 'https://innovanafitnesslabs.com',
    verifiedProblem: 'Raja Park fitness studio where mobile visitors looking for membership plans could convert faster with a clean WhatsApp trial CTA.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Checked out Innovana Fitness Labs in Raja Park. Making membership plans and a 1-tap trial pass button prominent on mobile usually boosts walk-ins (${url}). Can I send a quick mockup?`,
  },
  {
    businessName: 'Petit Paris',
    niche: 'French Bakery & Patisserie',
    area: 'C-Scheme',
    phone: '918003373146',
    website: 'https://www.swiggy.com',
    verifiedProblem: 'C-Scheme French patisserie relying on Swiggy/cake aggregators instead of direct celebration cake & hamper orders.',
    messageBody: (url) =>
      `Hi Petit Paris team, I'm Mohit from Jaipur. Saw your patisserie in C-Scheme on Swiggy and cake sites, but didn't see a standalone site for direct hamper and custom cake orders (${url}). Want to see a quick 1-page preview?`,
  },
  {
    businessName: 'Your Dentist',
    niche: 'Dental Clinic',
    area: 'Malviya Nagar',
    phone: '919414510925',
    website: 'https://yourdentistjaipur.com',
    verifiedProblem: 'Malviya Nagar dental clinic near Gaurav Tower where patients on mobile need instant treatment info and 1-tap WhatsApp booking.',
    messageBody: (url) =>
      `Hello Doctor, Mohit here from Jaipur. Checked Your Dentist near Gaurav Tower. A cleaner mobile layout with instant WhatsApp slot booking makes it much easier for new patients to book (${url}). Open to a quick 5-minute chat?`,
  },
  {
    businessName: 'Teeth & More Dental Clinic',
    niche: 'Dental Clinic',
    area: 'Mansarovar',
    phone: '917976458600',
    website: 'https://teethandmore.in',
    verifiedProblem: 'Mansarovar dental clinic on Patrakar Colony Rd that can capture more local Google Maps patients with a sharper mobile booking flow.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Looked up Teeth & More in Mansarovar. You have a great location on Patrakar Colony Rd, and a faster mobile page with direct WhatsApp booking can bring more consults (${url}). Want to see a quick sample?`,
  },
  {
    businessName: 'Jaipur Dental Implants',
    niche: 'Dental & Implant Clinic',
    area: 'Mansarovar',
    phone: '919782601131',
    website: 'https://jaipurdentalimplants.com',
    verifiedProblem: 'Implant-focused clinic in Agrawal Farm where clear before/after trust signals and quick consult booking matter on phones.',
    messageBody: (url) =>
      `Hello Doctor, I'm Mohit from Jaipur. Saw Jaipur Dental Implants in Agrawal Farm. For high-trust treatments like implants, a crisp mobile site with instant WhatsApp consult booking really helps (${url}). Worth a quick chat this week?`,
  },
  {
    businessName: 'Jai Jinendra Dental Hospital',
    niche: 'Dental Hospital',
    area: 'Raja Park',
    phone: '919928998839',
    website: 'https://jaijinendradentalhospital.com',
    verifiedProblem: 'Multi-area dental hospital in Jaipur where mobile users could reach appointment booking with fewer clicks.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Checked Jai Jinendra Dental Hospital's site. A simpler, faster mobile layout with 1-tap WhatsApp booking for Raja Park & Mansarovar patients could lift appointments (${url}). Happy to share a quick concept if interested.`,
  },
  {
    businessName: 'Jewellery Shop India',
    niche: 'Jewellery Store',
    area: 'Johari Bazar',
    phone: '919664238883',
    website: 'https://jewelleryshopindia.com',
    verifiedProblem: 'Johari Bazar jeweller where international & local buyers need a cleaner mobile catalog and instant WhatsApp inquiry.',
    messageBody: (url) =>
      `Namaste, I'm Mohit from Jaipur. Looked at Jewellery Shop India in Johari Bazar. A cleaner mobile catalog with direct WhatsApp inquiry per piece makes it much easier for out-of-town buyers to order (${url}). Want to see a quick demo?`,
  },
  {
    businessName: 'Fitkariwala Gems & Jewellery',
    niche: 'Gems & Jewellery',
    area: 'Johari Bazar',
    phone: '919509712520',
    website: 'https://www.youtube.com',
    verifiedProblem: 'Johari Bazar gems & jewellery house active on YouTube/social without a dedicated mobile showcase & inquiry site.',
    messageBody: (url) =>
      `Namaste, Mohit here from Jaipur. Saw Fitkariwala Gems & Jewellery's work from Johari Bazar. Having a clean mobile showcase site alongside your videos lets buyers browse collections and message on WhatsApp directly (${url}). Interested in a quick sample?`,
  },
  {
    businessName: 'Jewels and Art Emporium',
    niche: 'Heritage Jewellery',
    area: 'MI Road',
    phone: '919166666902',
    website: 'https://jewelsandartemporium.com',
    verifiedProblem: 'MI Road heritage jewellery showroom where high-value pieces deserve a faster, luxury mobile experience.',
    messageBody: (url) =>
      `Hello, I'm Mohit from Jaipur. Checked Jewels and Art Emporium on MI Road. Your heritage pieces deserve a fast, clean mobile showcase with private WhatsApp appointment booking (${url}). Would you be open to seeing a quick redesign idea?`,
  },
  {
    businessName: 'Jaipur Jewellery House',
    niche: 'Jewellery Showroom',
    area: 'C-Scheme',
    phone: '919928477888',
    website: 'https://jaipurjewelryshop.com',
    verifiedProblem: 'Ahinsa Circle jewellery store where bridal & custom buyers benefit from a modern mobile lookbook and WhatsApp booking.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Saw Jaipur Jewellery House near Ahinsa Circle. A modern mobile lookbook with direct WhatsApp bridal appointment booking works really well for C-Scheme showrooms (${url}). Can I share a quick concept?`,
  },
  {
    businessName: 'My Physio',
    niche: 'Physiotherapy Clinic',
    area: 'Mansarovar & Malviya Nagar',
    phone: '919782468066',
    website: 'https://myphysioindia.in',
    verifiedProblem: 'Two-branch Jaipur physio clinic where patients in pain need a 1-tap branch selector + WhatsApp booking on mobile.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Checked My Physio's Mansarovar and Malviya Nagar clinics. Patients looking for physio on their phone convert fastest when they can tap a branch and book on WhatsApp in seconds (${url}). Worth a quick chat?`,
  },
  {
    businessName: 'Neuro Spine Solution',
    niche: 'Home Physiotherapy',
    area: 'Malviya Nagar',
    phone: '917014642242',
    website: 'https://neurospinesolution.com',
    verifiedProblem: 'Home-visit physiotherapy service in Malviya Nagar where families need quick trust signals and 1-tap home visit booking.',
    messageBody: (url) =>
      `Hello Doctor, Mohit here from Jaipur. Saw Neuro Spine Solution's home physio service in Malviya Nagar. A crisp mobile page with clear service areas and 1-tap WhatsApp visit booking can lift calls (${url}). Want to see a quick layout?`,
  },
  {
    businessName: 'V Care Physiotherapy & Rehabilitation Clinic',
    niche: 'Physiotherapy Clinic',
    area: 'Mansarovar',
    phone: '919587152779',
    website: 'https://vcarephysiotherapyclinic.com',
    verifiedProblem: 'New Sanganer Rd physio clinic where mobile page speed and clear appointment CTAs can bring more local Maps leads.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Checked V Care Physiotherapy in Mansarovar. A faster mobile page with clear treatment cards and direct WhatsApp booking helps turn Maps searches into clinic visits (${url}). Open to a quick demo?`,
  },
  {
    businessName: 'Dr. Ashish Yadav Physiotherapy',
    niche: 'Physiotherapy Clinic',
    area: 'Malviya Nagar',
    phone: '919413779608',
    website: 'https://drashishyadavphysio.com',
    verifiedProblem: 'Malviya Nagar physio practice where an updated mobile UI and instant WhatsApp slot booking can improve patient trust.',
    messageBody: (url) =>
      `Hello Dr. Ashish, I'm Mohit from Jaipur. Looked at your physiotherapy site in Malviya Nagar. A cleaner mobile design with direct WhatsApp appointment booking usually converts way better (${url}). Happy to send a quick free concept if you'd like.`,
  },
  {
    businessName: 'Khanna Opticals',
    niche: 'Optical Store',
    area: 'Vaishali Nagar',
    phone: '919782228866',
    website: 'https://merajaipur.com',
    verifiedProblem: 'Amrapali Circle optical store listed on local directories without its own site for frame catalogs & eye-test booking.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Saw Khanna Opticals near Amrapali Circle on local listings, but couldn't find your own website. A simple mobile page for frame styles and WhatsApp eye-test booking works great (${url}). Interested in a quick sample?`,
  },
  {
    businessName: 'ACE Institute',
    niche: 'Coaching Institute',
    area: 'Tonk Road / Gopalpura',
    phone: '919414065168',
    website: 'https://acewelcome.in',
    verifiedProblem: 'Gopalpura Mod coaching institute where students on mobile need fast batch schedules, fee inquiry, and WhatsApp counseling.',
    messageBody: (url) =>
      `Hi ACE Institute team, Mohit here from Jaipur. Checked your Gopalpura Mod listing. Students checking batches on their phones respond fast to a clean mobile batch schedule + WhatsApp counseling button (${url}). Worth a quick look?`,
  },
  {
    businessName: 'SHIVRAMA Institute of Learning & Studies',
    niche: 'Coaching Institute',
    area: 'Mansarovar',
    phone: '919950846686',
    website: 'https://www.justdial.com',
    verifiedProblem: 'Mansarovar learning institute relying on third-party listings without a dedicated course & admission inquiry page.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Found SHIVRAMA Institute in Mansarovar on listings, but didn't see a standalone site for course details and admission inquiries. Here's my work: ${url}. Would you like to see a quick demo page?`,
  },
  {
    businessName: 'VehiClean',
    niche: 'Car Detailing & Wash',
    area: 'Heerapura / 200 Ft Bypass',
    phone: '919799026173',
    website: 'https://vehiclean.in',
    verifiedProblem: 'Doorstep car wash & PPF studio where car owners want instant package pricing and 1-tap WhatsApp slot booking on mobile.',
    messageBody: (url) =>
      `Hey VehiClean team, I'm Mohit from Jaipur. Checked your doorstep wash and PPF services. Car owners book way faster when packages and a 1-tap WhatsApp slot picker sit right at the top on mobile (${url}). Want to see a quick idea?`,
  },
  {
    businessName: 'Uncle Car Washer',
    niche: 'Doorstep Car Wash',
    area: 'Jaipur',
    phone: '917232956640',
    website: 'https://unclecarwasher.com',
    verifiedProblem: 'Doorstep detailing service where a sharper mobile package comparison + WhatsApp booking flow can boost repeat bookings.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Looked at Uncle Car Washer's doorstep detailing site. A cleaner mobile package breakdown with 1-tap WhatsApp booking can turn more visitors into repeat bookings (${url}). Open to a quick 5-minute chat?`,
  },
  {
    businessName: 'The Detailing Mafia Vaishali Nagar',
    niche: 'Car Detailing Studio',
    area: 'Vaishali Nagar',
    phone: '917891464646',
    website: 'https://thedetailingmafia.com',
    verifiedProblem: 'Vaishali Nagar PPF & ceramic studio where a dedicated local landing page with direct WhatsApp quotes converts better than a generic national page.',
    messageBody: (url) =>
      `Hi Vaishali Nagar team, Mohit here from Jaipur. A dedicated local page showing your Vaishali Nagar PPF & ceramic work with direct WhatsApp quotes usually converts better than a generic national link (${url}). Want to see a quick sample?`,
  },
  {
    businessName: 'Detailing Cartel',
    niche: 'Car Detailing Studio',
    area: 'Mansarovar',
    phone: '919352054392',
    website: 'https://detailingcartel.in',
    verifiedProblem: 'Mansarovar PPF & wrap studio on New Sanganer Rd where a fast mobile gallery + WhatsApp quote button drives high-ticket leads.',
    messageBody: (url) =>
      `Hey Detailing Cartel team, I'm Mohit from Jaipur. Checked your Mansarovar studio on New Sanganer Rd. A fast mobile before/after wrap gallery with instant WhatsApp quote booking works really well (${url}). Worth a quick look?`,
  },
  {
    businessName: 'Sweet Caterers',
    niche: 'Wedding & Event Catering',
    area: 'C-Scheme',
    phone: '919829062236',
    website: 'https://sweetcaterers.com',
    verifiedProblem: 'C-Scheme wedding caterer listed on IndiaMART where families planning events look for a clean mobile menu & tasting booking.',
    messageBody: (url) =>
      `Namaste, I'm Mohit from Jaipur. Saw Sweet Caterers' Rajasthani wedding catering in C-Scheme. Families shortlisting caterers love a clean mobile menu showcase with direct WhatsApp tasting inquiries (${url}). Can I share a quick concept?`,
  },
  {
    businessName: 'Dark Ink Tattoo Jaipur',
    niche: 'Tattoo & Piercing Studio',
    area: 'Vaishali Nagar',
    phone: '919602792414',
    website: 'https://magicpin.in',
    verifiedProblem: 'Nursery Circle tattoo studio relying on Magicpin/social with no standalone artist portfolio & custom tattoo booking site.',
    messageBody: (url) =>
      `Hey Dark Ink team, Mohit here from Jaipur. Saw your studio near Nursery Circle on Magicpin, but couldn't find a standalone portfolio site for your tattoo work and bookings (${url}). Want me to put together a quick 1-page demo?`,
  },
  {
    businessName: 'Vaastav Real Estate',
    niche: 'Real Estate & Townships',
    area: 'Mansarovar',
    phone: '919610500606',
    website: 'https://vaastavrealestate.com',
    verifiedProblem: 'Mansarovar & Ajmer Rd property firm where buyers on mobile need fast project cards and 1-tap WhatsApp site-visit booking.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Checked Vaastav Real Estate in Mansarovar. Buyers browsing JDA plots on their phone book site visits much faster with clean project cards and 1-tap WhatsApp scheduling (${url}). Open to a quick chat?`,
  },
  {
    businessName: 'Vastu Vidya Vaishali Nagar',
    niche: 'Vastu Consultancy',
    area: 'Vaishali Nagar',
    phone: '919375309055',
    website: 'https://vastuvidyamaanpatii.com',
    verifiedProblem: 'Vaishali Nagar Vastu consultant where homeowners & builders benefit from a cleaner mobile consultation booking flow.',
    messageBody: (url) =>
      `Namaste, I'm Mohit from Jaipur. Saw your Vastu consultancy near Amrapali Circle. A clean, calm mobile site with clear residential/commercial audit packages and WhatsApp booking builds instant trust (${url}). Want to see a quick sample?`,
  },
  {
    businessName: 'Xpression Florist & Gift Shop',
    niche: 'Florist & Gifts',
    area: 'C-Scheme',
    phone: '919928909201',
    website: 'https://merajaipur.com',
    verifiedProblem: 'Jamnalal Bajaj Marg florist listed on directories without a fast same-day bouquet WhatsApp ordering page.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Saw Xpression Florist in C-Scheme on local listings, but didn't see a direct site for same-day bouquet orders. A simple mobile catalog with WhatsApp checkout works great (${url}). Interested in a quick demo?`,
  },
  {
    businessName: 'Salt Fitness Pilates & Yoga',
    niche: 'Pilates & Yoga Studio',
    area: 'C-Scheme',
    phone: '919929935774',
    website: 'https://saltfitness.in',
    verifiedProblem: 'C-Scheme reformer pilates studio where class schedules and trial bookings on mobile can feel even more boutique and effortless.',
    messageBody: (url) =>
      `Hi Salt Fitness team, I'm Mohit from Jaipur. Love your reformer pilates setup in C-Scheme. A clean mobile class schedule with 1-tap WhatsApp trial booking can boost studio signups (${url}). Would you like to see a quick layout idea?`,
  },
  {
    businessName: 'Swadhyaya Yog Shala',
    niche: 'Yoga & Meditation',
    area: 'C-Scheme',
    phone: '918559991257',
    website: 'https://yogapositions.co.in',
    verifiedProblem: 'C-Scheme yoga shala listed on directories without a calm standalone site for batch timings and trial class signups.',
    messageBody: (url) =>
      `Namaste, Mohit here from Jaipur. Saw Swadhyaya Yog Shala on Gautam Marg, but couldn't find a standalone site for your batch timings and trial classes. Here's my work: ${url}. Happy to build a quick 1-page preview if you'd like.`,
  },
  {
    businessName: 'Aadiyog',
    niche: 'Yoga Studio',
    area: 'Malviya Nagar',
    phone: '919414576046',
    website: 'https://gymqor.com',
    verifiedProblem: 'Malviya Nagar yoga studio near Jawahar Circle relying on directory listings without its own class & retreat booking site.',
    messageBody: (url) =>
      `Namaste, I'm Mohit from Jaipur. Found Aadiyog behind Fortis Hospital on fitness directories, but didn't see your own site for Hatha/Vinyasa batch timings (${url}). Would you be open to seeing a quick 1-page demo?`,
  },
  {
    businessName: 'Buskers Dance Institute',
    niche: 'Dance Studio',
    area: 'Malviya Nagar',
    phone: '917023555666',
    website: 'https://www.justdial.com',
    verifiedProblem: 'Malviya Nagar dance institute relying on classifieds/directories without a clean batch & wedding choreography booking page.',
    messageBody: (url) =>
      `Hi Buskers team, I'm Mohit from Jaipur. Saw your Malviya Nagar dance classes on local listings, but couldn't find a clean site for batch timings and wedding choreography inquiries (${url}). Want me to send a quick sample?`,
  },
  {
    businessName: 'Modular Rasoi',
    niche: 'Modular Kitchens',
    area: 'Vaishali Nagar',
    phone: '919828076222',
    website: 'https://modularrasoi.com',
    verifiedProblem: 'Chitrakoot Main Rd modular kitchen showroom where a faster mobile gallery and 1-tap WhatsApp quote calculator drives showroom visits.',
    messageBody: (url) =>
      `Hi Modular Rasoi team, Mohit here from Jaipur. Checked your Vaishali Nagar kitchen showroom. Homeowners comparing modular kitchens on mobile convert well with a fast project gallery + WhatsApp estimate button (${url}). Worth a quick chat?`,
  },
  {
    businessName: 'Modular Kitchen Store',
    niche: 'Modular Kitchens',
    area: 'Vaishali Nagar',
    phone: '916378084653',
    website: 'https://modularkitchenstore.com',
    verifiedProblem: 'Gandhi Path W modular kitchen store near Mall of Jaipur that can convert more local footfall with a sharper mobile showcase.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Saw Modular Kitchen Store near Mall of Jaipur on Gandhi Path. A crisp mobile lookbook with direct WhatsApp showroom visit booking usually brings more serious buyers (${url}). Interested in a quick concept?`,
  },
  {
    businessName: 'Jaipur Diagnostic Center',
    niche: 'Diagnostics & Pathology',
    area: 'Vaishali Nagar',
    phone: '918058790981',
    website: 'https://jaipurmedicaldirectory.com',
    verifiedProblem: 'Amrapali Marg diagnostic lab listed on medical directories without a direct home-sample-collection WhatsApp booking page.',
    messageBody: (url) =>
      `Hi, I'm Mohit from Jaipur. Found Jaipur Diagnostic Center on Amrapali Marg via medical directories, but couldn't see a direct site for patients to book home sample collection on WhatsApp (${url}). Want to see a quick sample page?`,
  },
  {
    businessName: 'Vision Diagnostic Centre',
    niche: 'Diagnostics & Pathology',
    area: 'Malviya Nagar',
    phone: '919001896916',
    website: 'https://visiondiagnosticcentre.com',
    verifiedProblem: 'Pradhan Marg diagnostic lab where mobile users looking for test packages & home pickup need a faster 1-tap WhatsApp flow.',
    messageBody: (url) =>
      `Hi Vision Diagnostic team, Mohit here from Jaipur. Checked your Pradhan Marg centre. Patients on mobile book home sample pickups much faster when test packages and WhatsApp booking sit front and center (${url}). Open to a quick chat?`,
  },
  {
    businessName: 'Rajasthan Eye Hospital',
    niche: 'Eye Hospital & LASIK',
    area: 'Jawahar Nagar / Raja Park',
    phone: '919314490120',
    website: 'https://rajasthaneyehospital.com',
    verifiedProblem: 'Flagship eye & LASIK hospital near Raja Park where mobile visitors can book consultations faster with a streamlined WhatsApp flow.',
    messageBody: (url) =>
      `Hello Doctor, I'm Mohit from Jaipur. Checked Rajasthan Eye Hospital near Raja Park. For LASIK and cataract inquiries, a faster mobile flow with instant WhatsApp appointment booking improves patient conversions (${url}). Happy to share a quick idea.`,
  },
];

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function validateHumanized(name: string, text: string) {
  const wc = wordCount(text);
  if (wc >= 80) {
    throw new Error(`Message for "${name}" is ${wc} words (must be < 80).`);
  }
  if (text.includes('—') || text.includes('--')) {
    throw new Error(`Message for "${name}" contains em-dash.`);
  }
  const lower = text.toLowerCase();
  for (const buzz of BANNED_BUZZWORDS) {
    if (lower.includes(buzz)) {
      throw new Error(`Message for "${name}" contains banned buzzword "${buzz}".`);
    }
  }
}

function csvEscape(val: string): string {
  const s = val.replace(/\r?\n/g, ' ');
  return `"${s.replace(/"/g, '""')}"`;
}

async function main() {
  const existingAll = await prisma.prospect.findMany({
    select: { id: true, businessName: true, normalizedDomain: true, publicContactRoute: true },
  });

  const existingPhones = new Set<string>();
  const existingNames = new Set<string>();
  const existingDomains = new Set<string>();

  for (const row of existingAll) {
    existingNames.add(row.businessName.toLowerCase().trim());
    existingDomains.add(row.normalizedDomain.toLowerCase().trim());
    const digits = row.publicContactRoute.replace(/\D/g, '');
    if (digits.length >= 10) {
      existingPhones.add(digits.slice(-10));
    }
  }

  let createdCount = 0;
  let skippedCount = 0;
  const csvRows: string[] = [
    'Index,Business Name,Niche,Area,Phone,Word Count,Status,Tracked Link,WhatsApp Message,Click-to-Chat URL',
  ];

  for (let i = 0; i < LOCAL_LEADS.length; i++) {
    const item = LOCAL_LEADS[i];
    const slug = makeBrandSlug(item.businessName);
    const normalizedDomain = `${slug}.jaipur.local`;
    const last10 = item.phone.slice(-10);

    const isDup =
      existingNames.has(item.businessName.toLowerCase().trim()) ||
      existingDomains.has(normalizedDomain) ||
      existingPhones.has(last10);

    const slugExists = await prisma.prospectLink.findUnique({ where: { slug } });
    const finalSlug = slugExists ? `${slug}-${(i + 1).toString(36)}` : slug;
    const trackUrl = `https://mohitlakhara.vercel.app/go/${finalSlug}`;
    const msg = item.messageBody(trackUrl);

    validateHumanized(item.businessName, msg);

    const waUrl = `https://wa.me/${item.phone}?text=${encodeURIComponent(msg)}`;
    const wc = wordCount(msg);

    if (isDup) {
      skippedCount++;
      console.log(`SKIPPED (duplicate): ${item.businessName}`);
      continue;
    }

    await prisma.prospect.create({
      data: {
        businessName: item.businessName,
        officialWebsite: item.website,
        normalizedDomain,
        niche: `${item.niche} (Jaipur)`,
        location: `${item.area}, Jaipur`,
        sourceUrl: item.website,
        evidenceDate: '2026-12-07',
        verifiedProblem: item.verifiedProblem,
        decisionMaker: `Owner / Manager (${item.businessName})`,
        publicContactRoute: `+${item.phone.slice(0, 2)} ${item.phone.slice(2)}`,
        contactVerificationStatus: 'verified_web_directory',
        serviceOffer: 'Fast Mobile Website + Direct WhatsApp Booking',
        leadScore: 82,
        scoreBreakdownJson: JSON.stringify({
          whatsappAvailable: 30,
          localJaipurFit: 25,
          websiteGap: 27,
        }),
        estimatedBudget: 'INR 12,000 - 25,000',
        confidence: 'High',
        estimatedHours: '10-16 hrs',
        status: 'Ready for Approval',
        outreachDmDraft: msg,
        outreachEmailDraft: '',
        outreachFollowUpDraft: `Hey ${item.businessName} team, just following up on my note from earlier this week. Happy to send over a quick 1-page mobile preview if helpful.`,
        nextAction: 'Approve and send WhatsApp first-touch via wa.me link.',
        notes: 'Batch 50+ Jaipur local WhatsApp outreach (2026-12-07).',
        links: {
          create: {
            slug: finalSlug,
            targetPath: '/',
            channel: 'whatsapp',
          },
        },
        activities: {
          create: {
            type: 'created',
            summary: 'Added to 50+ Jaipur WhatsApp batch (Ready for Approval)',
            channel: 'whatsapp',
          },
        },
      },
    });

    createdCount++;
    existingNames.add(item.businessName.toLowerCase().trim());
    existingDomains.add(normalizedDomain);
    existingPhones.add(last10);

    csvRows.push(
      [
        createdCount,
        csvEscape(item.businessName),
        csvEscape(item.niche),
        csvEscape(item.area),
        `+${item.phone}`,
        wc,
        'Ready for Approval',
        trackUrl,
        csvEscape(msg),
        csvEscape(waUrl),
      ].join(',')
    );
  }

  const outPath = path.join(process.cwd(), 'crm', 'whatsapp-outreach-50plus.csv');
  fs.writeFileSync(outPath, csvRows.join('\n'), 'utf8');

  console.log(`\nDONE: Created ${createdCount} new Jaipur WhatsApp prospects (skipped ${skippedCount} duplicates).`);
  console.log(`Exported click-to-send sheet: ${outPath}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
