# 内容维护指南

站点的产品、案例、文章、FAQ、导航、选型规则都来自 `src/data/` 下的 JSON 文件。
页面只通过访问层（`products.ts`、`brands.ts`、`cases.ts` 等）读取数据，
所以大多数内容更新不需要改 React 组件。

## 数据文件速查

| 文件 | 内容 | 主要使用位置 |
| --- | --- | --- |
| `products.json` | 思必驰产品、分类、方案组合（`bundles`）、站点信息 | 首页产品区、产品详情、产品中心、搜索、FAQ 关联、选型器、sitemap |
| `brands.json` | 品牌清单、品牌入口/catalog 文案 | 首页品牌矩阵、产品中心品牌 tab |
| `brands/wanshi.json`、`brands/hengdi.json` | 非主品牌的产品卡片 | 首页产品区、产品中心、品牌产品页相关卡片 |
| `brandProducts.json` | 玩视智能 / HRAVC 的长详情页数据 | `/vancsys/*`、`/hravc/*` |
| `cases.json` + `caseDetails.json` | 案例卡片摘要 + 案例详情正文 | 首页案例、`/cases`、案例详情 |
| `faq.json` | FAQ 分类与问答 | `/faq`、搜索 |
| `articles.json` | 见解文章、文章分类 | `/insights`、文章详情 |
| `tools.json` | 实用工具列表；具体工具页面在 `public/tools/` 或 `ToolPage` | `/insights` 工具区、`/insights/tools/:slug` |
| `heroSlides.json` | 首页产品图轮播 | `HeroCarousel` |
| `megaMenu.json` | 产品大菜单的栏目与产品 | `ProductMegaMenu` |
| `imageVariants.json` | 响应式图片的 640px 变体索引 | `responsiveImage.ts` |

## 改一个思必驰产品

1. 在 `src/data/products.json` 的 `products` 中修改对应条目。
   关键字段：`id`、`slug`、`model`、`name`、`cardName`、`category`、
   `cardImage`、`images`、`pdf`、`cardDesc`、`seoDescription`、
   `keySpecs`、`scenarios`、`relations`。
2. 图片放到 `src/assets/images/`。`productImages.ts` 用
   `import.meta.glob('../assets/images/*.{webp,png,jpg,jpeg}')` 自动按
   **文件名（去掉扩展名）** 生成 key，例如 `a16-1.webp` → `a16-1`。
   业务数据里只写 key，不写打包后的文件名。
3. PDF 彩页放到 `src/assets/pdf/`，在 `pdf` 字段里写文件名。
4. 如果改了 `bundles` 的标签，记得检查 `bundleMatch.ts` 里的标签定义。
5. 运行 `pnpm run verify`，再手动检查 `/product/<slug>` 页面。

### 新增详情的注意点

- `sitemap-generator.js` 会根据数据自动生成产品、案例、文章与品牌产品 URL。
- 本仓库的 `prerender.js` 会回填 `prerender-snapshots/` 中**已有页面**的静态 HTML。
  如果新增了全新的详情页并需要独立 SEO 快照，请在同一相对路径补一份 HTML 快照，
  或把构建接回完整的 SSR / 预渲染方案。
- 修改 `products.json` 后，导航、搜索索引与 AI 知识库会自动跟随；
  它们都从同一个事实源派生，不需要再维护多份产品文案。

## 改品牌 / 品牌产品

- **品牌入口和顺序**：`brands.json` 的 `brands` 数组顺序就是首页品牌 tab 顺序。
  `isPrimary: true` 的思必驰使用 `products.json` 的完整产品数据；
  其它品牌的产品卡片来自 `brands/<品牌 id>.json`。
- **非主品牌产品卡片**：编辑 `brands/wanshi.json` 或 `brands/hengdi.json` 的
  `products` 数组。常用字段：`id`、`brand`、`model`、`name`、`category`、
  `desc`、`href`、`cardImage`、`status`。
- **玩视 / HRAVC 长详情页**：编辑 `brandProducts.json` 中的对应条目。
  页面路由由 `brandProducts.ts` 的 `brandProductPath()` 生成：
  玩视是 `/vancsys/<id>`，HRAVC 是 `/hravc/<id>`；对应的完整路由列表见
  `src/App.tsx`。
- 新增图片只需把 WebP 文件放进 `src/assets/images/`，再在 JSON 中引用同名 key。

## 改 FAQ、案例、见解

- FAQ：`faq.json` 是分类和问答列表，按现有条目结构追加即可。
- 案例：`cases.json` 负责卡片与分类筛选；`caseDetails.json` 按 `id` 与卡片一一对应，
  详情字段包括简介、正文段落、图片组与视频 key。视频放在
  `src/assets/videos/`，文件名去掉 `.mp4` 后就是 video key（例如 `e1`）。
- 见解：`articles.json` 里的条目包含文章正文、分类和 SEO 信息；
  工具列表在 `tools.json`。
- 案例、文章、FAQ 中的图片 key 同样使用 `src/assets/images/` 的文件名。

## 图片工具

```bash
# 把 png / jpg 转为 WebP（默认最长边 1920）
pnpm towebp <文件或目录> --out src/assets/images

# 压缩已有图片（幂等，会备份）
pnpm run optimize:images

# 为大于 640px 的图片生成卡片变体并刷新 imageVariants.json
pnpm run gen:images
```

正常前端构建只需要 `pnpm install && pnpm run build`，不依赖 ffmpeg；
只有重新生成图片变体时才需要图片工具。仓库已经包含生成好的变体。

## 上传前检查

- 不要把真实 API Key、邮箱密码、服务器密码写进仓库。
- AI Key 只放在 `.env.local`（已被 `.gitignore` 忽略）或生产服务器的独立配置文件中。
- 图片、PDF、品牌 logo 属于各自权利人；二次使用时请确认授权并替换成自己的素材。

