/**
 * 「见解」文章数据访问层 —— 数据本体在 ./articles.json
 *
 * 2026-12 线上版新增 /insights 内容频道：
 *   /insights                → 文章列表（按日期倒序）
 *   /insights/:slug          → 文章详情
 * 另外 /insights/tools/:slug 的在线工具见 ./tools.ts。
 *
 * 封面复用已有产品/案例图库中的图片（coverImage 存的是资源 key 的别名）：
 * 线上原映射：av-infrastructure → e9-1、av-four-gates → e9-2、
 * jpeg2000-engineering-faq → e13-jpeg2000-faq。
 */
import catalog from './articles.json';
import { resolveImageKey } from './brands';

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  bullets: string[];
}

export interface Article {
  id: string;
  title: string;
  summary: string;
  category: string;
  author: string;
  date: string;
  readMinutes: number;
  coverImage: string;
  sections: ArticleSection[];
}

interface ArticleCatalog {
  seoDescription: string;
  articles: Article[];
}

const typed = catalog as unknown as ArticleCatalog;

export const ARTICLE_SEO_DESCRIPTION: string = typed.seoDescription;

/** 与线上列表一致：按 date 倒序（最新在前） */
export const ARTICLES: readonly Article[] = [...typed.articles].sort((a, b) =>
  b.date.localeCompare(a.date)
);

export const ARTICLE_CATEGORIES = Object.entries(
  ARTICLES.reduce<Record<string, number>>((acc, a) => {
    acc[a.category] = (acc[a.category] || 0) + 1;
    return acc;
  }, {})
)
  .map(([name, count]) => ({ name, count }))
  .sort((a, b) => b.count - a.count);

const BY_ID: Record<string, Article> = Object.fromEntries(
  ARTICLES.map((a) => [a.id, a])
);

export function getArticle(id: string | undefined): Article | undefined {
  return id ? BY_ID[id] : undefined;
}

export function articlePath(id: string): string {
  return `/insights/${id}`;
}

const COVER_IMAGE_KEY: Record<string, string> = {
  'av-infrastructure': 'e9-1',
  'av-four-gates': 'e9-2',
  'jpeg2000-engineering-faq': 'e13-jpeg2000-faq',
};

/** 文章封面资源 key → 打包后的 URL */
export function articleCoverImage(article: Article | undefined): string | undefined {
  if (!article) return undefined;
  return resolveImageKey(COVER_IMAGE_KEY[article.coverImage] ?? article.coverImage);
}
