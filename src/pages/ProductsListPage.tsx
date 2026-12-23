import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navigation from '../components/Navigation';
import Header from '../components/Header';
import SeoHead from '../components/SeoHead';
import NotFoundPage from './NotFoundPage';
import {
  BRANDS,
  PRIMARY_BRAND_ID,
  brandPath,
  resolveBrandParam,
  productsByBrand,
  resolveImageKey,
  type Brand,
} from '../data/brands';
import { PRODUCTS, productPath, PRODUCT_SEO_DESCRIPTION } from '../data/products';
import {
  responsiveImage,
  CARD_SIZES,
  type ResponsiveImageProps,
} from '../data/responsiveImage';

/** 产品列表卡片（由主品牌 PRODUCTS 或品牌产品数据派生） */
interface CatalogCard {
  key: string;
  href?: string;
  title: string;
  model: string;
  category?: string;
  desc?: string;
  imageKey?: string;
  soon?: boolean;
  fit: 'cover' | 'contain';
  aspect?: string;
}

/** 品牌 id → 该品牌在 /products 里展示的卡片 */
function getBrandCards(brand: Brand): CatalogCard[] {
  if (brand.isPrimary) {
    // 主品牌：取全站产品事实源，显示首页卡片名/文案
    return PRODUCTS.filter((p) => (p.brand || PRIMARY_BRAND_ID) === brand.id).map((p) => ({
      key: p.id,
      href: productPath(p.id),
      title: p.cardName || p.name,
      model: p.model,
      category: p.category,
      desc: p.cardDesc,
      imageKey: p.cardImage,
      fit: 'cover',
    }));
  }
  // 其它品牌：取各自的 brands/<id>.json（经 productsByBrand 统一读取）
  return productsByBrand(brand.id).map((p) => ({
    key: p.id,
    href: p.href,
    title: p.name,
    model: p.model,
    category: p.category,
    desc: p.desc || p.tagline,
    imageKey: p.cardImage,
    soon: p.status === 'soon',
    fit: 'contain',
    aspect: p.aspect,
  }));
}

/** 单张产品卡片 */
function ProductCard({ card }: { card: CatalogCard }) {
  const imageKey = card.imageKey;
  const imageUrl = resolveImageKey(imageKey);
  const {
    src,
    srcSet,
    sizes,
  }: ResponsiveImageProps =
    imageKey && imageUrl ? responsiveImage(imageKey, imageUrl, CARD_SIZES) : { src: '' };

  const cardBody = (
    <>
      <div
        className="overflow-hidden"
        style={{
          background: card.fit === 'contain' ? '#fff' : 'var(--warm-surface)',
          aspectRatio: card.aspect || '4 / 3',
        }}
      >
        {imageUrl ? (
          <img
            src={src}
            srcSet={srcSet}
            sizes={sizes}
            alt={card.title}
            loading="lazy"
            decoding="async"
            className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.04] ${card.fit === 'contain' ? `object-contain ${card.aspect ? 'p-2' : 'p-4'}` : 'object-cover'}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[var(--warm-muted)] text-sm">
            {card.model || card.title}
          </div>
        )}
      </div>
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-2 mb-2">
          {card.category && (
            <span className="text-xs font-medium text-[var(--warm-primary)] border border-[var(--warm-primary)]/40 rounded-full px-2 py-0.5">
              {card.category}
            </span>
          )}
          {card.model && (
            <span className="text-xs text-[var(--warm-muted)]">{card.model}</span>
          )}
        </div>
        <h2 className="text-xl font-semibold text-[var(--warm-ink)] leading-snug line-clamp-2 group-hover:text-[var(--warm-primary)] transition-colors">
          {card.title}
        </h2>
        {card.desc && (
          <p className="mt-2 text-sm text-[var(--warm-muted)] leading-relaxed line-clamp-3">
            {card.desc}
          </p>
        )}
        <span className="mt-3 inline-block text-sm font-medium text-[var(--warm-primary)]">
          {card.soon ? '即将上线' : '了解详情 →'}
        </span>
      </div>
    </>
  );

  const cardClass =
    'group flex flex-col rounded-xl border border-transparent bg-[var(--warm-surface)] overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.04)] transition-all duration-500 hover:border-transparent hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1';

  // 外部链接新窗口打开；站内链接用 Router Link；即将上线 / 无链接的卡片不可点
  if (card.href && /^https?:\/\//.test(card.href)) {
    return (
      <a href={card.href} target="_blank" rel="noopener noreferrer" className={cardClass}>
        {cardBody}
      </a>
    );
  }
  if (card.href && !card.soon) {
    return (
      <Link to={card.href} className={cardClass}>
        {cardBody}
      </Link>
    );
  }
  return <div className={`${cardClass} opacity-80`}>{cardBody}</div>;
}

export default function ProductsListPage() {
  const { brand: brandParam } = useParams();
  const { brand, invalid } = resolveBrandParam(brandParam);

  // 当前选中的产品分类（null = 全部）；切换品牌时回到「全部」
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  useEffect(() => {
    setActiveCategory(null);
  }, [brand?.id]);

  const cards = useMemo(() => (brand ? getBrandCards(brand) : []), [brand]);

  // 分类 → 该分类下的产品数（tab 上的数量角标）
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const card of cards) {
      if (card.category) counts.set(card.category, (counts.get(card.category) ?? 0) + 1);
    }
    return counts;
  }, [cards]);

  const visibleCards = activeCategory
    ? cards.filter((card) => card.category === activeCategory)
    : cards;

  if (invalid || !brand) return <NotFoundPage />;

  // 线上新版 catalog 文案（brands.json 的 catalog 字段）；缺省时按品牌回退
  const catalog = brand.catalog;
  const catalogTitle = catalog?.title || '产品中心';
  const heading = catalog?.heading || catalogTitle;
  const intro =
    catalog?.intro ||
    (brand.isPrimary
      ? `${brand.name} ${brand.enName} 全系列智能会议产品，覆盖大中小型会议室场景`
      : brand.tagline);
  const seoDescription =
    catalog?.description ||
    (brand.isPrimary ? PRODUCT_SEO_DESCRIPTION : `${brand.name}产品目录：${brand.tagline}`);
  // catalog.noindex 是线上新版的可选字段，本地 BrandCatalogMeta 类型尚未声明，读取时做窄化
  type CatalogWithNoindex = NonNullable<Brand['catalog']> & { noindex?: boolean };
  const noindex = (catalog as CatalogWithNoindex | undefined)?.noindex === true;

  const canonicalPath = brandPath(brand.id);
  // 至少两个分类时才显示分类筛选
  const showCategoryFilter = categoryCounts.size >= 2;

  return (
    <>
      <Navigation />
      <div
        id="main-content"
        tabIndex={-1}
        className="min-h-screen bg-[var(--warm-canvas)] text-[var(--warm-body)] pt-16"
      >
        <SeoHead
          title={catalogTitle}
          description={seoDescription}
          url={canonicalPath}
          noindex={noindex}
          breadcrumbs={
            brand.isPrimary
              ? [
                  { name: '首页', url: '/' },
                  { name: '产品中心', url: '/products' },
                ]
              : [
                  { name: '首页', url: '/' },
                  { name: '产品中心', url: '/products' },
                  { name: brand.name, url: canonicalPath },
                ]
          }
        />
        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-16 sm:py-24">
          {/* 本地 Header 支持直接传图片 key（会自行解析 URL 并按 key 取 logo 宽度） */}
          <Header
            logoSrc={brand.isPrimary ? undefined : brand.logo || brand.tabLogo}
            logoAlt={brand.name}
          />
          <div className="hd-cat-brands" role="tablist" aria-label="产品品牌">
            {BRANDS.map((item) => {
              const isActive = item.id === brand.id;
              const count = productsByBrand(item.id).length;
              return (
                <Link
                  key={item.id}
                  to={brandPath(item.id)}
                  role="tab"
                  aria-selected={isActive}
                  style={{ '--brandActive': 'var(--warm-primary)' } as CSSProperties}
                  className={`hd-cat-brand ${isActive ? 'active' : ''}`}
                >
                  {item.tabLogo ? (
                    <>
                      <img
                        className="hd-cat-brand-logo"
                        src={resolveImageKey(item.tabLogo)}
                        alt=""
                        aria-hidden="true"
                      />
                      <span className="sr-only">{item.tabLabel}</span>
                    </>
                  ) : (
                    <span className="hd-cat-brand-label">{item.tabLabel}</span>
                  )}
                  <span className="hd-cat-brand-count">{count > 0 ? count : '待'}</span>
                </Link>
              );
            })}
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.02em] text-[var(--warm-ink)] mb-2">
                {heading}
              </h1>
              <p className="text-[var(--warm-muted)] text-sm sm:text-base">{intro}</p>
            </div>
            <span className="text-xs text-[var(--warm-muted)]">共 {cards.length} 款产品</span>
          </div>
          {showCategoryFilter && (
            <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="产品分类">
              {['全部', ...categoryCounts.keys()].map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={category === '全部' ? activeCategory === null : activeCategory === category}
                  onClick={() => setActiveCategory(category === '全部' ? null : category)}
                  className={`px-3.5 py-1.5 rounded-full text-sm border transition-colors ${
                    (category === '全部' && activeCategory === null) || activeCategory === category
                      ? 'bg-[var(--warm-primary)] border-[var(--warm-primary)] text-white'
                      : 'border-[var(--warm-hairline)] text-[var(--warm-body)] hover:border-[var(--warm-primary)] hover:text-[var(--warm-primary)]'
                  }`}
                >
                  {category}
                  {category !== '全部' && (
                    <span className="ml-1 text-xs opacity-70">({categoryCounts.get(category)})</span>
                  )}
                </button>
              ))}
            </div>
          )}
          {cards.length === 0 ? (
            <div className="py-14 px-6 text-center bg-[var(--warm-surface)] rounded-xl">
              <p className="text-[var(--warm-ink)] font-medium mb-2">
                {brand.emptyState || '该品牌产品正在上架'}
              </p>
              <p className="text-sm text-[var(--warm-muted)] mb-5">
                需要该品牌的具体型号、价格与货期？联系我们获取当前可供清单。
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href="tel:18814845538"
                  className="inline-block bg-[var(--warm-primary)] text-white px-6 py-3 rounded-full text-[17px] leading-none font-medium shadow-[0_4px_14px_rgba(0,113,227,0.30)] hover:bg-[var(--warm-primary-active)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,113,227,0.40)] transition-all active:scale-[0.96]"
                >
                  致电 18814845538
                </a>
                <Link
                  to="/contact"
                  className="inline-block border border-[var(--warm-hairline)] text-[var(--warm-body)] px-6 py-3 rounded-full text-[17px] leading-none font-medium hover:border-[var(--warm-primary)] hover:text-[var(--warm-primary)] transition-colors"
                >
                  在线留言
                </Link>
              </div>
            </div>
          ) : visibleCards.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-[var(--warm-muted)] text-sm mb-4">
                该分类下暂无产品，换个分类看看。
              </p>
              <button
                onClick={() => setActiveCategory(null)}
                className="text-sm text-[var(--warm-primary)] hover:text-[var(--warm-primary-active)] font-medium transition-colors"
              >
                查看全部产品
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleCards.map((card) => (
                <ProductCard card={card} key={card.key} />
              ))}
            </div>
          )}
          {cards.length > 0 && (
            <div className="mt-12 bg-[var(--warm-surface)] rounded-xl p-6 text-center">
              <h2 className="text-2xl font-semibold mb-2 text-[var(--warm-ink)]">
                不确定哪款适合你的会议室？
              </h2>
              <p className="text-[var(--warm-muted)] text-sm mb-4">
                把房间尺寸和用途发给我们的技术团队，获取贴合实际的选型建议
              </p>
              <a
                href="tel:18814845538"
                className="inline-block bg-[var(--warm-primary)] text-white px-6 py-3 rounded-full text-[17px] leading-none font-medium shadow-[0_4px_14px_rgba(0,113,227,0.30)] hover:bg-[var(--warm-primary-active)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,113,227,0.40)] transition-all active:scale-[0.96]"
              >
                致电 18814845538
              </a>
            </div>
          )}
        </div>
        <style>{`
          .hd-cat-brands {
            display: flex;
            gap: 12px;
            margin-bottom: 28px;
          }
          .hd-cat-brand {
            --brandActive: var(--warm-primary);
            flex: 1 1 0;
            min-width: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            font-family: var(--font-body);
            font-size: 16px;
            font-weight: 500;
            color: var(--warm-body);
            background: var(--warm-surface);
            border: 1px solid transparent;
            border-left: 3px solid color-mix(in srgb, var(--brandActive) 35%, transparent);
            border-radius: 24px;
            padding: 16px 12px;
            min-height: 64px;
            text-decoration: none;
            box-shadow: 0 4px 12px rgba(0,0,0,0.04);
            transition: background 500ms cubic-bezier(0.25,0.1,0.25,1), color 500ms cubic-bezier(0.25,0.1,0.25,1), border-color 500ms cubic-bezier(0.25,0.1,0.25,1), box-shadow 500ms cubic-bezier(0.25,0.1,0.25,1);
          }
          .hd-cat-brand:hover {
            color: var(--warm-ink);
            background: var(--warm-surface);
            box-shadow: 0 20px 40px rgba(0,0,0,0.08);
            border-left-color: var(--brandActive);
          }
          .hd-cat-brand:focus-visible {
            outline: 2px solid var(--brandActive);
            outline-offset: 2px;
          }
          .hd-cat-brand.active {
            color: var(--warm-ink);
            background: color-mix(in srgb, var(--brandActive) 8%, var(--warm-surface));
            border-left-color: var(--brandActive);
          }
          .hd-cat-brand-logo {
            height: 22px;
            width: auto;
            mix-blend-mode: multiply;
            flex: 0 0 auto;
          }
          .hd-cat-brand-count {
            flex: 0 0 auto;
            font-size: 12px;
            font-weight: 600;
            line-height: 1;
            padding: 3px 7px;
            border-radius: 999px;
            background: var(--warm-surface);
            color: var(--warm-muted);
          }
          .hd-cat-brand.active .hd-cat-brand-count {
            background: var(--brandActive);
            color: #fff;
          }
          @media (max-width: 640px) {
            .hd-cat-brands { gap: 8px; }
            .hd-cat-brand { font-size: 14px; gap: 8px; padding: 12px 8px; min-height: 56px; }
            .hd-cat-brand-logo { height: 20px; }
          }
          @media (prefers-reduced-motion: reduce) {
            .hd-cat-brand { transition: none; }
          }
        `}</style>
      </div>
    </>
  );
}
