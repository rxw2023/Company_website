import { Helmet } from 'react-helmet-async';

interface ProductSchemaProps {
  id?: string;
  name: string;
  description: string;
  image: string;
  brand?: string;
}

interface SeoHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  url?: string;
  image?: string;
  type?: 'website' | 'product' | 'article';
  noindex?: boolean;
  product?: ProductSchemaProps;
  breadcrumbs?: { name: string; url: string }[];
  itemList?: { name: string; url: string }[];
}

const SITE_URL = 'https://www.techhdi.com';
const SITE_NAME = '恒迪视讯';

/**
 * 全站 SEO 头（按 2026-12-22 线上 bundle 的 SeoHead 还原）
 *
 * 与本地旧版的区别：
 *  - title 已经带「恒迪视讯」前缀时不再重复拼后缀
 *  - og:type 原样使用 type（article / product / website）
 *  - 补齐 og:site_name / og:locale / twitter card 系列
 *  - noindex 时输出 `noindex, nofollow`
 *  - image 自动补成绝对 URL
 */
export default function SeoHead({
  title,
  description,
  keywords,
  url,
  image,
  type = 'website',
  noindex = false,
  product,
  breadcrumbs,
  itemList,
}: SeoHeadProps) {
  const fullTitle = title
    ? title.startsWith(SITE_NAME)
      ? title
      : `${title} - ${SITE_NAME}`
    : `${SITE_NAME} - 专业音视频解决方案`;
  const fullUrl = url ? `${SITE_URL}${url}` : SITE_URL;
  const metaDesc =
    description ||
    '恒迪视讯专注于专业音视频解决方案，代理思必驰AISPEECH智能会议产品，服务高校、企业、政府、酒店等场景。';
  const fullImage = image
    ? image.startsWith('http')
      ? image
      : `${SITE_URL}${image.startsWith('/') ? '' : '/'}${image}`
    : undefined;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDesc} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow'} />
      <link rel="canonical" href={fullUrl} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDesc} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="zh_CN" />
      {fullImage && <meta property="og:image" content={fullImage} />}

      {/* Twitter Card */}
      <meta name="twitter:card" content={fullImage ? 'summary_large_image' : 'summary'} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDesc} />
      {fullImage && <meta name="twitter:image" content={fullImage} />}

      {/* Product Schema */}
      {product && (
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            description: product.description,
            image: fullImage ?? product.image,
            brand: {
              '@type': 'Brand',
              name: product.brand || 'AISPEECH',
            },
            offers: {
              '@type': 'Offer',
              availability: 'https://schema.org/InStock',
              priceCurrency: 'CNY',
              seller: {
                '@type': 'Organization',
                name: '恒迪视讯（杭州）科技有限公司',
              },
            },
            url: fullUrl,
          })}
        </script>
      )}

      {/* Breadcrumb Schema */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbs.map((crumb, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: crumb.name,
              item: `${SITE_URL}${crumb.url}`,
            })),
          })}
        </script>
      )}

      {/* 首页旧版仍会传 itemList —— 保留兼容分支 */}
      {itemList && itemList.length > 0 && (
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: '恒迪视讯 - 思必驰AISPEECH智能会议产品',
            numberOfItems: itemList.length,
            itemListElement: itemList.map((item, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: item.name,
              url: `${SITE_URL}${item.url}`,
            })),
          })}
        </script>
      )}
    </Helmet>
  );
}
