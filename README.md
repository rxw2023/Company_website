# 恒迪视讯 · 企业官网

**Apple 风格设计系统 × 数据驱动内容 × AI 知识助手**

一个面向 B2B 音视频系统集成商的企业官网实战项目。从首页品牌叙事、多品牌产品中心、产品详情与资料下载，到选型助手、案例、见解、FAQ、站内搜索、AI 客服与联系表单，完整展示了 React + Vite + TypeScript + Tailwind CSS 在中大型官网中的落地方式。

<p align="center">
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 18" /></a>
  <a href="https://vite.dev"><img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" /></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5" /></a>
  <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 3" /></a>
  <a href="https://motion.dev"><img src="https://img.shields.io/badge/Framer_Motion-12-0055FF?style=for-the-badge&logo=framer&logoColor=white" alt="Framer Motion 12" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-3DA639?style=for-the-badge&logo=opensourceinitiative&logoColor=white" alt="MIT License" /></a>
</p>

![恒迪视讯首页 · Apple 风格](./docs/screenshots/01-home.webp)

## 项目亮点

- **统一的设计系统**：冷灰画布 `#f5f5f7`、白卡片（主推品牌卡用极淡的系统蓝底区分主次）、唯一强调蓝 `#0071e3`、SF Pro 系统字体栈、24px 卡片圆角、999px 胶囊按钮、12px 灰底输入框、500ms 缓动动效；导航为 48px 高的毛玻璃 Vibrancy 导航。
- **首页 CTA · MA600D 拾音场点阵**：保留原生 Canvas 动效——按 MA600D 真机比例绘制横杆与拾音点阵；指针滑过时从落点发出声波涟漪，波前经过的点被抬起、变大、变亮；空闲时有缓慢游走的虚拟声源。仅在视口内且标签页可见时运行，`prefers-reduced-motion` 下自动切换为静态帧。
- **内容驱动（Single Source of Truth）**：产品、品牌、案例、FAQ、文章、轮播和导航全部从 `src/data/*.json` 派生，页面通过类型安全的访问层读取数据。
- **多品牌产品资料库**：15 款思必驰产品 + 玩视智能 VANCSYS / HRAVC 产品卡片与 5 个品牌长详情页；品牌切换、分类筛选、相关推荐、FAQ 与 PDF 彩页下载。
- **选型助手**：按需求标签与房间面积匹配交付组合；数据来自 `bundles`，筛选逻辑独立成纯函数模块。
- **完整内容站**：12 个工程案例（含图集 / 视频灯箱）、3 篇工程见解、26 条 FAQ、实用工具（含独立 BDM 显示屏尺寸计算器）。
- **全局搜索**：`Cmd/Ctrl + K` 打开搜索弹窗，覆盖产品、案例与 FAQ，支持多词加权匹配与高亮。
- **AI 知识助手**：流式对话、欢迎引导、输入校验与友好错误态；API Key 只在服务端注入，不进入浏览器构建产物。
- **SEO 与性能**：`SeoHead` 按页生成 title / description / canonical / OG / Twitter Card / JSON-LD；自动生成 44 条 sitemap URL；懒加载路由、手工 vendor 分包、WebP 与 640px 响应式图片变体。
- **可用性与无障碍**：跳转到主内容、键盘可操作导航、可见焦点环、语义化按钮 / dialog / 图片 alt，以及 `prefers-reduced-motion` 兜底。

## 页面与功能截图

> 截图均为本地构建的真实界面，桌面截图以 1440 × 960 视口为主（选型助手为完整区块截图 1440 × 1038），移动端为 390 × 844。

### 页面与内容

| 品牌矩阵 · 淡蓝主卡 + 白卡片 | 产品中心 · 品牌与分类筛选 |
| :---: | :---: |
| ![品牌矩阵](./docs/screenshots/02-brand-matrix.webp) | ![产品中心](./docs/screenshots/03-products.webp) |
| **产品详情 · 图集 / 规格 / 下载** | **选型助手 · 需求 → 方案** |
| ![产品详情](./docs/screenshots/04-product-detail.webp) | ![选型助手](./docs/screenshots/05-room-picker.webp) |
| **工程案例 · 场景分类** | **见解与实用工具** |
| ![工程案例](./docs/screenshots/06-cases.webp) | ![见解](./docs/screenshots/07-insights.webp) |
| **联系我们 · 灰底输入框与蓝色胶囊按钮** | **FAQ · 分类筛选与展开** |
| ![联系我们](./docs/screenshots/08-contact.webp) | ![常见问题](./docs/screenshots/11-faq.webp) |

### 交互功能

| 全局搜索 · 输入即出结果 | AI 知识助手 · 浮窗对话 |
| :---: | :---: |
| ![全局搜索](./docs/screenshots/10-search.webp) | ![AI 知识助手](./docs/screenshots/09-ai-assistant.webp) |

### 首页 CTA · MA600D 拾音点阵

深色 CTA 通栏保留了原有的原生 Canvas 点阵效果，适合作为“动效与业务本身相关”的参考：点阵是 MA600D 的拾音范围，而不是装饰性粒子。

![首页 CTA MA600D 拾音场点阵](./docs/screenshots/14-home-cta-field.webp)

### 实用工具 · BDM 显示屏计算器

独立 iframe 工具页同样统一为 Apple 风格：冷灰画布、白卡片、轻量结果面板和系统蓝控件。支持三种求解模式、单位切换、EH 对照表与计算说明页签，全部计算在浏览器本地完成。

![BDM 显示屏计算器](./docs/screenshots/15-bdm-calculator.webp)

### 响应式

| 移动端首页 · 390px | 移动端产品中心 · 390px |
| :---: | :---: |
| ![移动端首页](./docs/screenshots/12-mobile-home.webp) | ![移动端产品中心](./docs/screenshots/13-mobile-products.webp) |

## 技术栈

| 层次 | 选型 |
| --- | --- |
| 框架 | React 18 + TypeScript 5 |
| 构建 | Vite 6 |
| 样式 | Tailwind CSS 3 + CSS 变量设计 token |
| 路由 | React Router 7 |
| 动效 | Framer Motion（统一遵循 reduced-motion） |
| SEO | react-helmet-async、JSON-LD、sitemap、预渲染快照回填 |
| 通知 | Sonner |
| 图标 | Font Awesome 自托管 CSS |
| 包管理 | pnpm |

## 快速开始

环境要求：**Node.js ≥ 18**、**pnpm ≥ 8**（当前锁文件由 pnpm 10 生成）。

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

构建与本地预览：

```bash
pnpm run verify   # 类型检查 + clean + Vite build + prerender
pnpm run preview  # http://127.0.0.1:4173
```

### 环境变量

不配置环境变量也能启动并浏览绝大部分页面；只有 AI 助手调用需要 Key。

```bash
# Windows PowerShell: Copy-Item .env.example .env.local
cp .env.example .env.local
```

`.env.local`：

```dotenv
# 仅服务端（Vite dev proxy）使用，不要加 VITE_ 前缀
SILICONFLOW_API_KEY=your_siliconflow_api_key_here

# 模型名不是密钥，会进入前端
VITE_AI_MODEL=tencent/Hy4-preview
```

> **不要**把 Key 写成 `VITE_AI_API_KEY` 之类的变量：带 `VITE_` 前缀的变量会被 Vite 打进浏览器 JS。项目在开发时由 `vite.config.ts` 的 dev proxy 注入 `Authorization`，生产环境见 [部署指南](./docs/DEPLOYMENT.md)。

## 架构与工程实践

```mermaid
flowchart LR
    Data["src/data/*.json"] --> Access["类型化访问层"]
    Access --> Pages["React 页面 / 组件"]
    Data --> Search["站内搜索索引"]
    Data --> Sitemap["sitemap-generator.js"]
    Data --> AI["AI 知识库 Prompt"]
    Pages --> Vite["Vite + Tailwind 构建"]
    Vite --> Dist["dist/ 静态产物"]
    Snapshots["prerender-snapshots/"] --> Prerender["prerender.js"] --> Dist
```

### 1. 数据只存一份

产品信息只改 `src/data/products.json`，首页产品区、产品中心、详情页、搜索、AI 知识库、sitemap 与 JSON-LD 自动跟随。非主品牌采用 `brands/*.json` 卡片 + `brandProducts.json` 长详情页；案例采用 `cases.json` 摘要 + `caseDetails.json` 正文，首屏不需要加载正文数据。

更多内容维护方式见 **[内容维护指南](./docs/CONTENT_GUIDE.md)**。

### 2. 设计 token 集中在 CSS 变量

```css
--warm-canvas: #f5f5f7;
--warm-surface: #ffffff;
--warm-primary: #0071e3;
--warm-primary-active: #0077ed;
--warm-ink: #1d1d1f;
--warm-muted: #86868b;
--radius-cards: 24px;
--radius-buttons: 999px;
--radius-inputs: 12px;
--shadow-card: 0 4px 12px rgba(0, 0, 0, 0.04);
--shadow-card-hover: 0 20px 40px rgba(0, 0, 0, 0.08);
--ease-apple: cubic-bezier(0.25, 0.1, 0.25, 1);
--duration-apple: 500ms;
--page-max-width: 1080px;
--section-gap: 128px;
```

早期的 `--warm-*` 命名为了兼容组件被保留下来，但取值已经全部切换为 Apple 色板；`tailwind.config.js` 把 `rounded-xl` / `rounded-2xl` 映射到 24px、`rounded-lg` 映射到 12px，按钮统一用 `rounded-full`。

### 3. AI 密钥不进入浏览器

```
浏览器 → POST /api-ai/v1/chat/completions（无 Authorization）
       → Vite dev proxy / Nginx 注入 Authorization
       → https://api.siliconflow.cn
```

本地通过 `vite.config.ts` 的 dev proxy 注入；线上建议用独立的 Nginx `include` 文件和限流配置。**本仓库不含服务端密钥**。

### 4. 站内搜索与 AI 共用同一份事实源

导航的搜索索引从产品、案例、FAQ 数据派生，额外补充人工撰写的同义词全文；AI 的系统 prompt 也由产品数据生成，避免大模型回答与官网规格不一致。

### 5. 构建与 SEO

- `SeoHead.tsx`：按页输出 title、description、canonical、Open Graph、Twitter Card、面包屑/产品/FAQ/文章 JSON-LD。
- `sitemap-generator.js`：Vite 插件，从数据生成 `sitemap.xml`（构建时输出 44 条 URL）。
- `prerender.js`：把 `prerender-snapshots/` 中 46 个路由的静态 HTML 的快照资源哈希替换成本次构建的哈希，再写入 `dist/`。
- Vite：路由级 `lazy` + `manualChunks`（react / framer-motion / UI 库分包），减少首屏 JS。

> `prerender-snapshots/` 是恢复自生产构建的预渲染素材；新增详情页并需要独立 SEO 快照时，请同步补充对应 HTML，或接入完整 SSR/预渲染方案。见 [内容维护指南](./docs/CONTENT_GUIDE.md#新增详情的注意点)。

## 页面路由

| 路由 | 说明 |
| --- | --- |
| `/` | 首页：Hero、产品轮播、品牌矩阵、产品系列、选型助手、案例、关于、CTA |
| `/products`、`/products/:brand` | 产品中心 / 品牌产品列表 |
| `/product/:id` | 思必驰产品详情（支持 slug 与旧 id） |
| `/vancsys/:slug`、`/hravc/:slug` | 玩视智能 / HRAVC 品牌产品长详情页 |
| `/cases`、`/case/:id` | 案例列表与案例详情 |
| `/insights`、`/insights/:slug` | 见解列表与文章详情 |
| `/insights/tools/:slug` | 实用工具（BDM 计算器为 iframe 独立页） |
| `/faq`、`/contact`、`/mail` | 常见问题、联系表单、企业邮箱入口 |

> `/mail` 是公司内部企业邮箱登录入口的说明页。复用本模板时请替换成自己的链接或移除。
>
> `/contact` 的表单会 `POST /api/contact`。**本仓库只包含前端**，请按 [部署指南](./docs/DEPLOYMENT.md) 实现自己的服务端联系接口（参数校验、限流、发送邮件或工单）。

## 目录结构

```text
.
├─ docs/
│  ├─ CONTENT_GUIDE.md          # 内容数据与图片维护
│  ├─ DEPLOYMENT.md             # 构建、Nginx、AI 代理与联系接口
│  └─ screenshots/              # README 展示截图（WebP）
├─ prerender-snapshots/         # 静态 HTML 路由快照（构建时回填）
├─ public/
│  ├─ docs/                     # 产品 PDF 彩页
│  ├─ fontawesome/              # 自托管图标字体
│  ├─ fonts/                    # 自托管拉丁字体（Legacy 备用）
│  └─ tools/                    # 独立 BDM 尺寸计算器
├─ scripts/
│  ├─ clean.mjs                 # 跨平台清理 dist
│  ├─ to-webp.mjs               # png/jpg → WebP
│  ├─ optimize-images.mjs       # 源图压缩
│  └─ gen-image-variants.mjs    # 生成 640px 响应式图片变体
├─ src/
│  ├─ assets/                   # 产品图 / 案例图 / PDF / 视频
│  ├─ components/
│  │  ├─ AiChatWidget/          # 流式 AI 对话
│  │  ├─ HeroCarousel/          # 首页产品轮播
│  │  ├─ Header.tsx             # 内页品牌头部
│  │  ├─ LoadingScreen.tsx      # 首屏加载动画
│  │  ├─ Navigation.tsx         # 导航 / 移动抽屉 / 全局搜索
│  │  ├─ ProductMegaMenu.tsx    # 产品大菜单
│  │  ├─ Reveal.tsx             # 视口进入动效
│  │  ├─ RoomPicker.tsx         # 选型助手
│  │  └─ SeoHead.tsx            # SEO 元数据与 JSON-LD
│  ├─ data/                     # JSON 事实源 + 类型化访问层
│  ├─ pages/                    # 首页、产品、案例、见解、FAQ、联系等
│  ├─ App.tsx                   # 路由与全局布局
│  ├─ index.css                 # Tailwind 指令 + Apple 设计 token
│  └─ main.tsx
├─ index.html
├─ prerender.js                 # 构建后静态 HTML 快照回填
├─ sitemap-generator.js
├─ tailwind.config.js
├─ vite.config.ts
└─ package.json
```

## 常用脚本

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 本地开发服务器（3000 端口） |
| `pnpm run typecheck` | `tsc --noEmit` 类型检查 |
| `pnpm run build` | 清理 → Vite 构建 → sitemap → prerender 快照回填 |
| `pnpm run verify` | 类型检查 + 构建（提交前推荐） |
| `pnpm run preview` | 本地预览 `dist`（4173 端口） |
| `pnpm run clean` | 跨平台清理 `dist/` |
| `pnpm towebp <文件或目录>` | 将 png/jpg 转成 WebP |
| `pnpm run optimize:images` | 压缩源图（幂等，带备份） |
| `pnpm run gen:images` | 生成 640px 卡片图片变体与索引 |

> 图片转码 / 变体脚本需要本机有 ffmpeg；普通安装、开发和构建不需要。

## 截图重新生成

改动界面后，可用任意浏览器自动化工具按下列页面对应关系重新截图并覆盖 `docs/screenshots/`：

| 文件 | 页面 / 状态 |
| --- | --- |
| `01-home.webp` | `/` 首屏 |
| `02-brand-matrix.webp` | 首页滚动到品牌矩阵 |
| `03-products.webp` | `/products` 顶部 |
| `04-product-detail.webp` | `/product/ma600d` 顶部 |
| `05-room-picker.webp` | 首页 `#picker` 完整区块，点击「会议」需求后 |
| `06-cases.webp` | `/cases` 顶部 |
| `07-insights.webp` | `/insights` 顶部 |
| `08-contact.webp` | `/contact` 顶部 |
| `09-ai-assistant.webp` | 首页点击右下角「打开知识助手」 |
| `10-search.webp` | 首页打开搜索并输入「麦克风」 |
| `11-faq.webp` | `/faq`，展开第一条问答 |
| `12-mobile-home.webp`、`13-mobile-products.webp` | 390 × 844 视口下的首页 / 产品中心 |
| `14-home-cta-field.webp` | 首页滚动到 `.hd-cta-band`，移动鼠标触发声波涟漪 |
| `15-bdm-calculator.webp` | `/insights/tools/bdm-display-calculator` 页面顶部 |

截图均来自本地真实页面，未做界面拼接。建议用 1440 × 960 视口截桌面图，390 × 844 截移动图，并转为 WebP 保持仓库体积。

## 进一步文档

- **[内容维护指南](./docs/CONTENT_GUIDE.md)** — 新增产品、品牌、案例、FAQ、文章与图片。
- **[部署指南](./docs/DEPLOYMENT.md)** — Nginx SPA fallback、AI 代理、联系表单接口与上线检查。

## License 与素材说明

- **代码**采用 [MIT License](./LICENSE)，可自由学习、修改和商用。
- 仓库中的**品牌名称、商标、产品图片、PDF 彩页、文案及案例素材**来自恒迪视讯及其代理品牌，仅用于展示本项目，**不在 MIT 授权范围内**。若要作为自己的官网使用，请替换为你拥有授权的品牌素材、联系方式、域名、ICP 备案号及社交媒体信息。
- 本项目是参考 Apple 设计原则的独立改版，与 Apple Inc. 无关联；截图中出现的第三方品牌仅用于说明其原始业务内容。
