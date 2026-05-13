/**
 * Data types used by theme-nutflick templates and components.
 *
 * Mirrors the shapes produced by store-base's data layer (lib/pages.ts, lib/db.ts)
 * so the theme has no dependency on drizzle-orm or store-base internals.
 */

export interface NavItem {
  id: number;
  title: string;
  linkType: 'page' | 'product' | 'category' | 'custom';
  resourceSlug: string | null;
  url: string | null;
  openInNewTab: boolean;
  metadata: Record<string, unknown> | null;
  children: NavItem[];
}

export interface CategoryRow {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  imageKey: string | null;
  parentId: number | null;
  active: boolean;
  sortOrder: number | null;
}

export interface ProductRow {
  id: number;
  slug: string;
  name: string;
  shortName: string | null;
  altName: string | null;
  categoryId: number;
  categoryName: string;
  status: string;
  baseUnit: string;
  baseUnitValue: number | null;
  allowCustom: boolean | null;
  description: string | null;
  shortDesc: string | null;
  attributes: unknown;
  tags: unknown;
  taxRateId: number | null;
  seoTitle: string | null;
  seoDescription: string | null;
  featured: boolean | null;
  sortOrder: number | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface VariantRow {
  id: number;
  productId: number;
  name: string;
  sku: string | null;
  price: number;
  mrp: number | null;
  costPrice: number | null;
  weight: number | null;
  stockQuantity: number;
  trackInventory: boolean;
  allowBackorder: boolean;
  sortOrder: number | null;
}

export interface ProductImageRow {
  id: number;
  productId: number;
  variantId: number | null;
  imageKey: string;
  altText: string | null;
  sortOrder: number | null;
}

export type ProductWithDetails = ProductRow & {
  variants: VariantRow[];
  images: ProductImageRow[];
};

export interface ResolvedSection {
  id: number;
  pageId: number;
  type: string;
  config: Record<string, unknown>;
  sortOrder: number | null;
  visible: boolean | number | null;
  resolvedData: unknown;
}

export interface VideoReelItem {
  video: {
    id: number;
    videoKey: string;
    previewKey: string;
    title: string | null;
  };
  product: {
    id: number;
    slug: string;
    name: string;
    shortName: string | null;
    altName: string | null;
    shortDesc: string | null;
    categoryName: string;
    baseUnit: string;
  };
  defaultVariant: {
    id: number;
    price: number;
    mrp: number | null;
  };
  allVariants: {
    id: number;
    name: string;
    price: number;
    mrp: number | null;
  }[];
  primaryImage: {
    imageKey: string;
    altText: string | null;
  } | null;
}

export interface PageData {
  title: string;
  seoTitle: string | null;
  seoDescription: string | null;
  metadata?: Record<string, unknown> | null;
}

export interface AnnouncementItem {
  icon: string;
  text: string;
}

// ---------- Product page types ----------

export interface TrustBadge {
  icon: string;
  title: string;
  subtitle: string;
}

export interface UspHighlight {
  icon: string;
  title: string;
  description: string;
}

export interface DeliveryInfoItem {
  icon: string;
  text: string;
}

export interface PaymentMethodItem {
  icon: string;
  label: string;
}

export interface ProductVideoRow {
  id: number;
  productId: number;
  videoKey: string;
  previewKey: string;
  title: string | null;
  sortOrder: number | null;
}

export interface ProductAttribute {
  label: string;
  value: string;
}

export interface CompanionProduct {
  product: ProductWithDetails;
  selectedVariant: VariantRow;
}

export interface BrandStoryData {
  overline?: string;
  title?: string;
  hindiTitle?: string;
  paragraph1?: string;
  paragraph2?: string;
  stats?: { value: string; hindi: string; en: string }[];
}

export interface CustomTab {
  title: string;
  hindiTitle?: string;
  content: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface TestimonialData {
  text: string;
  author: string;
  rating?: number;
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  featuredImageKey: string | null;
  authorName: string | null;
  tags: string[] | null;
  status: string;
  publishedAt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  sortOrder: number;
  createdAt: string | null;
  updatedAt: string | null;
}
