import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';

interface TrialLead {
  slug: string;
  vercelName: string;
  name: string;
  niche: string;
  city: string;
  phone: string; // 12 digits e.g. 916376615428
  websiteStatus: string;
  existingLink: string;
}

const LEADS: TrialLead[] = [
  { slug: 'coffee-break-jaipur', vercelName: 'coffee-break-jaipur-trial', name: 'Coffee Break', niche: 'Hospitality / Cafe', city: 'Jaipur, Rajasthan', phone: '916376615428', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'atithiya-jaipur', vercelName: 'atithiya-jaipur-trial', name: 'Atithiya', niche: 'Hospitality / Restaurant', city: 'Jaipur, Rajasthan', phone: '918290405434', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: '4th-street-cafe-delhi', vercelName: 'fourth-street-cafe-trial', name: '4th Street Cafe', niche: 'Hospitality / Cafe', city: 'Delhi, Delhi', phone: '919990243628', websiteStatus: 'SOCIAL_ONLY', existingLink: 'https://www.instagram.com/cafe4thstreet/' },
  { slug: 'ssongchee-cafe-delhi', vercelName: 'ssongchee-cafe-trial', name: 'Ssongchee - Korea Bings Cafe', niche: 'Hospitality / Cafe', city: 'New Delhi, Delhi', phone: '919958474381', websiteStatus: 'SOCIAL_ONLY', existingLink: 'https://www.zomato.com/ncr/ssongchee-korea-bings-cafe-saket-new-delhi' },
  { slug: 'rasodu-kitchen-mumbai', vercelName: 'rasodu-kitchen-trial', name: 'Rasodu - The Ethnic Kitchen', niche: 'Hospitality / Restaurant', city: 'Mumbai, Maharashtra', phone: '919167916783', websiteStatus: 'SOCIAL_ONLY', existingLink: 'https://www.swiggy.com/restaurants/rasodu-the-ethnic-kitchen-opposite-vodafone-store-malad-kan-west-mumbai-378722' },
  { slug: 'kamakhya-dental-delhi', vercelName: 'kamakhya-dental-trial', name: 'Kamakhya Dental And Implant Centre', niche: 'Healthcare / Dental', city: 'Delhi, Delhi', phone: '917217797563', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'dr-cafe-delhi', vercelName: 'dr-cafe-delhi-trial', name: 'DR Cafe', niche: 'Hospitality / Cafe', city: 'Delhi, Delhi', phone: '918882800166', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'india-coffee-house-delhi', vercelName: 'india-coffee-house-trial', name: 'India Coffee House', niche: 'Hospitality / Cafe', city: 'Delhi, Delhi', phone: '919013828749', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'dhawan-corner-delhi', vercelName: 'dhawan-corner-trial', name: 'Dhawan Corner', niche: 'Hospitality / Cafe', city: 'Delhi, Delhi', phone: '918800686870', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'hyderabad-biryani-delhi', vercelName: 'hyderabad-biryani-trial', name: 'Hyderabad Spl Chicken Biryani Point', niche: 'Hospitality / Restaurant', city: 'Delhi, Delhi', phone: '919312800032', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'gonzo-new-delhi', vercelName: 'gonzo-new-delhi-trial', name: 'Gonzo', niche: 'Hospitality / Restaurant', city: 'New Delhi, Delhi', phone: '919811926307', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'al-dijaaj-delhi', vercelName: 'al-dijaaj-delhi-trial', name: 'Al-Dijaaj', niche: 'Hospitality / Restaurant', city: 'Delhi Cantonment, Delhi', phone: '919667878145', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'brew-berry-cafe-delhi', vercelName: 'brew-berry-cafe-trial', name: 'Brew Berry Cafe', niche: 'Hospitality / Restaurant', city: 'Delhi, Delhi', phone: '918920870912', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'hira-sweets-delhi', vercelName: 'hira-sweets-delhi-trial', name: 'Hira Sweets', niche: 'Hospitality / Restaurant', city: 'New Delhi, Delhi', phone: '919773613336', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'tirumala-new-delhi', vercelName: 'tirumala-new-delhi-trial', name: 'Tirumala', niche: 'Hospitality / Restaurant', city: 'New Delhi, Delhi', phone: '919354095653', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'rohini-jewellers-delhi', vercelName: 'rohini-jewellers-trial', name: 'Rohini Jewellers', niche: 'Jewellery', city: 'Delhi, Delhi', phone: '918851987586', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'cash-for-gold-delhi', vercelName: 'cash-for-gold-trial', name: 'Cash for Gold', niche: 'Jewellery', city: 'Delhi, Delhi', phone: '919953477847', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'sugandh-jems-delhi', vercelName: 'sugandh-jems-trial', name: 'Sugandh Jems And Jewelers', niche: 'Jewellery', city: 'Delhi Cantonment, Delhi', phone: '919717969879', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'glow-dent-mumbai', vercelName: 'glow-dent-mumbai-trial', name: 'Glow Dent', niche: 'Healthcare / Dental', city: 'Mumbai, Maharashtra', phone: '919820088784', websiteStatus: 'NO_WEBSITE', existingLink: '' },
  { slug: 'belle-32-mumbai', vercelName: 'belle-32-mumbai-trial', name: 'Belle 32', niche: 'Healthcare / Dental', city: 'Mumbai, Maharashtra', phone: '919819188371', websiteStatus: 'NO_WEBSITE', existingLink: '' },
];

const PALETTES = [
  { bg: '#FAF7F2', hero: '#231815', text: '#231815', accent: '#C85A32', disp: 'Fraunces', body: 'Plus Jakarta Sans', gf: 'Fraunces:wght@600;700&family=Plus+Jakarta+Sans:wght@400;600;700' },
  { bg: '#F4F7F5', hero: '#142922', text: '#142922', accent: '#D97706', disp: 'Cormorant Garamond', body: 'Inter', gf: 'Cormorant+Garamond:wght@600;700&family=Inter:wght@400;600;700' },
  { bg: '#F6F5FA', hero: '#1B1933', text: '#1B1933', accent: '#E11D48', disp: 'Syne', body: 'DM Sans', gf: 'Syne:wght@600;700&family=DM+Sans:wght@400;600;700' },
  { bg: '#FFFBF5', hero: '#2E1F27', text: '#2E1F27', accent: '#0D9488', disp: 'Playfair Display', body: 'Outfit', gf: 'Playfair+Display:wght@600;700&family=Outfit:wght@400;600;700' },
  { bg: '#F5F7F9', hero: '#0F2942', text: '#0F2942', accent: '#D4652F', disp: 'Bricolage Grotesque', body: 'Work Sans', gf: 'Bricolage+Grotesque:wght@600;700&family=Work+Sans:wght@400;600;700' },
  { bg: '#F3F8F8', hero: '#0F3033', text: '#0F3033', accent: '#059669', disp: 'DM Serif Display', body: 'Plus Jakarta Sans', gf: 'DM+Serif+Display&family=Plus+Jakarta+Sans:wght@400;600;700' },
  { bg: '#FAF6F0', hero: '#331D15', text: '#331D15', accent: '#B45309', disp: 'Space Grotesk', body: 'Lora', gf: 'Space+Grotesk:wght@600;700&family=Lora:wght@400;600' },
  { bg: '#F4F5F8', hero: '#1C2333', text: '#1C2333', accent: '#2563EB', disp: 'Bodoni Moda', body: 'Manrope', gf: 'Bodoni+Moda:wght@600;700&family=Manrope:wght@400;600;700' },
];

function nicheCopy(niche: string, name: string, city: string) {
  const n = niche.toLowerCase();
  if (n.includes('dental') || n.includes('health')) {
    return {
      badge: 'Dental & Specialist Care',
      headline: `Trusted Dental & Smile Care at ${name}`,
      sub: `Clear treatment options, clinic timings, and 1-tap WhatsApp appointment booking for patients in ${city}.`,
      cta: 'Book Appointment on WhatsApp',
      items: [
        { tag: 'Consultation', title: 'Dental Check-Up & X-Ray', desc: 'Complete oral evaluation and clear treatment plan.' },
        { tag: 'Restorative', title: 'Implants, Crowns & Root Canal', desc: 'Painless modern care with transparent step-by-step guidance.' },
        { tag: 'Cosmetic', title: 'Smile Design & Aligners', desc: 'Teeth whitening, scaling, and alignment consultations.' },
      ],
      steps: ['Pick Treatment', 'Choose Slot on WhatsApp', 'Visit Clinic'],
    };
  }
  if (n.includes('jewel')) {
    return {
      badge: 'Fine Jewellery & Bullion',
      headline: `Timeless Collections & Transparent Trust — ${name}`,
      sub: `Mobile-ready showcase, hallmark assurance, and direct WhatsApp enquiries for shoppers in ${city}.`,
      cta: 'Enquire on WhatsApp',
      items: [
        { tag: 'Bridal & Festive', title: 'Gold, Diamond & Bridal Sets', desc: 'Curated showroom collections with hallmark assurance.' },
        { tag: 'Daily Wear', title: 'Rings, Chains & Gifting', desc: 'Lightweight everyday pieces and custom sizing.' },
        { tag: 'Valuation / Custom', title: 'Custom Orders & Showroom Visit', desc: 'Book a private viewing or ask about exchange/valuation.' },
      ],
      steps: ['Browse Collection', 'Message on WhatsApp', 'Visit Showroom'],
    };
  }
  return {
    badge: n.includes('cafe') ? 'Cafe & Beverages' : 'Restaurant & Dining',
    headline: `Fresh Flavors & Direct Table Booking at ${name}`,
    sub: `Browse menu highlights, reserve a table, or send direct takeaway requests in ${city}—zero app commission.`,
    cta: 'Reserve / Order on WhatsApp',
    items: [
      { tag: 'Signature', title: 'House Specials & Combos', desc: 'Freshly prepared signature dishes and beverages.' },
      { tag: 'Takeaway', title: 'Direct WhatsApp Takeaway', desc: 'Skip third-party markups with direct pickup orders.' },
      { tag: 'Dine-In', title: 'Table & Group Reservations', desc: 'Reserve a table for family or friends in 10 seconds.' },
    ],
    steps: ['Pick Dishes or Table', 'Tap WhatsApp', 'Enjoy at ' + name],
  };
}

function esc(s: string) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const OUT_ROOT = path.resolve('..', 'Client_Previews');

for (let idx = 0; idx < LEADS.length; idx += 1) {
  const lead = LEADS[idx];
  const pal = PALETTES[idx % PALETTES.length];
  const copy = nicheCopy(lead.niche, lead.name, lead.city);
  const dir = path.join(OUT_ROOT, lead.slug);
  fs.mkdirSync(dir, { recursive: true });

  const itemsJson = JSON.stringify(copy.items);
  const safeNameJs = lead.name.replace(/'/g, "\\'");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(lead.name)} — 28-Day Free Trial Demo | ${esc(lead.city)}</title>
  <meta name="robots" content="noindex, nofollow" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=${pal.gf}&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { font-family: '${pal.body}', system-ui, sans-serif; background: ${pal.bg}; color: ${pal.text}; }
    h1, h2, h3, .font-display { font-family: '${pal.disp}', Georgia, serif; }
  </style>
</head>
<body class="pb-20 sm:pb-0">
  <div style="background:${pal.hero}" class="border-b border-white/15 px-4 py-2.5 text-xs text-white/95 sm:text-sm">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
      <p>✦ <strong>28-Day Free Trial Demo</strong> built for <strong>${esc(lead.name)}</strong> by Mohit Lakhara. Use free for 28 days—pay only when you expand or customize.</p>
      <a href="https://wa.me/917850056228?text=${encodeURIComponent(`Hi Mohit, I'm from ${lead.name} — saw our 28-day free trial site and want to customize/activate it.`)}" target="_blank" rel="noreferrer" style="background:${pal.accent}" class="rounded-lg px-3 py-1 text-xs font-bold text-white">Customize / Expand</a>
    </div>
  </div>
  <header class="sticky top-0 z-30 border-b border-black/10 bg-white/95 backdrop-blur-md">
    <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
      <div>
        <p class="font-display text-lg font-bold">${esc(lead.name)}</p>
        <p class="text-xs opacity-75">📍 ${esc(lead.city)}</p>
      </div>
      <div class="flex items-center gap-2">
        <a href="tel:+${lead.phone}" class="hidden min-h-[42px] items-center rounded-xl border border-black/20 px-3.5 py-2 text-sm font-semibold sm:inline-flex">Call</a>
        <a href="#quick-book" style="background:${pal.hero}" class="inline-flex min-h-[42px] items-center rounded-xl px-4 py-2 text-sm font-semibold text-white">Enquire Now</a>
      </div>
    </div>
  </header>

  <section style="background:${pal.hero}" class="px-4 py-12 text-white sm:px-6 sm:py-16">
    <div class="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-12">
      <div class="lg:col-span-7">
        <span class="inline-block rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider">${esc(copy.badge)}</span>
        <h1 class="mt-4 text-3xl font-bold leading-tight sm:text-5xl">${esc(copy.headline)}</h1>
        <p class="mt-4 max-w-xl text-base text-white/85">${esc(copy.sub)}</p>
        <div class="mt-6 flex flex-wrap gap-3">
          <a href="#quick-book" style="background:${pal.accent}" class="inline-flex min-h-[48px] items-center rounded-xl px-5 py-3 text-sm font-bold text-white">${esc(copy.cta)}</a>
          <a href="#offerings" class="inline-flex min-h-[48px] items-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white">View Offerings →</a>
        </div>
        <p class="mt-3 text-xs text-white/75">✓ Fast mobile load · Direct WhatsApp · ${esc(lead.city)}</p>
      </div>
      <div id="quick-book" class="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-md lg:col-span-5 sm:p-6">
        <p class="text-xs font-bold uppercase tracking-wider text-amber-300">1-Tap WhatsApp Request</p>
        <div class="mt-3 space-y-3">
          <input id="cust-name" type="text" placeholder="Your Name" class="w-full rounded-xl border border-white/20 bg-black/30 px-3 py-2.5 text-sm text-white placeholder:text-white/50" />
          <select id="cust-slot" class="w-full rounded-xl border border-white/20 bg-black/40 px-3 py-2.5 text-sm text-white">
            <option>Today Evening</option><option>Tomorrow Morning</option><option>This Weekend</option><option>Just Enquiring</option>
          </select>
          <p id="picked-note" class="hidden rounded-lg bg-emerald-500/20 px-3 py-2 text-xs text-emerald-200"></p>
          <a id="wa-btn" href="https://wa.me/${lead.phone}" target="_blank" rel="noreferrer" style="background:${pal.accent}" class="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-bold text-white">Send on WhatsApp</a>
        </div>
      </div>
    </div>
  </section>

  <section class="border-b border-black/10 bg-white px-4 py-4 sm:px-6">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-xs font-medium sm:text-sm">
      <span>★ Google Reviews &amp; Rating Slot [Add ${esc(lead.name)}'s Verified Rating]</span>
      <span>${lead.existingLink ? `<a href="${esc(lead.existingLink)}" target="_blank" rel="noreferrer" class="underline font-semibold">Current Social / Listing ↗</a>` : `Serving ${esc(lead.city)}`}</span>
    </div>
  </section>

  <section id="offerings" class="mx-auto max-w-6xl px-4 py-12 sm:px-6">
    <p style="color:${pal.accent}" class="text-xs font-bold uppercase tracking-wider">What We Offer (Concept Placeholders)</p>
    <h2 class="mt-1 text-2xl font-bold sm:text-3xl">Services &amp; Highlights</h2>
    <div id="items-grid" class="mt-6 grid gap-4 md:grid-cols-3"></div>
  </section>

  <section class="border-y border-black/10 bg-white px-4 py-12 sm:px-6">
    <div class="mx-auto max-w-6xl">
      <h2 class="text-2xl font-bold">Customer Reviews &amp; Social Proof Slots</h2>
      <div class="mt-5 grid gap-4 md:grid-cols-3">
        <div class="rounded-2xl border border-dashed border-black/20 p-5 text-sm">★★★★★<p class="mt-2 italic opacity-75">"[Verified Google review #1 from ${esc(lead.name)}]"</p></div>
        <div class="rounded-2xl border border-dashed border-black/20 p-5 text-sm">★★★★★<p class="mt-2 italic opacity-75">"[Verified Google review #2 from ${esc(lead.name)}]"</p></div>
        <div class="rounded-2xl border border-dashed border-black/20 p-5 text-sm">📷<p class="mt-2 italic opacity-75">"[Real photo / Instagram post slot]"</p></div>
      </div>
    </div>
  </section>

  <section class="mx-auto max-w-6xl px-4 py-12 sm:px-6">
    <h2 class="text-2xl font-bold">How It Works</h2>
    <div class="mt-5 grid gap-4 sm:grid-cols-3">
      ${copy.steps.map((s, i) => `<div class="rounded-2xl border border-black/10 bg-white p-5"><span style="color:${pal.accent}" class="font-mono text-xs font-bold">0${i + 1}</span><h3 class="mt-1 font-bold">${esc(s)}</h3></div>`).join('')}
    </div>
  </section>

  <footer class="border-t border-black/10 bg-white px-4 py-6 text-center text-xs opacity-75">
    28-Day Free Trial Demo prepared for <strong>${esc(lead.name)}</strong> (${esc(lead.city)}) by <a href="https://mohitlakhara.vercel.app" class="font-semibold underline">Mohit Lakhara</a>
  </footer>
  <div class="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-black/10 bg-white p-3 sm:hidden">
    <a href="tel:+${lead.phone}" class="flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-black/20 text-sm font-semibold">Call</a>
    <a href="#quick-book" style="background:${pal.accent}" class="flex min-h-[44px] flex-1 items-center justify-center rounded-xl text-sm font-bold text-white">WhatsApp</a>
  </div>
  <script>
    const items = ${itemsJson};
    const picked = new Set();
    const grid = document.getElementById('items-grid');
    const note = document.getElementById('picked-note');
    const nameEl = document.getElementById('cust-name');
    const slotEl = document.getElementById('cust-slot');
    const waBtn = document.getElementById('wa-btn');
    function sync() {
      const arr = Array.from(picked);
      if (arr.length) { note.classList.remove('hidden'); note.textContent = 'Selected: ' + arr.join(', '); }
      else { note.classList.add('hidden'); }
      const msg = 'Hi ${safeNameJs}, ' + (nameEl.value.trim() ? "I'm " + nameEl.value.trim() + '. ' : '') + 'Enquiry (' + slotEl.value + ')' + (arr.length ? ' for: ' + arr.join(', ') : '') + '.';
      waBtn.href = 'https://wa.me/${lead.phone}?text=' + encodeURIComponent(msg);
    }
    function render() {
      grid.innerHTML = items.map(it => {
        const s = picked.has(it.title);
        return '<div class="flex flex-col justify-between rounded-2xl border bg-white p-5 ' + (s ? 'border-emerald-600 ring-1 ring-emerald-600' : 'border-black/10') + '"><div><span style="color:${pal.accent}" class="text-xs font-bold uppercase">' + it.tag + '</span><h3 class="mt-2 text-lg font-bold">' + it.title + '</h3><p class="mt-1 text-sm opacity-80">' + it.desc + '</p></div><button onclick="tog(\\'' + it.title.replace(/'/g, "\\\\'") + '\\')" class="mt-4 w-fit rounded-lg border border-black/15 px-3 py-1.5 text-xs font-semibold">' + (s ? '✓ Selected' : '+ Select') + '</button></div>';
      }).join('');
      sync();
    }
    window.tog = (t) => { picked.has(t) ? picked.delete(t) : picked.add(t); render(); };
    [nameEl, slotEl].forEach(el => el.addEventListener('input', sync));
    render();
  </script>
</body>
</html>`;

  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
}
console.log('Generated all 20 standalone trial sites in', OUT_ROOT);
