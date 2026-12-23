import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Navigation from '../components/Navigation';
import NotFoundPage from './NotFoundPage';
import SeoHead from '../components/SeoHead';
import {
  articleCoverImage,
  articlePath,
  getArticle,
} from '../data/articles';

/**
 * 线上文章结构化数据里写死的站点地址与发布机构名称。
 * 注意：这里的机构名与站点配置 SITE.legalName 不同，按线上 chunk 原样保留。
 */
const SITE_URL = 'https://www.techhdi.com';
const PUBLISHER_NAME = '恒迪视讯（杭州）科技有限公司';

/**
 * 见解文章详情页 —— 对应线上路由 /insights/:slug
 *
 * 标题、封面、摘要、分节正文与文末电话 CTA 都来自文章数据层；
 * 另输出一份 Article JSON-LD（与 SeoHead 自带的面包屑 schema 并存）。
 */
export default function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const article = getArticle(slug);

  // 找不到文章时交给 404 页面
  if (!article) {
    return <NotFoundPage />;
  }

  const articleUrl = articlePath(article.id);
  const fullUrl = `${SITE_URL}/insights/${article.id}`;
  const coverImage = articleCoverImage(article);

  // Article 结构化数据：作者与发布方均为公司
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.summary,
    datePublished: article.date,
    inLanguage: 'zh-CN',
    author: { '@type': 'Organization', name: PUBLISHER_NAME },
    publisher: { '@type': 'Organization', name: PUBLISHER_NAME },
    mainEntityOfPage: fullUrl,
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
          title={article.title}
          description={article.summary}
          url={articleUrl}
          type="article"
          breadcrumbs={[
            { name: '首页', url: '/' },
            { name: '见解', url: '/insights' },
            { name: article.title, url: articleUrl },
          ]}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
        />

        <div className="max-w-3xl mx-auto px-6 lg:px-8 py-16 sm:py-24">
          {/* 线上页面在这里再渲染一次 Header，但传了 showAiSpeechLogo=false（不显示） */}
          <Header showAiSpeechLogo={false} />
          <article className="mt-8">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--warm-muted)] mb-4">
              <Link
                to="/insights"
                className="hover:text-[var(--warm-primary)] transition-colors"
              >
                ← 返回见解
              </Link>
              <span
                className="rounded-full px-2.5 py-0.5 font-medium"
                style={{
                  background: 'rgba(0,113,227,0.08)',
                  color: 'var(--warm-primary)',
                }}
              >
                {article.category}
              </span>
              <span>{article.author}</span>
              <span>{article.date}</span>
              <span>约 {article.readMinutes} 分钟</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.02em] text-[var(--warm-ink)] mb-6 leading-snug">
              {article.title}
            </h1>

            {coverImage && (
              <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[var(--warm-surface)] mb-8">
                <img
                  src={coverImage}
                  alt={article.title}
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <p className="text-[var(--warm-muted)] leading-relaxed mb-10 border-l-2 border-[var(--warm-primary)] pl-4">
              {article.summary}
            </p>

            {article.sections.map((section, sectionIndex) => (
              <section className="mb-10" key={sectionIndex}>
                {section.heading ? (
                  <h2 className="text-2xl font-semibold text-[var(--warm-ink)] mb-4">
                    {section.heading}
                  </h2>
                ) : null}
                {section.paragraphs.map((paragraph, paragraphIndex) => (
                  <p
                    className="text-[var(--warm-body)] leading-relaxed mb-4"
                    key={paragraphIndex}
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets.length > 0 && (
                  <ul className="list-disc pl-6 space-y-2 text-[var(--warm-body)] leading-relaxed">
                    {section.bullets.map((bullet, bulletIndex) => (
                      <li key={bulletIndex}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <div className="mt-12 bg-[var(--warm-surface)] rounded-xl p-6 text-center">
              <h2 className="text-2xl font-semibold mb-2 text-[var(--warm-ink)]">
                有项目想聊聊？
              </h2>
              <p className="text-[var(--warm-muted)] text-sm mb-4">
                告诉我们房间尺寸和用途，技术团队会给出贴合实际的建议
              </p>
              <a
                href="tel:18814845538"
                className="inline-block bg-[var(--warm-primary)] text-white px-6 py-3 rounded-full text-[17px] leading-none font-medium shadow-[0_4px_14px_rgba(0,113,227,0.30)] hover:bg-[var(--warm-primary-active)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,113,227,0.40)] transition-all active:scale-[0.96]"
              >
                致电 18814845538
              </a>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
