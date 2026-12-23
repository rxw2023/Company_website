import { useNavigate } from 'react-router-dom';
import { resolveImageKey } from '../data/brands';

/**
 * 子页面顶部的品牌 Logo 条（线上 2026-12 版的 Header 产物）
 *
 * 只出现在产品 / 案例 / FAQ / 见解等内页 —— 首页有自己的 hd-nav，不用它。
 * 点 logo 回首页；宽度按 logo 原图比例分别给三档：
 * 思必驰 480、HRAVC 354、玩视 355，未识别的图回落 480。
 */
const LOGO_WIDTH: Record<string, number> = {
  'logo-wanshi': 355,
  'logo-hravc': 354,
};
const DEFAULT_LOGO_WIDTH = 480;

interface HeaderProps {
  showAiSpeechLogo?: boolean;
  /** 传 "logo-hravc" / "logo-wanshi" 之类的图片 key，或打包后的 URL */
  logoSrc?: string;
  logoAlt?: string;
}

export function Header({
  showAiSpeechLogo = true,
  logoSrc,
  logoAlt,
}: HeaderProps) {
  const navigate = useNavigate();
  if (!showAiSpeechLogo) return null;

  const key = logoSrc ?? 'logo-aispeech';
  const src = resolveImageKey(key) ?? key;
  const width = LOGO_WIDTH[key] ?? DEFAULT_LOGO_WIDTH;

  return (
    <div className="mb-6 sm:mb-10">
      <style>{`
        .hd-header-logo {
          width: calc(var(--logo-w) * 0.75);
          height: auto;
          object-fit: contain;
          opacity: 0.8;
          transition: opacity 0.2s;
          mix-blend-mode: multiply;
        }
        .hd-header-logo:hover { opacity: 0.3; }
        @media (min-width: 640px) {
          .hd-header-logo { width: var(--logo-w); }
        }
        @media (prefers-reduced-motion: reduce) {
          .hd-header-logo { transition: none; }
        }
      `}</style>
      <div className="max-w-4xl mx-auto px-4">
        <div
          className="flex justify-center cursor-pointer"
          onClick={() => navigate('/')}
        >
          <img
            src={src}
            alt={logoAlt ?? (logoSrc ? 'HRAVC' : 'AISPEECH')}
            className="hd-header-logo"
            style={{ '--logo-w': `${width}px` } as React.CSSProperties}
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}

export default Header;
