import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Navigation from '../components/Navigation';
import SeoHead from '../components/SeoHead';
import NotFoundPage from './NotFoundPage';
import { getBrandProduct, brandProductPath } from '../data/brandProducts';
import type { BrandProductDetail } from '../data/brandProducts';
import { resolveImageKey } from '../data/brands';

/**
 * 品牌产品长详情页（HRAVC / 玩视智能 VANCSYS）
 *
 * 路由：/hravc/:slug、/vancsys/:slug —— 数据里的 id 即 URL slug。
 * 还原自线上 2026-12-22 版 BrandProductPage chunk，数据本体在 src/data/brandProducts.json。
 */

const SITE_URL = 'https://www.techhdi.com';
const COMPANY_NAME = '杭州恒迪视讯技术有限公司';
const PHONE = '18814845538';
const EMAIL = 'guo@techhdi.com';

/** 线上数据里「前面板 / 后面板」带 tip 字段，本地接口暂未声明，这里做局部扩展 */
type BrandPanel = BrandProductDetail['frontPanel'] & { tip?: string };

export default function BrandProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = getBrandProduct(slug);

  if (!product) return <NotFoundPage />;

  const isWanshi = product.brand === 'wanshi';
  const canonicalPath = brandProductPath(product);
  const logoKey = isWanshi ? 'logo-wanshi' : 'logo-hravc';
  const brandDescriptor = isWanshi ? '浙江合作伙伴' : '自有品牌';

  const heroImageUrl = resolveImageKey(product.heroImage);
  const keywords = `${product.name},${product.model},${product.brandName},恒迪视讯,音视频解决方案,智能会议`;
  const schemaImage = heroImageUrl
    ? heroImageUrl.startsWith('http')
      ? heroImageUrl
      : `${SITE_URL}${heroImageUrl}`
    : undefined;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.seoDescription,
    image: schemaImage,
    sku: product.model,
    category: product.category,
    brand: { '@type': 'Brand', name: product.brandName },
    offers: {
      '@type': 'Offer',
      availability: 'https://schema.org/InStock',
      priceCurrency: 'CNY',
      seller: { '@type': 'Organization', name: COMPANY_NAME },
    },
    url: `${SITE_URL}${canonicalPath}`,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '首页', item: SITE_URL },
      {
        '@type': 'ListItem',
        position: 2,
        name: '产品',
        item: `${SITE_URL}/#products`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: `${SITE_URL}${canonicalPath}`,
      },
    ],
  };

  const panels: BrandPanel[] = [product.frontPanel, product.rearPanel];

  return (
    <>
      <Navigation />
      <div
        id="main-content"
        tabIndex={-1}
        className="min-h-screen bg-[var(--warm-canvas)] text-[var(--warm-body)] pt-16"
      >
        <SeoHead
          title={product.name}
          description={product.seoDescription}
          keywords={keywords}
          url={canonicalPath}
          type="product"
          breadcrumbs={[
            { name: '首页', url: '/' },
            { name: '产品', url: '/#products' },
            { name: product.name, url: canonicalPath },
          ]}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <div className="max-w-4xl mx-auto px-6 lg:px-8 py-16 sm:py-24">
          <Header logoSrc={logoKey} logoAlt={product.brandName} />
          <article className="mt-8">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--warm-muted)] mb-4">
              <Link
                to={isWanshi ? '/products/wanshi' : '/products/hengdi'}
                className="hover:text-[var(--warm-primary)] transition-colors"
              >
                ← 返回{isWanshi ? '玩视智能' : 'HRAVC'}产品目录
              </Link>
              <span
                className="rounded-full px-2.5 py-0.5 font-medium"
                style={{
                  background: 'rgba(0,113,227,0.08)',
                  color: 'var(--warm-primary)',
                }}
              >
                {product.category}
              </span>
              <span>
                {product.brandName} {brandDescriptor}
              </span>
              <span>型号 {product.model}</span>
            </div>

          <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[var(--warm-ink)] mb-3 leading-snug">
              {product.name}
            </h1>
            <p className="text-sm text-[var(--warm-muted)] leading-relaxed mb-6">
              {product.tagline}
            </p>

            {heroImageUrl && (
              <div
                className="rounded-xl overflow-hidden bg-[var(--warm-surface)] mb-6"
                style={{ aspectRatio: product.heroAspect || '16 / 10' }}
              >
                <img
                  src={heroImageUrl}
                  alt={product.name}
                  decoding="async"
                  className="w-full h-full object-contain p-4"
                  style={{ mixBlendMode: 'multiply' }}
                />
              </div>
            )}

            <div className="flex flex-wrap gap-2 mb-8">
              {product.chips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-[var(--warm-hairline)] px-3 py-1 text-xs text-[var(--warm-body)]"
                >
                  {chip}
                </span>
              ))}
            </div>

            <div className="bg-[var(--warm-surface)] rounded-xl p-5 mb-10 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
              <div>
                <h2 className="font-semibold text-base text-[var(--warm-ink)] mb-1">
                  产品介绍资料
                </h2>
                <p className="text-sm text-[var(--warm-muted)]">
                  {product.pdfReady
                    ? 'PDF 内含完整接口定义、规格参数与接线说明'
                    : '资料上传中，如需请致电获取'}
                </p>
              </div>
              {product.pdfReady && product.pdf ? (
                <a
                  href={product.pdf}
                  download={`${product.model}产品介绍.pdf`}
                  className="inline-flex items-center justify-center bg-[var(--warm-primary)] text-white px-6 py-3 rounded-full text-[17px] leading-none font-medium shadow-[0_4px_14px_rgba(0,113,227,0.30)] hover:bg-[var(--warm-primary-active)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,113,227,0.40)] transition-all active:scale-[0.96] flex-shrink-0"
                >
                  <i className="fa-solid fa-file-pdf mr-2" aria-hidden="true" />
                  下载产品介绍 PDF
                </a>
              ) : (
                <span
                  className="inline-flex items-center justify-center border border-[var(--warm-hairline)] text-[var(--warm-muted)] px-6 py-3 rounded-full text-[17px] leading-none flex-shrink-0 cursor-not-allowed"
                  title={`资料上传中，如需请致电 ${PHONE}`}
                >
                  <i className="fa-solid fa-file-pdf mr-2" aria-hidden="true" />
                  资料上传中
                </span>
              )}
            </div>

            <section className="mb-10">
              <h2 className="text-2xl font-semibold text-[var(--warm-ink)] mb-4">
                产品概述
              </h2>
              <p className="text-[var(--warm-body)] leading-relaxed">
                {product.overview}
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-semibold text-[var(--warm-ink)] mb-4">
                典型应用场景
              </h2>
              <ul className="list-disc pl-6 space-y-2 text-[var(--warm-body)] leading-relaxed">
                {product.scenarios.map((scenario) => (
                  <li key={scenario}>{scenario}</li>
                ))}
              </ul>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-semibold text-[var(--warm-ink)] mb-4">
                核心优势
              </h2>
              <div className="space-y-5">
                {product.advantages.map((advantage) => (
                  <div
                    key={advantage.title}
                    className="border-l-2 border-[var(--warm-primary)] pl-4"
                  >
                    <h3 className="font-semibold text-[var(--warm-ink)] mb-1.5">
                      {advantage.title}
                    </h3>
                    <p className="text-sm text-[var(--warm-body)] leading-relaxed mb-2">
                      {advantage.body}
                    </p>
                    <p className="text-sm text-[var(--warm-muted)] leading-relaxed">
                      <span className="font-medium text-[var(--warm-primary)]">
                        工程价值：
                      </span>
                      {advantage.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {panels.map((panel) => {
              const panelImageUrl = resolveImageKey(panel.image);
              return (
                <section key={panel.title} className="mb-10">
                  <h2 className="text-2xl font-semibold text-[var(--warm-ink)] mb-4">
                    {panel.title}
                  </h2>
                  {panelImageUrl && (
                    <div
                      className="rounded-xl overflow-hidden bg-[var(--warm-surface)] mb-4"
                      style={{ aspectRatio: panel.aspect || '16 / 10' }}
                    >
                      <img
                        src={panelImageUrl}
                        alt={panel.title}
                        loading="lazy"
                        decoding="async"
                        className={`w-full h-full object-contain ${panel.aspect ? 'p-2' : 'p-4'}`}
                        style={{ mixBlendMode: 'multiply' }}
                      />
                    </div>
                  )}
                  <ul className="space-y-3">
                    {panel.items.map((item) => (
                      <li key={item.name} className="text-sm leading-relaxed">
                        <span className="font-medium text-[var(--warm-ink)]">
                          {item.name}
                        </span>
                        <span className="text-[var(--warm-muted)]">：</span>
                        <span className="text-[var(--warm-body)]">{item.desc}</span>
                      </li>
                    ))}
                  </ul>
                  {panel.tip && (
                    <p className="mt-4 text-sm text-[var(--warm-muted)] leading-relaxed bg-[var(--warm-surface)] rounded-lg p-4">
                      {panel.tip}
                    </p>
                  )}
                </section>
              );
            })}

            <section className="mb-10">
              <h2 className="text-2xl font-semibold text-[var(--warm-ink)] mb-4">
                典型应用方案
              </h2>
              <div className="space-y-4">
                {product.applications.map((application) => (
                  <div
                    key={application.title}
                    className="bg-[var(--warm-surface)] rounded-xl p-5"
                  >
                    <h3 className="font-semibold text-[var(--warm-ink)] mb-2">
                      {application.title}
                    </h3>
                    <p className="text-sm text-[var(--warm-body)] leading-relaxed">
                      {application.body}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-semibold text-[var(--warm-ink)] mb-4">
                技术规格
              </h2>
              <div className="rounded-xl border border-transparent overflow-hidden bg-[var(--warm-surface)] shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
                <table className="min-w-full text-sm">
                  <tbody>
                    {product.specs.map((spec) => (
                      <tr
                        key={spec.name}
                        className="border-b border-[var(--warm-hairline)] last:border-b-0"
                      >
                        <th className="text-left font-medium text-[var(--warm-ink)] px-4 py-3 bg-[var(--warm-surface)] w-28 align-top whitespace-nowrap">
                          {spec.name}
                        </th>
                        <td className="text-[var(--warm-body)] px-4 py-3 leading-relaxed">
                          {spec.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {product.package && product.package.length > 0 && (
              <section className="mb-10">
                <h2 className="text-2xl font-semibold text-[var(--warm-ink)] mb-4">
                  包装清单
                </h2>
                <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2 list-disc pl-6 text-sm text-[var(--warm-body)] leading-relaxed">
                  {product.package.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mb-10">
              <h2 className="text-2xl font-semibold text-[var(--warm-ink)] mb-4">
                部署与接线建议
              </h2>
              <ul className="list-disc pl-6 space-y-2 text-sm text-[var(--warm-body)] leading-relaxed">
                {product.wiring.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </section>

            <div className="mt-12 bg-[var(--warm-surface)] rounded-xl p-6 text-center">
              <h2 className="text-2xl font-semibold mb-2 text-[var(--warm-ink)]">
                有项目想聊聊？
              </h2>
              <p className="text-[var(--warm-muted)] text-sm mb-4">
                告诉我们房间尺寸和用途，技术团队会给出贴合实际的建议
              </p>
              <a
                href={`tel:${PHONE}`}
                className="inline-block bg-[var(--warm-primary)] text-white px-6 py-3 rounded-full text-[17px] leading-none font-medium shadow-[0_4px_14px_rgba(0,113,227,0.30)] hover:bg-[var(--warm-primary-active)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,113,227,0.40)] transition-all active:scale-[0.96]"
              >
                致电 {PHONE}
              </a>
              <p className="mt-3 text-xs text-[var(--warm-muted)]">{EMAIL}</p>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
