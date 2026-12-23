/**
 * 非主品牌长详情页数据 —— 数据本体在 ./brandProducts.json
 *
 * 2026-12 线上版新增：
 *   /vancsys/nh-bj12aru-2t | nh-bj12aru-2r | ng-ctl100a | rm-p1w
 *   /hravc/imu42
 * 与 productDetails.json 的产品详情独立：这些是玩视智能 / HRAVC 的品牌产品。
 */
import catalog from './brandProducts.json';

export interface BrandProductAdvantage {
  title: string;
  body: string;
  value?: string;
}

export interface BrandProductPanel {
  title: string;
  image: string;
  aspect?: string;
  tip?: string;
  items: { name: string; desc: string }[];
}

export interface BrandProductDetail {
  id: string;
  brand: string;
  brandName: string;
  model: string;
  name: string;
  cardName: string;
  tagline: string;
  seoDescription: string;
  category: string;
  heroImage: string;
  heroAspect?: string;
  gallery: string[];
  chips: string[];
  overview: string;
  scenarios: string[];
  advantages: BrandProductAdvantage[];
  frontPanel: BrandProductPanel;
  rearPanel: BrandProductPanel;
  applications: { title: string; body: string }[];
  specs: { name: string; value: string }[];
  wiring: string[];
  /** 仅部分型号有「包装清单」 */
  package?: string[];
  pdf?: string;
  pdfReady?: boolean;
}

export const BRAND_PRODUCTS: readonly BrandProductDetail[] =
  catalog as unknown as BrandProductDetail[];

const BY_ID: Record<string, BrandProductDetail> = Object.fromEntries(
  BRAND_PRODUCTS.map((p) => [p.id, p])
);

export function getBrandProduct(id: string | undefined): BrandProductDetail | undefined {
  return id ? BY_ID[id] : undefined;
}

/** 玩视智能走 /vancsys/，自有品牌 HRAVC 走 /hravc/ */
export function brandProductPath(p: Pick<BrandProductDetail, 'brand' | 'id'>): string {
  return `${p.brand === 'wanshi' ? '/vancsys' : '/hravc'}/${p.id}`;
}

export function brandProductPathById(id: string): string | undefined {
  const p = getBrandProduct(id);
  return p ? brandProductPath(p) : undefined;
}
