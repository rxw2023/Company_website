/**
 * 工程案例「卡片级」数据访问层 —— 数据本体在 ./cases.json
 *
 * 首页案例网格、分类筛选、sitemap、预渲染的标题与描述从这里取。
 * 2026-12 线上版给案例加了语义化 slug（/case/hkust、/case/sjtu …），
 * 旧数字 id（e1/e2）仍然保留，nginx 会把旧链接 301 过来；
 * 这里和 products.ts 一样同时支持两种查询。
 *
 * 详情页正文不在这个文件里，见 ./caseDetails.ts。
 */
import catalog from './cases.json';

export interface CaseItem {
  id: string;
  /** 语义化 URL：/case/<slug> */
  slug?: string;
  /** 卡片短名。用于首页卡片与 sitemap —— 以本文件为准 */
  name: string;
  /** 卡片角标，如 "高等教育"。详情页角标是另一个值，见 caseDetails.json 的 detailTag */
  tag: string;
  /** 案例分类，见 CASE_CATEGORIES */
  category: string;
  /** 卡片主图，对应 assets/images/<cardImage>.webp。须等于详情页图集首图 */
  cardImage: string;
  /** 预渲染 / og:description */
  seoDescription: string;
}

interface CaseCatalog {
  seoDescription?: string;
  categories: string[];
  cases: CaseItem[];
}

const typed = catalog as unknown as CaseCatalog;

export const CASE_SEO_DESCRIPTION: string = typed.seoDescription ?? '';
export const CASE_CATEGORIES: readonly string[] = typed.categories;
export const CASES: readonly CaseItem[] = typed.cases;
export const CASE_IDS: readonly string[] = CASES.map((c) => c.id);

const BY_ID: Record<string, CaseItem> = Object.fromEntries(
  CASES.map((c) => [c.id, c])
);
const BY_SLUG: Record<string, CaseItem> = Object.fromEntries(
  CASES.filter((c) => c.slug).map((c) => [c.slug as string, c])
);

/** 同时接受旧数字 id 与新 slug */
export function getCase(idOrSlug: string | undefined): CaseItem | undefined {
  return idOrSlug ? BY_SLUG[idOrSlug] ?? BY_ID[idOrSlug] : undefined;
}

export function getCaseId(idOrSlug: string | undefined): string | undefined {
  return getCase(idOrSlug)?.id;
}

export function casePath(idOrSlug: string): string {
  const c = getCase(idOrSlug);
  return `/case/${c?.slug ?? idOrSlug}`;
}
