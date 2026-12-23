import { Link } from 'react-router-dom';
import Navigation from '../components/Navigation';
import SeoHead from '../components/SeoHead';
import { SITE } from '../data/products';

const MAIL_LOGIN_URL = 'https://qiye.aliyun.com/';
const MAIL_PAGE_URL = '/mail';

interface MailGuideSection {
  heading: string;
  paragraphs: string[];
}

interface MailGuide {
  loginUrl: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  buttonLabel: string;
  buttonHint: string;
  sections: MailGuideSection[];
}

/** 企业邮箱登录指引的全部文案与外链 */
const MAIL_GUIDE: MailGuide = {
  loginUrl: MAIL_LOGIN_URL,
  title: '企业邮箱登录',
  description: `恒迪视讯企业邮箱登录入口。员工在此进入阿里企业邮箱网页版，使用完整邮箱地址与密码登录；忘记密码请联系公司邮箱管理员，或致电 ${SITE.phone}。`,
  heading: '企业邮箱',
  intro:
    '本页供恒迪视讯内部成员登录公司邮箱。点击下方可在新窗口打开阿里企业邮箱网页版；本站不收集、不存储、不转发任何邮箱账号或密码。',
  buttonLabel: '登录企业邮箱',
  buttonHint: '在新窗口打开，请确认浏览器地址栏域名后再输入密码',
  sections: [
    {
      heading: '登录方式',
      paragraphs: [
        '在登录页输入完整的公司邮箱地址（例如 name@techhdi.com）和邮箱密码，不要只填用户名。',
        '阿里企业邮箱的账号体系与阿里云主账号相互独立，请勿使用阿里云账号密码登录。',
      ],
    },
    {
      heading: '忘记密码或账号被锁定',
      paragraphs: [
        '登录页提供「忘记密码」自助重置，前提是已绑定安全手机或安全邮箱。',
        `无法自助重置、账号被冻结、或安全手机已停用导致多因子验证失败时，请联系公司邮箱管理员（postmaster）处理，也可致电 ${SITE.phone}。`,
      ],
    },
    {
      heading: '邮件客户端配置',
      paragraphs: [
        '推荐使用阿里邮箱官方客户端，无需手工填写服务器参数。',
        '使用 Outlook、Foxmail 等第三方客户端时请启用 SSL 加密：SMTP 为 smtp.qiye.aliyun.com 端口 465，IMAP 为 imap.qiye.aliyun.com 端口 993，POP3 为 pop.qiye.aliyun.com 端口 995。',
      ],
    },
    {
      heading: '安全提示',
      paragraphs: [
        '登录前请确认浏览器地址栏是阿里邮箱官方域名；本站只提供跳转链接，任何情况下都不会要求你在 techhdi.com 的页面里填写邮箱密码。',
        '在公用或借用设备上登录后，请务必退出账号并关闭窗口。',
      ],
    },
  ],
};

/** 展示跳转目标域名，方便用户在输入密码前确认 */
function getLoginHost(): string {
  try {
    return new URL(MAIL_GUIDE.loginUrl).host;
  } catch {
    return '';
  }
}

export default function MailPage() {
  const loginHost = getLoginHost();

  return (
    <>
      <Navigation />
      <div
        id="main-content"
        tabIndex={-1}
        className="min-h-screen bg-[var(--warm-canvas)] text-[var(--warm-body)] pt-16"
      >
        <SeoHead
          title={MAIL_GUIDE.title}
          description={MAIL_GUIDE.description}
          url={MAIL_PAGE_URL}
          noindex
        />
        <main className="max-w-3xl mx-auto px-6 lg:px-8 py-16 sm:py-24">
          <nav
            aria-label="面包屑"
            className="mt-8 text-sm text-[var(--warm-muted)]"
          >
            <Link to="/" className="hover:text-[var(--warm-primary)]">
              首页
            </Link>
            <span className="mx-2">/</span>
            <span aria-current="page">企业邮箱</span>
          </nav>

          <h1 className="mt-4 text-4xl sm:text-5xl font-semibold tracking-[-0.02em] text-[var(--warm-ink)]">
            {MAIL_GUIDE.heading}
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--warm-muted)]">
            {MAIL_GUIDE.intro}
          </p>

          <section className="mt-8 rounded-xl border border-transparent bg-[var(--warm-surface)] p-6 sm:p-8 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
            <div className="flex items-start gap-3">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="mt-0.5 h-6 w-6 shrink-0 text-[var(--warm-primary)]"
              >
                <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
                <path d="m3.5 6.5 8.5 6 8.5-6" />
              </svg>
              <div>
                <h2 className="text-2xl font-semibold text-[var(--warm-ink)]">
                  登录公司邮箱
                </h2>
                <p className="mt-1 text-sm text-[var(--warm-muted)]">
                  请使用完整的公司邮箱地址（name@techhdi.com）登录。
                </p>
              </div>
            </div>

            <a
              href={MAIL_LOGIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full px-6 py-3 text-[17px] font-medium leading-none text-white shadow-[0_4px_14px_rgba(0,113,227,0.30)] transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,113,227,0.40)] active:scale-[0.96]"
              style={{ background: 'var(--warm-primary)' }}
            >
              {MAIL_GUIDE.buttonLabel}
              <span aria-hidden="true">↗</span>
            </a>

            <p className="mt-3 text-xs leading-relaxed text-[var(--warm-muted)]">
              {MAIL_GUIDE.buttonHint}
              {loginHost && (
                <>
                  <br />
                  当前跳转域名：
                  <span className="font-mono">{loginHost}</span>
                </>
              )}
            </p>
          </section>

          <div className="mt-10 space-y-8">
            {MAIL_GUIDE.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-2xl font-semibold text-[var(--warm-ink)]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-2 text-sm sm:text-base leading-relaxed text-[var(--warm-body)]"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-4 border-t border-[var(--warm-hairline)] pt-6 text-sm">
            <Link to="/" className="text-[var(--warm-primary)] hover:underline">
              返回首页
            </Link>
            <Link
              to="/contact"
              className="text-[var(--warm-primary)] hover:underline"
            >
              联系我们
            </Link>
          </div>
        </main>
      </div>
    </>
  );
}
