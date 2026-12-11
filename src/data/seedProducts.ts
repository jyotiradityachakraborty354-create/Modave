import type { Product } from '../types';

export const HERO_EDITORIAL_IMAGE =
  '/src/assets/images/hero_modave_atelier_1796995739449.jpg';

export const BANNER_WOMEN_IMAGE =
  '/src/assets/images/studio_women_silk_dress_1796995739422.jpg';

export const BANNER_MEN_IMAGE =
  '/src/assets/images/studio_men_wool_coat_1796995738844.jpg';

export const FALLBACK_PRODUCT_IMAGE =
  '/src/assets/images/studio_women_cashmere_knit_1796995740388.jpg';

export const SEED_PRODUCTS: Product[] = [
  // ROW 1 — FLAGSHIP PHOTOGRAPHED PIECES (All 4 categories represented in top 5)
  {
    id: 'mod-w-001',
    name: 'draped silk column dress',
    category: 'Women',
    price: 1899,
    description:
      'Cut on a subtle bias from fluid matte silk-viscose, this sleeveless column dress skims the silhouette with architectural poise and a concealed back zip.',
    fabricAndCare: [
      'Matte silk-viscose blend with fluid drape',
      'Concealed tonal rear zipper and hand-rolled neckline',
      'Dry clean or cold gentle hand wash; steam on low heat',
      'Tailored in our Mumbai atelier',
    ],
    images: ['/src/assets/images/studio_women_silk_dress_1796995739422.jpg'],
    silhouette: 'photo',
    featuredRank: 1,
    variants: [
      { sku: 'MOD-W01-IVR-XS', size: 'XS', color: 'Bone Ivory', colorHex: '#efeae0', stock: 6 },
      { sku: 'MOD-W01-IVR-S', size: 'S', color: 'Bone Ivory', colorHex: '#efeae0', stock: 10 },
      { sku: 'MOD-W01-IVR-M', size: 'M', color: 'Bone Ivory', colorHex: '#efeae0', stock: 4 },
      { sku: 'MOD-W01-IVR-L', size: 'L', color: 'Bone Ivory', colorHex: '#efeae0', stock: 0 },
      { sku: 'MOD-W01-ONX-XS', size: 'XS', color: 'Onyx Black', colorHex: '#121212', stock: 5 },
      { sku: 'MOD-W01-ONX-S', size: 'S', color: 'Onyx Black', colorHex: '#121212', stock: 8 },
      { sku: 'MOD-W01-ONX-M', size: 'M', color: 'Onyx Black', colorHex: '#121212', stock: 2 },
      { sku: 'MOD-W01-ONX-L', size: 'L', color: 'Onyx Black', colorHex: '#121212', stock: 3 },
    ],
  },
  {
    id: 'mod-m-001',
    name: 'architectural wool overcoat',
    category: 'Men',
    price: 1999,
    description:
      'A double-breasted tailored overcoat crafted from brushed wool-blend twill. Sharp peaked lapels, matte horn buttons, and clean vertical drape define its quiet silhouette.',
    fabricAndCare: [
      'Brushed wool-rich tailored twill',
      'Full breathable satin lining with two interior welt pockets',
      'Double-breasted matte button closure',
      'Dry clean recommended',
    ],
    images: ['/src/assets/images/studio_men_wool_coat_1796995738844.jpg'],
    silhouette: 'photo',
    featuredRank: 2,
    variants: [
      { sku: 'MOD-M01-ONX-S', size: 'S', color: 'Onyx Black', colorHex: '#0d0d0d', stock: 0 },
      { sku: 'MOD-M01-ONX-M', size: 'M', color: 'Onyx Black', colorHex: '#0d0d0d', stock: 10 },
      { sku: 'MOD-M01-ONX-L', size: 'L', color: 'Onyx Black', colorHex: '#0d0d0d', stock: 2 },
      { sku: 'MOD-M01-ONX-XL', size: 'XL', color: 'Onyx Black', colorHex: '#0d0d0d', stock: 5 },
      { sku: 'MOD-M01-SLT-S', size: 'S', color: 'Charcoal Slate', colorHex: '#3c3b39', stock: 4 },
      { sku: 'MOD-M01-SLT-M', size: 'M', color: 'Charcoal Slate', colorHex: '#3c3b39', stock: 7 },
      { sku: 'MOD-M01-SLT-L', size: 'L', color: 'Charcoal Slate', colorHex: '#3c3b39', stock: 3 },
      { sku: 'MOD-M01-SLT-XL', size: 'XL', color: 'Charcoal Slate', colorHex: '#3c3b39', stock: 0 },
    ],
  },
  {
    id: 'mod-w-002',
    name: 'ribbed cashmere funnel sweater',
    category: 'Women',
    price: 1499,
    description:
      'Knitted in a dense vertical fisherman rib from soft combed cashmere-wool blend. Designed with a sculptural funnel collar and relaxed saddle shoulders.',
    fabricAndCare: [
      'Soft combed cashmere-wool knit blend',
      'Mid-heavy vertical rib construction',
      'Hand wash cold with mild detergent and dry flat',
      'Store folded away from direct light',
    ],
    images: ['/src/assets/images/studio_women_cashmere_knit_1796995740388.jpg'],
    silhouette: 'photo',
    featuredRank: 3,
    variants: [
      { sku: 'MOD-W02-STN-XS', size: 'XS', color: 'Warm Stone', colorHex: '#7d7871', stock: 8 },
      { sku: 'MOD-W02-STN-S', size: 'S', color: 'Warm Stone', colorHex: '#7d7871', stock: 10 },
      { sku: 'MOD-W02-STN-M', size: 'M', color: 'Warm Stone', colorHex: '#7d7871', stock: 6 },
      { sku: 'MOD-W02-STN-L', size: 'L', color: 'Warm Stone', colorHex: '#7d7871', stock: 2 },
      { sku: 'MOD-W02-ONX-XS', size: 'XS', color: 'Onyx Black', colorHex: '#141414', stock: 4 },
      { sku: 'MOD-W02-ONX-S', size: 'S', color: 'Onyx Black', colorHex: '#141414', stock: 7 },
      { sku: 'MOD-W02-ONX-M', size: 'M', color: 'Onyx Black', colorHex: '#141414', stock: 5 },
      { sku: 'MOD-W02-ONX-L', size: 'L', color: 'Onyx Black', colorHex: '#141414', stock: 0 },
    ],
  },
  {
    id: 'mod-k-001',
    name: 'oatmeal merino button cardigan',
    category: 'Kids',
    price: 899,
    description:
      'Ultra-soft fine-knit cardigan tailored for effortless everyday layering. Finished with matte corozo buttons and reinforced ribbed cuffs for enduring wear.',
    fabricAndCare: [
      'Fine combed cotton-merino blend, itch-free finish',
      'Natural corozo nut buttons',
      'Gentle cold machine wash, dry flat',
      'Pre-washed for shape retention',
    ],
    images: ['/src/assets/images/studio_kids_knit_set_1796995740737.jpg'],
    silhouette: 'photo',
    featuredRank: 4,
    variants: [
      { sku: 'MOD-K01-OAT-4Y', size: '4-5Y', color: 'Oatmeal', colorHex: '#c9bfb0', stock: 10 },
      { sku: 'MOD-K01-OAT-6Y', size: '6-7Y', color: 'Oatmeal', colorHex: '#c9bfb0', stock: 6 },
      { sku: 'MOD-K01-OAT-8Y', size: '8-9Y', color: 'Oatmeal', colorHex: '#c9bfb0', stock: 2 },
      { sku: 'MOD-K01-OAT-10Y', size: '10-11Y', color: 'Oatmeal', colorHex: '#c9bfb0', stock: 0 },
      { sku: 'MOD-K01-GRP-4Y', size: '4-5Y', color: 'Graphite', colorHex: '#403f3e', stock: 5 },
      { sku: 'MOD-K01-GRP-6Y', size: '6-7Y', color: 'Graphite', colorHex: '#403f3e', stock: 2 },
      { sku: 'MOD-K01-GRP-8Y', size: '8-9Y', color: 'Graphite', colorHex: '#403f3e', stock: 7 },
      { sku: 'MOD-K01-GRP-10Y', size: '10-11Y', color: 'Graphite', colorHex: '#403f3e', stock: 4 },
    ],
  },
  {
    id: 'mod-a-001',
    name: 'sculpted calfskin atelier tote',
    category: 'Accessories',
    price: 1799,
    description:
      'Constructed with architectural folded gussets and elongated shoulder handles. Structured minimalist silhouette easily accommodates a 15-inch laptop.',
    fabricAndCare: [
      'Matte smooth grain vegan calfskin finish',
      'Hand-painted edges and concealed magnetic tab',
      'Wipe with dry soft cotton cloth; store in dust bag',
      'Dimensions: 36cm × 30cm × 15cm',
    ],
    images: ['/src/assets/images/studio_accessories_tote_1796995740349.jpg'],
    silhouette: 'photo',
    featuredRank: 5,
    variants: [
      { sku: 'MOD-A01-ONX-OS', size: 'ONE SIZE', color: 'Onyx Black', colorHex: '#111111', stock: 8 },
      { sku: 'MOD-A01-STN-OS', size: 'ONE SIZE', color: 'Warm Stone', colorHex: '#8d8880', stock: 2 },
      { sku: 'MOD-A01-IVR-OS', size: 'ONE SIZE', color: 'Bone Ivory', colorHex: '#ece7dd', stock: 0 },
    ],
  },

  // MEN (3 additional items — 4 total)
  {
    id: 'mod-m-002',
    name: 'structured poplin atelier shirt',
    category: 'Men',
    price: 1199,
    description:
      'Crisp long-staple cotton poplin shirt with a concealed front placket, refined point collar, and subtle back box pleat for clean everyday tailoring.',
    fabricAndCare: [
      '100% 2-ply long-staple cotton poplin, 120gsm',
      'Concealed mother-of-pearl front button placket',
      'Machine wash cold gentle; iron while slightly damp',
    ],
    images: ['/src/assets/images/studio_men_poplin_shirt_1796996957419.jpg'],
    silhouette: 'shirt',
    featuredRank: 6,
    variants: [
      { sku: 'MOD-M02-CHK-S', size: 'S', color: 'Chalk White', colorHex: '#f7f5f0', stock: 10 },
      { sku: 'MOD-M02-CHK-M', size: 'M', color: 'Chalk White', colorHex: '#f7f5f0', stock: 9 },
      { sku: 'MOD-M02-CHK-L', size: 'L', color: 'Chalk White', colorHex: '#f7f5f0', stock: 7 },
      { sku: 'MOD-M02-CHK-XL', size: 'XL', color: 'Chalk White', colorHex: '#f7f5f0', stock: 4 },
      { sku: 'MOD-M02-ONX-S', size: 'S', color: 'Onyx Black', colorHex: '#121212', stock: 5 },
      { sku: 'MOD-M02-ONX-M', size: 'M', color: 'Onyx Black', colorHex: '#121212', stock: 6 },
      { sku: 'MOD-M02-ONX-L', size: 'L', color: 'Onyx Black', colorHex: '#121212', stock: 2 },
      { sku: 'MOD-M02-ONX-XL', size: 'XL', color: 'Onyx Black', colorHex: '#121212', stock: 3 },
    ],
  },
  {
    id: 'mod-m-003',
    name: 'double-pleated wool trousers',
    category: 'Men',
    price: 1599,
    description:
      'High-waisted tailored trousers cut from tropical-weight suiting twill with deep double front pleats and a crisp straight-leg crease.',
    fabricAndCare: [
      'Breathable tropical wool-blend suiting twill',
      'Extended tab waist closure and matte button',
      'Half-lined to the knee in smooth cupro',
      'Dry clean or gentle cold wash',
    ],
    images: ['/src/assets/images/studio_men_wool_trousers_1796996959907.jpg'],
    silhouette: 'trousers',
    featuredRank: 7,
    variants: [
      { sku: 'MOD-M03-ONX-S', size: 'S', color: 'Onyx Black', colorHex: '#121212', stock: 6 },
      { sku: 'MOD-M03-ONX-M', size: 'M', color: 'Onyx Black', colorHex: '#121212', stock: 10 },
      { sku: 'MOD-M03-ONX-L', size: 'L', color: 'Onyx Black', colorHex: '#121212', stock: 4 },
      { sku: 'MOD-M03-ONX-XL', size: 'XL', color: 'Onyx Black', colorHex: '#121212', stock: 0 },
      { sku: 'MOD-M03-GRP-S', size: 'S', color: 'Graphite', colorHex: '#403f3e', stock: 5 },
      { sku: 'MOD-M03-GRP-M', size: 'M', color: 'Graphite', colorHex: '#403f3e', stock: 7 },
      { sku: 'MOD-M03-GRP-L', size: 'L', color: 'Graphite', colorHex: '#403f3e', stock: 2 },
      { sku: 'MOD-M03-GRP-XL', size: 'XL', color: 'Graphite', colorHex: '#403f3e', stock: 3 },
    ],
  },
  {
    id: 'mod-m-004',
    name: 'fine-gauge cashmere crewneck',
    category: 'Men',
    price: 1399,
    description:
      'Weightless 12-gauge knit sweater crafted for year-round layering. Clean tubular collar and saddle-seam shoulder construction.',
    fabricAndCare: [
      'Combed cotton-cashmere 12-gauge knit',
      'Seamless ribbed cuff and hem transitions',
      'Hand wash cold and reshape flat to dry',
    ],
    images: [
      '/src/assets/images/studio_women_cashmere_knit_1796995740388.jpg',
    ],
    silhouette: 'sweater',
    featuredRank: 8,
    variants: [
      { sku: 'MOD-M04-SLT-S', size: 'S', color: 'Charcoal Slate', colorHex: '#2f2f2f', stock: 2 },
      { sku: 'MOD-M04-SLT-M', size: 'M', color: 'Charcoal Slate', colorHex: '#2f2f2f', stock: 2 },
      { sku: 'MOD-M04-SLT-L', size: 'L', color: 'Charcoal Slate', colorHex: '#2f2f2f', stock: 1 },
      { sku: 'MOD-M04-IVR-S', size: 'S', color: 'Bone Ivory', colorHex: '#ece7dc', stock: 2 },
      { sku: 'MOD-M04-IVR-M', size: 'M', color: 'Bone Ivory', colorHex: '#ece7dc', stock: 0 },
      { sku: 'MOD-M04-IVR-L', size: 'L', color: 'Bone Ivory', colorHex: '#ece7dc', stock: 1 },
    ],
  },

  // WOMEN (2 additional items — 4 total)
  {
    id: 'mod-w-003',
    name: 'single-breasted sculptural blazer',
    category: 'Women',
    price: 1949,
    description:
      'Precision-tailored matte crepe blazer with softly structured shoulders, elongated notch lapels, and a cleanly cinched waist.',
    fabricAndCare: [
      'Structured matte suiting crepe with subtle stretch',
      'Full breathable lining with tailored jetted pockets',
      'Dry clean only',
    ],
    images: ['/src/assets/images/studio_women_tailored_blazer_1796996963593.jpg'],
    silhouette: 'blazer',
    featuredRank: 9,
    variants: [
      { sku: 'MOD-W03-ONX-XS', size: 'XS', color: 'Onyx Black', colorHex: '#101010', stock: 5 },
      { sku: 'MOD-W03-ONX-S', size: 'S', color: 'Onyx Black', colorHex: '#101010', stock: 9 },
      { sku: 'MOD-W03-ONX-M', size: 'M', color: 'Onyx Black', colorHex: '#101010', stock: 6 },
      { sku: 'MOD-W03-ONX-L', size: 'L', color: 'Onyx Black', colorHex: '#101010', stock: 2 },
      { sku: 'MOD-W03-BON-XS', size: 'XS', color: 'Bone Canvas', colorHex: '#eae4d8', stock: 0 },
      { sku: 'MOD-W03-BON-S', size: 'S', color: 'Bone Canvas', colorHex: '#eae4d8', stock: 4 },
      { sku: 'MOD-W03-BON-M', size: 'M', color: 'Bone Canvas', colorHex: '#eae4d8', stock: 6 },
      { sku: 'MOD-W03-BON-L', size: 'L', color: 'Bone Canvas', colorHex: '#eae4d8', stock: 3 },
    ],
  },
  {
    id: 'mod-w-004',
    name: 'knife-pleat crepe midi skirt',
    category: 'Women',
    price: 1299,
    description:
      'Fluid mid-calf skirt featuring razor-sharp permanent knife pleats that move effortlessly with every stride. Finished with a flat invisible waistband.',
    fabricAndCare: [
      'Matte pleated atelier crepe',
      'Permanent heat-set knife pleating',
      'Cold gentle hand wash; hang dry without ironing',
    ],
    images: [
      'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80',
      '/src/assets/images/studio_women_silk_dress_1796995739422.jpg',
    ],
    silhouette: 'skirt',
    featuredRank: 10,
    variants: [
      { sku: 'MOD-W04-SLT-XS', size: 'XS', color: 'Charcoal Slate', colorHex: '#333230', stock: 7 },
      { sku: 'MOD-W04-SLT-S', size: 'S', color: 'Charcoal Slate', colorHex: '#333230', stock: 10 },
      { sku: 'MOD-W04-SLT-M', size: 'M', color: 'Charcoal Slate', colorHex: '#333230', stock: 8 },
      { sku: 'MOD-W04-SLT-L', size: 'L', color: 'Charcoal Slate', colorHex: '#333230', stock: 5 },
      { sku: 'MOD-W04-IVR-XS', size: 'XS', color: 'Bone Ivory', colorHex: '#efeae0', stock: 4 },
      { sku: 'MOD-W04-IVR-S', size: 'S', color: 'Bone Ivory', colorHex: '#efeae0', stock: 6 },
      { sku: 'MOD-W04-IVR-M', size: 'M', color: 'Bone Ivory', colorHex: '#efeae0', stock: 2 },
      { sku: 'MOD-W04-IVR-L', size: 'L', color: 'Bone Ivory', colorHex: '#efeae0', stock: 3 },
    ],
  },

  // KIDS (3 additional items — 4 total)
  {
    id: 'mod-k-002',
    name: 'organic cotton heritage trench',
    category: 'Kids',
    price: 1299,
    description:
      'Water-repellent organic cotton gabardine trench coat scaled for young wardrobes, complete with storm flaps, raglan sleeves, and a detachable belt.',
    fabricAndCare: [
      '100% GOTS-certified organic cotton gabardine',
      'Breathable cotton twill body lining',
      'Machine wash cold; tumble dry low',
    ],
    images: ['/src/assets/images/studio_kids_cotton_trench_1796996961075.jpg'],
    silhouette: 'trench',
    featuredRank: 11,
    variants: [
      { sku: 'MOD-K02-STN-4Y', size: '4-5Y', color: 'Warm Stone', colorHex: '#b2a898', stock: 6 },
      { sku: 'MOD-K02-STN-6Y', size: '6-7Y', color: 'Warm Stone', colorHex: '#b2a898', stock: 9 },
      { sku: 'MOD-K02-STN-8Y', size: '8-9Y', color: 'Warm Stone', colorHex: '#b2a898', stock: 4 },
      { sku: 'MOD-K02-GRP-4Y', size: '4-5Y', color: 'Graphite', colorHex: '#403f3e', stock: 3 },
      { sku: 'MOD-K02-GRP-6Y', size: '6-7Y', color: 'Graphite', colorHex: '#403f3e', stock: 5 },
      { sku: 'MOD-K02-GRP-8Y', size: '8-9Y', color: 'Graphite', colorHex: '#403f3e', stock: 2 },
    ],
  },
  {
    id: 'mod-k-003',
    name: 'brushed linen atelier overshirt',
    category: 'Kids',
    price: 799,
    description:
      'Relaxed garment-washed flax linen overshirt with dual patch pockets and soft mandarin collar for breathable all-day comfort.',
    fabricAndCare: [
      '100% stone-washed flax linen',
      'Natural shell buttons, double-stitched seams',
      'Machine wash cold with like neutrals',
    ],
    images: ['/src/assets/images/studio_kids_linen_overshirt_1796996963613.jpg'],
    silhouette: 'overshirt',
    featuredRank: 12,
    variants: [
      { sku: 'MOD-K03-IVR-4Y', size: '4-5Y', color: 'Bone Ivory', colorHex: '#ebe6dc', stock: 10 },
      { sku: 'MOD-K03-IVR-6Y', size: '6-7Y', color: 'Bone Ivory', colorHex: '#ebe6dc', stock: 8 },
      { sku: 'MOD-K03-IVR-8Y', size: '8-9Y', color: 'Bone Ivory', colorHex: '#ebe6dc', stock: 6 },
      { sku: 'MOD-K03-SLT-4Y', size: '4-5Y', color: 'Charcoal Slate', colorHex: '#3a3937', stock: 7 },
      { sku: 'MOD-K03-SLT-6Y', size: '6-7Y', color: 'Charcoal Slate', colorHex: '#3a3937', stock: 9 },
      { sku: 'MOD-K03-SLT-8Y', size: '8-9Y', color: 'Charcoal Slate', colorHex: '#3a3937', stock: 4 },
    ],
  },
  {
    id: 'mod-k-004',
    name: 'ribbed merino beanie & scarf set',
    category: 'Kids',
    price: 499,
    description:
      'Coordinated cold-weather essentials knitted from plush ribbed wool-cotton with turned-up cuff detailing and zero-itch softness.',
    fabricAndCare: [
      'Soft brushed cotton-merino knit',
      'Two-piece set: turned-cuff beanie and matching scarf',
      'Hand wash cold and dry flat',
    ],
    images: [
      '/src/assets/images/studio_accessories_cashmere_scarf_1796996961634.jpg',
      '/src/assets/images/studio_kids_knit_set_1796995740737.jpg',
    ],
    silhouette: 'beanie-set',
    featuredRank: 13,
    variants: [
      { sku: 'MOD-K04-ASH-OS', size: 'ONE SIZE', color: 'Ash Gray', colorHex: '#9d9a95', stock: 10 },
      { sku: 'MOD-K04-ONX-OS', size: 'ONE SIZE', color: 'Onyx Black', colorHex: '#181818', stock: 6 },
      { sku: 'MOD-K04-OAT-OS', size: 'ONE SIZE', color: 'Oatmeal', colorHex: '#cfc6b8', stock: 2 },
    ],
  },

  // ACCESSORIES (3 additional items — 4 total)
  {
    id: 'mod-a-002',
    name: 'hand-loomed cashmere wrap scarf',
    category: 'Accessories',
    price: 999,
    description:
      'Generously proportioned artisanal wrap woven in brushed wool-cashmere with delicate raw eyelash fringes for understated warmth.',
    fabricAndCare: [
      'Brushed wool-cashmere artisanal weave',
      'Dimensions: 210cm × 70cm',
      'Dry clean or cold gentle hand wash',
    ],
    images: ['/src/assets/images/studio_accessories_cashmere_scarf_1796996961634.jpg'],
    silhouette: 'scarf',
    featuredRank: 14,
    variants: [
      { sku: 'MOD-A02-STN-OS', size: 'ONE SIZE', color: 'Warm Stone', colorHex: '#9a9389', stock: 10 },
      { sku: 'MOD-A02-ONX-OS', size: 'ONE SIZE', color: 'Onyx Black', colorHex: '#121212', stock: 7 },
      { sku: 'MOD-A02-IVR-OS', size: 'ONE SIZE', color: 'Bone Ivory', colorHex: '#eee9df', stock: 2 },
    ],
  },
  {
    id: 'mod-a-003',
    name: 'minimalist bridle leather belt',
    category: 'Accessories',
    price: 599,
    description:
      'Vegetable-tanned 28mm smooth leather belt anchored by a brushed architectural square buckle in matte gunmetal finish.',
    fabricAndCare: [
      'Vegetable-tanned full-grain bridle leather',
      'Matte gunmetal-finished solid alloy buckle',
      'Condition periodically with neutral leather balm',
    ],
    images: [
      'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80',
      '/src/assets/images/studio_accessories_tote_1796995740349.jpg',
    ],
    silhouette: 'belt',
    featuredRank: 15,
    variants: [
      { sku: 'MOD-A03-ONX-S', size: 'S/M', color: 'Onyx Black', colorHex: '#0d0d0d', stock: 10 },
      { sku: 'MOD-A03-ONX-L', size: 'L/XL', color: 'Onyx Black', colorHex: '#0d0d0d', stock: 8 },
      { sku: 'MOD-A03-IRN-S', size: 'S/M', color: 'Iron Charcoal', colorHex: '#373634', stock: 5 },
      { sku: 'MOD-A03-IRN-L', size: 'L/XL', color: 'Iron Charcoal', colorHex: '#373634', stock: 2 },
    ],
  },
  {
    id: 'mod-a-004',
    name: 'architectural acetate sunglasses',
    category: 'Accessories',
    price: 699,
    description:
      'Sculpted thick-rim rectangular sunglasses crafted from cured cellulose acetate with polarized UV400 tinted lenses and five-barrel hinges.',
    fabricAndCare: [
      'Hand-polished cellulose acetate frame',
      '100% UV400 tinted protective lenses',
      'Includes structured linen-bound hard case and cloth',
    ],
    images: [
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
      '/src/assets/images/studio_accessories_tote_1796995740349.jpg',
    ],
    silhouette: 'eyewear',
    featuredRank: 16,
    variants: [
      { sku: 'MOD-A04-ONX-OS', size: 'ONE SIZE', color: 'Onyx Black', colorHex: '#0e0e0e', stock: 6 },
      { sku: 'MOD-A04-SLT-OS', size: 'ONE SIZE', color: 'Smoked Slate', colorHex: '#4c4c4a', stock: 0 },
    ],
  },
];
