import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Navigation from '../components/Navigation';
import SeoHead from '../components/SeoHead';
import { CASES, CASE_CATEGORIES, CASE_SEO_DESCRIPTION, casePath } from '../data/cases';
import type { CaseItem } from '../data/cases';
import { CASE_IMAGE_BY_KEY } from '../data/productImages';
import { CARD_SIZES, responsiveImage } from '../data/responsiveImage';

// 分类 → 案例数。只有真的有案例的分类才会出现在筛选条里。
function buildCategoryCounts() {
  const counts = new Map<string, number>();
  for (const item of CASES) {
    if (item.category) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
  }
  return counts;
}

const categoryCounts = buildCategoryCounts();

function CaseCard({ item }: { item: CaseItem }) {
  const imageUrl = CASE_IMAGE_BY_KEY[item.cardImage];
  // 与详情页一样：先按资源 key 取原图，再拼响应式 srcSet；没有图时降级为文字占位。
  const { src, srcSet, sizes } = imageUrl
    ? responsiveImage(item.cardImage, imageUrl, CARD_SIZES)
    : { src: '', srcSet: undefined, sizes: undefined };

  return (
    <Link
      to={casePath(item.id)}
      className="group flex flex-col rounded-xl border border-transparent bg-[var(--warm-surface)] overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.04)] transition-all duration-500 hover:border-transparent hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1"
    >
      <div className="aspect-[16/10] overflow-hidden bg-[var(--warm-surface)]">
        {imageUrl ? (
          <img
            src={src}
            srcSet={srcSet}
            sizes={sizes}
            alt={item.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[var(--warm-muted)] text-sm">
            {item.name}
          </div>
        )}
      </div>
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-medium text-[var(--warm-primary)] border border-[var(--warm-primary)]/40 rounded-full px-2 py-0.5">
            {item.category}
          </span>
          <span className="text-xs text-[var(--warm-muted)]">{item.tag}</span>
        </div>
        <h2 className="text-xl font-semibold text-[var(--warm-ink)] leading-snug line-clamp-2 group-hover:text-[var(--warm-primary)] transition-colors">
          {item.name}
        </h2>
        <span className="mt-3 inline-block text-sm font-medium text-[var(--warm-primary)]">
          查看案例 →
        </span>
      </div>
    </Link>
  );
}

export default function CasesListPage() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const filtered = useMemo(
    () => (activeCategory ? CASES.filter((item) => item.category === activeCategory) : CASES),
    [activeCategory]
  );
  const categories = ['全部', ...CASE_CATEGORIES.filter((category) => categoryCounts.has(category))];

  return (
    <>
      <Navigation />
      <div
        id="main-content"
        tabIndex={-1}
        className="min-h-screen bg-[var(--warm-canvas)] text-[var(--warm-body)] pt-16"
      >
        <SeoHead
          title="客户案例"
          description={CASE_SEO_DESCRIPTION}
          url="/cases"
          breadcrumbs={[
            { name: '首页', url: '/' },
            { name: '客户案例', url: '/cases' },
          ]}
        />

        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-16 sm:py-24">
          <Header />

          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.02em] text-[var(--warm-ink)] mb-2">客户案例</h1>
              <p className="text-[var(--warm-muted)] text-sm sm:text-base">
                服务高校、金融机构、酒店及政企客户，每一个案例都是信任的见证
              </p>
            </div>
            <span className="text-xs text-[var(--warm-muted)]">共 {CASES.length} 个案例</span>
          </div>

          {/* 分类筛选 */}
          <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="案例分类">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={
                  category === '全部' ? activeCategory === null : activeCategory === category
                }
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

          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-[var(--warm-muted)] text-sm mb-4">该分类下暂无案例，换个分类看看。</p>
              <button
                onClick={() => setActiveCategory(null)}
                className="text-sm text-[var(--warm-primary)] hover:text-[var(--warm-primary-active)] font-medium transition-colors"
              >
                查看全部案例
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((item) => (
                <CaseCard key={item.id} item={item} />
              ))}
            </div>
          )}

          {/* 联系引导 */}
          <div className="mt-12 bg-[var(--warm-surface)] rounded-xl p-6 text-center">
            <h2 className="text-2xl font-semibold mb-2 text-[var(--warm-ink)]">有类似的场景要做？</h2>
            <p className="text-[var(--warm-muted)] text-sm mb-4">
              参考同类项目的落地经验，把需求发给我们的技术团队评估可行性
            </p>
            <a
              href="tel:18814845538"
              className="inline-block bg-[var(--warm-primary)] text-white px-6 py-3 rounded-full text-[17px] leading-none font-medium shadow-[0_4px_14px_rgba(0,113,227,0.30)] hover:bg-[var(--warm-primary-active)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,113,227,0.40)] transition-all active:scale-[0.96]"
            >
              致电 18814845538
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
