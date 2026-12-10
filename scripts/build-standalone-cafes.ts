import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { CUSTOM_PREVIEW_PROFILES } from '../lib/prospects/customPreviewData';
import { cleanBusinessNameForOutreach, extractPhoneForWhatsApp } from '../lib/prospects/helpers';

const prisma = new PrismaClient();
const OUT_ROOT = path.resolve('..', 'Client_Previews');

const THEMES: Record<
  string,
  {
    bg: string;
    heroBg: string;
    text: string;
    accent: string;
    accentText: string;
    displayFont: string;
    bodyFont: string;
    googleUrl: string;
    vercelName: string;
  }
> = {
  themessydoorcafe: {
    bg: '#FDF8F3',
    heroBg: '#2B1B17',
    text: '#241715',
    accent: '#C85A32',
    accentText: '#C85A32',
    displayFont: 'Fraunces',
    bodyFont: 'Plus Jakarta Sans',
    googleUrl:
      'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
    vercelName: 'themessydoor-cafe-preview',
  },
  cafelazymojo: {
    bg: '#F4F7F9',
    heroBg: '#162638',
    text: '#14202E',
    accent: '#E07A2F',
    accentText: '#C25E16',
    displayFont: 'Syne',
    bodyFont: 'Inter',
    googleUrl:
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Syne:wght@600;700;800&display=swap',
    vercelName: 'cafelazymojo-preview',
  },
  themagnoliacoffeeinb: {
    bg: '#F3F6F1',
    heroBg: '#1A2B1F',
    text: '#18241B',
    accent: '#4C7C59',
    accentText: '#3A6345',
    displayFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    googleUrl:
      'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@400;500;600;700&display=swap',
    vercelName: 'themagnolia-cafe-preview',
  },
  gransaborbistro: {
    bg: '#FBF7F0',
    heroBg: '#3D1C1A',
    text: '#261413',
    accent: '#D97706',
    accentText: '#B45309',
    displayFont: 'Playfair Display',
    bodyFont: 'Outfit',
    googleUrl:
      'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap',
    vercelName: 'gransabor-bistro-preview',
  },
  kacobacafekacobacoff: {
    bg: '#F2F5F5',
    heroBg: '#113236',
    text: '#102629',
    accent: '#B45309',
    accentText: '#92400E',
    displayFont: 'Bricolage Grotesque',
    bodyFont: 'Lora',
    googleUrl:
      'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=Lora:wght@400;500;600&display=swap',
    vercelName: 'kacoba-cafe-preview',
  },
  holyguacamolejaipur: {
    bg: '#FAF9F4',
    heroBg: '#1B3B2B',
    text: '#162B20',
    accent: '#C83E4D',
    accentText: '#B02E3C',
    displayFont: 'Archivo Black',
    bodyFont: 'Work Sans',
    googleUrl:
      'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Work+Sans:wght@400;500;600;700&display=swap',
    vercelName: 'holyguacamole-jaipur-preview',
  },
};

function esc(s: string) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function main() {
  for (const [slug, profile] of Object.entries(CUSTOM_PREVIEW_PROFILES)) {
    const theme = THEMES[slug];
    const link = await prisma.prospectLink.findUnique({ where: { slug }, include: { prospect: true } });
    const businessName = link ? cleanBusinessNameForOutreach(link.prospect.businessName) : slug;
    const location = link?.prospect.location || 'Jaipur';
    const phone = extractPhoneForWhatsApp(link?.prospect.publicContactRoute || '') || '917850056228';

    const dir = path.join(OUT_ROOT, slug);
    fs.mkdirSync(dir, { recursive: true });

    const localPhotos: string[] = [];
    for (const p of profile.photos) {
      const src = path.resolve('public', p.replace(/^\//, ''));
      const fname = path.basename(p);
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(dir, fname));
        localPhotos.push('./' + fname);
      }
    }

    const catsJson = JSON.stringify(profile.categories);
    const safeJsName = businessName.replace(/'/g, "\\'");

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(businessName)} — Concept Preview | ${esc(location)}</title>
  <meta name="robots" content="noindex, nofollow" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="${theme.googleUrl}" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { font-family: '${theme.bodyFont}', system-ui, sans-serif; background: ${theme.bg}; color: ${theme.text}; }
    h1, h2, h3, .font-display { font-family: '${theme.displayFont}', Georgia, serif; }
  </style>
</head>
<body class="pb-20 sm:pb-0">
  <div style="background:${theme.heroBg}" class="border-b border-white/10 px-4 py-2.5 text-xs text-white/90 sm:text-sm">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
      <p>✦ <strong>Concept Preview</strong> prepared for <strong>${esc(businessName)}</strong> by Mohit Lakhara (not live/official).</p>
      <a href="https://wa.me/917850056228?text=${encodeURIComponent(`Hi Mohit, I viewed the preview for ${businessName} and want to take it live.`)}" target="_blank" rel="noreferrer" style="background:${theme.accent}" class="rounded-lg px-3 py-1 text-xs font-bold text-white">Take This Live</a>
    </div>
  </div>
  <header class="sticky top-0 z-30 border-b border-black/10 bg-white/95 backdrop-blur-md">
    <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
      <div>
        <p class="font-display text-xl font-bold">${esc(businessName)}</p>
        <p class="text-xs opacity-75">📍 ${esc(location)} · ${esc(profile.timings)}</p>
      </div>
      <div class="flex items-center gap-2">
        <a href="tel:+${phone}" class="hidden min-h-[42px] items-center rounded-xl border border-black/20 px-3.5 py-2 text-sm font-semibold sm:inline-flex">Call</a>
        <a href="#reserve" style="background:${theme.heroBg}" class="inline-flex min-h-[42px] items-center rounded-xl px-4 py-2 text-sm font-semibold text-white">Reserve Table</a>
      </div>
    </div>
  </header>
  <section style="background:${theme.heroBg}" class="px-4 py-12 text-white sm:px-6 sm:py-16">
    <div class="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-12">
      <div class="lg:col-span-7">
        <div class="flex flex-wrap gap-2 text-xs font-bold">
          <span class="rounded-full bg-amber-400/20 px-3 py-1 text-amber-200">★ ${esc(profile.rating)} · ${esc(profile.reviewCountLabel)}</span>
          ${profile.instagramHandle ? `<span class="rounded-full bg-white/10 px-3 py-1 text-white/90">${esc(profile.instagramHandle)}</span>` : ''}
        </div>
        <p class="mt-4 text-xs font-semibold uppercase tracking-widest text-amber-200">${esc(profile.tagline)}</p>
        <h1 class="mt-2 text-3xl font-bold leading-tight sm:text-5xl">${esc(profile.heroTitle)}</h1>
        <p class="mt-4 max-w-xl text-base text-white/85">${esc(profile.heroSubtitle)}</p>
        <div class="mt-6 flex flex-wrap gap-3">
          <a href="#reserve" style="background:${theme.accent}" class="inline-flex min-h-[48px] items-center rounded-xl px-5 py-3 text-sm font-bold text-white">Reserve on WhatsApp</a>
          <a href="#menu" class="inline-flex min-h-[48px] items-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white">Explore Menu →</a>
        </div>
        <p class="mt-3 text-xs text-white/75">✓ ${esc(profile.costForTwo)} · Zero aggregator commission</p>
      </div>
      <div class="lg:col-span-5">
        <div class="overflow-hidden rounded-3xl border border-white/15 bg-black/20 shadow-2xl">
          <img src="${localPhotos[0] || ''}" alt="${esc(businessName)}" class="h-72 w-full object-cover sm:h-96" />
        </div>
      </div>
    </div>
  </section>
  <section class="border-b border-black/10 bg-white px-4 py-4 sm:px-6">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-xs font-medium sm:text-sm">
      <span>★ <strong>${esc(profile.rating)}</strong> from ${esc(profile.reviewCountLabel)}</span>
      <span>${esc(profile.costForTwo)} · ${esc(profile.timings)}</span>
    </div>
  </section>
  <section id="menu" class="mx-auto max-w-6xl px-4 py-12 sm:px-6">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p style="color:${theme.accentText}" class="text-xs font-bold uppercase tracking-wider">Guest Favorites &amp; Menu</p>
        <h2 class="mt-1 text-2xl font-bold sm:text-3xl">Popular Picks at ${esc(businessName)}</h2>
      </div>
      <div id="cat-tabs" class="flex flex-wrap gap-2"></div>
    </div>
    <div id="cat-items" class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"></div>
  </section>
  <section class="border-y border-black/10 bg-white px-4 py-12 sm:px-6">
    <div class="mx-auto max-w-6xl">
      <h2 class="text-2xl font-bold sm:text-3xl">Real Photos &amp; Guest Reviews</h2>
      <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        ${localPhotos.map((ph, i) => `<img src="${ph}" alt="${esc(businessName)} ${i + 1}" class="h-40 w-full rounded-2xl object-cover sm:h-52" />`).join('')}
      </div>
      <div class="mt-8 grid gap-4 md:grid-cols-3">
        ${profile.reviews.map((r) => `<div class="rounded-2xl border border-black/10 bg-slate-50 p-5"><p class="text-amber-500 text-sm">★★★★★ <span class="text-xs text-slate-500">${esc(r.source)}</span></p><p class="mt-2 text-sm text-slate-700">"${esc(r.quote)}"</p><p class="mt-3 text-xs font-bold">— ${esc(r.author)}</p></div>`).join('')}
      </div>
    </div>
  </section>
  <section id="reserve" class="mx-auto max-w-3xl px-4 py-12 sm:px-6">
    <div class="rounded-3xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
      <h2 class="text-2xl font-bold">Reserve a Table or Pre-Order on WhatsApp</h2>
      <p class="mt-1 text-sm opacity-75">${esc(profile.ownerHook)}</p>
      <div class="mt-5 grid gap-3 sm:grid-cols-2">
        <input id="guest-name" type="text" placeholder="Your Name" class="rounded-xl border border-black/20 px-3 py-2.5 text-sm" />
        <select id="guest-party" class="rounded-xl border border-black/20 px-3 py-2.5 text-sm"><option>Table for 2</option><option>Table for 4</option><option>Group (6+)</option><option>Direct Takeaway</option></select>
      </div>
      <p id="picked-summary" class="mt-3 hidden rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800"></p>
      <a id="wa-reserve-btn" href="https://wa.me/${phone}" target="_blank" rel="noreferrer" style="background:${theme.accent}" class="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-bold text-white">Send Request on WhatsApp</a>
    </div>
  </section>
  <footer class="border-t border-black/10 bg-white px-4 py-6 text-center text-xs opacity-75">
    Concept preview prepared for <strong>${esc(businessName)}</strong> (${esc(location)}) by <a href="https://mohitlakhara.vercel.app" class="font-semibold underline">Mohit Lakhara</a>
  </footer>
  <div class="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-black/10 bg-white p-3 sm:hidden">
    <a href="tel:+${phone}" class="flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-black/20 text-sm font-semibold">Call</a>
    <a href="#reserve" style="background:${theme.accent}" class="flex min-h-[44px] flex-1 items-center justify-center rounded-xl text-sm font-bold text-white">Reserve</a>
  </div>
  <script>
    const cats = ${catsJson};
    let activeIdx = 0;
    const picked = new Set();
    const tabsEl = document.getElementById('cat-tabs');
    const itemsEl = document.getElementById('cat-items');
    const pickedEl = document.getElementById('picked-summary');
    const nameEl = document.getElementById('guest-name');
    const partyEl = document.getElementById('guest-party');
    const waBtn = document.getElementById('wa-reserve-btn');
    function syncWa() {
      const items = Array.from(picked);
      if (items.length) {
        pickedEl.classList.remove('hidden');
        pickedEl.textContent = 'Selected items: ' + items.join(', ');
      } else {
        pickedEl.classList.add('hidden');
      }
      const msg = 'Hi ${safeJsName}, ' + (nameEl.value.trim() ? "I'm " + nameEl.value.trim() + '. ' : '') + 'Requesting ' + partyEl.value + (items.length ? ' (Items: ' + items.join(', ') + ')' : '') + '.';
      waBtn.href = 'https://wa.me/${phone}?text=' + encodeURIComponent(msg);
    }
    function render() {
      tabsEl.innerHTML = cats.map((c, i) => '<button onclick="setCat(' + i + ')" style="' + (i === activeIdx ? 'background:${theme.heroBg};color:#fff' : 'background:#fff;border:1px solid rgba(0,0,0,0.15)') + '" class="rounded-xl px-4 py-2 text-xs font-semibold">' + c.name + '</button>').join('');
      itemsEl.innerHTML = cats[activeIdx].items.map(it => {
        const sel = picked.has(it.title);
        return '<div class="flex flex-col justify-between rounded-2xl border bg-white p-5 ' + (sel ? 'border-emerald-600 ring-1 ring-emerald-600' : 'border-black/10') + '"><div><span style="color:${theme.accentText}" class="text-xs font-bold uppercase">' + it.tag + '</span><h3 class="mt-2 text-lg font-bold">' + it.title + '</h3><p class="mt-1 text-sm opacity-80">' + it.detail + '</p></div><button onclick="togglePick(\\'' + it.title.replace(/'/g, "\\\\'") + '\\')" class="mt-4 w-fit rounded-lg border border-black/15 px-3 py-1.5 text-xs font-semibold">' + (sel ? '✓ Added' : '+ Add to Request') + '</button></div>';
      }).join('');
      syncWa();
    }
    window.setCat = (i) => { activeIdx = i; render(); };
    window.togglePick = (t) => { picked.has(t) ? picked.delete(t) : picked.add(t); render(); };
    [nameEl, partyEl].forEach(el => el.addEventListener('input', syncWa));
    render();
  </script>
</body>
</html>`;

    fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
    console.log('GENERATED:', slug, '->', theme.vercelName, '| photos:', localPhotos.length);
  }
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
