/**
 * 顶部导航「产品」下拉大菜单的数据视图（线上 2026-12 版）
 *
 * 数据原文在 ./megaMenu.json（四组：会议音频 / 视频追踪 / 分布式传输 / 控制与协作），
 * 每一列 item 只是产品 id。这里把 id 解析成带名称、href、品牌色的可点击卡片。
 */
import raw from './megaMenu.json';
import { BRAND_VIEWS } from './brands';

interface RawColumn {
  id: string;
  label: string;
  items: string[];
}
interface RawGroup {
  id: string;
  label: string;
  en?: string;
  blurb?: string;
  columns: RawColumn[];
}

export interface MegaMenuCard {
  id: string;
  model: string;
  name: string;
  tagline: string;
  href: string;
  brandId: string;
  brandName: string;
  brandColor: string;
}

export interface MegaMenuColumn {
  id: string;
  label: string;
  items: MegaMenuCard[];
}
export interface MegaMenuGroup {
  id: string;
  label: string;
  en: string;
  blurb: string;
  columns: MegaMenuColumn[];
  count: number;
}

const rawGroups = (raw as unknown as { groups: RawGroup[] }).groups;

const lookup = new Map<string, MegaMenuCard>();
for (const brand of BRAND_VIEWS) {
  for (const p of brand.products) {
    if (p.status === 'soon' || !p.href) continue;
    lookup.set(p.id, {
      id: p.id,
      model: p.model,
      name: p.name,
      tagline: p.tagline || p.desc || '',
      href: p.href,
      brandId: brand.id,
      brandName: brand.name,
      brandColor: brand.color,
    });
  }
}

export const MEGA_GROUPS: MegaMenuGroup[] = rawGroups
  .map((g) => {
    const seen = new Set<string>();
    const columns = g.columns
      .map((col) => ({
        id: col.id,
        label: col.label,
        items: col.items
          .map((id) => lookup.get(id))
          .filter((x): x is MegaMenuCard => !!x)
          .filter((x) => (seen.has(x.id) ? false : (seen.add(x.id), true))),
      }))
      .filter((c) => c.items.length > 0);
    return {
      id: g.id,
      label: g.label,
      en: g.en ?? '',
      blurb: g.blurb ?? '',
      columns,
      count: seen.size,
    };
  })
  .filter((g) => g.columns.length > 0);

export const MEGA_PRODUCT_COUNT = MEGA_GROUPS.reduce((n, g) => n + g.count, 0);

/** 菜单底栏「按品牌查看」的链接（主品牌 → /products，其余 → /products/<id>） */
export const MEGA_BRANDS = BRAND_VIEWS.map((b) => ({
  id: b.id,
  label: b.name,
  color: b.color,
  href: b.id === 'aispeech' ? '/products' : `/products/${b.id}`,
}));
