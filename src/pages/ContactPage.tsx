import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Header from '../components/Header';
import Navigation from '../components/Navigation';
import SeoHead from '../components/SeoHead';
import { SITE } from '../data/products';

/** 最多可上传的图片数量 */
const MAX_IMAGES = 3;
/** 单张图片大小上限：5MB */
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
/** 允许上传的图片 MIME 类型 */
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const CONTACT_TITLE = '联系我们';
const CONTACT_DESCRIPTION = `如有思必驰音视频产品采购、方案设计或服务咨询需求，请填写联系表单，恒迪视讯将立即与您联系。也欢迎直接致电 ${SITE.phone}。`;
const CONTACT_KEYWORDS =
  '联系我们,音视频方案咨询,思必驰产品采购,恒迪视讯联系方式,会议室方案设计';

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error';

interface ContactImage {
  name: string;
  base64: string;
  type: string;
}

interface ContactApiResponse {
  ok?: boolean;
  error?: string;
}

export default function ContactPage() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [images, setImages] = useState<ContactImage[]>([]);
  /** 蜜罐字段：正常用户看不到，填写了就被后端当作机器人 */
  const [websiteHp, setWebsiteHp] = useState('');
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  /** 电话只按数字位数校验（至少 7 位），与线上保持一致 */
  const phoneDigits = phone.replace(/\D/g, '');

  /** 提交前校验，返回错误文案；通过则返回 null */
  const validate = (): string | null => {
    if (!name.trim()) return '请填写您的称呼';
    if (!company.trim()) return '请填写公司名称';
    if (phoneDigits.length < 7) return '请填写有效的联系电话';
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return '邮箱格式不正确';
    }
    return null;
  };

  /** 选择图片：数量、格式、大小校验通过后读成 base64，随表单 JSON 一并提交 */
  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (!selectedFiles.length) return;

    const remainingSlots = MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setError(`最多上传 ${MAX_IMAGES} 张图片`);
      return;
    }

    const filesToAdd = selectedFiles.slice(0, remainingSlots);
    for (const file of filesToAdd) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        setError('仅支持 JPG / PNG / WebP 格式的图片');
        return;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        setError('单张图片不能超过 5MB');
        return;
      }
    }

    setError('');
    Promise.all(
      filesToAdd.map(
        (file) =>
          new Promise<ContactImage>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const dataUrl = String(reader.result);
              resolve({
                name: file.name,
                base64: dataUrl.split(',')[1] || '',
                type: file.type,
              });
            };
            reader.onerror = () => reject(new Error('read-failed'));
            reader.readAsDataURL(file);
          }),
      ),
    ).then((newImages) => setImages((prev) => [...prev, ...newImages]));

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'submitting') return;

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setStatus('submitting');
    setError('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          company: company.trim(),
          phone: phone.trim(),
          email: email.trim(),
          message: message.trim(),
          images,
          website_hp: websiteHp,
        }),
      });

      if (response.ok) {
        const result: ContactApiResponse | null = await response
          .json()
          .catch(() => null);
        if (result && result.ok) {
          setStatus('success');
          return;
        }
      }

      const errorResult: ContactApiResponse | null = await response
        .json()
        .catch(() => null);
      setError(
        errorResult?.error || `提交失败，请稍后重试或直接致电 ${SITE.phone}`,
      );
      setStatus('error');
    } catch {
      setError(`网络异常，请稍后重试或直接致电 ${SITE.phone}`);
      setStatus('error');
    }
  };

  /** 提交成功后的「再填一份」：只清空表单，保留状态重置为其默认值 */
  const handleReset = () => {
    setStatus('idle');
    setName('');
    setCompany('');
    setPhone('');
    setEmail('');
    setMessage('');
    setImages([]);
  };

  const fieldClass =
    'w-full rounded-[12px] border-2 border-transparent bg-[var(--warm-canvas)] px-4 py-3 text-[17px] leading-normal text-[var(--warm-ink)] placeholder:text-[var(--warm-muted)] outline-none transition-colors focus:border-[var(--warm-primary)]';
  const labelClass =
    'block text-sm font-medium text-[var(--warm-ink)] mb-2.5';

  return (
    <>
      <Navigation />
      <div
        id="main-content"
        tabIndex={-1}
        className="min-h-screen bg-[var(--warm-canvas)] text-[var(--warm-body)] pt-16"
      >
        <SeoHead
          title={CONTACT_TITLE}
          description={CONTACT_DESCRIPTION}
          url="/contact"
          keywords={CONTACT_KEYWORDS}
          breadcrumbs={[
            { name: '首页', url: '/' },
            { name: '联系我们', url: '/contact' },
          ]}
        />
        <Header showAiSpeechLogo={false} />
        <div className="max-w-3xl mx-auto px-6 py-20 sm:py-28">
          <div className="text-center mb-12 sm:mb-16">
            <h1 className="text-4xl sm:text-6xl font-semibold tracking-[-0.02em] leading-[1.1] text-[var(--warm-ink)] mb-4">
              联系我们
            </h1>
            <p className="text-[var(--warm-muted)] text-[17px] sm:text-[21px] max-w-2xl mx-auto leading-[1.5]">
              如果您有关于我们的产品范围或服务的查询，请填写下面的联系表单，我们会立即与您联系。
            </p>
          </div>

          {status === 'success' ? (
            <div
              className="rounded-[24px] bg-[var(--warm-surface)] px-6 py-14 text-center shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
              role="status"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[rgba(52,199,89,0.12)] text-2xl text-[#34c759]" aria-hidden="true">
                ✓
              </div>
              <h2 className="text-xl font-semibold text-[var(--warm-ink)] mb-2">
                已收到您的咨询
              </h2>
              <p className="text-sm text-[var(--warm-muted)] leading-relaxed">
                我们会尽快与您联系。如需即时响应，欢迎直接致电
                <a
                  href={`tel:${SITE.phone}`}
                  className="text-[var(--warm-primary)] mx-1"
                >
                  {SITE.phone}
                </a>
                或发送邮件至
                <a
                  href={`mailto:${SITE.email}`}
                  className="text-[var(--warm-primary)] mx-1"
                >
                  {SITE.email}
                </a>
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-6 text-sm text-[var(--warm-muted)] hover:text-[var(--warm-primary)] transition-colors"
              >
                再填一份
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-[24px] bg-[var(--warm-surface)] px-6 py-8 sm:px-10 sm:py-12 space-y-6 shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
            >
              <div>
                <label className={labelClass} htmlFor="contact-name">
                  姓名 <span className="text-[var(--warm-primary)]">*</span>
                </label>
                <input
                  id="contact-name"
                  className={fieldClass}
                  placeholder="我们如何称呼您？"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={50}
                  autoComplete="name"
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="contact-company">
                  公司 <span className="text-[var(--warm-primary)]">*</span>
                </label>
                <input
                  id="contact-company"
                  className={fieldClass}
                  placeholder="公司名/官网链接"
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                  maxLength={100}
                  autoComplete="organization"
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="contact-phone">
                  电话 <span className="text-[var(--warm-primary)]">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="shrink-0 rounded-[12px] bg-[var(--warm-canvas)] px-4 py-3 text-[17px] leading-normal text-[var(--warm-muted)]">
                    中国 +86
                  </span>
                  <input
                    id="contact-phone"
                    className={fieldClass}
                    placeholder="手机号 / 带区号的固话"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    maxLength={30}
                    autoComplete="tel"
                    inputMode="tel"
                  />
                </div>
              </div>

              <div>
                <label className={labelClass} htmlFor="contact-email">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  className={fieldClass}
                  placeholder="name@company.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  maxLength={100}
                  autoComplete="email"
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="contact-message">
                  内容
                </label>
                <textarea
                  id="contact-message"
                  className={`${fieldClass} min-h-[140px] resize-y`}
                  placeholder="请描述您的场景、面积、期望功能或时间计划，信息越具体，我们的方案越准确。"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  maxLength={2000}
                />
              </div>

              <div>
                <span className={labelClass}>添加图片</span>
                <div className="flex flex-wrap items-start gap-3">
                  {images.map((image, index) => (
                    <div
                      key={`${image.name}-${index}`}
                      className="relative h-20 w-20 overflow-hidden rounded-[18px] border border-[var(--warm-hairline)] bg-white"
                    >
                      <img
                        src={`data:${image.type};base64,${image.base64}`}
                        alt={`已上传图片 ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        aria-label={`移除图片 ${index + 1}`}
                        className="absolute right-0 top-0 flex h-6 w-6 items-center justify-center bg-black/50 text-xs text-white transition-colors hover:bg-black/70"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {images.length < MAX_IMAGES && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="添加图片"
                      className="group flex h-20 w-20 flex-col items-center justify-center gap-1.5 rounded-[18px] border border-dashed border-[var(--warm-hairline)] bg-[var(--warm-canvas)] text-[var(--warm-muted)] transition-all hover:-translate-y-0.5 hover:border-[var(--warm-primary)] hover:text-[var(--warm-primary)]"
                    >
                      {/* 原来用的是系统 emoji 📷，在不同平台渲染出来像表情包；
                          改成 24px 线性「图片 + 加号」图标，颜色跟随按钮文字的真实 token。 */}
                      <svg
                        className="h-6 w-6 transition-transform duration-200 group-hover:-translate-y-0.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M16 5h6" />
                        <path d="M19 2v6" />
                        <path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5" />
                        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                        <circle cx="9" cy="9" r="2" />
                      </svg>
                      <span className="text-[11px] leading-none">添加图片</span>
                    </button>
                  )}
                </div>
                <p className="mt-2 text-xs text-[var(--warm-muted)]">
                  现场照片、平面图有助于我们给出准确方案；最多 {MAX_IMAGES} 张，每张不超过 5MB（JPG / PNG / WebP）。
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED_IMAGE_TYPES.join(',')}
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                  tabIndex={-1}
                  aria-hidden="true"
                />
              </div>

              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '-9999px',
                  width: 1,
                  height: 1,
                  overflow: 'hidden',
                }}
              >
                <label htmlFor="contact-website-hp">Website</label>
                <input
                  id="contact-website-hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteHp}
                  onChange={(event) => setWebsiteHp(event.target.value)}
                />
              </div>

              {error && (
                <p className="text-sm text-[#ff3b30]" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full rounded-full bg-[var(--warm-primary)] px-6 py-3 text-[17px] font-medium leading-none text-white shadow-[0_4px_14px_rgba(0,113,227,0.30)] transition-all hover:-translate-y-0.5 hover:bg-[var(--warm-primary-active)] hover:shadow-[0_8px_24px_rgba(0,113,227,0.40)] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {status === 'submitting' ? '正在提交…' : '提交'}
              </button>

              <p className="text-center text-xs text-[var(--warm-muted)] leading-relaxed">
                提交即表示同意我们通过以上方式与您联系。您的信息仅用于本次咨询，不会用于其他用途。
                <br />
                急询请直接致电{' '}
                <a
                  href={`tel:${SITE.phone}`}
                  className="text-[var(--warm-primary)]"
                >
                  {SITE.phone}
                </a>
              </p>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
