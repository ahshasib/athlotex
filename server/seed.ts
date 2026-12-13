import db from './db.ts';

export const OFFICIAL_LOGO_URL =
  '/assets/aistudio/825329016_122095233645499915_5869580764154330421_n_c335aded.jpg';
export const HERO_CAMPAIGN_IMAGE_URL =
  '/src/assets/images/hero_athlotex_campaign_1796594688014.jpg';
export const GYM_PARTNERSHIP_HERO_URL =
  '/src/assets/images/gym_partnership_hero_1796594688381.jpg';

export const OFFICIAL_TSHIRT_IMAGE_URL =
  '/assets/aistudio/728439166_1321158539595210_9029038165969064886_n_4a2872bf.jpg';
export const APPAREL_TEE_BLACK_URL =
  '/assets/aistudio/Screenshot_2026-12-07_040419_69a221a2.png';
export const APPAREL_TEE_CHARCOAL_URL =
  '/assets/aistudio/Screenshot_2026-12-07_040339_9c0de0a4.png';
export const APPAREL_SLEEVELESS_ASH_URL =
  '/assets/aistudio/Screenshot_2026-12-07_040405_de88c26f.png';
export const APPAREL_SHORTS_SLATE_URL =
  '/assets/aistudio/Screenshot_2026-12-07_040314_983c929e.png';
export const APPAREL_SHORTS_NAVY_URL =
  '/assets/aistudio/Screenshot_2026-12-07_040431_d24640a5.png';

export const SUPP_WHEY_GOLD_URL = '/assets/aistudio/download_82d1764f.jpg';
export const SUPP_WHEY_TRUFUEL_URL =
  '/assets/aistudio/If_you_are_looking_for_True_Fuel_Whey_Protein_2lbs____Clean_protein_support_for_lean_muscle_growth__recovery___daily_performance_____High-Quality_Whey_Protein___Supports_Muscle_Recovery___Great_Taste___Easy_Mixing__ccfc1628.jpg';
export const SUPP_ISOLATE_BEEFXP_URL = '/assets/aistudio/download__1__ebba2247.jpg';
export const SUPP_CREATINE_ON_URL =
  '/assets/aistudio/Optimum_Nutrition_Micronized_Creatine_Monohydrate_Powder_b5592d32.jpg';
export const SUPP_CREATINE_ON_SMALL_URL =
  '/assets/aistudio/4604367745331180096_1c9bbbcf.jpg';
export const SUPP_CREATINE_DARKLAB_URL =
  '/assets/aistudio/Creatina_Dark_Lab_Pure_500g____1_Milh_o_Vendidos__Mais_For_a_e_Resultado_no_Treino___917bcce7.jpg';
export const SUPP_PREWORKOUT_NITRO_URL =
  '/assets/aistudio/NITROSURGE_Pre_Workout_fad05083.jpg';
export const SUPP_BCAA_AFTERMATH_URL =
  '/assets/aistudio/Fitness_Product_Photography_Clean_Gym_Aesthetic_9f814048.jpg';

export const OFFICIAL_APPAREL_VIDEO_URL = '/assets/aistudio/clear_video_32c9c1bd.mp4';
export const OFFICIAL_SUPPLEMENTS_VIDEO_URL = '';

const defaultHomepageContent = {
  hero: {
    headlineEn: 'BUILT FOR MOVEMENT. MADE FOR MORE.',
    headlineAr: 'صُممت للحركة. صُنعت للمزيد.',
    subtitleEn:
      'Performance meets lifestyle. Discover premium apparel and sports nutrition designed for those who never settle.',
    subtitleAr:
      'الأداء يلتقي بأسلوب الحياة. اكتشف ملابس رياضية فاخرة ومكملات تغذية مصممة لمن لا يرضون بأقل من التميز.',
    primaryCtaEn: 'EXPLORE APPAREL',
    primaryCtaAr: 'استكشف الملابس',
    primaryCtaLink: '/apparel',
    secondaryCtaEn: 'SHOP SUPPLEMENTS',
    secondaryCtaAr: 'تسوق المكملات',
    secondaryCtaLink: '/supplements',
    heroImageUrl: '/assets/aistudio/hero_uploaded_poster.jpg',
    videoUrl: '/assets/aistudio/three_video_hero_row_final_f658596c.mp4',
    posterImageUrl: '/assets/aistudio/hero_uploaded_poster.jpg',
    autoplay: true,
    muted: true,
    loop: true,
    showControls: false,
  },
  apparelCampaign: {
    kickerEn: '01 · APPAREL CAMPAIGN FILM',
    kickerAr: '01 · حملة الملابس الرياضية',
    headlineEn: 'ENGINEERED FOR YOUR EVERY MOVE.',
    headlineAr: 'مصممة لكل حركة في يومك.',
    descriptionEn:
      'Heavyweight 280 GSM cotton crewnecks, four-way stretch shorts, and architectural silhouettes tailored in Doha to move cleanly from training floor to evening street.',
    descriptionAr:
      'تيشيرتات قطنية ثقيلة بوزن 280 جم، شورتات مرنة رباعية الاتجاهات، وقصّات معمارية مصممة في الدوحة لترافقك من صالة التدريب إلى إطلالتك اليومية.',
    ctaEn: 'EXPLORE APPAREL',
    ctaAr: 'استكشف الملابس',
    ctaLink: '/apparel',
    videoUrl: OFFICIAL_APPAREL_VIDEO_URL,
    posterImageUrl: OFFICIAL_TSHIRT_IMAGE_URL,
  },
  supplementCampaign: {
    kickerEn: '02 · SPORTS NUTRITION DIVISION',
    kickerAr: '02 · قسم التغذية الرياضية',
    headlineEn: 'FUEL YOUR PERFORMANCE.',
    headlineAr: 'زوّد أداءك بالطاقة النقية.',
    descriptionEn:
      'Certified whey isolates, micronized creatine monohydrate, pre-training blends, and desert hydration formulas curated for serious athletes across Qatar.',
    descriptionAr:
      'بروتينات معزولة عالية النقاء، كرياتين مونوهيدرات نقي، تركيبات ما قبل التمرين، وإلكترولايت للترطيب مختارة للرياضيين في قطر.',
    ctaEn: 'EXPLORE SUPPLEMENTS',
    ctaAr: 'استكشف المكملات',
    ctaLink: '/supplements',
    videoUrl: OFFICIAL_SUPPLEMENTS_VIDEO_URL,
    posterImageUrl: SUPP_WHEY_GOLD_URL,
  },
  story: {
    kickerEn: 'DOHA, QATAR · EST. ATHLOTEX',
    kickerAr: 'الدوحة، قطر · العلامة الرسمية',
    titleEn: 'Engineered in Doha for daily discipline and relentless movement.',
    titleAr: 'تصميم من الدوحة يجمع بين الانضباط اليومي والحركة المستمرة.',
    bodyEn:
      'ATHLOTEX unites architectural heavyweight garments with transparent sports nutrition formulations. Every fabric weight, seam line, and supplement label is crafted without noise for athletes and modern movers across Qatar.',
    bodyAr:
      'تجمع أثلوتيكس بين الملابس الرياضية الثقيلة المصممة بدقة ومكملات التغذية الرياضية الواضحة المكونات. كل تفصيلة صُنعت للرياضيين وأصحاب نمط الحياة النشط في قطر.',
    imageUrl: OFFICIAL_TSHIRT_IMAGE_URL,
  },
  campaign: {
    titleEn: 'APPAREL · SUPPLEMENTS · PERFORMANCE',
    titleAr: 'ملابس · مكملات · أداء',
    subtitleEn:
      'From West Bay morning runs to evening strength sessions — built to transition effortlessly from training floor to city life.',
    subtitleAr:
      'من جري الصباح في الخليج الغربي إلى تمارين القوة المسائية — مصممة لترافقك من صالة التدريب إلى يومك بالكامل.',
    ctaEn: 'Explore New Arrivals',
    ctaAr: 'تصفح أحدث الإصدارات',
    ctaLink: '/new-arrivals',
  },
  promoBanner: {
    enabled: true,
    textEn:
      'Complimentary Doha & Qatar delivery on orders above QAR 350 · Code ATHLOTEX10 for 10% off',
    textAr: 'توصيل مجاني داخل قطر للطلبات فوق 350 ر.ق · استخدم رمز ATHLOTEX10 لخصم 10%',
  },
  newsletter: {
    titleEn: 'Private Drops & Doha Releases',
    titleAr: 'إصدارات حصرية وأخبار الدوحة',
    subtitleEn:
      'Receive early access to heavyweight apparel capsules and restock alerts in Qatar.',
    subtitleAr: 'احصل على وصول مبكر لتشكيلات الملابس الجديدة وتنبيهات التوفر في قطر.',
  },
  footer: {
    brandDescriptionEn:
      'The official page of ATHLOTEX — a premium lifestyle brand. Apparel | Supplements | Performance.',
    brandDescriptionAr:
      'الصفحة الرسمية لعلامة ATHLOTEX — علامة أسلوب حياة رياضية فاخرة. ملابس | مكملات | أداء.',
    copyrightEn: '© ATHLOTEX Doha, Qatar. All rights reserved.',
    copyrightAr: '© ATHLOTEX الدوحة، قطر. جميع الحقوق محفوظة.',
  },
};

const defaultWebsiteSettings = {
  brandName: 'ATHLOTEX',
  logoUrl: OFFICIAL_LOGO_URL,
  gymHeroImageUrl: GYM_PARTNERSHIP_HERO_URL,
  whatsappNumber: '+974 5549 1690',
  whatsappLink: 'https://wa.me/97455491690',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61594997451363',
  instagramUrl: 'https://www.instagram.com/athlotex/',
  contactEmail: 'athlotexadmin@gmail.com',
  businessAddressEn: 'Doha, Qatar, 1000',
  businessAddressAr: 'الدوحة، قطر، 1000',
  currencyCode: 'QAR',
  currencySymbolAr: 'ر.ق',
  shippingFeeQar: 25,
  freeShippingThresholdQar: 350,
  storeAvailable: true,
  languagesEnabled: ['en', 'ar'],
  paymentMethods: {
    apple_pay: true,
    visa: true,
    mastercard: true,
    cod: true,
  },
};

const seedCategories = [
  {
    slug: 't-shirts',
    parent_type: 'apparel',
    name_en: 'T-Shirts',
    name_ar: 'تيشيرتات',
    description_en: 'Heavyweight architectural crewnecks and breathable training tees.',
    description_ar: 'تيشيرتات قطنية ثقيلة وتصاميم مريحة للتدريب والاستخدام اليومي.',
    sort_order: 1,
  },
  {
    slug: 'shorts',
    parent_type: 'apparel',
    name_en: 'Shorts',
    name_ar: 'شورتات',
    description_en: 'Structured 5-inch and 7-inch athletic shorts engineered for mobility.',
    description_ar: 'شورتات رياضية مرنة مصممة لأقصى درجات الراحة والحركة.',
    sort_order: 2,
  },
  {
    slug: 'polo-shirts',
    parent_type: 'apparel',
    name_en: 'Polo Shirts',
    name_ar: 'تيشيرتات بولو',
    description_en: 'Tailored performance knit polos bridging sport and modern Doha lifestyle.',
    description_ar: 'قمصان بولو عملية أنيقة تجمع بين الرياضة والإطلالة اليومية.',
    sort_order: 3,
  },
  {
    slug: 'trousers',
    parent_type: 'apparel',
    name_en: 'Trousers',
    name_ar: 'سراويل طويلة',
    description_en: 'Tapered technical weave trousers with four-way stretch recovery.',
    description_ar: 'سراويل بتفصيل عصري ونسيج مرن رباعي الاتجاهات.',
    sort_order: 4,
  },
  {
    slug: 'pants',
    parent_type: 'apparel',
    name_en: 'Pants',
    name_ar: 'بناطيل رياضية',
    description_en: 'Heavyweight fleece and structured track pants for warm-up and recovery.',
    description_ar: 'بناطيل رياضية مريحة من القطن الفاخر للتمرين والاستشفاء.',
    sort_order: 5,
  },
  {
    slug: 'sleeveless-t-shirts',
    parent_type: 'apparel',
    name_en: 'Sleeveless T-Shirts',
    name_ar: 'تيشيرتات بدون أكمام',
    description_en: 'Clean-cut drop-armhole tanks built for high-intensity training sessions.',
    description_ar: 'تيشيرتات بدون أكمام بقصّة نظيفة مثالية لتمارين القوة المكثفة.',
    sort_order: 6,
  },
  {
    slug: 'caps',
    parent_type: 'apparel',
    name_en: 'Caps',
    name_ar: 'قبعات',
    description_en: 'Low-profile structured performance caps for sun and training.',
    description_ar: 'قبعات رياضية عصرية لحماية مثالية أثناء التدريب والتنقل.',
    sort_order: 7,
  },
  {
    slug: 'whey-protein',
    parent_type: 'supplements',
    name_en: 'Whey Protein',
    name_ar: 'واي بروتين',
    description_en: 'Everyday whey protein blends formulated for daily protein intake goals.',
    description_ar: 'تركيبات واي بروتين يومية لدعم احتياجك اليومي من البروتين.',
    sort_order: 10,
  },
  {
    slug: 'isolate-protein',
    parent_type: 'supplements',
    name_en: 'Isolate Protein',
    name_ar: 'بروتين أيزوليت',
    description_en: 'Ultra-filtered fast-digesting whey & beef isolate with minimal carbs and fat.',
    description_ar: 'بروتين معزول فائق النقاء منخفض الكربوهيدرات والدهون.',
    sort_order: 11,
  },
  {
    slug: 'mass-gainers',
    parent_type: 'supplements',
    name_en: 'Mass Gainers',
    name_ar: 'مكملات زيادة الوزن',
    description_en: 'Calorie-dense carbohydrate and protein blends for high-output schedules.',
    description_ar: 'مزيج متوازن من البروتين والكربوهيدرات لدعم السعرات اليومية.',
    sort_order: 12,
  },
  {
    slug: 'creatine',
    parent_type: 'supplements',
    name_en: 'Creatine',
    name_ar: 'كرياتين',
    description_en: 'Micronized creatine monohydrate unflavored powder for easy daily mixing.',
    description_ar: 'كرياتين مونوهيدرات نقي ناعم سهل الذوبان بدون نكهة.',
    sort_order: 13,
  },
  {
    slug: 'pre-workout',
    parent_type: 'supplements',
    name_en: 'Pre-Workout',
    name_ar: 'مكملات ما قبل التمرين',
    description_en: 'Balanced pre-training blends with citrulline, beta-alanine, and caffeine.',
    description_ar: 'تركيبات ما قبل التمرين تحتوي على السيترولين وبيتا ألانين والكافيين.',
    sort_order: 14,
  },
  {
    slug: 'bcaa-eaa',
    parent_type: 'supplements',
    name_en: 'BCAA & EAA',
    name_ar: 'أحماض أمينية متفرعة وأساسية',
    description_en: 'Refreshing intra-workout essential and branched-chain amino acid formulas.',
    description_ar: 'مشروبات الأحماض الأمينية الأساسية والمتفرعة أثناء التمرين.',
    sort_order: 15,
  },
  {
    slug: 'amino-acids',
    parent_type: 'supplements',
    name_en: 'Amino Acids',
    name_ar: 'أحماض أمينية',
    description_en: 'Single-ingredient L-Glutamine, L-Carnitine, and L-Citrulline powders.',
    description_ar: 'أحماض أمينية نقية مثل الجلوتامين والكارنيتين والسيترولين.',
    sort_order: 16,
  },
  {
    slug: 'vitamins-minerals',
    parent_type: 'supplements',
    name_en: 'Vitamins & Minerals',
    name_ar: 'فيتامينات ومعادن',
    description_en: 'Daily micronutrients, Vitamin D3+K2, and Zinc Magnesium complexes.',
    description_ar: 'فيتامينات ومعادن يومية تشمل فيتامين د3 والزنك والمغنيسيوم.',
    sort_order: 17,
  },
  {
    slug: 'omega-3',
    parent_type: 'supplements',
    name_en: 'Omega-3',
    name_ar: 'أوميغا 3',
    description_en: 'Purified molecularly distilled fish oil softgels with EPA and DHA.',
    description_ar: 'زيت سمك نقي غني بأحماض EPA وDHA.',
    sort_order: 18,
  },
  {
    slug: 'electrolytes',
    parent_type: 'supplements',
    name_en: 'Electrolytes',
    name_ar: 'إلكترولايت والترطيب',
    description_en: 'Zero-sugar sodium, potassium, and magnesium hydration sachets for Doha heat.',
    description_ar: 'أملاح ترطيب خالية من السكر مثالية لأجواء الدوحة والتمارين.',
    sort_order: 19,
  },
  {
    slug: 'fat-burners',
    parent_type: 'supplements',
    name_en: 'Fat Burners',
    name_ar: 'حوارق الدهون والطاقة',
    description_en: 'Thermogenic green tea, L-carnitine, and metabolic lifestyle formulas.',
    description_ar: 'تركيبات مستخلص الشاي الأخضر والكارنيتين لدعم النشاط.',
    sort_order: 20,
  },
  {
    slug: 'protein-bars-snacks',
    parent_type: 'supplements',
    name_en: 'Protein Bars & Snacks',
    name_ar: 'ألواح البروتين والوجبات الخفيفة',
    description_en: 'High-protein baked bars and crisp snacks for convenient on-the-go macros.',
    description_ar: 'ألواح بروتين ووجبات خفيفة غنية بالبروتين للتنقل والعمل.',
    sort_order: 21,
  },
  {
    slug: 'other-supplements',
    parent_type: 'supplements',
    name_en: 'Other Supplements',
    name_ar: 'مكملات أخرى',
    description_en: 'Collagen peptides, digestive enzymes, shakers, and wellness essentials.',
    description_ar: 'كولاجين ببتيد، إنزيمات هاضمة، وإكسسوارات التغذية الرياضية.',
    sort_order: 22,
  },
];

const seedProducts = [
  {
    slug: 'athlotex-signature-heavyweight-tee-ivory',
    sku: 'ATX-APP-TS-001',
    type: 'apparel',
    category_slug: 't-shirts',
    name_en: 'ATHLOTEX Signature Heavyweight Tee — Chalk Ivory',
    name_ar: 'تيشيرت أثلوتيكس الثقيل الأصلي — عاجي',
    description_en:
      'Cut from 280 GSM combed cotton interlock with a structured ribbed collar and subtle tonal chest embroidery. Engineered for structured drape from training floor to evening street.',
    description_ar:
      'مصنوع من قطن ممشط ثقيل بوزن 280 جم مع ياقة مضلعة متينة وتطريز دقيق على الصدر. قصّة عصرية متوازنة للتدريب والإطلالة اليومية.',
    price_qar: 189,
    original_price_qar: 229,
    stock: 42,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { nameEn: 'Chalk Ivory', nameAr: 'عاجي', hex: '#F3F1EC' },
      { nameEn: 'Obsidian Black', nameAr: 'أسود داكن', hex: '#111113' },
      { nameEn: 'Charcoal Slate', nameAr: 'رمادي فحمي', hex: '#52525B' },
    ],
    flavors: [],
    images: [OFFICIAL_TSHIRT_IMAGE_URL, APPAREL_TEE_BLACK_URL, APPAREL_TEE_CHARCOAL_URL],
    video_url: OFFICIAL_APPAREL_VIDEO_URL,
    is_new_arrival: 1,
    is_best_seller: 1,
    is_featured: 1,
    collection_name: 'Doha Signature Capsule',
    brand: 'ATHLOTEX',
    specifications: [
      { labelEn: 'Fabric Weight', labelAr: 'وزن القماش', value: '280 GSM 100% Combed Cotton' },
      { labelEn: 'Fit', labelAr: 'القصّة', value: 'Structured Boxy Athletic Fit' },
      { labelEn: 'Neckline', labelAr: 'الياقة', value: 'Double-Ribbed Crewneck' },
      { labelEn: 'Origin', labelAr: 'التصميم', value: 'Designed in Doha, Qatar' },
    ],
  },
  {
    slug: 'athlotex-performance-crew-tee-obsidian',
    sku: 'ATX-APP-TS-008',
    type: 'apparel',
    category_slug: 't-shirts',
    name_en: 'ATHLOTEX Sculpt Performance Tee — Obsidian & Charcoal',
    name_ar: 'تيشيرت أثلوتيكس الرياضي — أسود وفحمي',
    description_en:
      'Tailored athletic knit T-shirt featuring breathable cotton-elastane stretch, crisp chest wordmark, and articulated shoulder seams built for strength sessions.',
    description_ar:
      'تيشيرت رياضي مفصل من مزيج القطن والإيلاستين المسامي مع شعار أثلوتيكس وتفصيل كتف مريح لتمارين القوة.',
    price_qar: 169,
    original_price_qar: 199,
    stock: 38,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { nameEn: 'Obsidian Black', nameAr: 'أسود', hex: '#111113' },
      { nameEn: 'Heather Charcoal', nameAr: 'فحمي', hex: '#4B5563' },
    ],
    flavors: [],
    images: [APPAREL_TEE_BLACK_URL, APPAREL_TEE_CHARCOAL_URL],
    video_url: OFFICIAL_APPAREL_VIDEO_URL,
    is_new_arrival: 1,
    is_best_seller: 1,
    is_featured: 1,
    collection_name: 'Velocity Series',
    brand: 'ATHLOTEX',
    specifications: [
      { labelEn: 'Blend', labelAr: 'الخامة', value: '94% Combed Cotton / 6% Elastane' },
      { labelEn: 'Fit', labelAr: 'القصّة', value: 'Athletic Tapered Fit' },
    ],
  },
  {
    slug: 'athlotex-core-training-shorts-obsidian',
    sku: 'ATX-APP-SH-002',
    type: 'apparel',
    category_slug: 'shorts',
    name_en: 'ATHLOTEX Core 6" Training Shorts — Slate & Midnight',
    name_ar: 'شورت أثلوتيكس الرياضي 6 إنش — رمادي وكحلي',
    description_en:
      'Lightweight four-way stretch woven training shorts featuring concealed zip pockets, breathable split hem, and matte metal-tipped drawcord.',
    description_ar:
      'شورت رياضي خفيف الوزن بنسيج مرن رباعي الاتجاهات وجيوب بسحاب مخفي وحافة جانبية مفتوحة لحرية الحركة.',
    price_qar: 169,
    original_price_qar: null,
    stock: 35,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { nameEn: 'Slate Charcoal', nameAr: 'رمادي فحمي', hex: '#3F3F46' },
      { nameEn: 'Midnight Navy', nameAr: 'كحلي داكن', hex: '#1E293B' },
    ],
    flavors: [],
    images: [APPAREL_SHORTS_SLATE_URL, APPAREL_SHORTS_NAVY_URL],
    video_url: '',
    is_new_arrival: 1,
    is_best_seller: 1,
    is_featured: 1,
    collection_name: 'Velocity Series',
    brand: 'ATHLOTEX',
    specifications: [
      { labelEn: 'Inseam', labelAr: 'الطول الداخلي', value: '6 Inches' },
      { labelEn: 'Material', labelAr: 'الخامة', value: '88% Nylon / 12% Elastane' },
      { labelEn: 'Pockets', labelAr: 'الجيوب', value: 'Dual Concealed Zippers' },
    ],
  },
  {
    slug: 'athlotex-aero-sleeveless-tank-ash',
    sku: 'ATX-APP-SL-006',
    type: 'apparel',
    category_slug: 'sleeveless-t-shirts',
    name_en: 'ATHLOTEX Aero Sleeveless Training Top — Ash Grey',
    name_ar: 'تيشيرت أثلوتيكس بدون أكمام — رمادي فاتح',
    description_en:
      'Relaxed drop-armhole sleeveless tee in breathable combed jersey with minimal chest ATHLOTEX mark for unrestricted upper-body range.',
    description_ar:
      'تيشيرت بدون أكمام بقصّة مريحة من القطن المسامي مع شعار أثلوتيكس البسيط لحرية حركة كاملة.',
    price_qar: 139,
    original_price_qar: 159,
    stock: 40,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { nameEn: 'Ash Grey', nameAr: 'رمادي', hex: '#A1A1AA' },
      { nameEn: 'Black', nameAr: 'أسود', hex: '#111113' },
    ],
    flavors: [],
    images: [APPAREL_SLEEVELESS_ASH_URL],
    video_url: '',
    is_new_arrival: 1,
    is_best_seller: 1,
    is_featured: 1,
    collection_name: 'Velocity Series',
    brand: 'ATHLOTEX',
    specifications: [{ labelEn: 'Fabric', labelAr: 'القماش', value: '220 GSM Breathable Jersey' }],
  },
  {
    slug: 'athlotex-club-knit-polo-stone',
    sku: 'ATX-APP-PL-003',
    type: 'apparel',
    category_slug: 'polo-shirts',
    name_en: 'ATHLOTEX Club Technical Polo — Warm Stone',
    name_ar: 'بولو أثلوتيكس الرياضي — رمادي حجري',
    description_en:
      'Breathable pique performance knit with concealed placket and moisture-wicking finish tailored for Doha warm evenings and active travel.',
    description_ar:
      'قميص بولو بنسيج بيكيه مسامي طارد للرطوبة بقصّة أنيقة تناسب أجواء الدوحة والسفر.',
    price_qar: 219,
    original_price_qar: 259,
    stock: 24,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { nameEn: 'Warm Stone', nameAr: 'حجري دافئ', hex: '#D6D3CD' },
      { nameEn: 'Midnight', nameAr: 'كحلي داكن', hex: '#1E293B' },
    ],
    flavors: [],
    images: [],
    video_url: '',
    is_new_arrival: 1,
    is_best_seller: 0,
    is_featured: 0,
    collection_name: 'Club Lifestyle',
    brand: 'ATHLOTEX',
    specifications: [
      { labelEn: 'Weave', labelAr: 'النسيج', value: 'Technical Micro-Pique' },
      { labelEn: 'Closure', labelAr: 'الإغلاق', value: 'Concealed Matte Snap Placket' },
    ],
  },
  {
    slug: 'athlotex-tailored-motion-trousers-charcoal',
    sku: 'ATX-APP-TR-004',
    type: 'apparel',
    category_slug: 'trousers',
    name_en: 'ATHLOTEX Tailored Motion Trousers — Charcoal',
    name_ar: 'بنطال أثلوتيكس العملي المرن — فحمي',
    description_en:
      'Minimalist pleated silhouette crafted in crease-resistant stretch twill. Built to transition seamlessly from flights to studio sessions.',
    description_ar:
      'تصميم عصري مقاوم للتجعد من نسيج مرن مريح يناسب السفر والحركة اليومية.',
    price_qar: 289,
    original_price_qar: null,
    stock: 19,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { nameEn: 'Charcoal', nameAr: 'فحمي', hex: '#27272A' },
      { nameEn: 'Sand', nameAr: 'رملي', hex: '#C7BFB1' },
    ],
    flavors: [],
    images: [],
    video_url: '',
    is_new_arrival: 0,
    is_best_seller: 1,
    is_featured: 0,
    collection_name: 'Club Lifestyle',
    brand: 'ATHLOTEX',
    specifications: [
      { labelEn: 'Cut', labelAr: 'القصّة', value: 'Relaxed Tapered Ankle' },
      { labelEn: 'Stretch', labelAr: 'المرونة', value: '4-Way Recovery Twill' },
    ],
  },
  {
    slug: 'athlotex-heavy-fleece-track-pants-black',
    sku: 'ATX-APP-PT-005',
    type: 'apparel',
    category_slug: 'pants',
    name_en: 'ATHLOTEX Heavy Fleece Track Pants — Jet Black',
    name_ar: 'بنطال رياضي قطن ثقيل — أسود',
    description_en:
      '420 GSM brushed heavyweight French terry sweatpants with structured straight-leg drape and subtle tonal wordmark.',
    description_ar:
      'بنطال رياضي من القطن الفرنسي الثقيل بوزن 420 جم بقصّة مستقيمة ومريحة.',
    price_qar: 249,
    original_price_qar: null,
    stock: 28,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: [{ nameEn: 'Jet Black', nameAr: 'أسود', hex: '#09090B' }],
    flavors: [],
    images: [],
    video_url: '',
    is_new_arrival: 0,
    is_best_seller: 1,
    is_featured: 0,
    collection_name: 'Doha Signature Capsule',
    brand: 'ATHLOTEX',
    specifications: [
      { labelEn: 'Weight', labelAr: 'الوزن', value: '420 GSM Loopback Terry' },
      { labelEn: 'Hem', labelAr: 'الحافة', value: 'Open Straight Hem' },
    ],
  },
  {
    slug: 'athlotex-structured-performance-cap-onyx',
    sku: 'ATX-APP-CP-007',
    type: 'apparel',
    category_slug: 'caps',
    name_en: 'ATHLOTEX Structured Performance Cap — Onyx',
    name_ar: 'قبعة أثلوتيكس الرياضية — أسود',
    description_en:
      '6-panel curved visor cap in water-repellent ripstop nylon with moisture-wicking inner sweatband and tonal strap.',
    description_ar:
      'قبعة رياضية بـ 6 ألواح من نايلون مقاوم للماء مع شريط داخلي ممتص للعرق.',
    price_qar: 119,
    original_price_qar: null,
    stock: 50,
    sizes: ['One Size'],
    colors: [
      { nameEn: 'Onyx', nameAr: 'أسود', hex: '#111113' },
      { nameEn: 'Ivory', nameAr: 'عاجي', hex: '#F4F4F5' },
    ],
    flavors: [],
    images: [],
    video_url: '',
    is_new_arrival: 0,
    is_best_seller: 1,
    is_featured: 0,
    collection_name: 'Core Performance',
    brand: 'ATHLOTEX',
    specifications: [{ labelEn: 'Fit', labelAr: 'المقاس', value: 'Adjustable Micro-Buckle' }],
  },
  // Supplements Catalog with Genuine Uploaded Photography
  {
    slug: 'athlotex-whey-gold-protein-2kg',
    sku: 'ATX-SUP-WP-101',
    type: 'supplements',
    category_slug: 'whey-protein',
    name_en: 'Optimum Nutrition Gold Standard 100% Whey — 2.27 kg',
    name_ar: 'واي بروتين جولد ستاندرد 100% — 2.27 كجم',
    description_en:
      'World-benchmark whey protein isolate & concentrate blend delivering 24g of protein and 5.5g naturally occurring BCAAs per serving for daily muscle recovery and intake goals.',
    description_ar:
      'مزيج واي بروتين معزول ومركز عالي الجودة يوفر 24 جم بروتين و5.5 جم أحماض أمينية متفرعة في كل حصة لدعم احتياجك اليومي.',
    price_qar: 319,
    original_price_qar: 359,
    stock: 30,
    sizes: ['2.27 kg (74 Servings)', '907 g (27 Servings)'],
    colors: [],
    flavors: [
      { nameEn: 'Double Rich Chocolate', nameAr: 'شوكولاتة غنية مضاعفة' },
      { nameEn: 'Chocolate Ice Cream', nameAr: 'آيس كريم شوكولاتة' },
      { nameEn: 'Vanilla Ice Cream', nameAr: 'آيس كريم فانيليا' },
    ],
    images: [SUPP_WHEY_GOLD_URL, SUPP_WHEY_TRUFUEL_URL],
    video_url: OFFICIAL_SUPPLEMENTS_VIDEO_URL,
    is_new_arrival: 1,
    is_best_seller: 1,
    is_featured: 1,
    collection_name: 'Nutrition Lab',
    brand: 'Optimum Nutrition / ATHLOTEX Curated',
    weight_label: '2.27 kg (5 lbs)',
    serving_size: '30.4 g (1 scoop)',
    servings_per_container: '74',
    ingredients_en:
      'Protein Blend (Whey Protein Isolates, Whey Protein Concentrate, Whey Peptides), Cocoa, Natural & Artificial Flavoring, Lecithin, Acesulfame Potassium.',
    ingredients_ar:
      'مزيج البروتين (واي بروتين معزول، مركز، ببتيدات)، كاكاو، نكهات، ليسيثين.',
    nutrition_facts: [
      { nutrientEn: 'Energy', nutrientAr: 'السعرات الحرارية', amount: '120 kcal', dv: '6%' },
      { nutrientEn: 'Protein', nutrientAr: 'البروتين', amount: '24 g', dv: '48%' },
      { nutrientEn: 'Total Fat', nutrientAr: 'الدهون الكلية', amount: '1.5 g', dv: '2%' },
      { nutrientEn: 'Carbohydrates', nutrientAr: 'الكربوهيدرات', amount: '3.0 g', dv: '1%' },
      { nutrientEn: 'Naturally Occurring BCAAs', nutrientAr: 'أحماض أمينية طبيعية', amount: '5.5 g', dv: '-' },
    ],
    usage_instructions_en:
      'Mix 1 level scoop with 200–250ml of cold water or milk and shake thoroughly for 20 seconds.',
    usage_instructions_ar:
      'امزج مكيالاً واحداً مع 200-250 مل من الماء البارد أو الحليب ورج جيداً لمدة 20 ثانية.',
    warnings_en:
      'Contains milk and soy lecithin. Food supplement; should not replace a varied balanced diet. Store below 25°C.',
    warnings_ar:
      'يحتوي على الحليب والصويا. مكمل غذائي لا يغني عن نظام غذائي متوازن. يُحفظ في مكان بارد وجاف.',
    specifications: [
      { labelEn: 'Protein / Scoop', labelAr: 'البروتين للحصة', value: '24 g' },
      { labelEn: 'BCAAs / Scoop', labelAr: 'أحماض أمينية', value: '5.5 g' },
    ],
  },
  {
    slug: 'athlotex-pure-iso-100-protein',
    sku: 'ATX-SUP-IP-102',
    type: 'supplements',
    category_slug: 'isolate-protein',
    name_en: 'Applied Nutrition Beef-XP Clear Protein Isolate — 1.8 kg',
    name_ar: 'بروتين أيزوليت نقي صافي Beef-XP — 1.8 كجم',
    description_en:
      'Dairy-free and lactose-free hydrolyzed clear protein isolate delivering 27g protein, 0g sugar, and 111 kcal per serving in a refreshing light juice-like drink.',
    description_ar:
      'بروتين معزول صافي خالٍ من اللاكتوز والألبان يوفر 27 جم بروتين مع صفر سكر في كل حصة.',
    price_qar: 349,
    original_price_qar: 389,
    stock: 22,
    sizes: ['1.8 kg (60 Servings)'],
    colors: [],
    flavors: [
      { nameEn: 'Pineapple Millions', nameAr: 'أناناس' },
      { nameEn: 'Citrus Twist', nameAr: 'حمضيات' },
    ],
    images: [SUPP_ISOLATE_BEEFXP_URL],
    video_url: OFFICIAL_SUPPLEMENTS_VIDEO_URL,
    is_new_arrival: 1,
    is_best_seller: 1,
    is_featured: 1,
    collection_name: 'Nutrition Lab',
    brand: 'Applied Nutrition',
    weight_label: '1.8 kg',
    serving_size: '30 g',
    servings_per_container: '60',
    ingredients_en:
      'Beef Protein Isolate (92%), Citric Acid, Natural Flavoring, Sucralose, Natural Color.',
    ingredients_ar: 'بروتين معزول (92%)، حمض الستريك، نكهات طبيعية، سكرالوز.',
    nutrition_facts: [
      { nutrientEn: 'Energy', nutrientAr: 'السعرات الحرارية', amount: '111 kcal', dv: '6%' },
      { nutrientEn: 'Protein', nutrientAr: 'البروتين', amount: '27 g', dv: '54%' },
      { nutrientEn: 'Total Fat', nutrientAr: 'الدهون', amount: '0 g', dv: '0%' },
      { nutrientEn: 'Sugars', nutrientAr: 'السكريات', amount: '0 g', dv: '0%' },
    ],
    usage_instructions_en: 'Mix 1 scoop with 300ml chilled water post-session.',
    usage_instructions_ar: 'امزج مكيالاً واحداً مع 300 مل من الماء البارد بعد التمرين.',
    warnings_en: 'Lactose-free and dairy-free. Keep out of reach of children.',
    warnings_ar: 'خالي من اللاكتوز والألبان. يُحفظ بعيداً عن متناول الأطفال.',
    specifications: [
      { labelEn: 'Sugar', labelAr: 'السكر', value: '0 g' },
      { labelEn: 'Dairy & Lactose', labelAr: 'الألبان واللاكتوز', value: 'Free' },
    ],
  },
  {
    slug: 'athlotex-micronized-creatine-300g',
    sku: 'ATX-SUP-CR-103',
    type: 'supplements',
    category_slug: 'creatine',
    name_en: 'Micronized Pure Creatine Monohydrate — 600 g',
    name_ar: 'كرياتين مونوهيدرات نقي — 600 جم',
    description_en:
      '100% pure micronized creatine monohydrate (5g per serving) tested for purity with zero fillers, sweeteners, or dyes for effortless daily mixing.',
    description_ar:
      'كرياتين مونوهيدرات نقي 100% بتركيز 5 جم لكل حصة بدون إضافات أو محليات، سهل الذوبان في الماء أو البروتين.',
    price_qar: 139,
    original_price_qar: 159,
    stock: 48,
    sizes: ['600 g (120 Servings)', '300 g (60 Servings)', '500 g Pouch'],
    colors: [],
    flavors: [{ nameEn: 'Unflavored', nameAr: 'بدون نكهة' }],
    images: [SUPP_CREATINE_ON_URL, SUPP_CREATINE_ON_SMALL_URL, SUPP_CREATINE_DARKLAB_URL],
    video_url: OFFICIAL_SUPPLEMENTS_VIDEO_URL,
    is_new_arrival: 1,
    is_best_seller: 1,
    is_featured: 1,
    collection_name: 'Nutrition Lab',
    brand: 'Optimum Nutrition / Dark Lab',
    weight_label: '600 g',
    serving_size: '5 g (1 scoop)',
    servings_per_container: '120',
    ingredients_en: '100% Pure Micronized Creatine Monohydrate.',
    ingredients_ar: '100% كرياتين مونوهيدرات نقي.',
    nutrition_facts: [
      { nutrientEn: 'Creatine Monohydrate', nutrientAr: 'كرياتين مونوهيدرات', amount: '5000 mg', dv: '-' },
    ],
    usage_instructions_en: 'Mix 1 scoop (5g) daily in 250ml of water or your preferred beverage.',
    usage_instructions_ar: 'امزج مكيالاً واحداً (5 جم) يومياً مع 250 مل من الماء أو مشروبك المفضل.',
    warnings_en:
      'Maintain adequate daily hydration. Intended for healthy adults 18+. Consult a physician if you have renal conditions.',
    warnings_ar: 'احرص على شرب كميات كافية من الماء يومياً. مخصص للبالغين الأصحاء فوق 18 عاماً.',
    specifications: [{ labelEn: 'Purity', labelAr: 'النقاء', value: '100% Micronized Monohydrate' }],
  },
  {
    slug: 'athlotex-ignite-preworkout-360g',
    sku: 'ATX-SUP-PW-104',
    type: 'supplements',
    category_slug: 'pre-workout',
    name_en: 'Nitro Surge Performance Pre-Workout — 30 Servings',
    name_ar: 'مكمل ما قبل التمرين نيترو سيرج — 30 حصة',
    description_en:
      'Transparently labeled pre-session formula combining L-Citrulline, Beta-Alanine, Betaine, and clean caffeine for sustained focus and training output.',
    description_ar:
      'تركيبة شفافة المكونات قبل التمرين تجمع بين إل-سيترولين وبيتا ألانين وكافيين نقي لدعم التركيز والأداء.',
    price_qar: 179,
    original_price_qar: 199,
    stock: 27,
    sizes: ['30 Servings (240 g)'],
    colors: [],
    flavors: [
      { nameEn: 'Green Apple', nameAr: 'تفاح أخضر' },
      { nameEn: 'Blue Raspberry', nameAr: 'توت أزرق' },
    ],
    images: [SUPP_PREWORKOUT_NITRO_URL, SUPP_BCAA_AFTERMATH_URL],
    video_url: OFFICIAL_SUPPLEMENTS_VIDEO_URL,
    is_new_arrival: 1,
    is_best_seller: 1,
    is_featured: 1,
    collection_name: 'Nutrition Lab',
    brand: 'Jacked Factory',
    weight_label: '240 g',
    serving_size: '8 g',
    servings_per_container: '30',
    ingredients_en:
      'L-Citrulline, Beta-Alanine, Betaine Anhydrous, Caffeine Anhydrous, L-Theanine, Citric Acid.',
    ingredients_ar: 'إل-سيترولين، بيتا ألانين، بيتائين، كافيين، إل-ثيانين، حمض الستريك.',
    nutrition_facts: [
      { nutrientEn: 'L-Citrulline', nutrientAr: 'إل-سيترولين', amount: '3000 mg', dv: '-' },
      { nutrientEn: 'Beta-Alanine', nutrientAr: 'بيتا ألانين', amount: '1600 mg', dv: '-' },
      { nutrientEn: 'Caffeine', nutrientAr: 'كافيين', amount: '180 mg', dv: '-' },
    ],
    usage_instructions_en: 'Mix 1 scoop with 250ml cold water 20–30 minutes before training.',
    usage_instructions_ar: 'امزج مكيالاً واحداً مع 250 مل ماء بارد قبل التمرين بـ 20-30 دقيقة.',
    warnings_en:
      'Contains caffeine (180mg per scoop). Not recommended for children, pregnant or nursing individuals, or caffeine-sensitive persons.',
    warnings_ar: 'يحتوي على الكافيين (180 ملغ). غير مناسب للحوامل والأطفال.',
    specifications: [{ labelEn: 'Caffeine', labelAr: 'الكافيين', value: '180 mg / Serving' }],
  },
  {
    slug: 'athlotex-essential-eaa-bcaa-400g',
    sku: 'ATX-SUP-BC-107',
    type: 'supplements',
    category_slug: 'bcaa-eaa',
    name_en: 'Aftermath BCAA & Recovery Matrix — 400 g',
    name_ar: 'أحماض أمينية متفرعة أفترماث — 400 جم',
    description_en:
      'Complete branched-chain amino acid formula with electrolytes in a crisp non-stimulant intra-workout drink.',
    description_ar: 'تركيبة متكاملة من الأحماض الأمينية المتفرعة أثناء التمرين بدون منبهات.',
    price_qar: 159,
    original_price_qar: null,
    stock: 31,
    sizes: ['400 g (30 Servings)'],
    colors: [],
    flavors: [
      { nameEn: 'Mango Passion', nameAr: 'مانجو وباشن فروت' },
      { nameEn: 'Mixed Berry', nameAr: 'توت مشكل' },
    ],
    images: [SUPP_BCAA_AFTERMATH_URL],
    video_url: '',
    is_new_arrival: 0,
    is_best_seller: 1,
    is_featured: 0,
    collection_name: 'Nutrition Lab',
    brand: 'ATHLOTEX Curated',
    weight_label: '400 g',
    serving_size: '13.3 g',
    servings_per_container: '30',
    ingredients_en: 'L-Leucine, L-Isoleucine, L-Valine, L-Glutamine, Electrolyte Blend, Natural Flavor.',
    ingredients_ar: 'إل-ليوسين، إل-أيزوليوسين، إل-فالين، جلوتامين، إلكترولايت.',
    nutrition_facts: [
      { nutrientEn: '2:1:1 BCAAs', nutrientAr: 'أحماض متفرعة', amount: '7.0 g', dv: '-' },
      { nutrientEn: 'L-Glutamine', nutrientAr: 'إل-جلوتامين', amount: '2.5 g', dv: '-' },
    ],
    usage_instructions_en: 'Sip 1 scoop in 500ml water throughout training.',
    usage_instructions_ar: 'امزج مكيالاً في 500 مل ماء وتناوله أثناء التمرين.',
    warnings_en: 'Food supplement for adults.',
    warnings_ar: 'مكمل غذائي للبالغين.',
    specifications: [{ labelEn: 'Stimulants', labelAr: 'المنبهات', value: 'Caffeine-Free' }],
  },
  {
    slug: 'athlotex-doha-hydration-electrolytes',
    sku: 'ATX-SUP-EL-105',
    type: 'supplements',
    category_slug: 'electrolytes',
    name_en: 'ATHLOTEX Zero-Sugar Electrolytes — 30 Sachets',
    name_ar: 'إلكترولايت للترطيب خالي من السكر — 30 ظرف',
    description_en:
      'Precision sodium, potassium, and magnesium citrate electrolyte blend crafted for hot-climate outdoor training and daily hydration.',
    description_ar:
      'مزيج متوازن من الصوديوم والبوتاسيوم والمغنيسيوم الخالي من السكر للترطيب في الأجواء الحارة.',
    price_qar: 129,
    original_price_qar: null,
    stock: 44,
    sizes: ['30 Sachets'],
    colors: [],
    flavors: [
      { nameEn: 'Lemon Mint', nameAr: 'ليمون ونعناع' },
      { nameEn: 'Watermelon Sea Salt', nameAr: 'بطيخ وملح بحري' },
    ],
    images: [],
    video_url: '',
    is_new_arrival: 1,
    is_best_seller: 0,
    is_featured: 0,
    collection_name: 'Desert Hydration',
    brand: 'ATHLOTEX Nutrition',
    weight_label: '210 g (30 x 7g)',
    serving_size: '1 Sachet (7g)',
    servings_per_container: '30',
    ingredients_en: 'Sodium Citrate, Potassium Chloride, Magnesium Bisglycinate, Citric Acid, Natural Mint & Lemon Extract, Stevia.',
    ingredients_ar: 'سترات الصوديوم، كلوريد البوتاسيوم، مغنيسيوم بيسجليسينات، خلاصة الليمون والنعناع الطبيعية.',
    nutrition_facts: [
      { nutrientEn: 'Sodium', nutrientAr: 'صوديوم', amount: '500 mg', dv: '22%' },
      { nutrientEn: 'Potassium', nutrientAr: 'بوتاسيوم', amount: '250 mg', dv: '5%' },
      { nutrientEn: 'Magnesium', nutrientAr: 'مغنيسيوم', amount: '80 mg', dv: '19%' },
    ],
    usage_instructions_en: 'Dissolve 1 sachet in 500ml cold water during or after outdoor sessions.',
    usage_instructions_ar: 'أذب ظرفاً واحداً في 500 مل من الماء البارد أثناء أو بعد التمرين.',
    warnings_en: 'Store away from heat and direct humidity.',
    warnings_ar: 'يُحفظ بعيداً عن الحرارة والرطوبة المباشرة.',
    specifications: [{ labelEn: 'Sugar', labelAr: 'السكر', value: '0 g' }],
  },
  {
    slug: 'athlotex-clean-mass-gainer-3kg',
    sku: 'ATX-SUP-MG-106',
    type: 'supplements',
    category_slug: 'mass-gainers',
    name_en: 'ATHLOTEX Clean Complex Mass Gainer — 3 kg',
    name_ar: 'مكمل زيادة الكتلة النظيف — 3 كجم',
    description_en:
      'Oat-derived complex carbohydrates paired with whey protein for balanced daily calorie and macronutrient supplementation.',
    description_ar:
      'كربوهيدرات معقدة من الشوفان ممزوجة ببروتين مصل اللبن لدعم السعرات الحرارية اليومية.',
    price_qar: 319,
    original_price_qar: null,
    stock: 15,
    sizes: ['3 kg'],
    colors: [],
    flavors: [{ nameEn: 'Dark Chocolate Oat', nameAr: 'شوكولاتة داكنة وشوفان' }],
    images: [],
    video_url: '',
    is_new_arrival: 0,
    is_best_seller: 0,
    is_featured: 0,
    collection_name: 'Nutrition Lab',
    brand: 'ATHLOTEX Nutrition',
    weight_label: '3 kg',
    serving_size: '150 g (2 scoops)',
    servings_per_container: '20',
    ingredients_en: 'Ground Whole Oats, Whey Protein Concentrate, Sweet Potato Powder, Cocoa, Digestive Enzymes.',
    ingredients_ar: 'دقيق الشوفان الكامل، مركز بروتين مصل اللبن، مسحوق البطاطا الحلوة، كاكاو.',
    nutrition_facts: [
      { nutrientEn: 'Energy', nutrientAr: 'السعرات', amount: '560 kcal', dv: '28%' },
      { nutrientEn: 'Protein', nutrientAr: 'البروتين', amount: '42 g', dv: '84%' },
      { nutrientEn: 'Carbohydrates', nutrientAr: 'الكربوهيدرات', amount: '82 g', dv: '30%' },
    ],
    usage_instructions_en: 'Blend 2 scoops with 400ml water or milk.',
    usage_instructions_ar: 'اخلط مكيالين مع 400 مل من الماء أو الحليب.',
    warnings_en: 'Contains milk and gluten (oats).',
    warnings_ar: 'يحتوي على الحليب والشوفان.',
    specifications: [{ labelEn: 'Carb Source', labelAr: 'مصدر الكربوهيدرات', value: 'Whole Oat & Sweet Potato' }],
  },
  {
    slug: 'athlotex-l-glutamine-pure-300g',
    sku: 'ATX-SUP-AA-108',
    type: 'supplements',
    category_slug: 'amino-acids',
    name_en: 'ATHLOTEX Fermented L-Glutamine — 300 g',
    name_ar: 'إل-جلوتامين نقي مخمر — 300 جم',
    description_en:
      'Plant-fermented micronized L-Glutamine powder formulated for seamless stacking with protein shakes or hydration drinks.',
    description_ar:
      'مسحوق إل-جلوتامين نباتي نقي سهل المزج مع مشروبات البروتين أو الماء.',
    price_qar: 99,
    original_price_qar: null,
    stock: 26,
    sizes: ['300 g'],
    colors: [],
    flavors: [{ nameEn: 'Unflavored', nameAr: 'بدون نكهة' }],
    images: [],
    video_url: '',
    is_new_arrival: 0,
    is_best_seller: 0,
    is_featured: 0,
    collection_name: 'Nutrition Lab',
    brand: 'ATHLOTEX Nutrition',
    weight_label: '300 g',
    serving_size: '5 g',
    servings_per_container: '60',
    ingredients_en: '100% Fermented L-Glutamine.',
    ingredients_ar: '100% إل-جلوتامين نقي.',
    nutrition_facts: [{ nutrientEn: 'L-Glutamine', nutrientAr: 'إل-جلوتامين', amount: '5000 mg', dv: '-' }],
    usage_instructions_en: 'Take 1 scoop daily in water or post-workout shake.',
    usage_instructions_ar: 'مكيال واحد يومياً مع الماء أو مخفوق البروتين.',
    warnings_en: 'Do not exceed recommended daily intake.',
    warnings_ar: 'لا تتجاوز الجرعة اليومية الموصى بها.',
    specifications: [{ labelEn: 'Source', labelAr: 'المصدر', value: 'Plant Fermented' }],
  },
  {
    slug: 'athlotex-daily-multi-d3-zma',
    sku: 'ATX-SUP-VM-109',
    type: 'supplements',
    category_slug: 'vitamins-minerals',
    name_en: 'ATHLOTEX Athlete Multi + D3 & Zinc — 60 Caps',
    name_ar: 'فيتامينات ومعادن يومية + د3 وزنك — 60 كبسولة',
    description_en:
      'Chelated daily micronutrient capsules pairing Vitamin D3, K2, Magnesium Bisglycinate, and Zinc Picolinate.',
    description_ar:
      'كبسولات يومية متكاملة تجمع بين فيتامين د3 وK2 والمغنيسيوم والزنك.',
    price_qar: 115,
    original_price_qar: null,
    stock: 38,
    sizes: ['60 Capsules'],
    colors: [],
    flavors: [{ nameEn: 'Capsules', nameAr: 'كبسولات' }],
    images: [],
    video_url: '',
    is_new_arrival: 0,
    is_best_seller: 0,
    is_featured: 0,
    collection_name: 'Daily Essentials',
    brand: 'ATHLOTEX Nutrition',
    weight_label: '60 Vegetarian Capsules',
    serving_size: '2 Capsules',
    servings_per_container: '30',
    ingredients_en: 'Vitamin D3, Vitamin K2 (MK-7), Magnesium Bisglycinate, Zinc Picolinate, B-Complex.',
    ingredients_ar: 'فيتامين د3، فيتامين K2، مغنيسيوم، زنك، مجموعة فيتامين ب.',
    nutrition_facts: [
      { nutrientEn: 'Vitamin D3', nutrientAr: 'فيتامين د3', amount: '2000 IU', dv: '250%' },
      { nutrientEn: 'Magnesium', nutrientAr: 'مغنيسيوم', amount: '200 mg', dv: '48%' },
      { nutrientEn: 'Zinc', nutrientAr: 'زنك', amount: '15 mg', dv: '136%' },
    ],
    usage_instructions_en: 'Take 2 capsules daily with a main meal.',
    usage_instructions_ar: 'تناول كبسولتين يومياً مع وجبة رئيسية.',
    warnings_en: 'Keep out of reach of children. Consult a physician before use if taking medication.',
    warnings_ar: 'يُحفظ بعيداً عن متناول الأطفال.',
    specifications: [{ labelEn: 'Capsule Type', labelAr: 'نوع الكبسولة', value: 'Plant-Based HPMC' }],
  },
  {
    slug: 'athlotex-ultra-omega3-epa-dha',
    sku: 'ATX-SUP-OM-110',
    type: 'supplements',
    category_slug: 'omega-3',
    name_en: 'ATHLOTEX Ultra-Pure Omega-3 Fish Oil — 90 Softgels',
    name_ar: 'أوميغا 3 زيت سمك نقي — 90 كبسولة هلامية',
    description_en:
      'Molecularly distilled deep-sea fish oil delivering high-potency EPA and DHA in citrus-coated softgels.',
    description_ar:
      'زيت سمك مقطر جزيئياً غني بأحماض EPA وDHA مغلف بنكهة الحمضيات الخفيفة.',
    price_qar: 135,
    original_price_qar: null,
    stock: 33,
    sizes: ['90 Softgels'],
    colors: [],
    flavors: [{ nameEn: 'Softgels', nameAr: 'كبسولات هلامية' }],
    images: [],
    video_url: '',
    is_new_arrival: 0,
    is_best_seller: 0,
    is_featured: 0,
    collection_name: 'Daily Essentials',
    brand: 'ATHLOTEX Nutrition',
    weight_label: '90 Softgels',
    serving_size: '2 Softgels',
    servings_per_container: '45',
    ingredients_en: 'Concentrated Fish Oil (Anchovy, Sardine), Gelatin, Glycerin, Natural Lemon Oil.',
    ingredients_ar: 'زيت سمك مركز، جيلاتين، جليسرين، زيت ليمون طبيعي.',
    nutrition_facts: [
      { nutrientEn: 'EPA', nutrientAr: 'حمض EPA', amount: '800 mg', dv: '-' },
      { nutrientEn: 'DHA', nutrientAr: 'حمض DHA', amount: '600 mg', dv: '-' },
    ],
    usage_instructions_en: 'Take 2 softgels daily with meals.',
    usage_instructions_ar: 'تناول كبسولتين يومياً مع الطعام.',
    warnings_en: 'Contains fish.',
    warnings_ar: 'يحتوي على مشتقات الأسماك.',
    specifications: [{ labelEn: 'Purification', labelAr: 'التنقية', value: 'Molecularly Distilled' }],
  },
  {
    slug: 'athlotex-thermo-carnitine-complex',
    sku: 'ATX-SUP-FB-111',
    type: 'supplements',
    category_slug: 'fat-burners',
    name_en: 'ATHLOTEX Thermo L-Carnitine & Green Tea — 60 Caps',
    name_ar: 'مركب إل-كارنيتين والشاي الأخضر — 60 كبسولة',
    description_en:
      'Standardized green tea extract, L-Carnitine Tartrate, and natural caffeine blend designed to complement active training routines.',
    description_ar:
      'مستخلص الشاي الأخضر وإل-كارنيتين تارترات لدعم الروتين الرياضي والنشاط اليومي.',
    price_qar: 149,
    original_price_qar: null,
    stock: 20,
    sizes: ['60 Capsules'],
    colors: [],
    flavors: [{ nameEn: 'Capsules', nameAr: 'كبسولات' }],
    images: [],
    video_url: '',
    is_new_arrival: 0,
    is_best_seller: 0,
    is_featured: 0,
    collection_name: 'Nutrition Lab',
    brand: 'ATHLOTEX Nutrition',
    weight_label: '60 Capsules',
    serving_size: '2 Capsules',
    servings_per_container: '30',
    ingredients_en: 'L-Carnitine L-Tartrate, Green Tea Leaf Extract (50% EGCG), Caffeine, Black Pepper Extract.',
    ingredients_ar: 'إل-كارنيتين تارترات، مستخلص الشاي الأخضر، كافيين، مستخلص الفلفل الأسود.',
    nutrition_facts: [
      { nutrientEn: 'L-Carnitine Tartrate', nutrientAr: 'إل-كارنيتين', amount: '1000 mg', dv: '-' },
      { nutrientEn: 'Green Tea Extract', nutrientAr: 'مستخلص الشاي الأخضر', amount: '400 mg', dv: '-' },
    ],
    usage_instructions_en: 'Take 2 capsules in the morning with water.',
    usage_instructions_ar: 'تناول كبسولتين صباحاً مع الماء.',
    warnings_en: 'Contains caffeine. Not intended for individuals under 18 or pregnant women.',
    warnings_ar: 'يحتوي على الكافيين. غير مناسب لمن هم دون 18 عاماً.',
    specifications: [{ labelEn: 'Format', labelAr: 'الشكل', value: 'Vegan Capsules' }],
  },
  {
    slug: 'athlotex-crispy-protein-bars-box-12',
    sku: 'ATX-SUP-PB-112',
    type: 'supplements',
    category_slug: 'protein-bars-snacks',
    name_en: 'ATHLOTEX Triple-Layer Protein Bar — Box of 12',
    name_ar: 'ألواح بروتين ثلاثية الطبقات — علبة 12 لوح',
    description_en:
      '20g protein per bar with crisp soy-whey nuggets and dark cocoa coating — convenient nutrition without sticky texture.',
    description_ar:
      '20 جم بروتين في كل لوح مع طبقة كاكاو داكنة ومقرمشة مثالية للتنقل.',
    price_qar: 145,
    original_price_qar: 168,
    stock: 8,
    sizes: ['12 x 60 g Box'],
    colors: [],
    flavors: [
      { nameEn: 'Dark Chocolate Almond', nameAr: 'شوكولاتة داكنة ولوز' },
      { nameEn: 'Cookies & Cream', nameAr: 'كوكيز آند كريم' },
    ],
    images: [],
    video_url: '',
    is_new_arrival: 1,
    is_best_seller: 1,
    is_featured: 0,
    collection_name: 'Daily Essentials',
    brand: 'ATHLOTEX Nutrition',
    weight_label: '720 g (12 Bars)',
    serving_size: '1 Bar (60 g)',
    servings_per_container: '12',
    ingredients_en: 'Milk Protein Isolate, Whey Protein Crisp, Chicory Root Fiber, Dark Cocoa Mass, Roasted Almonds.',
    ingredients_ar: 'بروتين الحليب المعزول، مقرمشات واي بروتين، ألياف الهندباء، كاكاو داكن، لوز محمص.',
    nutrition_facts: [
      { nutrientEn: 'Energy', nutrientAr: 'السعرات', amount: '215 kcal', dv: '11%' },
      { nutrientEn: 'Protein', nutrientAr: 'البروتين', amount: '20 g', dv: '40%' },
      { nutrientEn: 'Dietary Fiber', nutrientAr: 'الألياف', amount: '7 g', dv: '25%' },
    ],
    usage_instructions_en: 'Ready to eat anytime as a high-protein snack.',
    usage_instructions_ar: 'جاهز للأكل في أي وقت كوجبة خفيفة غنية بالبروتين.',
    warnings_en: 'Contains milk, soy, and tree nuts (almonds).',
    warnings_ar: 'يحتوي على الحليب والصويا والمكسرات.',
    specifications: [{ labelEn: 'Protein / Bar', labelAr: 'البروتين', value: '20 g' }],
  },
  {
    slug: 'athlotex-collagen-peptides-steel-shaker',
    sku: 'ATX-SUP-OT-113',
    type: 'supplements',
    category_slug: 'other-supplements',
    name_en: 'ATHLOTEX Hydrolyzed Collagen Peptides — 450 g',
    name_ar: 'ببتيدات الكولاجين المتحلل — 450 جم',
    description_en:
      'Type I & III grass-fed hydrolyzed collagen peptides formulated to dissolve clear in coffee, water, or smoothies.',
    description_ar:
      'ببتيدات كولاجين من النوع الأول والثالث سريعة الذوبان في الماء أو القهوة أو العصائر.',
    price_qar: 165,
    original_price_qar: null,
    stock: 0,
    sizes: ['450 g (30 Servings)'],
    colors: [],
    flavors: [{ nameEn: 'Unflavored', nameAr: 'بدون نكهة' }],
    images: [],
    video_url: '',
    is_new_arrival: 0,
    is_best_seller: 0,
    is_featured: 0,
    collection_name: 'Daily Essentials',
    brand: 'ATHLOTEX Nutrition',
    weight_label: '450 g',
    serving_size: '15 g',
    servings_per_container: '30',
    ingredients_en: '100% Hydrolyzed Bovine Collagen Peptides (Type I & III).',
    ingredients_ar: '100% ببتيدات الكولاجين المتحلل.',
    nutrition_facts: [
      { nutrientEn: 'Collagen Peptides', nutrientAr: 'ببتيدات الكولاجين', amount: '15 g', dv: '-' },
      { nutrientEn: 'Protein', nutrientAr: 'البروتين', amount: '13.5 g', dv: '27%' },
    ],
    usage_instructions_en: 'Stir 1 scoop into hot or cold beverages daily.',
    usage_instructions_ar: 'أذب مكيالاً واحداً في مشروبك الساخن أو البارد يومياً.',
    warnings_en: 'Store sealed in a dry place.',
    warnings_ar: 'يُحفظ مغلقاً في مكان جاف.',
    specifications: [{ labelEn: 'Types', labelAr: 'الأنواع', value: 'Type I & III' }],
  },
];

const allMediaAssets = [
  { title: 'Official ATHLOTEX Wordmark Logo', url: OFFICIAL_LOGO_URL, media_type: 'image' },
  { title: 'Hero Campaign — Athlete & Supplements', url: HERO_CAMPAIGN_IMAGE_URL, media_type: 'image' },
  { title: 'Doha Gym Partnership Architectural Hero', url: GYM_PARTNERSHIP_HERO_URL, media_type: 'image' },
  { title: 'ATHLOTEX Apparel Promotional Video', url: OFFICIAL_APPAREL_VIDEO_URL, media_type: 'video' },
  { title: 'ATHLOTEX Hero Campaign Film', url: '/assets/aistudio/three_video_hero_row_final_f658596c.mp4', media_type: 'video' },
  { title: 'Signature Heavyweight Tee — Chalk Ivory', url: OFFICIAL_TSHIRT_IMAGE_URL, media_type: 'image' },
  { title: 'Performance Tee — Obsidian Black', url: APPAREL_TEE_BLACK_URL, media_type: 'image' },
  { title: 'Performance Tee — Charcoal', url: APPAREL_TEE_CHARCOAL_URL, media_type: 'image' },
  { title: 'Sleeveless Training Top — Ash', url: APPAREL_SLEEVELESS_ASH_URL, media_type: 'image' },
  { title: 'Training Shorts — Slate Charcoal', url: APPAREL_SHORTS_SLATE_URL, media_type: 'image' },
  { title: 'Training Shorts — Midnight Navy', url: APPAREL_SHORTS_NAVY_URL, media_type: 'image' },
  { title: 'Optimum Nutrition Gold Standard Whey', url: SUPP_WHEY_GOLD_URL, media_type: 'image' },
  { title: 'Trufuel Whey Troop', url: SUPP_WHEY_TRUFUEL_URL, media_type: 'image' },
  { title: 'Applied Nutrition Beef-XP Isolate', url: SUPP_ISOLATE_BEEFXP_URL, media_type: 'image' },
  { title: 'Micronized Creatine 600g', url: SUPP_CREATINE_ON_URL, media_type: 'image' },
  { title: 'Creatine Powder 300g', url: SUPP_CREATINE_ON_SMALL_URL, media_type: 'image' },
  { title: 'Dark Lab Pure Creatine 500g', url: SUPP_CREATINE_DARKLAB_URL, media_type: 'image' },
  { title: 'Nitro Surge Pre-Workout', url: SUPP_PREWORKOUT_NITRO_URL, media_type: 'image' },
  { title: 'Aftermath BCAA Formula', url: SUPP_BCAA_AFTERMATH_URL, media_type: 'image' },
];

export function seedDatabaseIfEmpty() {
  const catCount = (db.prepare('SELECT COUNT(*) as c FROM categories').get() as { c: number }).c;
  if (catCount === 0) {
    const insertCat = db.prepare(`
      INSERT INTO categories (slug, parent_type, name_en, name_ar, description_en, description_ar, sort_order)
      VALUES (@slug, @parent_type, @name_en, @name_ar, @description_en, @description_ar, @sort_order)
    `);
    db.transaction(() => {
      for (const cat of seedCategories) insertCat.run(cat);
    })();
  }

  const prodCount = (db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c;
  const insertProd = db.prepare(`
    INSERT OR IGNORE INTO products (
      slug, sku, type, category_slug, name_en, name_ar, description_en, description_ar,
      price_qar, original_price_qar, stock, sizes_json, colors_json, flavors_json,
      images_json, video_url, is_new_arrival, is_best_seller, is_featured, is_active,
      collection_name, brand, weight_label, serving_size, servings_per_container,
      ingredients_en, ingredients_ar, nutrition_facts_json, usage_instructions_en,
      usage_instructions_ar, warnings_en, warnings_ar, specifications_json
    ) VALUES (
      @slug, @sku, @type, @category_slug, @name_en, @name_ar, @description_en, @description_ar,
      @price_qar, @original_price_qar, @stock, @sizes_json, @colors_json, @flavors_json,
      @images_json, @video_url, @is_new_arrival, @is_best_seller, @is_featured, 1,
      @collection_name, @brand, @weight_label, @serving_size, @servings_per_container,
      @ingredients_en, @ingredients_ar, @nutrition_facts_json, @usage_instructions_en,
      @usage_instructions_ar, @warnings_en, @warnings_ar, @specifications_json
    )
  `);

  db.transaction(() => {
    for (const p of seedProducts) {
      const res = insertProd.run({
        slug: p.slug,
        sku: p.sku,
        type: p.type,
        category_slug: p.category_slug,
        name_en: p.name_en,
        name_ar: p.name_ar,
        description_en: p.description_en,
        description_ar: p.description_ar,
        price_qar: p.price_qar,
        original_price_qar: p.original_price_qar,
        stock: p.stock,
        sizes_json: JSON.stringify(p.sizes || []),
        colors_json: JSON.stringify(p.colors || []),
        flavors_json: JSON.stringify(p.flavors || []),
        images_json: JSON.stringify(p.images || []),
        video_url: p.video_url || '',
        is_new_arrival: p.is_new_arrival,
        is_best_seller: p.is_best_seller,
        is_featured: p.is_featured,
        collection_name: p.collection_name || 'Core Performance',
        brand: p.brand || 'ATHLOTEX',
        weight_label: (p as Record<string, unknown>).weight_label || '',
        serving_size: (p as Record<string, unknown>).serving_size || '',
        servings_per_container: (p as Record<string, unknown>).servings_per_container || '',
        ingredients_en: (p as Record<string, unknown>).ingredients_en || '',
        ingredients_ar: (p as Record<string, unknown>).ingredients_ar || '',
        nutrition_facts_json: JSON.stringify((p as Record<string, unknown>).nutrition_facts || []),
        usage_instructions_en: (p as Record<string, unknown>).usage_instructions_en || '',
        usage_instructions_ar: (p as Record<string, unknown>).usage_instructions_ar || '',
        warnings_en: (p as Record<string, unknown>).warnings_en || '',
        warnings_ar: (p as Record<string, unknown>).warnings_ar || '',
        specifications_json: JSON.stringify(p.specifications || []),
      });

      if (prodCount === 0 && p.slug === 'athlotex-signature-heavyweight-tee-ivory') {
        const insertReview = db.prepare(`
          INSERT INTO reviews (product_id, author_name, rating, title, comment, verified_purchase)
          VALUES (?, ?, ?, ?, ?, 1)
        `);
        insertReview.run(
          res.lastInsertRowid,
          'Tariq Al-Mansoori',
          5,
          'Heavyweight quality built for Doha',
          'The 280 GSM cotton drape and collar structure feel genuinely luxury. Holds shape after wash and looks crisp everywhere in Lusail.'
        );
        insertReview.run(
          res.lastInsertRowid,
          'Nasser Al-Kuwari',
          5,
          'Clean silhouette and breathable weave',
          'Ordered size L to West Bay — arrived same day. Zero shrinkage and the ivory tone looks sharp.'
        );
      }

      // Sync newly uploaded images onto existing products that previously had empty images_json
      if (prodCount > 0 && p.images && p.images.length > 0) {
        const existingRow = db
          .prepare('SELECT id, images_json, video_url FROM products WHERE slug = ?')
          .get(p.slug) as { id: number; images_json: string; video_url: string } | undefined;
        if (existingRow) {
          const curImgs = JSON.parse(existingRow.images_json || '[]') as string[];
          if (curImgs.length === 0 || (p.slug === 'athlotex-signature-heavyweight-tee-ivory' && curImgs.length < 3)) {
            db.prepare("UPDATE products SET images_json = ?, video_url = COALESCE(NULLIF(video_url, ''), ?) WHERE id = ?").run(
              JSON.stringify(p.images),
              p.video_url || '',
              existingRow.id
            );
          }
        }
      }
    }
  })();

  const couponCount = (db.prepare('SELECT COUNT(*) as c FROM coupons').get() as { c: number }).c;
  if (couponCount === 0) {
    db.prepare(`
      INSERT INTO coupons (code, discount_type, discount_value, min_order_qar, expires_at, usage_limit, is_active)
      VALUES ('ATHLOTEX10', 'percentage', 10, 150, '2027-12-31', 1000, 1)
    `).run();
    db.prepare(`
      INSERT INTO coupons (code, discount_type, discount_value, min_order_qar, expires_at, usage_limit, is_active)
      VALUES ('DOHA25', 'fixed', 25, 250, '2027-12-31', 500, 1)
    `).run();
  }

  // Ensure homepage content includes hero campaign image + 2 dedicated video campaign sections
  const hp = db.prepare('SELECT content_json FROM homepage_content WHERE id = 1').get() as
    | { content_json: string }
    | undefined;
  if (!hp) {
    db.prepare('INSERT INTO homepage_content (id, content_json) VALUES (1, ?)').run(
      JSON.stringify(defaultHomepageContent)
    );
  } else {
    const parsed = JSON.parse(hp.content_json);
    let changed = false;
    if (!parsed.hero?.heroImageUrl) {
      parsed.hero = {
        ...defaultHomepageContent.hero,
        ...parsed.hero,
        heroImageUrl: HERO_CAMPAIGN_IMAGE_URL,
        videoUrl: '',
        primaryCtaEn: 'EXPLORE APPAREL',
        secondaryCtaEn: 'SHOP SUPPLEMENTS',
      };
      changed = true;
    }
    if (!parsed.apparelCampaign) {
      parsed.apparelCampaign = defaultHomepageContent.apparelCampaign;
      changed = true;
    }
    if (!parsed.supplementCampaign) {
      parsed.supplementCampaign = defaultHomepageContent.supplementCampaign;
      changed = true;
    }
    if (changed) {
      db.prepare('UPDATE homepage_content SET content_json = ? WHERE id = 1').run(
        JSON.stringify(parsed)
      );
    }
  }

  const ws = db.prepare('SELECT settings_json FROM website_settings WHERE id = 1').get() as
    | { settings_json: string }
    | undefined;
  if (!ws) {
    db.prepare('INSERT INTO website_settings (id, settings_json) VALUES (1, ?)').run(
      JSON.stringify(defaultWebsiteSettings)
    );
  } else {
    const parsedWs = JSON.parse(ws.settings_json);
    if (!parsedWs.gymHeroImageUrl) {
      parsedWs.gymHeroImageUrl = GYM_PARTNERSHIP_HERO_URL;
      db.prepare('UPDATE website_settings SET settings_json = ? WHERE id = 1').run(
        JSON.stringify(parsedWs)
      );
    }
  }

  // Register newly uploaded assets in media_assets if missing
  for (const m of allMediaAssets) {
    const exists = db.prepare('SELECT id FROM media_assets WHERE url = ?').get(m.url);
    if (!exists) {
      db.prepare(
        'INSERT INTO media_assets (title, url, media_type, provider) VALUES (?, ?, ?, ?)'
      ).run(m.title, m.url, m.media_type, 'asset');
    }
  }
}
