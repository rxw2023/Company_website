/**
 * 品牌层访问层 —— 首页「产品系列」区块 + /products 产品中心的卡片都从这里派生
 *
 * 数据本体：
 *   · brands.json                 品牌清单（顺序 = 页面 tab 顺序），含线上新版 catalog 文案与 logo
 *   · brands/<id>.json            非主品牌自己的产品卡片（2026-12 版 wanshi 4 款、hengdi 1 款）
 *   · products.json               主品牌产品（详情页 / 站内搜索 / AI 知识库都在那边）
 *   · brandProducts.json          非主品牌长详情页（/vancsys/*、/hravc/*）
 *
 * 图片统一走 productImages.ts 的自动登记表（key 空间全站一致）。
 */
import brandsData from './brands.json';
import wanshiData from './brands/wanshi.json';
import hengdiData from './brands/hengdi.json';
import { PRODUCTS, productPath } from './products';
import {
  BRAND_IMAGE_BY_KEY,
  HERO_IMAGE_BY_KEY,
  IMAGE_BY_KEY,
  PDF_BY_FILE,
} from './productImages';

// ============ 类型 ============

export interface BrandCatalogMeta {
  title: string;
  heading: string;
  intro: string;
  description: string;
  /** 某些品牌目录页不希望被搜索收录时会置 true */
  noindex?: boolean;
}

export interface BrandProduct {
  id: string;
  brand: string;
  model: string;
  name: string;
  category?: string;
  tagline?: string;
  desc?: string;
  status?: 'live' | 'soon';
  href?: string;
  cardImage?: string;
  /** 非主品牌产品卡片的图片比例，如 "16/7"；缺省按 4/3 处理 */
  aspect?: string;
  placeholder?: string;
  hoverImage?: string;
}

export interface Brand {
  id: string;
  name: string;
  enName: string;
  tabLabel: string;
  eyebrow: string;
  tagline: string;
  color: string;
  /** 品牌 logo 的图片 key（logo-aispeech / logo-wanshi / logo-hravc） */
  logo?: string;
  /** 产品中心品牌 tab 的专用 logo（hengdi 与主 logo 不同） */
  tabLogo?: string;
  isPrimary: boolean;
  dataFile?: string;
  emptyState?: string;
  placeholderCard?: boolean;
  /** /products 产品中心页头的标题、导语与 SEO description */
  catalog?: BrandCatalogMeta;
}

/** 首页 / 产品中心真正渲染用的视图模型：一个品牌 + 它这一屏要显示的卡片 */
export interface BrandView extends Brand {
  products: BrandProduct[];
}

interface BrandsCatalog {
  brands: Brand[];
}

interface BrandDataFile {
  brand: string;
  products: BrandProduct[];
}

const typed = brandsData as unknown as BrandsCatalog;

const BRAND_DATA_FILES: Record<string, BrandDataFile> = {
  wanshi: wanshiData as unknown as BrandDataFile,
  hengdi: hengdiData as unknown as BrandDataFile,
};

// ============ 导出 ============

/** 品牌清单，顺序即页面 tab 的顺序 */
export const BRANDS: readonly Brand[] = typed.brands;

/** 主品牌 id（默认选中的卡片） */
export const PRIMARY_BRAND_ID =
  (BRANDS.find((b) => b.isPrimary) || BRANDS[0])?.id ?? '';

export function getBrand(id: string | undefined): Brand | undefined {
  return id ? BRANDS.find((b) => b.id === id) : undefined;
}

/** 品牌入口：主品牌去 /products，其它品牌去 /products/<id> */
export function brandPath(id: string): string {
  return id === PRIMARY_BRAND_ID ? '/products' : `/products/${id}`;
}

/**
 * 路由参数 → 品牌。
 * 没传参数时落在主品牌；传了查不到则 invalid=true（页面显示 NotFound）。
 */
export function resolveBrandParam(brandId?: string): {
  brand: Brand | undefined;
  invalid: boolean;
} {
  if (!brandId) return { brand: getBrand(PRIMARY_BRAND_ID), invalid: false };
  const brand = getBrand(brandId);
  return { brand, invalid: !brand };
}

/** 读取 /products/<brand> 的完整品牌数据文件（新增品牌时在 BRAND_DATA_FILES 登记） */
export function getBrandDataFile(brandId: string): BrandDataFile | undefined {
  return BRAND_DATA_FILES[brandId];
}

function toBrandProducts(brandId: string, rows: BrandProduct[]): BrandProduct[] {
  return rows.map((p) => ({
    ...p,
    brand: p.brand || brandId,
    status: p.status || 'live',
  }));
}

/**
 * 品牌 id → 该品牌的产品卡片。
 * 主品牌取自 products.json；其余品牌取自各自的 brands/<id>.json。
 */
export function productsByBrand(brandId: string): BrandProduct[] {
  const brand = getBrand(brandId);
  if (!brand) return [];

  if (brand.isPrimary) {
    return PRODUCTS.filter((p) => (p.brand || PRIMARY_BRAND_ID) === brand.id).map(
      (p) => ({
        id: p.id,
        brand: brand.id,
        model: p.model,
        name: p.cardName,
        category: p.category,
        desc: p.cardDesc,
        status: 'live' as const,
        href: productPath(p.id),
        cardImage: p.cardImage,
      })
    );
  }

  const file = brand.dataFile ? BRAND_DATA_FILES[brand.id] : undefined;
  return toBrandProducts(brand.id, file?.products ?? []);
}

/** 页面「产品系列」区块的完整数据（品牌 + 产品），顺序 = brands.json 的顺序 */
export const BRAND_VIEWS: readonly BrandView[] = BRANDS.map((brand) => ({
  ...brand,
  products: productsByBrand(brand.id),
}));

/** 图片 key → 打包后的 URL（统一 key 空间，找不到时返回 undefined） */
export function resolveImageKey(key?: string): string | undefined {
  if (!key) return undefined;
  if (key.startsWith('data:')) return key;
  return (
    BRAND_IMAGE_BY_KEY[key] ||
    HERO_IMAGE_BY_KEY[key] ||
    IMAGE_BY_KEY[key] ||
    undefined
  );
}

export function brandImage(key?: string): string | undefined {
  return resolveImageKey(key);
}

/** 品牌产品彩页 key（文件名）→ 打包后的 PDF URL */
export function brandPdf(file?: string): string | undefined {
  if (!file) return undefined;
  return PDF_BY_FILE[file] ?? (file.startsWith('/') ? file : undefined);
}
