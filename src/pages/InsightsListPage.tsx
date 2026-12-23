import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Navigation from '../components/Navigation';
import SeoHead from '../components/SeoHead';
import {
  ARTICLES,
  ARTICLE_CATEGORIES,
  ARTICLE_SEO_DESCRIPTION,
  articleCoverImage,
  articlePath,
  type Article,
} from '../data/articles';
import { TOOLS, toolPath, type Tool } from '../data/tools';
import { PRODUCTS, productPath } from '../data/products';
import { resolveImageKey } from '../data/brands';

/** 普通浏览时每页展示的文章数 */
const PAGE_SIZE = 6;
/** 侧栏「产品速览」随机展示的产品数 */
const SIDEBAR_PRODUCT_COUNT = 4;
/** 侧栏「最新文章」的条数（与线上 chunk 一致，取日期倒序前 5 篇） */
const LATEST_ARTICLES = ARTICLES.slice(0, 5);

/** 文章卡片 */
function ArticleCard({ article }: { article: Article }) {
  const cover = articleCoverImage(article);

  return (
    <Link
      to={articlePath(article.id)}
      className="group flex flex-col rounded-xl border border-transparent bg-[var(--warm-surface)] overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.04)] transition-all duration-500 hover:border-transparent hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1"
    >
      <div className="p-5 pb-3">
        <h2 className="text-xl font-semibold text-[var(--warm-ink)] leading-snug line-clamp-2 group-hover:text-[var(--warm-primary)] transition-colors">
          {article.title}
        </h2>
        <div className="mt-2 text-xs text-[var(--warm-muted)]">
          {article.author} / {article.date}
        </div>
        <div className="mt-1 text-xs font-medium text-[var(--warm-primary)]">
          {article.category}
        </div>
      </div>
      {cover ? (
        <div className="aspect-[16/10] overflow-hidden bg-[var(--warm-surface)]">
          <img
            src={cover}
            alt={article.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </div>
      ) : null}
      <div className="flex flex-col flex-1 p-5 pt-3">
        <p className="text-sm text-[var(--warm-muted)] leading-relaxed line-clamp-3">
          {article.summary}
        </p>
        <span className="mt-3 inline-block text-sm font-medium text-[var(--warm-primary)]">
          阅读全文 →
        </span>
      </div>
    </Link>
  );
}

/** 在线工具卡片 */
function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link
      to={toolPath(tool.id)}
      className="group block rounded-xl border border-transparent bg-[var(--warm-surface)] p-6 sm:p-8 shadow-[0_4px_12px_rgba(0,0,0,0.04)] transition-all duration-500 hover:border-transparent hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-center gap-2">
            <span
              className="rounded-full px-2.5 py-0.5 text-xs font-medium"
              style={{
                background: 'rgba(0,113,227,0.08)',
                color: 'var(--warm-primary)',
              }}
            >
              {tool.badge}
            </span>
            <span className="text-xs text-[var(--warm-muted)]">
              {tool.category}
            </span>
          </div>
          <h3 className="text-lg font-bold leading-snug text-[var(--warm-ink)] transition-colors group-hover:text-[var(--warm-primary)]">
            {tool.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--warm-muted)] line-clamp-2">
            {tool.summary}
          </p>
        </div>
        <div className="shrink-0 sm:w-64">
          <ul className="space-y-1.5 text-xs text-[var(--warm-body)]">
            {tool.highlights.map((highlight) => (
              <li key={highlight} className="flex items-start gap-2">
                <svg
                  className="mt-0.5 w-3.5 h-3.5 shrink-0 text-[var(--warm-primary)]"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path
                    d="m3 8 3.2 3.2L13 4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
          <span className="mt-4 inline-block text-sm font-medium text-[var(--warm-primary)]">
            打开工具 →
          </span>
        </div>
      </div>
    </Link>
  );
}

/** 侧栏区块标题 */
function SidebarHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-sm font-bold text-[var(--warm-ink)] pb-2 mb-3 border-b border-[var(--warm-hairline)]">
      {children}
    </h2>
  );
}

export default function InsightsListPage() {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const listTopRef = useRef<HTMLDivElement>(null);

  // 搜索 + 分类筛选：搜索范围为标题、摘要与分类（与线上一致，区分大小写）
  const filteredArticles = useMemo(() => {
    const keyword = query.trim();
    return ARTICLES.filter((article) => {
      const matchesKeyword =
        !keyword ||
        article.title.includes(keyword) ||
        article.summary.includes(keyword) ||
        article.category.includes(keyword);
      const matchesCategory =
        !activeCategory || article.category === activeCategory;
      return matchesKeyword && matchesCategory;
    });
  }, [query, activeCategory]);

  const hasFilter = !!(query.trim() || activeCategory);
  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  // 有搜索/分类条件时一次展示全部命中结果；普通浏览时分页
  const visibleArticles = hasFilter
    ? filteredArticles
    : filteredArticles.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
      );

  // 筛选条件变化后回到第一页
  useEffect(() => {
    setPage(1);
  }, [query, activeCategory]);

  // 翻页时滚回文章列表顶部
  useEffect(() => {
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [currentPage]);

  // 侧栏产品速览：仅展示有卡片图的产品，每次进入页面随机取 4 个
  const sidebarProducts = useMemo(
    () =>
      [...PRODUCTS.filter((product) => !!product.cardImage)]
        .sort(() => Math.random() - 0.5)
        .slice(0, SIDEBAR_PRODUCT_COUNT),
    []
  );

  const clearFilters = () => {
    setQuery('');
    setActiveCategory(null);
  };

  return (
    <>
      <Navigation />
      <div
        id="main-content"
        tabIndex={-1}
        className="min-h-screen bg-[var(--warm-canvas)] text-[var(--warm-body)] pt-16"
      >
        <SeoHead
          title="见解"
          description={ARTICLE_SEO_DESCRIPTION}
          url="/insights"
          breadcrumbs={[
            { name: '首页', url: '/' },
            { name: '见解', url: '/insights' },
          ]}
        />
        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-16 sm:py-24">
          <Header showAiSpeechLogo={false} />

          {/* 页面标题与文章总数 */}
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.02em] text-[var(--warm-ink)] mb-2">
                见解
              </h1>
              <p className="text-[var(--warm-muted)] text-sm sm:text-base">
                音视频系统在设计、选型、施工、验收全过程的实践与思考
              </p>
            </div>
            <span className="text-xs text-[var(--warm-muted)]">
              共 {ARTICLES.length} 篇
            </span>
          </div>

          {/* 在线工具 */}
          {TOOLS.length > 0 && (
            <section aria-label="实用工具" className="mb-10">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-semibold text-[var(--warm-ink)]">
                  实用工具
                </h2>
                <span className="text-xs text-[var(--warm-muted)]">
                  在线计算，数据不上传
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {TOOLS.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
            {/* 左：文章列表、筛选结果、分页与联系引导 */}
            <div className="lg:col-span-2" ref={listTopRef}>
              {hasFilter && (
                <div className="flex items-center justify-between gap-3 mb-4 text-sm">
                  <span className="text-[var(--warm-muted)]">
                    {'找到 '}
                    {filteredArticles.length}
                    {' 篇'}
                    {activeCategory && !query.trim()
                      ? `「${activeCategory}」`
                      : ''}
                    {query.trim() ? `含「${query.trim()}」` : ''}
                    {' 的文章'}
                  </span>
                  <button
                    onClick={clearFilters}
                    className="text-[var(--warm-primary)] hover:text-[var(--warm-primary-active)] font-medium transition-colors"
                  >
                    清除筛选 ×
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {visibleArticles.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>

              {visibleArticles.length === 0 && (
                <div className="py-16 text-center">
                  <p className="text-[var(--warm-muted)] text-sm mb-4">
                    没有找到匹配的文章，换个关键词试试。
                  </p>
                  <button
                    onClick={clearFilters}
                    className="text-sm text-[var(--warm-primary)] hover:text-[var(--warm-primary-active)] font-medium transition-colors"
                  >
                    清除筛选条件
                  </button>
                </div>
              )}

              {!hasFilter && totalPages > 1 && (
                <nav
                  aria-label="文章分页"
                  className="mt-8 flex items-center justify-center gap-1.5"
                >
                  <button
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 rounded-lg text-sm border border-[var(--warm-hairline)] text-[var(--warm-body)] transition-colors hover:border-[var(--warm-primary)] hover:text-[var(--warm-primary)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-[var(--warm-hairline)] disabled:hover:text-[var(--warm-body)]"
                  >
                    ← 上一页
                  </button>
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                    (pageNumber) => (
                      <button
                        key={pageNumber}
                        onClick={() => setPage(pageNumber)}
                        aria-current={
                          pageNumber === currentPage ? 'page' : undefined
                        }
                        className={`min-w-[36px] px-2 py-1.5 rounded-lg text-sm border transition-colors ${
                          pageNumber === currentPage
                            ? 'bg-[var(--warm-primary)] border-[var(--warm-primary)] text-white'
                            : 'border-[var(--warm-hairline)] text-[var(--warm-body)] hover:border-[var(--warm-primary)] hover:text-[var(--warm-primary)]'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    )
                  )}
                  <button
                    onClick={() =>
                      setPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 rounded-lg text-sm border border-[var(--warm-hairline)] text-[var(--warm-body)] transition-colors hover:border-[var(--warm-primary)] hover:text-[var(--warm-primary)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-[var(--warm-hairline)] disabled:hover:text-[var(--warm-body)]"
                  >
                    下一页 →
                  </button>
                </nav>
              )}

              <div className="mt-12 bg-[var(--warm-surface)] rounded-xl p-6 text-center">
                <h2 className="text-2xl font-semibold mb-2 text-[var(--warm-ink)]">
                  有具体的项目要讨论？
                </h2>
                <p className="text-[var(--warm-muted)] text-sm mb-4">
                  把房间尺寸和用途发给我们的技术团队，获取贴合实际的建议
                </p>
                <a
                  href="tel:18814845538"
                  className="inline-block bg-[var(--warm-primary)] text-white px-6 py-3 rounded-full text-[17px] leading-none font-medium shadow-[0_4px_14px_rgba(0,113,227,0.30)] hover:bg-[var(--warm-primary-active)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,113,227,0.40)] transition-all active:scale-[0.96]"
                >
                  致电 18814845538
                </a>
              </div>
            </div>

            {/* 右：搜索、最新文章、分类与产品速览 */}
            <aside className="lg:col-span-1 space-y-8">
              <div>
                <SidebarHeading>搜索</SidebarHeading>
                <div className="relative">
                  <svg
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--warm-muted)] pointer-events-none"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="搜索文章…"
                    aria-label="搜索文章"
                    className="w-full pl-10 pr-4 py-3 rounded-[12px] border-2 border-transparent bg-[rgba(0,0,0,0.04)] text-[17px] text-[var(--warm-ink)] placeholder:text-[var(--warm-muted)] focus:outline-none focus:border-[var(--warm-primary)] transition-colors"
                  />
                </div>
              </div>

              <div>
                <SidebarHeading>最新文章</SidebarHeading>
                <ul className="space-y-2.5">
                  {LATEST_ARTICLES.map((article) => (
                    <li key={article.id}>
                      <Link
                        to={articlePath(article.id)}
                        className="block text-sm text-[var(--warm-body)] leading-snug hover:text-[var(--warm-primary)] transition-colors line-clamp-2"
                      >
                        {article.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <SidebarHeading>分类</SidebarHeading>
                <ul className="space-y-1.5">
                  <li>
                    <button
                      onClick={() => setActiveCategory(null)}
                      className={`w-full text-left text-sm transition-colors ${
                        activeCategory === null
                          ? 'text-[var(--warm-primary)] font-medium'
                          : 'text-[var(--warm-body)] hover:text-[var(--warm-primary)]'
                      }`}
                    >
                      {'全部 '}
                      <span className="text-xs text-[var(--warm-muted)]">
                        ({ARTICLES.length})
                      </span>
                    </button>
                  </li>
                  {ARTICLE_CATEGORIES.map((category) => (
                    <li key={category.name}>
                      <button
                        onClick={() =>
                          setActiveCategory((prev) =>
                            prev === category.name ? null : category.name
                          )
                        }
                        className={`w-full text-left text-sm transition-colors ${
                          activeCategory === category.name
                            ? 'text-[var(--warm-primary)] font-medium'
                            : 'text-[var(--warm-body)] hover:text-[var(--warm-primary)]'
                        }`}
                      >
                        {category.name}{' '}
                        <span className="text-xs text-[var(--warm-muted)]">
                          ({category.count})
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <SidebarHeading>产品速览</SidebarHeading>
                <ul className="space-y-3">
                  {sidebarProducts.map((product) => {
                    const image = resolveImageKey(product.cardImage);
                    return (
                      <li key={product.id}>
                        <Link
                          to={productPath(product.id)}
                          className="group flex items-center gap-3"
                        >
                          {image ? (
                            <img
                              src={image}
                              alt={product.cardName || product.name}
                              loading="lazy"
                              decoding="async"
                              className="w-14 h-14 rounded-lg object-cover border border-[var(--warm-hairline)] bg-white shrink-0"
                            />
                          ) : null}
                          <span className="text-sm text-[var(--warm-body)] leading-snug line-clamp-2 group-hover:text-[var(--warm-primary)] transition-colors">
                            {product.cardName || product.name}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <Link
                  to="/products"
                  className="inline-block mt-4 text-sm text-[var(--warm-primary)] hover:text-[var(--warm-primary-active)] font-medium transition-colors"
                >
                  查看全部产品 →
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
