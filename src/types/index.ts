export type Language = 'en' | 'ar';

export interface ProductColor {
  nameEn: string;
  nameAr: string;
  hex: string;
}

export interface ProductFlavor {
  nameEn: string;
  nameAr: string;
}

export interface NutritionFact {
  nutrientEn: string;
  nutrientAr: string;
  amount: string;
  dv: string;
}

export interface ProductSpec {
  labelEn: string;
  labelAr: string;
  value: string;
}

export interface Product {
  id: number;
  slug: string;
  sku: string;
  type: 'apparel' | 'supplements';
  categorySlug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  priceQar: number;
  originalPriceQar: number | null;
  stock: number;
  sizes: string[];
  colors: ProductColor[];
  flavors: ProductFlavor[];
  images: string[];
  videoUrl: string;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  isActive: boolean;
  collectionName: string;
  brand: string;
  weightLabel: string;
  servingSize: string;
  servingsPerContainer: string;
  ingredientsEn: string;
  ingredientsAr: string;
  nutritionFacts: NutritionFact[];
  usageInstructionsEn: string;
  usageInstructionsAr: string;
  warningsEn: string;
  warningsAr: string;
  specifications: ProductSpec[];
  rating?: number;
  reviewCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: number;
  slug: string;
  parent_type: 'apparel' | 'supplements';
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  banner_url: string;
  sort_order: number;
  is_active: number;
  product_count?: number;
}

export interface Review {
  id: number;
  product_id: number;
  author_name: string;
  rating: number;
  title: string;
  comment: string;
  verified_purchase: number;
  created_at: string;
}

export interface CartItem {
  key: string;
  productId: number;
  slug: string;
  sku: string;
  type: 'apparel' | 'supplements';
  nameEn: string;
  nameAr: string;
  priceQar: number;
  imageUrl: string;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
  selectedFlavor: string;
  availableSizes: string[];
  availableColors: ProductColor[];
  availableFlavors: ProductFlavor[];
  stock: number;
}

export interface CustomerAddress {
  label: string;
  city: string;
  area: string;
  streetAddress: string;
  buildingNumber: string;
  apartmentNumber: string;
}

export interface Customer {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  whatsapp: string;
  addresses: CustomerAddress[];
  createdAt?: string;
}

export interface OrderSnapshotItem {
  productId: number;
  sku: string;
  slug: string;
  type: string;
  nameEn: string;
  nameAr: string;
  priceQar: number;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
  selectedFlavor: string;
  imageUrl: string;
}

export interface Order {
  id: number;
  order_number: string;
  customer_id: number | null;
  customer_name: string;
  email: string;
  phone: string;
  whatsapp: string;
  country: string;
  city: string;
  area: string;
  street_address: string;
  building_number: string;
  apartment_number: string;
  delivery_instructions: string;
  items_snapshot_json: string;
  subtotal_qar: number;
  shipping_qar: number;
  discount_qar: number;
  coupon_code: string;
  total_qar: number;
  payment_method: 'cod' | 'visa' | 'mastercard' | 'apple_pay';
  payment_status: 'pending' | 'awaiting_gateway' | 'paid' | 'failed' | 'refunded';
  order_status:
    | 'Pending'
    | 'Confirmed'
    | 'Processing'
    | 'Shipped'
    | 'Delivered'
    | 'Cancelled'
    | 'Refunded';
  created_at: string;
  updated_at: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PartnerLogo {
  id: string;
  name: string;
  subtitle?: string;
  imageUrl: string;
  href?: string;
}

export interface HomepageContent {
  hero: {
    kickerEn?: string;
    kickerAr?: string;
    headlineEn: string;
    headlineAr: string;
    subtitleEn: string;
    subtitleAr: string;
    primaryCtaEn: string;
    primaryCtaAr: string;
    primaryCtaLink: string;
    secondaryCtaEn: string;
    secondaryCtaAr: string;
    secondaryCtaLink: string;
    heroImageUrl?: string;
    videoUrl: string;
    posterImageUrl: string;
    autoplay: boolean;
    muted: boolean;
    loop: boolean;
    showControls: boolean;
  };
  apparelCampaign?: {
    kickerEn: string;
    kickerAr: string;
    headlineEn: string;
    headlineAr: string;
    descriptionEn: string;
    descriptionAr: string;
    ctaEn: string;
    ctaAr: string;
    ctaLink: string;
    videoUrl: string;
    posterImageUrl: string;
  };
  supplementCampaign?: {
    kickerEn: string;
    kickerAr: string;
    headlineEn: string;
    headlineAr: string;
    descriptionEn: string;
    descriptionAr: string;
    ctaEn: string;
    ctaAr: string;
    ctaLink: string;
    videoUrl: string;
    posterImageUrl: string;
  };
  story: {
    kickerEn: string;
    kickerAr: string;
    titleEn: string;
    titleAr: string;
    bodyEn: string;
    bodyAr: string;
    imageUrl: string;
  };
  campaign: {
    titleEn: string;
    titleAr: string;
    subtitleEn: string;
    subtitleAr: string;
    ctaEn: string;
    ctaAr: string;
    ctaLink: string;
  };
  partnerLogos?: PartnerLogo[];
  promoBanner: {
    enabled: boolean;
    textEn: string;
    textAr: string;
  };
  newsletter: {
    titleEn: string;
    titleAr: string;
    subtitleEn: string;
    subtitleAr: string;
  };
  footer: {
    brandDescriptionEn: string;
    brandDescriptionAr: string;
    copyrightEn: string;
    copyrightAr: string;
  };
}

export interface WebsiteSettings {
  brandName: string;
  logoUrl: string;
  gymHeroImageUrl?: string;
  whatsappNumber: string;
  whatsappLink: string;
  facebookUrl: string;
  instagramUrl: string;
  contactEmail: string;
  businessAddressEn: string;
  businessAddressAr: string;
  currencyCode: string;
  currencySymbolAr: string;
  shippingFeeQar: number;
  freeShippingThresholdQar: number;
  storeAvailable: boolean;
  languagesEnabled: string[];
  paymentMethods: {
    apple_pay: boolean;
    visa: boolean;
    mastercard: boolean;
    cod: boolean;
  };
}

export interface MediaAsset {
  id: number;
  title: string;
  url: string;
  media_type: 'image' | 'video';
  provider: 'local' | 'cloudinary' | 'asset';
  created_at: string;
}

export interface GymPartnership {
  id: number;
  gym_name: string;
  contact_person: string;
  business_email: string;
  phone: string;
  whatsapp: string;
  gym_location: string;
  instagram_url: string;
  facebook_url: string;
  partnership_type: string;
  estimated_members: string;
  message: string;
  status: 'Pending' | 'Contacted' | 'Approved' | 'Rejected';
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export interface NewsletterSubscriber {
  id: number;
  email: string;
  language: string;
  created_at: string;
}

export interface AdminReview {
  id: number;
  product_id: number;
  product_name_en?: string;
  product_sku?: string;
  author_name: string;
  rating: number;
  title: string;
  comment: string;
  verified_purchase: number;
  created_at: string;
}

export interface CouponRecord {
  id: number;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_qar: number;
  expires_at: string | null;
  usage_limit: number;
  used_count: number;
  is_active: number;
}

export interface ContactMessageRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  created_at: string;
}

export interface InventoryLogRecord {
  id: number;
  product_id: number;
  sku: string;
  product_name: string;
  change_delta: number;
  previous_stock: number;
  new_stock: number;
  reason: string;
  created_at: string;
}
