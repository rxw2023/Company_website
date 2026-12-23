import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Navigation from '../components/Navigation';
import SeoHead from '../components/SeoHead';
import NotFoundPage from './NotFoundPage';
import { getTool, toolPath } from '../data/tools';
import { SITE } from '../data/products';

/** 工具未配置 minHeight 时的兜底高度（与线上 chunk 一致） */
const DEFAULT_FRAME_HEIGHT = 900;

/**
 * 在线工具页 —— 对应线上路由 /insights/tools/:slug
 *
 * 工具本身是 public/tools 下的静态页面，用 iframe 嵌入；onLoad 后
 * 向 iframe 注入「去掉 min-height」的补丁，并用 ResizeObserver 跟随
 * 内容实际高度，避免外层出现大段空白或内部滚动条。
 */
export default function ToolPage() {
  const { slug } = useParams<{ slug: string }>();
  const tool = getTool(slug);

  const [frameHeight, setFrameHeight] = useState(
    tool?.minHeight ?? DEFAULT_FRAME_HEIGHT
  );
  const [frameLoaded, setFrameLoaded] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const frameRequestRef = useRef<number | null>(null);

  // 路由切换或卸载时，断开旧 iframe 的高度观察并取消待执行的测量帧
  useEffect(
    () => () => {
      resizeObserverRef.current?.disconnect();
      if (frameRequestRef.current !== null) {
        cancelAnimationFrame(frameRequestRef.current);
      }
    },
    [slug]
  );

  // 找不到工具时交给 404 页面
  if (!tool) {
    return <NotFoundPage />;
  }

  const path = toolPath(tool.id);
  const fullUrl = `${SITE.url}${path}`;

  // WebApplication 结构化数据
  const toolSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.title,
    description: tool.description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    browserRequirements: '需要启用 JavaScript',
    inLanguage: 'zh-CN',
    isAccessibleForFree: true,
    url: fullUrl,
    publisher: { '@type': 'Organization', name: SITE.legalName },
  };

  // iframe 加载完成后：去掉内部页面的 min-height，并按内容高度同步外框高度
  const handleFrameLoad = () => {
    setFrameLoaded(true);

    const frameDocument = iframeRef.current?.contentDocument;
    if (!frameDocument?.head) return;

    // 工具页给 html/body 设了 min-height，嵌入时让它先归零，由外层跟随内容
    if (!frameDocument.getElementById('hd-embed-fit')) {
      const style = frameDocument.createElement('style');
      style.id = 'hd-embed-fit';
      style.textContent = 'html, body { min-height: 0 !important; }';
      frameDocument.head.appendChild(style);
    }

    const syncFrameHeight = () => {
      const body = frameDocument.body;
      if (!body) return;
      const contentHeight = Math.max(
        body.getBoundingClientRect().height,
        body.scrollHeight
      );
      if (!contentHeight) return;
      // 留 8px 余量；高度变化不超过 4px 时不动，避免抖动
      const nextHeight = Math.ceil(contentHeight) + 8;
      setFrameHeight((current) =>
        Math.abs(current - nextHeight) > 4 ? nextHeight : current
      );
    };

    syncFrameHeight();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => {
        if (frameRequestRef.current !== null) {
          cancelAnimationFrame(frameRequestRef.current);
        }
        frameRequestRef.current = requestAnimationFrame(syncFrameHeight);
      });
      observer.observe(frameDocument.documentElement);
      if (frameDocument.body) observer.observe(frameDocument.body);
      resizeObserverRef.current?.disconnect();
      resizeObserverRef.current = observer;
    }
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
          title={tool.title}
          description={tool.description}
          url={path}
          breadcrumbs={[
            { name: '首页', url: '/' },
            { name: '见解', url: '/insights' },
            { name: tool.title, url: path },
          ]}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(toolSchema) }}
        />

        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-16 sm:py-24">
          {/* 线上页面在这里再渲染一次 Header，但传了 showAiSpeechLogo=false（不显示） */}
          <Header showAiSpeechLogo={false} />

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
              {tool.category}
            </span>
            <span>{tool.badge}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.02em] text-[var(--warm-ink)] mb-4 leading-snug">
            {tool.title}
          </h1>
          <p className="text-[var(--warm-muted)] leading-relaxed mb-6 border-l-2 border-[var(--warm-primary)] pl-4 max-w-4xl">
            {tool.summary}
          </p>

          <section aria-label={tool.frameTitle} className="mb-12">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <p className="text-sm text-[var(--warm-muted)]">
                下方为交互工具，所有计算在本机浏览器完成，数据不会上传。
              </p>
              <a
                href={tool.frame}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-[var(--warm-primary)] hover:text-[var(--warm-primary-active)] transition-colors"
              >
                在新窗口打开完整工具 ↗
              </a>
            </div>
            <div className="relative rounded-xl border border-transparent bg-[var(--warm-surface)] overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
              {!frameLoaded && (
                <div
                  className="absolute inset-0 flex items-center justify-center text-sm text-[var(--warm-muted)]"
                  aria-hidden="true"
                >
                  工具加载中…
                </div>
              )}
              <iframe
                ref={iframeRef}
                src={tool.frame}
                title={tool.frameTitle}
                onLoad={handleFrameLoad}
                style={{ height: `${frameHeight}px`, opacity: frameLoaded ? 1 : 0 }}
                className="block w-full border-0 bg-white transition-opacity duration-300"
                loading="eager"
              />
            </div>
          </section>

          <div className="max-w-4xl">
            <h2 className="text-2xl font-semibold text-[var(--warm-ink)] mb-4">
              计算依据与使用说明
            </h2>

            {tool.formulas.length > 0 && (
              <div className="mb-8 rounded-xl border border-transparent bg-[var(--warm-surface)] p-5 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
                <h3 className="text-sm font-bold text-[var(--warm-ink)] mb-3">
                  核心公式
                </h3>
                <ul className="space-y-1.5 font-mono text-xs sm:text-sm text-[var(--warm-body)]">
                  {tool.formulas.map((formula) => (
                    <li key={formula}>{formula}</li>
                  ))}
                </ul>
              </div>
            )}

            {tool.sections.map((section, sectionIndex) => (
              <section className="mb-8" key={sectionIndex}>
                <h3 className="text-2xl font-semibold text-[var(--warm-ink)] mb-3">
                  {section.heading}
                </h3>
                {section.paragraphs.map((paragraph, paragraphIndex) => (
                  <p
                    className="text-[var(--warm-body)] leading-relaxed mb-3"
                    key={paragraphIndex}
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="mt-12 bg-[var(--warm-surface)] rounded-xl p-6 text-center">
            <h2 className="text-2xl font-semibold mb-2 text-[var(--warm-ink)]">
              有具体的项目要讨论？
            </h2>
            <p className="text-[var(--warm-muted)] text-sm mb-4">
              把房间尺寸和用途发给我们的技术团队，获取贴合实际的选型建议
            </p>
            <a
              href={`tel:${SITE.phone}`}
              className="inline-block bg-[var(--warm-primary)] text-white px-6 py-3 rounded-full text-[17px] leading-none font-medium shadow-[0_4px_14px_rgba(0,113,227,0.30)] hover:bg-[var(--warm-primary-active)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,113,227,0.40)] transition-all active:scale-[0.96]"
            >
              致电 {SITE.phone}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
