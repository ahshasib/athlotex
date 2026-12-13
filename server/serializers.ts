export interface ProductRow {
  id: number;
  slug: string;
  sku: string;
  type: 'apparel' | 'supplements';
  category_slug: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  price_qar: number;
  original_price_qar: number | null;
  stock: number;
  sizes_json: string;
  colors_json: string;
  flavors_json: string;
  images_json: string;
  video_url: string;
  is_new_arrival: number;
  is_best_seller: number;
  is_featured: number;
  is_active: number;
  collection_name: string;
  brand: string;
  weight_label: string;
  serving_size: string;
  servings_per_container: string;
  ingredients_en: string;
  ingredients_ar: string;
  nutrition_facts_json: string;
  usage_instructions_en: string;
  usage_instructions_ar: string;
  warnings_en: string;
  warnings_ar: string;
  specifications_json: string;
  created_at: string;
  updated_at: string;
}

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function serializeProduct(row: ProductRow) {
  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    type: row.type,
    categorySlug: row.category_slug,
    nameEn: row.name_en,
    nameAr: row.name_ar,
    descriptionEn: row.description_en,
    descriptionAr: row.description_ar,
    priceQar: row.price_qar,
    originalPriceQar: row.original_price_qar,
    stock: row.stock,
    sizes: safeParseJson<string[]>(row.sizes_json, []),
    colors: safeParseJson<{ nameEn: string; nameAr: string; hex: string }[]>(row.colors_json, []),
    flavors: safeParseJson<{ nameEn: string; nameAr: string }[]>(row.flavors_json, []),
    images: safeParseJson<string[]>(row.images_json, []),
    videoUrl: row.video_url || '',
    isNewArrival: Boolean(row.is_new_arrival),
    isBestSeller: Boolean(row.is_best_seller),
    isFeatured: Boolean(row.is_featured),
    isActive: Boolean(row.is_active),
    collectionName: row.collection_name,
    brand: row.brand,
    weightLabel: row.weight_label,
    servingSize: row.serving_size,
    servingsPerContainer: row.servings_per_container,
    ingredientsEn: row.ingredients_en,
    ingredientsAr: row.ingredients_ar,
    nutritionFacts: safeParseJson<
      { nutrientEn: string; nutrientAr: string; amount: string; dv: string }[]
    >(row.nutrition_facts_json, []),
    usageInstructionsEn: row.usage_instructions_en,
    usageInstructionsAr: row.usage_instructions_ar,
    warningsEn: row.warnings_en,
    warningsAr: row.warnings_ar,
    specifications: safeParseJson<{ labelEn: string; labelAr: string; value: string }[]>(
      row.specifications_json,
      []
    ),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
